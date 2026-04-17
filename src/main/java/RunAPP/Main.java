package RunAPP;

import Util.SparkSessionBuilder;
import org.apache.spark.sql.Dataset;
import org.apache.spark.sql.Row;
import org.apache.spark.sql.SparkSession;

//todo spark-submit程序的入口
public class Main {

    public static void main(String[] args) throws Exception {

        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            Class.forName("com.clickhouse.jdbc.ClickHouseDriver");
            System.out.println("JDBC 驱动加载成功");
        } catch (ClassNotFoundException e) {
            e.printStackTrace();
            throw new RuntimeException("JDBC Driver 加载失败", e);
        }

        // 检查命令行参数
        if (args.length == 0) {
            System.err.println("使用方法: java -jar fraud-detection.jar <ruleJson>");
            System.err.println("或者: java -jar fraud-detection.jar <ruleJsonFile>");
            System.err.println("");
            System.err.println("示例1 - 直接传入JSON字符串:");
            System.err.println(
                    "java -jar fraud-detection.jar '{\"ruleID\":\"t-001\",\"taskID\":\"task-1\",\"ruleExpression\":\"C > 10000\",\"clickhouseUrl\":\"jdbc:clickhouse://localhost:8123/default\",\"clickhouseUser\":\"default\",\"clickhousePassword\":\"123456\",\"mySQLUrl\":\"jdbc:mysql://localhost:3306/fraud_detection\",\"mySQLUser\":\"root\",\"mySQLPassword\":\"password\"}'");
            System.err.println("");
            System.err.println("示例2 - 从文件读取JSON:");
            System.err.println("java -jar fraud-detection.jar rule-config.json");
            System.exit(1);
        }

        String ruleJson = args[0];

        // 检查是否是文件路径
        if (ruleJson.endsWith(".json")) {
            try {
                ruleJson = new String(java.nio.file.Files.readAllBytes(java.nio.file.Paths.get(ruleJson)), "UTF-8");
                System.out.println("从文件读取配置: " + args[0]);
            } catch (Exception e) {
                System.err.println("读取配置文件失败: " + e.getMessage());
                System.exit(1);
            }
        }

        SparkSession spark = SparkSessionBuilder.build("Fraud-Demo");
        try {
            System.out.println("开始执行欺诈检测任务...");
            System.out.println("规则配置: " + ruleJson);

            Dataset<Row> res = new FraudDetectionJob(spark).run(ruleJson);
            res.show(false);

            System.out.println("欺诈检测任务执行完成！");
        } catch (Exception e) {
            System.err.println("执行欺诈检测任务时发生错误: " + e.getMessage());
            e.printStackTrace();
            System.exit(1);
        } finally {
            spark.stop();
        }
    }
}