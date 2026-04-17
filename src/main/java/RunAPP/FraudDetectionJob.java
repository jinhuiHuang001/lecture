package RunAPP;

import Config.AtomConfig;
import Config.MetricConfig;
import Config.RuleConfig;
import Rules.AtomUtils;
import com.fasterxml.jackson.databind.ObjectMapper;
import loader.DataLoader;
import org.apache.spark.sql.*;
import org.apache.spark.sql.types.*;
import repo.MetricRepo;

import java.sql.*;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import java.util.Arrays;

import org.apache.spark.sql.expressions.Window;
import org.apache.spark.sql.expressions.WindowSpec;

import static org.apache.spark.sql.functions.*;

// todo 主函数
public class FraudDetectionJob {

    private final SparkSession spark;
    // 用于 fraud_tasks 状态更新的数据库驱动 (通常是 MySQL)
    private static final String TASK_DB_DRIVER = "com.mysql.cj.jdbc.Driver";
    // 用于 fraud_results 状态更新的数据库驱动（clickhouse）
    private static final String RESULT_DB_DRIVER = "com.clickhouse.jdbc.ClickHouseDriver";


    public FraudDetectionJob(SparkSession spark) {
        this.spark = spark;
    }

    //todo 返回一个 Dataset，包含所有符合条件的账户ID
    public Dataset<Row> run(String json) throws Exception {

        //todo 1、解析传进来的规则JSON
        RuleConfig ruleConfig = new ObjectMapper().readValue(json, RuleConfig.class);

        //获取配置参数
        String url = ruleConfig.getClickhouseUrl();
        String user = ruleConfig.getClickhouseUser();
        String password = ruleConfig.getClickhousePassword();
        String ruleID = ruleConfig.getRuleID();
        String expression = ruleConfig.getRuleExpression();
        String sqlurl = ruleConfig.getMySQLUrl();
        String sqluser = ruleConfig.getMySQLUser();
        String sqlpassword = ruleConfig.getMySQLPassword();
        String taskID = ruleConfig.getTaskID();

        Dataset<Row> login = DataLoader.loadLogin(spark, url, user, password);
        Dataset<Row> transfer = DataLoader.loadTransfer(spark, url, user, password);
        //读取已有的风控结果
        Dataset<Row> fraudResultsDf = DataLoader.readCustomQuery(spark, url, user, password, "fraud_results",RESULT_DB_DRIVER);

        ////测试数据表
//        System.out.println("测试数据表：");
//        login.show();
//        transfer.show();
//        fraudResultsDf.show();

        // 新增：检查 transfer 数据集是否为空
        if (transfer.isEmpty()) {
            System.out.println("原始交易数据为空，任务结束");
            // 任务结束，更新状态为 COMPLETED，所有指标为 0
            updateTaskStatusAndMetrics(sqlurl, sqluser, sqlpassword, taskID, 0, 0, 0.0);
            return spark.emptyDataFrame();
        }
        // 业务修正点 1：提前计算总分析指标
        // 计算本次任务分析的总交易笔数 (transfer_count)
        Row totalCountRow = transfer.agg(functions.count(functions.lit(1)).alias("transfer_count")).first();


        // 使用 final 关键字存储计算结果
        final long totalTransferCount = totalCountRow.getLong(0);
        // 定义一个变量用于存储可疑交易总金额
        double totalSuspiciousAmount = 0.0;

        System.out.printf("总分析指标：总笔数=%d\n", totalTransferCount);

        //todo 4、提取原子子规则和指标编码集合
        //先将复杂的表达式变成一个个小单元的表达式，存储到 atoms 列表中
        List<AtomConfig> atoms = AtomUtils.extractAtomConfigs(expression);
        //遍历这个 atoms 列表，提取规则中涉及到的编码code
        Set<String> codes = atoms.stream().map(AtomConfig::getCode).collect(Collectors.toSet());

        // 新增检查，如果 atoms 列表为空，直接返回空 DataFrame 并更新任务状态
        if (atoms.isEmpty() || codes.isEmpty()) {
            System.out.println("表达式解析后没有找到原子规则，结束");
            updateFraudTaskStatus(sqlurl, sqluser, sqlpassword, taskID, 0);
            return spark.emptyDataFrame();
        }

        Map<String, Dataset<Row>> metricMap = new HashMap<>();  // code + 命中账户
        // 新增一个 Map，用于缓存原子规则的JSON结果，供后续的fraud_results表使用
        Map<String, String> atomDetailsCache = new HashMap<>();
        // 循环遍历得到每个指标
        for (AtomConfig atom : atoms) {
            String ruleExpression = atom.getCode() + " " + atom.getOp() + " " + atom.getValue();    // 加载子规则配置
            Dataset<Row> hitAccountsDf;
            String accountsJson;
            String code = atom.getCode();

            // 获取完整的指标配置
            MetricConfig metricConfig = MetricRepo.loadMetricConfig(spark, sqlurl, sqluser, sqlpassword, atom.getCode());
            Dataset<Row> metricResultDf = null;

            if (metricConfig != null && metricConfig.getType() != null && !metricConfig.getType().isEmpty()) {
                // 新增逻辑：处理带有通用指标类型 (periodic 和 event_driven) 的规则
                System.out.println("检测到通用指标类型: " + metricConfig.getType());

                Dataset<Row> combinedEvents = spark.emptyDataFrame();

                // 解析 lookback (全局时间)，用分钟为单位
                long globalWindowMinutes = 0;
                // 判断是否有全局时间条件
                if (metricConfig.getLookback_unit() != null && metricConfig.getLookback_value() != 0) {
                    long x = metricConfig.getLookback_value();
                    switch (metricConfig.getLookback_unit().toLowerCase()) {
                        case "minute":
                        case "minutes":
                            globalWindowMinutes = x;
                            break;
                        case "hour":
                        case "hours":
                            globalWindowMinutes = x * 60;
                            break;
                        case "day":
                        case "days":
                            globalWindowMinutes = x * 24 * 60;
                            break;
                    }
                }

                // 解析相对时间窗口，以分钟为单位
                long relativeWindowMinutes = 0;
                if (metricConfig.getTriggerWindow_unit() != null && metricConfig.getTriggerWindow_value() != 0) {
                    long x = metricConfig.getTriggerWindow_value();
                    switch (metricConfig.getTriggerWindow_unit().toLowerCase()) {
                        case "minute":
                        case "minutes":
                            relativeWindowMinutes = x;
                            break;
                        case "hour":
                        case "hours":
                            relativeWindowMinutes = x * 60;
                            break;
                        case "day":
                        case "days":
                            relativeWindowMinutes = x * 24 * 60;
                            break;
                    }
                }

                // 根据 indicator_type 分支处理
                switch (metricConfig.getType().toLowerCase()) {
                    // 根据 lookback、targetConditions和 method来过滤、聚合原始事件数据，最终得到一个包含账户ID和指标值的 DataFrame
                    case "periodic":
                        // 先选择要查询的数据库
                        Dataset<Row> eventDf;
                        if ("login_success".equals(metricConfig.getTargetEvent()) || "login_default".equals(metricConfig.getTargetEvent())) {
                            eventDf = login;
                        } else if ("incoming".equals(metricConfig.getTargetEvent()) || "outgoing".equals(metricConfig.getTargetEvent())) {
                            eventDf = transfer;
                        } else {
                            throw new IllegalArgumentException("不支持的事件类型: " + metricConfig.getTargetEvent());
                        }

                        // 应用全局时间窗口过滤
                        if (globalWindowMinutes > 0) {
                            Column startTime = expr("current_timestamp()").minus(expr(String.format("INTERVAL %d MINUTES", globalWindowMinutes)));
                            if ("login".equals(metricConfig.getTargetEvent())) {
                                eventDf = eventDf.filter(col("login_time").geq(startTime));
                            } else {
                                eventDf = eventDf.filter(col("transfer_time").geq(startTime));
                            }
                        }

                        //进行去重
                        //添加类型检查和转换以处理多种JSON类型
                        Object deduplicateByRaw = metricConfig.getDeduplicateBy();
                        List<String> deduplicateByFields = new ArrayList<>();
                        // 这部分代码处理了配置文件中 "deduplicateBy" 字段的两种可能格式：
                        // 1. 如果它是一个字符串（例如："account_id"），将其放入列表中。
                        // 2. 如果它是一个字符串列表（例如：["account_id", "device"]），直接使用。
                        if (deduplicateByRaw instanceof List) {
                            deduplicateByFields = (List<String>) deduplicateByRaw;
                        } else if (deduplicateByRaw instanceof String) {
                            deduplicateByFields.add((String) deduplicateByRaw);
                        }

                        //进行去重
                        //看有没有指定查重字段
                        if (metricConfig.getDeduplicateBy() != null && !metricConfig.getDeduplicateBy().isEmpty()) {
                            String deduplicateCol = deduplicateByFields.get(0);
                            if ("transactionID".equals(deduplicateCol)) {
                                deduplicateCol = "transfer_id";
                            }
                            // 根据事件类型选择时间戳列，默认认为最新的才是最准确的
                            String timestampCol = "login".equals(metricConfig.getTargetEvent()) ? "login_time" : "transfer_time";
                            // 使用窗口函数进行去重
                            WindowSpec windowSpec = Window.partitionBy(col(deduplicateCol))
                                    .orderBy(col(timestampCol).desc());

                            eventDf = eventDf.withColumn("row_number", row_number().over(windowSpec))
                                    .filter(col("row_number").equalTo(1))
                                    .drop("row_number");
                        }

                        // 修复：根据 subjectType 和 targetEvent 动态选择正确的聚合分组键
                        String subjectIdColName = "";
                        if ("payee".equals(metricConfig.getSubjectType()) && "incoming".equals(metricConfig.getTargetEvent())) {
                            subjectIdColName = "payee_account_id";
                        } else if ("account".equals(metricConfig.getSubjectType()) && "outgoing".equals(metricConfig.getTargetEvent())) {
                            subjectIdColName = "payer_account_id";
                        } else {
                            subjectIdColName = "account_id";
                        }

                        Column aggExpr;
                        switch (metricConfig.getMethod().toLowerCase()) {
                            case "count":
                                if (metricConfig.getTargetConditions_field() != null && !metricConfig.getTargetConditions_field().isEmpty()) {
                                    aggExpr = count(col(metricConfig.getTargetConditions_field())).alias("metric_value");
                                } else {
                                    aggExpr = count(lit(1)).alias("metric_value");
                                }
                                break;
                            case "sum":
                                // 修复：sum 的目标字段应该由配置中的某个字段指定，而不是简单复用 targetConditions_field
                                // 假设 metricConfig.getAggregateField() 返回用于聚合的字段名，例如 "amount"
                                // 因为我们没有修改 MetricConfig 类，这里仍然使用 targetConditions_field，但逻辑上是分开的
                                String fieldToSum = metricConfig.getTargetConditions_field();
                                if (fieldToSum == null || fieldToSum.isEmpty()) {
                                    throw new IllegalArgumentException("Sum聚合方法需要指定聚合目标字段");
                                }
                                aggExpr = sum(col(fieldToSum)).alias("metric_value");
                                break;
                            case "avg":
                                // 修复：avg 的目标字段也应明确指定
                                String fieldToAvg = metricConfig.getTargetConditions_field();
                                if (fieldToAvg == null || fieldToAvg.isEmpty()) {
                                    throw new IllegalArgumentException("Avg聚合方法需要指定聚合目标字段");
                                }
                                aggExpr = avg(col(fieldToAvg)).alias("metric_value");
                                break;
                            default:
                                throw new IllegalArgumentException("不支持的聚合方法: " + metricConfig.getMethod());
                        }

                        combinedEvents = eventDf.groupBy(subjectIdColName).agg(aggExpr);

                        // 修复：保留聚合后的真实值，而不是用一个固定的 1.0 替换
                        metricResultDf = combinedEvents.select(col(subjectIdColName).alias("account_id"), col("metric_value").alias("metricValue"));
                        break;

                    // 处理不同事件之间的关系。代码会首先筛选出 触发事件 和 目标事件，然后通过 join 操作将它们关联起来。最后，它会根据 triggerWindow 和 method 进行聚合
                    case "event_driven":
                        System.out.println("处理事件驱动型规则: " + atom.getCode());

                        Dataset<Row> triggerEventsDf;
                        // 根据事件类型选择正确的事件表和账户ID列
                        if ("login_success".equals(metricConfig.getTrigger_event()) || "login_default".equals(metricConfig.getTrigger_event())) {
                            triggerEventsDf = login
                                    .withColumnRenamed("login_time", "trigger_time")
                                    .withColumnRenamed("account_id", "account_id");
                        } else if ("incoming".equals(metricConfig.getTrigger_event())) {
                            triggerEventsDf = transfer
                                    .withColumnRenamed("transfer_time", "trigger_time")
                                    .withColumnRenamed("payee_account_id", "account_id");
                        } else if ("outgoing".equals(metricConfig.getTrigger_event())) {
                            triggerEventsDf = transfer
                                    .withColumnRenamed("transfer_time", "trigger_time")
                                    .withColumnRenamed("payer_account_id", "account_id");
                        } else {
                            throw new IllegalArgumentException("不支持的触发事件类型: " + metricConfig.getTrigger_event());
                        }

                        // 应用触发事件的额外条件
                        if (metricConfig.getTriggerConditions_field() != null && !metricConfig.getTriggerConditions_field().isEmpty()) {
                            triggerEventsDf = triggerEventsDf.filter(toPredicate(metricConfig.getTriggerConditions_field(), metricConfig.getTriggerConditions_operator(), String.valueOf(metricConfig.getTriggerConditions_value())));
                        }

                        Dataset<Row> targetEventsDf;
                        // 根据事件类型选择正确的事件表和账户ID列
                        if ("login_success".equals(metricConfig.getTargetEvent()) || "login_default".equals(metricConfig.getTargetEvent())) {
                            targetEventsDf = login
                                    .withColumnRenamed("login_time", "target_time")
                                    .withColumnRenamed("account_id", "account_id");
                        } else if ("incoming".equals(metricConfig.getTargetEvent())) {
                            targetEventsDf = transfer
                                    // 重命名目标事件的列以避免冲突
                                    .withColumnRenamed("transfer_id", "target_transfer_id")
                                    .withColumnRenamed("payer_account_id", "target_payer_account_id")
                                    .withColumnRenamed("payee_account_id", "account_id") // payee_account_id 是连接键
                                    .withColumnRenamed("amount", "target_amount")
                                    .withColumnRenamed("transfer_ip", "target_transfer_ip")
                                    .withColumnRenamed("transfer_time", "target_time");
                        } else if ("outgoing".equals(metricConfig.getTargetEvent())) {
                            targetEventsDf = transfer
                                    // 重命名目标事件的列以避免冲突
                                    .withColumnRenamed("transfer_id", "target_transfer_id")
                                    .withColumnRenamed("payer_account_id", "account_id") // payer_account_id 是连接键
                                    .withColumnRenamed("payee_account_id", "target_payee_account_id")
                                    .withColumnRenamed("amount", "target_amount")
                                    .withColumnRenamed("transfer_ip", "target_transfer_ip")
                                    .withColumnRenamed("transfer_time", "target_time");
                        } else {
                            throw new IllegalArgumentException("不支持的目标事件类型: " + metricConfig.getTargetEvent());
                        }

                        // 应用目标事件的额外条件
                        if (metricConfig.getTargetConditions_field() != null && !metricConfig.getTargetConditions_field().isEmpty()) {
                            targetEventsDf = targetEventsDf.filter(toPredicate(metricConfig.getTargetConditions_field(), metricConfig.getTargetConditions_operator(), String.valueOf(metricConfig.getTargetConditions_value())));
                        }

                        // 应用全局时间窗口过滤
                        if (globalWindowMinutes > 0) {
                            Column globalStartTime = expr("current_timestamp()").minus(expr(String.format("INTERVAL %d MINUTES", globalWindowMinutes)));
                            triggerEventsDf = triggerEventsDf.filter(col("trigger_time").geq(globalStartTime));
                            targetEventsDf = targetEventsDf.filter(col("target_time").geq(globalStartTime));
                        }

                        // 核心连接，将两个数据集基于共同的联接键（triggerJoinKey）合并在一起，生成一个包含所有相关事件的宽表
                        Dataset<Row> joinedDf = triggerEventsDf.join(targetEventsDf, "account_id");

                        // 应用时间窗口过滤
                        Column timeDiff = unix_timestamp(col("target_time")).minus(unix_timestamp(col("trigger_time")));
                        // 使用 lookbackMinutes 作为事件间的相对时间窗口
                        joinedDf = joinedDf.filter(timeDiff.geq(lit(0)).and(timeDiff.leq(lit(relativeWindowMinutes * 60))));

                        // 应用去重逻辑，根据 transactionId 去重，避免重复计算
                        // 变化点：从扁平化的字段中获取 deduplicateBy 信息
                        if (metricConfig.getDeduplicateBy() != null && !metricConfig.getDeduplicateBy().isEmpty()) {
                            // 无论配置是 "transactionID" 还是 "transfer_id"，都使用正确的重命名列名
                            String deduplicateCol = "target_transfer_id";
                            // 使用非歧义的列名进行窗口分区
                            WindowSpec windowSpec = Window.partitionBy(col(deduplicateCol)).orderBy(col("target_time").desc());
                            joinedDf = joinedDf.withColumn("row_number", row_number().over(windowSpec))
                                    .filter(col("row_number").equalTo(1))
                                    .drop("row_number");
                        }

                        // 应用聚合条件
                        Column aggExpr1;
                        switch (metricConfig.getMethod().toLowerCase()) {
                            case "count":
                                aggExpr1 = count("*").alias("metric_value");
                                break;
                            case "sum":
                                // Sum需要一个字段，这里根据配置来获取
                                String fieldToSum = metricConfig.getTargetConditions_field();
                                if (fieldToSum == null || fieldToSum.isEmpty()) {
                                    throw new IllegalArgumentException("Sum聚合方法需要指定targetField");
                                }
                                aggExpr1 = sum(col(fieldToSum)).alias("metric_value");
                                break;
                            case "avg":
                                aggExpr1 = avg(col(metricConfig.getTargetConditions_field())).alias("metric_value");
                                break;
                            default:
                                throw new IllegalArgumentException("不支持的聚合方法: " + metricConfig.getMethod());
                        }

                        combinedEvents = joinedDf.groupBy("account_id").agg(aggExpr1);

                        // 修复：保留聚合后的真实值，而不是用一个固定的 1.0 替换
                        metricResultDf = combinedEvents.select(col("account_id").alias("account_id"), col("metric_value").alias("metricValue"));
                        break;
                    default:
                        // 对于不支持的类型，返回一个空的 DataFrame
                        System.out.println("不支持的指标类型: " + metricConfig.getType());
                        metricResultDf = spark.emptyDataFrame();
                        break;
                }
            } else {    //兜底的兼容层，这个块用于处理除了 periodic 和 event_driven 之外的所有其他指标类型
                //todo 把数据放到 metricMap 里面
                // 从 MetricRepo 中加载完整的配置
                MetricConfig metricConfigForCompute = MetricRepo.loadMetricConfig(spark, sqlurl, sqluser, sqlpassword, atom.getCode());
                // 计算原子指标的数值，返回 Dataset(account_id, metricValue)
                metricResultDf = MetricCalculator.compute(spark, metricConfigForCompute, login, transfer, fraudResultsDf);
            }

            // 确保 metricResultDf 不为空
            if (metricResultDf == null || metricResultDf.isEmpty()) {
                System.out.println("子规则 " + code + " 计算结果为空。");
                // 必须添加一个空列，以便后续 Join 不失败
                StructType emptySchema = new StructType(new StructField[]{
                        new StructField("account_id", DataTypes.StringType, true, Metadata.empty()),
                        new StructField(code, DataTypes.DoubleType, true, Metadata.empty())
                });
                metricMap.put(code, spark.createDataFrame(Collections.emptyList(), emptySchema));
                continue;
            }

            // 【业务修复点 1】：重命名列为指标代码，存储原始值
            // MetricCalculator.compute 必须返回 (account_id, metricValue)
            Dataset<Row> rawMetricDf = metricResultDf
                    .select(col("account_id"), col("metricValue").alias(code));

            System.out.println("测试原始指标: " + code);
            rawMetricDf.show(5);
            metricMap.put(code, rawMetricDf);

            // 注意：此时我们不再写入 RuleEvents 表，因为缓存逻辑需要大改。
            // 业务修复后的逻辑是：计算原始值，然后直接进行最终规则判断。

        }

        // todo 7、合并所有指标在一张表里：Dataset(account_id, A, B, C...)
        Dataset<Row> combine = null;
        for (Map.Entry<String, Dataset<Row>> entry : metricMap.entrySet()) {
            if (combine == null) {
                combine = entry.getValue();
            } else {
                // 使用更简洁的 join 语法，并显式指定 join 列
                combine = combine.join(entry.getValue(), "account_id", "full_outer");
            }
        }

        // 2. 没有任何指标（空规则？）直接返回空
        if (combine == null || combine.isEmpty()) {
            System.out.println("所有指标结果为空，结束任务");
            updateTaskStatusAndMetrics(sqlurl, sqluser, sqlpassword, taskID, 0, totalTransferCount, totalSuspiciousAmount);
            return spark.emptyDataFrame();
        }

        // 【业务修复点 2】：缺失值填 0.0
        // 如果某个账户在某个指标上没有数据，意味着该指标值为 0。
        for (String code : codes) {
            combine = combine.withColumn(code, coalesce(col(code), lit(0.0)));
        }
        System.out.println("合并后的指标: ");
        combine.show(5, false);

        // todo 8、计算最终表达式
        // 【业务修复点 3】：最终过滤表达式使用完整的原子规则，例如 (A > 100 AND (B <= 50000 OR C = 1))
        // Note: Keeping the original replacement logic for business consistency, but simplify to:
        String finalSparkSqlExpression = expression;
        System.out.println("最终过滤表达式 (Spark SQL): " + finalSparkSqlExpression);

        // 4. 将最终的表达式字符串转换为 Spark Column 谓词
        Column finalPredicate = expr(finalSparkSqlExpression);

        // 首先，过滤出所有符合最终规则的行，保留所有指标列 (Primary Hits)
        Dataset<Row> finalHitsWithDetails = combine.filter(finalPredicate);


        // 如果没有命中账户，直接更新任务状态并返回
        long primaryHitCount = finalHitsWithDetails.count();
        if (primaryHitCount == 0) {
            System.out.println("最终命中账户数量：0");
            // updateFraudTaskStatus(sqlurl, sqluser, sqlpassword, taskID, 0);
            return spark.emptyDataFrame();
        }
        System.out.println("主命中账户数量: " + primaryHitCount);

        // 新增：计算涉及命中账户的总金额 (Total Suspicious Amount)
        Dataset<Row> hitAccountIdsDf = finalHitsWithDetails.select(col("account_id").alias("hit_account_id")).dropDuplicates();

        Dataset<Row> suspiciousTransfers = transfer.join(
                hitAccountIdsDf,
                transfer.col("payer_account_id").equalTo(hitAccountIdsDf.col("hit_account_id"))
                        .or(transfer.col("payee_account_id").equalTo(hitAccountIdsDf.col("hit_account_id"))),
                "inner"
        ).dropDuplicates("transfer_id"); // 避免一笔交易同时涉及 Payer 和 Payee 两个命中账户被重复计算

        Row suspiciousAmountRow = suspiciousTransfers.agg(sum(col("amount")).alias("total_suspicious_amount")).first();
        totalSuspiciousAmount = suspiciousAmountRow.isNullAt(0) ? 0.0 : suspiciousAmountRow.getDecimal(0).doubleValue();

        System.out.printf("可疑账户交易总金额 (total_amount for task DB)：%.2f\n", totalSuspiciousAmount);


        // 替代 UDF 的高性能原生 Spark JSON 生成逻辑
        // 1. 构造所有指标名称的 Column 数组 (Keys)
        List<Column> keyCols = new ArrayList<>();
        // 2. 构造所有指标值的 Column 数组 (Values)
        List<Column> valueCols = new ArrayList<>();

        for (String code : codes) {
            keyCols.add(lit(code));
            valueCols.add(col(code));
        }

        // 3. 使用 map_from_arrays 将 Key 数组和 Value 数组组合成 Map，然后转为 JSON 字符串
        // 这样可以避免 UDF 带来的性能损耗和 GSON 依赖
        Column metricMapKeys = functions.array(keyCols.toArray(new Column[0]));
        Column metricMapValues = functions.array(valueCols.toArray(new Column[0]));
        Column detailsJson = functions.to_json(functions.map_from_arrays(metricMapKeys, metricMapValues));

        // ----------------------------------------------------------------------

        // --- 1. 格式化 【主要命中账户】 结果 (PRIMARY_HIT) ---
        Dataset<Row> primaryHitResults = finalHitsWithDetails
                // 替换 UDF，使用原生 Spark 函数生成 details JSON
                .withColumn("details", detailsJson)
                .withColumn("risk_level", lit("HIGH"))
                .withColumn("risk_score", lit(1.0))
                .withColumn("id", sha2(concat(col("account_id"), lit(ruleID)), 256))
                .withColumn("task_id", lit(taskID))
                .withColumn("create_time", current_timestamp())
                .withColumn("rule_id", lit(ruleID))
                // 【修正点 2.1】：为主命中账户添加 'account_role' 和 'time_window' 字段
                .withColumn("account_role", lit("PRIMARY_HIT")) // 主命中账户的角色
                .withColumn("time_window", lit("CURRENT_TASK")) // 设置一个适用的时间窗口描述
                .select(
                        "id", "task_id", "account_id", "create_time",
                        "risk_score", "risk_level", "rule_id",
                        "account_role", "time_window", "details" // 确保选择列表与 ClickHouse 10 个字段匹配
                )
                .dropDuplicates("id");


        // todo 11、提取关联账户（受害人/可疑人）
        Dataset<Row> hitAccounts = finalHitsWithDetails.select(col("account_id").alias("hit_account_id"));
        Column oneYearAgo = expr("current_timestamp()").minus(expr("INTERVAL 365 DAY"));

        Dataset<Row> relevantTransfers = transfer
                .filter(col("transfer_time").geq(oneYearAgo))
                .join(
                        hitAccounts,
                        transfer.col("payer_account_id").equalTo(hitAccounts.col("hit_account_id"))
                                .or(transfer.col("payee_account_id").equalTo(hitAccounts.col("hit_account_id"))),
                        "inner"
                );

        // 提取 付款账户（潜在受害人/Victim）：命中账户是 Payee (收款方)
        Dataset<Row> victimPayers = relevantTransfers
                .filter(col("payee_account_id").equalTo(col("hit_account_id")))
                .select(
                        col("payer_account_id").alias("account_id"),
                        lit("VictimAccounts").alias("account_role"),
                        lit("LAST_1_YEAR").alias("time_window"),
                        struct(
                                col("transfer_id").alias("transaction_id"),
                                col("amount").alias("transfer_amount"),
                                col("transfer_time").alias("transfer_time"),
                                col("hit_account_id").alias("primary_hit_account_id")
                        ).alias("transaction_detail")
                )
                .filter(col("account_id").isNotNull().and(col("account_id").notEqual(col("hit_account_id"))));

        // 提取 收款账户（可疑账户/Suspect）：命中账户是 Payer (付款方)
        Dataset<Row> suspiciousPayees = relevantTransfers
                .filter(col("payer_account_id").equalTo(col("hit_account_id")))
                .select(
                        col("payee_account_id").alias("account_id"),
                        lit("SuspiciousAccount").alias("account_role"),
                        lit("LAST_1_YEAR").alias("time_window"),
                        struct(
                                col("transfer_id").alias("transaction_id"),
                                col("amount").alias("transfer_amount"),
                                col("transfer_time").alias("transfer_time"),
                                col("hit_account_id").alias("primary_hit_account_id")
                        ).alias("transaction_detail")
                )
                .filter(col("account_id").isNotNull().and(col("account_id").notEqual(col("hit_account_id"))));

        // 6. 合并关联账户结果并聚合交易详情列表
        Dataset<Row> finalAccountResults = victimPayers.unionByName(suspiciousPayees)
                .groupBy(col("account_id"), col("account_role"), col("time_window"))
                .agg(
                        collect_list(col("transaction_detail")).alias("transaction_details")
                );

        // --- 2. 格式化 【关联账户】 结果 (ASSOCIATED ACCOUNTS) ---
        Dataset<Row> associatedAccountResults = finalAccountResults
                // 将所有关联信息包装成一个 Struct
                .withColumn(
                        "details_struct",
                        struct(
                                col("account_role"), // 使用 finalAccountResults 中已有的 role
                                col("time_window"), // 使用 finalAccountResults 中已有的 window
                                col("transaction_details").alias("transactions") // 交易详情数组
                        )
                )
                // 将 Struct 转换为 JSON 字符串作为 details 字段的值
                .withColumn("details", to_json(col("details_struct")))
                // 补齐 fraud_results 表所需的其他字段
                // 【关键修正点 1】：将 risk_level 从 'ASSOCIATED' 改为合法的 Enum 值 'LOW'
                .withColumn("risk_level", lit("LOW"))
                .withColumn("risk_score", lit(0.0)) // 关联账户默认分数为 0
                // 为关联账户生成独立 ID
                .withColumn("id", sha2(concat(col("account_id"), lit(ruleID), lit("ASSOCIATED")), 256))
                .withColumn("task_id", lit(taskID))
                .withColumn("create_time", current_timestamp())
                .withColumn("rule_id", lit(ruleID))
                // 【修正点 2.2】：确保最终 select 包含所有字段，并使用 finalAccountResults 中已有的 account_role 和 time_window
                .select(
                        "id", "task_id", "account_id", "create_time",
                        "risk_score", "risk_level", "rule_id",
                        "account_role", "time_window", "details" // 使用 finalAccountResults 中已有的 role/window
                )
                .dropDuplicates("id");


        // todo 10、合并主要命中账户和关联账户，写入 fraud_results 表
        Dataset<Row> combinedResults = primaryHitResults.unionByName(associatedAccountResults)
                .dropDuplicates("id"); // 最终去重

        // 最终欺诈结果记录数 (result_count)
        final long finalResultsCount = combinedResults.count();

        System.out.printf("最终写入 ClickHouse 的记录总数 (results_count): %d\n", finalResultsCount);

        // 使用 ClickHouseWriter 和 ClickHouse 连接信息写入 fraud_results 表
        loader.ClickhouseWriter.writer(combinedResults, url, user, password, "fraud_results");

        // todo 12、更新 fraud_tasks 表的进度和结果 (MySQL/Task DB)
        updateTaskStatusAndMetrics(
                sqlurl, sqluser, sqlpassword, taskID,
                finalResultsCount,
                totalTransferCount,
                totalSuspiciousAmount
        );

        // 返回合并后的所有结果集
        return combinedResults;

    }

