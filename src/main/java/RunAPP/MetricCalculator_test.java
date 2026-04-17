//package RunAPP;
//
//import Config.MetricConfig;
//import org.apache.spark.sql.*;
//
//import static org.apache.spark.sql.functions.*;
//
////todo 按指标定义计算每个账户的指标值
////      登录：基于 login_events；
////      出账 或 入账 或 累计金额：基于 transfer_events（按金额阈值过滤）。
//public class MetricCalculator_test {
//
//    //todo 返回：Dataset(account_id, <code>)，列名为指标code，值为 double
//    public static Dataset<Row> compute(SparkSession spark, MetricConfig metricConfig, Dataset<Row> login, Dataset<Row> transfer){
//        String code = metricConfig.getCode();
//
//        // -------------------------------
//        // todo 1. 时间窗口计算，确定分析数据的时间范围，全部转换为分钟
//        // -------------------------------
//        long minutes = 0;
//        long x = Integer.parseInt(metricConfig.getTime_value());
//        // 先判断 time_value 是否为空，如果为空，也需要特殊处理
//        if (!metricConfig.getTime_value().isEmpty()) {
//            x = Integer.parseInt(metricConfig.getTime_value());
//        } else {
//            // 如果 time_value 为空，可以直接将 minutes 设为特殊值
//            minutes = -1;
//        }
//        if (metricConfig.getTime_unit().equals("minutes") ) {
//            minutes = x;
//        }else if(metricConfig.getTime_unit().equals("days") ){
//            minutes = x * 24 * 60;
//        }else if(metricConfig.getTime_unit().equals("hours") ){
//            minutes = x * 60;
//        }else if(metricConfig.getTime_unit().isEmpty()){
//            // 如果 time_unit 为空，可以直接将 minutes 设为特殊值
//            minutes = -1;
//        }
//        //用当前的系统时间减去这个时间间隔，得到 startTime，就是找这个时间之后的数据
//        Column startTime = expr("current_timestamp()").minus(expr(String.format("INTERVAL %d MINUTES", minutes)));
//
//        //todo 测试
//        System.out.println("测试code: " + code + " ---");
//        System.out.println("测试时间窗口：" + startTime + " ---");
//
//        // -------------------------------
//        // todo 2+3. 根据 control 选择数据源,根据指标类型选择和过滤原始数据，最后得到一个符合所有条件的的临时数据集：base，并且根据 granularity 选择分组 key
//        // -------------------------------
//        Dataset<Row> base;
//        Column groupKey;
//
//        //先看是登录还是转账
//        // 使用一个更灵活的判断方式，将登录操作细分为登录成功和登录失败
//        if ("Login_success".equals(metricConfig.getControl())) {
//            // 登录成功事件：使用 login 表，并统一账号列名
//            Dataset<Row> unifiedLogin = login.withColumnRenamed("account_id", "account_id");
//
//            // 过滤成功登录和时间窗
//            base = unifiedLogin
//                    .filter(col("is_success").equalTo(lit(1)))
//                    .filter(col("login_time").geq(startTime));
//            // 根据 granularity 选择分组 key
//            switch (metricConfig.getGranularity()) {
//                case "Account":
//                    groupKey = col("account_id");
//                    break;
//                case "Device":
//                    groupKey = col("device");
//                    break;
//                case "IP":
//                    groupKey = col("login_ip");
//                    break;
//                default:
//                    throw new IllegalArgumentException("不支持的粒度: " + metricConfig.getGranularity());
//            }
//        } else if ("Login_default".equals(metricConfig.getControl())) {
//            // 登录失败事件：使用 login 表，并统一账号列名
//            Dataset<Row> unifiedLogin = login.withColumnRenamed("account_id", "account_id");
//
//            // 过滤失败登录和时间窗
//            base = unifiedLogin
//                    .filter(col("is_success").equalTo(lit(0)))
//                    .filter(col("login_time").geq(startTime));
//            // 根据 granularity 选择分组 key
//            switch (metricConfig.getGranularity()) {
//                case "Account":
//                    groupKey = col("account_id");
//                    break;
//                case "Device":
//                    groupKey = col("device");
//                    break;
//                case "IP":
//                    groupKey = col("login_ip");
//                    break;
//                default:
//                    throw new IllegalArgumentException("不支持的粒度: " + metricConfig.getGranularity());
//            }
//        } else {
//            // 转账事件（出账/入账/累计金额）：使用 transfer 表，并统一账号列名
//            Dataset<Row> unifiedTransfer;
//            if ("Withdraw".equals(metricConfig.getControl())) {
//                unifiedTransfer = transfer.withColumnRenamed("payer_account_id", "account_id");
//            } else if ("Deposit".equals(metricConfig.getControl())) {
//                unifiedTransfer = transfer.withColumnRenamed("payee_account_id", "account_id");
//            } else {
//                // 如果不是出账或入账，但又使用了transfer表，这里假设其账号列就是payer_account_id
//                unifiedTransfer = transfer.withColumnRenamed("payer_account_id", "account_id");
//            }
//            // 根据时间先过滤，并根据阈值过滤金额
//            base = unifiedTransfer.filter(col("transfer_time").geq(startTime));
//            if(metricConfig.getAmount() != null){
//                base = base.filter(col("transfer_amount").geq(lit(metricConfig.getAmount())));
//            }
//
//            // 转账事件的分组粒度只有“账号”
//            if ("Account".equals(metricConfig.getGranularity())) {
//                groupKey = col("account_id");
//            } else {
//                throw new IllegalArgumentException("转账事件不支持的粒度: " + metricConfig.getGranularity());
//            }
//        }
//
//
//
//
////        // -------------------------------
////        // todo 2. 根据 control 选择数据源,根据指标类型选择和过滤原始数据，最后得到一个符合所有条件的的临时数据集：base
////        // -------------------------------
////        Dataset<Row> base;
////        //先看是登录还是转账
////        if("登录".equals(metricConfig.getControl())){
////            //登录事件：使用login表，过滤成功登录，时间窗
////            base = login
////                    .filter(col("is_success").equalTo(lit(1)))  //先过滤出登录成功的
////                    .filter(col("login_time").geq(startTime))   //再过滤出登录时间符合的
////                    .select(col("account_id").alias("account_id"),col("login_time"),col("device"));
////        }else{
////            // 转账事件（出账/入账/累计金额）：使用transfer表，按阈值过滤金额
////            Dataset<Row> trans = transfer.filter(col("transfer_time").geq(startTime));  //根据时间先过滤
////            //如果设置了阈值，就先过滤阈值
////            if(metricConfig.getAmount() != null){
////                trans = trans.filter(col("transfer_amount").geq(lit(metricConfig.getAmount())));
////            }
////            //根据 control 去判断事件的主体
////            if("出账".equals(metricConfig.getControl())){
////                //将付款方作为account_id
////                base = trans.select(col("payer_account_id").alias("account_id"),col("transfer_time"),col("transfer_amount"));
////            }else if("入账".equals(metricConfig.getControl())){
////                //将收款方作为account_id
////                base = trans.select(col("payee_account_id").alias("account_id"),col("transfer_time"),col("transfer_amount"));
////            }else if("累计金额".equals(metricConfig.getControl())){
////                //将付款方作为account_id
////                base = trans.select(col("payer_account_id").alias("account_id"),col("transfer_time"),col("transfer_amount"));
////            }else{
////                throw new IllegalStateException("不支持的control："+metricConfig.getControl());
////            }
////        }
////        System.out.println("最终的base测试：" + base.count());
////        base.show();
////
////        // -------------------------------
////        // todo 3. 根据 granularity 选择分组 key
////        // -------------------------------
////        Column groupKey;
////        switch (metricConfig.getGranularity()) {
////            case "账号":
////                if ("登录".equals(metricConfig.getControl())) {
////                    groupKey = col("account_id");
////                } else {
////                    if ("出账".equals(metricConfig.getControl())) {
////                        groupKey = col("payer_account_id");
////                    } else if ("入账".equals(metricConfig.getControl())) {
////                        groupKey = col("payee_account_id");
////                    } else {
////                        throw new IllegalStateException("不支持的control：" + metricConfig.getControl());
////                    }
////                }
////                break;
////            case "设备":
////                groupKey = col("device");
////                break;
////            case "IP地址":
////                groupKey = col("login_ip");
////                break;
//////            case "客户":
//////                //需要事件表里有 customer_id 字段
//////                groupKey = col("customer_id");
//////                break;
////            default:
////                throw new IllegalArgumentException("不支持的粒度: " + metricConfig.getGranularity());
////        }
//
//        // -------------------------------
//        // todo 4. 聚合输出：确定如何计算
//        // -------------------------------
//        String out = metricConfig.getOutputType() == null ? "" : metricConfig.getOutputType().toLowerCase();
//        Column agg;
//        switch (out) {
//            case "count": agg = count(lit(1)).cast("double"); break;
//            case "sum":   agg = sum(col("transfer_amount")).cast("double"); break;
//            case "avg":   agg = avg( when(col("transfer_amount").isNotNull(), col("transfer_amount")).otherwise(lit(null)) ).cast("double"); break;
//            case "max":   agg = max( when(col("transfer_amount").isNotNull(), col("transfer_amount")).otherwise(lit(null)) ).cast("double"); break;
//            case "min":   agg = min( when(col("transfer_amount").isNotNull(), col("transfer_amount")).otherwise(lit(null)) ).cast("double"); break;
//            case "value": agg = col("transfer_amount"); break;
//            default: throw new IllegalArgumentException("不支持的 outputType: "+metricConfig.getOutputType());
//        }
//
//        //todo 执行计算：分组和聚合
//        //按照account_id进行分组，所有属于同一个账户的会被分到一起
//        //对每一个分组，应用上一步定义的 agg 聚合函数进行计算
//        //alias(code)：将计算出的结果列重命名为指标的 code，比如 login_count_7d
//
//        //todo 测试
//        Dataset<Row> result = base.groupBy(groupKey).agg(agg.alias(code));
//        System.out.println("--- DEBUG: Final aggregated result for code: " + code + " ---");
//        System.out.println("--- DEBUG: Final result row count: " + result.count());
//        result.show();
//
//        return  result.select(groupKey.alias("account_id"),col(code));
//    }
//}
