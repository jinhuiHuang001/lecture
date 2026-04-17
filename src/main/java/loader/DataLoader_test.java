//package loader;
//
//import Config.RuleConfig;
//import org.apache.spark.sql.Dataset;
//import org.apache.spark.sql.Row;
//import org.apache.spark.sql.SparkSession;
//import org.apache.spark.sql.functions;
//
//import static org.apache.spark.sql.functions.col;
//
////todo 对数据表的加载
//public class DataLoader_test {
////    private static final String jdbcUrl="jdbc:clickhouse://node3.itcast.cn:8123/default";
////    private static final String username="default";
////    private static final String password="";
//    //todo 登陆表的加载
//    public static Dataset<Row> loadLogin (SparkSession spark, RuleConfig config ) {
//        // 读取 login_events，先把时间字段转成字符串
//        String loginEventsQuery = "(SELECT login_id, account_id, device , toString(login_time) AS login_time_str, login_ip, is_success FROM login_events) AS login_events";
//        Dataset<Row> LoginEventsRaw = spark.read()
//                .format("jdbc")
//                .option("url", config.getClickhouseUrl())
//                .option("dbtable", loginEventsQuery)
//                .option("user", config.getClickhouseUser())
//                .option("password", config.getClickhousePassword())
//                //读取配置
////                .option("numPartitions",config.getNumPartitions())
////                .option("fetchSize", config.getFetchSize())
//                .load();
//        // 把字符串时间转成 timestamp 类型
//        return LoginEventsRaw
//                .withColumn("login_time", functions.to_timestamp(col("login_time_str"), "yyyy-MM-dd HH:mm:ss"))
//                .drop("login_time_str");
//    }
//
//    //todo 转帐表的加载
//    public static Dataset<Row> loadTransfer(SparkSession spark,RuleConfig config){
//        // 读取 transfer_events，同理转换时间字段
//        String transferEventsQuery = "(SELECT transfer_id, payer_account_id, payee_account_id, transfer_amount, toString(transfer_time) AS transfer_time_str FROM transfer_events) AS transfer_events";
//        Dataset<Row> transferEventsRaw = spark.read()
//                .format("jdbc")
//                .option("url", config.getClickhouseUrl())
//                .option("dbtable", transferEventsQuery)
//                .option("user", config.getClickhouseUser())
//                .option("password", config.getClickhousePassword())
//                .load();
//        // 把字符串时间转成 timestamp 类型
//        return transferEventsRaw
//                .withColumn("transfer_time", functions.to_timestamp(col("transfer_time_str"), "yyyy-MM-dd HH:mm:ss"))
//                .drop("transfer_time_str");
//    }
//
//    //todo 指标配置表
//
//
//    //todo 规则配置表
//
//}