    // todo 辅助方法：更新 MySQL fraud_tasks 表的状态和所有指标。
    private void updateTaskStatusAndMetrics(
            String dbUrl, String dbUser, String dbPassword, String taskId,
            long resultsCount, long transferCount, double totalAmount) {

        System.out.println("开始更新 MySQL 任务状态和指标...");

        String sql = "UPDATE fraud_tasks SET " +
                "status = ?, end_time = ?, progress = 1.00, " +
                "result_count = ?, transfer_count = ?, total_amount = ? " +
                "WHERE id = ?";

        try {
            Class.forName(TASK_DB_DRIVER);
        } catch (ClassNotFoundException e) {
            System.err.println("错误：未找到 MySQL JDBC 驱动。");
            e.printStackTrace();
            return;
        }

        try (Connection conn = DriverManager.getConnection(dbUrl, dbUser, dbPassword);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            // 设置参数
            stmt.setString(1, "COMPLETED"); // status
            stmt.setTimestamp(2, Timestamp.valueOf(LocalDateTime.now())); // end_time
            stmt.setLong(3, resultsCount);    // result_count (最终欺诈结果数)
            stmt.setLong(4, transferCount);   // transfer_count (总交易笔数)
            stmt.setDouble(5, totalAmount);   // total_amount (总金额)
            stmt.setString(6, taskId);        // id (WHERE 条件)

            int rowsAffected = stmt.executeUpdate();

            if (rowsAffected > 0) {
                System.out.println("MySQL 任务表更新成功！Task ID: " + taskId);
            } else {
                System.out.println("MySQL 任务表更新失败：未找到 Task ID: " + taskId + " 对应的记录。");
            }

        } catch (Exception e) {
            System.err.println("错误：更新 MySQL 任务表时发生 JDBC 异常。");
            e.printStackTrace();
        }
    }

