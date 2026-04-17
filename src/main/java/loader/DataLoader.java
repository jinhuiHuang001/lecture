package loader;

import org.apache.spark.sql.Dataset;
import org.apache.spark.sql.Row;
import org.apache.spark.sql.SparkSession;
import org.apache.spark.sql.functions;


import static org.apache.spark.sql.functions.*;


//todo 通用数据加载器：从 ClickHouse 加载数据

public class DataLoader {

    //    private static final String jdbcUrl="jdbc:clickhouse://node3.itcast.cn:8123/default";
    //    private static final String username="default";
    //    private static final String password="";
    //todo 登录表的加载
    public static Dataset<Row> loadLogin (SparkSession spark, String url, String user, String pass ) {
        // 读取 login_events，先把时间字段转成字符串
        String loginEventsQuery = "(SELECT login_id, account_id, device , toString(login_time) AS login_time_str, login_ip, is_success FROM login_events) AS login_events";
        Dataset<Row> LoginEventsRaw = spark.read()
                .format("jdbc")
                .option("url", url)
                .option("dbtable", loginEventsQuery)
                .option("user", user)
                .option("password", pass)
                .load();
        // 把字符串时间转成 timestamp 类型
        return LoginEventsRaw
                .withColumn("login_time", functions.to_timestamp(col("login_time_str"), "yyyy-MM-dd HH:mm:ss"))
                .drop("login_time_str");
    }

    //todo 转帐表的加载
    public static Dataset<Row> loadTransfer(SparkSession spark,String url, String user, String pass){
        // 读取 transfer_events，同理转换时间字段
        String transferEventsQuery = "(SELECT transfer_id, payer_account_id, payee_account_id, amount, toString(transfer_time) AS transfer_time_str, transfer_ip FROM transfer_events) AS transfer_events";
        Dataset<Row> transferEventsRaw = spark.read()
                .format("jdbc")
                .option("url", url)
                .option("dbtable", transferEventsQuery)
                .option("user", user)
                .option("password", pass)
                .load();
        // 把字符串时间转成 timestamp 类型
        return transferEventsRaw
                .withColumn("transfer_time", functions.to_timestamp(col("transfer_time_str"), "yyyy-MM-dd HH:mm:ss"))
                .drop("transfer_time_str");
    }

    //todo 修复 ARRAY 问题的通用方法: 允许用户通过完整的 SQL 查询字符串精确指定要读取的列。
    //传入 SELECT 查询语句，避免 Spark 自动推断包含 ARRAY/Map 等复杂类型的列。
    //fullQuery 完整的 SQL 查询 (e.g., "SELECT account_id, metric_a FROM my_metrics_table")
    public static Dataset<Row> readCustomQuery(SparkSession spark, String url, String user, String pass, String fullQuery, String driver) {
        if (fullQuery == null || fullQuery.trim().isEmpty()) {
            System.err.println("错误: SQL 查询不能为空。");
            return spark.emptyDataFrame();
        }

        String dbtable;
        String sql = fullQuery.trim().toLowerCase();

        // 如果是以 "select" 开头，就是查询，需要包子查询
        if (sql.startsWith("select")) {
            dbtable = "(" + fullQuery + ") AS custom_query";
        } else {
            // 否则就是表名，直接用
            dbtable = fullQuery.trim();
        }

        System.out.println("--- 从 JDBC 读取数据, 使用 dbtable: " + dbtable + " ---");

        try {
            Dataset<Row> df = spark.read()
                    .format("jdbc")
                    .option("url", url)
                    .option("dbtable", dbtable)
                    .option("user", user)
                    .option("password", pass)
                    .option("driver", driver)  // 可以传 ClickHouseDriver 或 MySQLDriver
                    .load();
            System.out.println("数据读取成功。");
            return df;
        } catch (Exception e) {
            System.err.println("从 JDBC 读取数据失败: " + e.getMessage());
            e.printStackTrace();
            return spark.emptyDataFrame();
        }
    }
}
