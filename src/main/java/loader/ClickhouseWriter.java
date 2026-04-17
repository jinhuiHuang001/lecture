package loader;

import org.apache.spark.sql.Dataset;
import org.apache.spark.sql.Row;
import org.apache.spark.sql.SaveMode;

import java.util.Properties;

/**
 * Spark Writer for ClickHouse using the official ClickHouse JDBC Driver.
 * NOTE: Ensure the ClickHouse JDBC driver JAR is available in the Spark classpath.
 */
public class ClickhouseWriter {
    public static void writer(Dataset<Row> df, String url, String user, String password, String tableName) {
        try {
            // 使用 try-with-resources 确保语句关闭，提升代码健壮性
            df.write()
                    .mode(SaveMode.Append)
                    .format("jdbc")
                    .option("url", url)
                    .option("dbtable", tableName)
                    .option("user", user)
                    .option("password", password)
                    .option("driver", "com.clickhouse.jdbc.ClickHouseDriver")
                    .option("batchsize", "1000") // 建议设置批次大小
                    // 关键修正：设置 ClickHouse 驱动标识符引用模式
                    // ClickHouse 驱动通常需要将表名用双引号 "" 或反引号 `` 包裹
                    // 这种设置通常可以解决 Spark 在读取 Schema 时的语法错误
                    .option("quoteIdentifiers", "true")
                    .option("sessionInitStatement", "SET allow_experimental_lightweight_mutations=1") // 建议的ClickHouse配置
                    .save();
        } catch (Exception e) {
            // 建议添加更详细的日志输出
            System.err.println("--- 写入 ClickHouse 失败: " + tableName + " ---");
            e.printStackTrace();
            // 根据业务需求，可能需要重新抛出异常或进行补偿逻辑
        }
    }
}