    // todo 提取公共方法，简化主流程
    private void updateFraudTaskStatus(String sqlurl, String sqluser, String sqlpassword, String taskID, int resultCount) {
        try {
            // 加载 MySQL 驱动
            Class.forName(TASK_DB_DRIVER);
            // 使用任务数据库（MySQL）的连接信息
            try (Connection conn = DriverManager.getConnection(sqlurl, sqluser, sqlpassword);
                 PreparedStatement ps = conn.prepareStatement(
                         "UPDATE fraud_tasks SET status = 'COMPLETED', end_time = NOW(), result_count = ? WHERE id = ?")) {
                ps.setInt(1, resultCount);
                ps.setString(2, taskID);
                ps.executeUpdate();
                System.out.println("任务状态更新到 MySQL 成功，任务ID：" + taskID);
            }
        } catch (ClassNotFoundException e) {
            System.err.println("更新 fraud_tasks 失败：找不到 MySQL 驱动 " + TASK_DB_DRIVER);
            e.printStackTrace();
        } catch (SQLException e) {
            System.err.println("更新 fraud_tasks (MySQL) 时出错: " + e.getMessage());
            e.printStackTrace();
        }
    }

    // todo 构建最终的 Spark SQL 表达式。
    //即便原始表达式中包含原子规则的比较符号和数值（如 A > 1），也能正确解析为布尔逻辑。
    private String buildFinalSparkSqlExpression(String expression, Set<String> codes) {
        String finalSparkSqlExpression = expression.toUpperCase();
        Set<String> validKeywords = new HashSet<>(Arrays.asList("AND", "OR", "NOT", "(", ")"));
        Set<String> allValidTokens = new HashSet<>(validKeywords);
        allValidTokens.addAll(codes); // 指标代码也是有效 token

        // 使用正则表达式分割，同时保留分隔符 (空格和括号)
        List<String> tokens = Arrays.stream(finalSparkSqlExpression.split("((?<=[() ])|(?=[() ]))"))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toList());

