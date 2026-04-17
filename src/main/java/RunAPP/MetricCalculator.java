package RunAPP;

import Config.MetricConfig;
import org.apache.spark.sql.*;

import java.util.AbstractMap;
import java.util.Map;

import static org.apache.spark.sql.functions.*;

//todo 按指标定义计算每个账户的指标值
//      登录：基于 login_events；
//      出账 或 入账 或 累计金额：基于 transfer_events（按金额阈值过滤）。
public class MetricCalculator {

    //todo 返回：Dataset(account_id, <code>)，列名为指标code，值为 double
    public static Dataset<Row> compute(SparkSession spark, MetricConfig metricConfig, Dataset<Row> login, Dataset<Row> transfer, Dataset<Row> fraudResultsDf) {
        String code = metricConfig.getCode();

        // -------------------------------
        // 1. 全局时间窗口计算
        // -------------------------------
        long globalWindowMinutes = 0;
        if (metricConfig.getLookback_value() != 0 && metricConfig.getLookback_unit() != null) {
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

        // -------------------------------
        // 2. 根据类型分发到不同的处理逻辑
        // -------------------------------
        switch (metricConfig.getType().toLowerCase()) {
            case "periodic":
                // 周期性指标处理
                Dataset<Row> eventDf;
                String subjectIdColName = "";
                String timestampColName = "";

                // 根据 targetEvent 决定数据源和时间戳列
                if (metricConfig.getTargetEvent().toLowerCase().startsWith("login")) {
                    eventDf = login;
                    timestampColName = "login_time";
                } else if (metricConfig.getTargetEvent().toLowerCase().startsWith("transfer")) {
                    eventDf = transfer;
                    timestampColName = "transfer_time";
                } else {
                    throw new IllegalArgumentException("不支持的事件类型: " + metricConfig.getTargetEvent());
                }

                // 应用全局时间窗口过滤
                if (globalWindowMinutes > 0) {
                    Column startTime = expr("current_timestamp()").minus(expr(String.format("INTERVAL %d MINUTES", globalWindowMinutes)));
                    eventDf = eventDf.filter(col(timestampColName).geq(startTime));
                }

                // 根据 subjectType 确定分组列名
                if ("account".equals(metricConfig.getSubjectType())) {
                    if ("outgoing".equals(metricConfig.getTargetEvent())) {
                        subjectIdColName = "payer_account_id";
                    } else if ("incoming".equals(metricConfig.getTargetEvent())) {
                        subjectIdColName = "payee_account_id";
                    } else {
                        subjectIdColName = "account_id";
                    }
                } else if ("device".equals(metricConfig.getSubjectType())) {
                    subjectIdColName = "device";
                } else if ("ip".equals(metricConfig.getSubjectType())) {
                    if ("login".equals(metricConfig.getTargetEvent())) {
                        subjectIdColName = "login_ip";
                    } else {
                        subjectIdColName = "transfer_ip";
                    }
                } else {
                    throw new IllegalArgumentException("不支持的主体类型: " + metricConfig.getSubjectType());
                }

                // 根据聚合方法选择相应的聚合函数
                Column aggExpr;
                switch (metricConfig.getMethod().toLowerCase()) {
                    case "count":
                        aggExpr = count(lit(1)).alias("metric_value");
                        break;
                    case "sum":
                        aggExpr = sum(col(metricConfig.getTargetConditions_field())).alias("metric_value");
                        break;
                    case "avg":
                        aggExpr = avg(col(metricConfig.getTargetConditions_field())).alias("metric_value");
                        break;
                    default:
                        throw new IllegalArgumentException("不支持的聚合方法: " + metricConfig.getMethod());
                }

                // 执行分组聚合，并返回结果
                Dataset<Row> resultDf = eventDf.groupBy(subjectIdColName).agg(aggExpr);
                return resultDf.withColumnRenamed(subjectIdColName, "account_id");

            case "event_driven":
                // 事件驱动型指标处理
                // 从通用方法获取触发和目标事件数据集
                long relativeWindowMinutes = 0;
                if (metricConfig.getTriggerWindow_unit() != null && metricConfig.getTriggerWindow_value() != 0 ) {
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

                Map.Entry<Dataset<Row>, String> triggerEntry = getEventDataset(spark, metricConfig.getTrigger_event(), login, transfer, fraudResultsDf);
                Map.Entry<Dataset<Row>, String> targetEntry = getEventDataset(spark, metricConfig.getTargetEvent(), login, transfer, fraudResultsDf);

                Dataset<Row> triggerEventsDf = triggerEntry.getKey();
                Dataset<Row> targetEventsDf = targetEntry.getKey();
                String triggerJoinKey = triggerEntry.getValue();
                String targetJoinKey = targetEntry.getValue();

                if (!triggerJoinKey.equals(targetJoinKey)) {
                    throw new IllegalArgumentException("触发事件和目标事件的联接键不匹配: " + triggerJoinKey + " != " + targetJoinKey);
                }

                if (globalWindowMinutes > 0) {
                    Column globalStartTime = expr("current_timestamp()").minus(expr(String.format("INTERVAL %d MINUTES", globalWindowMinutes)));
                    triggerEventsDf = triggerEventsDf.filter(col("time").geq(globalStartTime));
                    targetEventsDf = targetEventsDf.filter(col("time").geq(globalStartTime));
                }

                Dataset<Row> joinedDf = triggerEventsDf.join(targetEventsDf, triggerJoinKey);

                Column timeDiff = unix_timestamp(col("target_time")).minus(unix_timestamp(col("trigger_time")));
                joinedDf = joinedDf.filter(timeDiff.geq(lit(0)).and(timeDiff.leq(lit(relativeWindowMinutes * 60))));

                Column aggExpr1;
                switch (metricConfig.getMethod().toLowerCase()) {
                    case "count":
                        aggExpr1 = count("*").alias("metric_value");
                        break;
                    case "sum":
                        String fieldToSum = metricConfig.getTargetConditions_field();
                        if (fieldToSum == null || fieldToSum.isEmpty()) {
                            throw new IllegalArgumentException("Sum聚合方法需要指定targetField");
                        }
                        aggExpr1 = sum(col(fieldToSum)).alias("metric_value");
                        break;
                    default:
                        throw new IllegalArgumentException("不支持的聚合方法: " + metricConfig.getMethod());
                }

                Dataset<Row> resultDf1 = joinedDf.groupBy(triggerJoinKey).agg(aggExpr1);
                return resultDf1.withColumnRenamed(triggerJoinKey, "account_id");
            default:
                throw new IllegalArgumentException("不支持的指标类型: " + metricConfig.getType());
        }
    }

    private static Map.Entry<Dataset<Row>, String> getEventDataset(SparkSession spark, String event, Dataset<Row> login, Dataset<Row> transfer, Dataset<Row> fraudResultsDf) {
        switch (event.toLowerCase()) {
            case "login":
                return new AbstractMap.SimpleEntry<>(login, "account_id");
            case "transfer":
                return new AbstractMap.SimpleEntry<>(transfer, "payer_account_id"); // 假设通用key
            default:
                throw new IllegalArgumentException("不支持的事件类型: " + event);
        }
    }
}