        StringBuilder builder = new StringBuilder();
        for (String token : tokens) {
            if (codes.contains(token)) {
                // 发现指标代码 (A, C, etc.) -> 替换为布尔检查 (Code > 0.0)
                builder.append("(").append(token).append(" > 0.0)");
                builder.append(" ");
            } else if (validKeywords.contains(token)) {
                // 发现布尔操作符或括号 (AND, OR, (, )) -> 直接添加
                builder.append(token);
                builder.append(" ");
            }
            // 任何其他 token (如 >、<、1、50000) 都会被忽略，从而修正了类型错误。
        }

        // 清理最终表达式并返回
        return builder.toString().replaceAll("\\s+", " ").trim();
    }

    // todo 将原子规则 (AtomConfig) 转换为针对 metricValue 列的 Spark Column 谓词。这是解决 UNRESOLVED_COLUMN 异常的关键修复。
    private Column toAtomicPredicate(AtomConfig atom, Column metricValueCol) {
        String operator = atom.getOp().toUpperCase();
        double value = 0.0;
        try {
            value = Double.parseDouble(String.valueOf(atom.getValue()));
        } catch (NumberFormatException e) {
            System.err.println("无法解析原子规则值: " + atom.getValue() + ". 忽略该规则。");
            return lit(false); // 如果值无效，该谓词总是返回 false
        }

        switch (operator) {
            case "EQ":
            case "=":
                return metricValueCol.equalTo(lit(value));
            case "NEQ":
            case "!=":
                return metricValueCol.notEqual(lit(value));
            case "GT":
            case ">":
                return metricValueCol.gt(lit(value));
            case "LT":
            case "<":
                return metricValueCol.lt(lit(value));
            case "GE":
            case ">=":
                return metricValueCol.geq(lit(value));
            case "LE":
            case "<=":
                return metricValueCol.leq(lit(value));
            default:
                throw new IllegalArgumentException("Unsupported operator in atomic rule: " + operator);
        }
    }

    // todo 自定义一个 toPredicate 函数来处理扁平化的条件
    private Column toPredicate(String field, String operator, String value) {
        Column column = col(field);
        try {
            switch (operator.toUpperCase()) {
                case "EQ":
                case "=":
                    return column.equalTo(lit(value));
                case "NEQ":
                case "!=":
                    return column.notEqual(lit(value));
                case "GT":
                case ">":
                    return column.gt(lit(Double.parseDouble(value)));
                case "LT":
                case "<":
                    return column.lt(lit(Double.parseDouble(value)));
                case "GE":
                case ">=":
                    return column.geq(lit(Double.parseDouble(value)));
                case "LE":
                case "<=":
                    return column.leq(lit(Double.parseDouble(value)));
                default:
                    throw new IllegalArgumentException("Unsupported operator: " + operator);
            }
        } catch (Exception e) {
            throw new IllegalArgumentException("无法将值 " + value + " 用于运算符 " + operator + "： " + e.getMessage());
        }
    }
}
