//package RunAPP;
//
//import org.apache.spark.sql.Dataset;
//import org.apache.spark.sql.Row;
//import org.apache.spark.sql.functions;
//
//import java.sql.Connection;
//import java.sql.DriverManager;
//import java.sql.PreparedStatement;
//import java.sql.Timestamp;
//import java.time.LocalDateTime;
//
//public class MySQLUpdater {
//    // MySQL JDBC 配置
//    private final String dbUrl;
//    private final String dbUser;
//    private final String dbPassword;
//
//    public MySQLUpdater(String dbUrl, String dbUser, String dbPassword) {
//        this.dbUrl = dbUrl;
//        this.dbUser = dbUser;
//        this.dbPassword = dbPassword;
//        // 确保加载了 MySQL 驱动
//        try {
//            Class.forName("com.mysql.cj.jdbc.Driver");
//        } catch (ClassNotFoundException e) {
//            System.err.println("错误：未找到 MySQL JDBC 驱动。请确保已添加 'mysql-connector-java' 依赖。");
//            throw new RuntimeException("MySQL JDBC Driver not found", e);
//        }
//    }
//
//    /**
//     * 计算欺诈结果 DataFrame 的统计数据，并更新 MySQL 任务表。
//     * * 假设 fraudResultsDF 包含一个名为 'amount' (double) 的列。
//     * results_count (欺诈结果记录数) = DataFrame 中的行数。
//     * transfer_count (本次任务分析的总交易笔数) = 这里的处理逻辑是：假设为 fraudResultsDF 的行数。
//     * total_amount (本次任务分析涉及的总金额) = 'amount' 列的总和。
//     *
//     * @param fraudResultsDF   包含欺诈检测结果的 DataFrame
//     * @param taskId           需要更新的任务ID
//     * @param amountColumnName 用于计算总金额的列名，默认为 "amount"
//     */
//    public void updateTaskMetricsAndStatus(Dataset<Row> fraudResultsDF, String taskId, String amountColumnName) {
//        System.out.println("✅ 开始计算 Spark 任务指标...");
//
//        // 1. 在 Spark 中计算指标 (使用聚合操作)
//        // 计算结果行数 (results_count) 和 总金额 (total_amount)
//        Row metrics;
//        try {
//            metrics = fraudResultsDF.agg(
//                    // 计算行数作为 results_count 和 transfer_count
//                    functions.count(functions.lit(1)).alias("results_count"),
//                    // 计算总金额
//                    functions.sum(amountColumnName).alias("total_amount")
//            ).first();
//        } catch (Exception e) {
//            System.err.println("错误：在 Spark 中计算指标失败。请检查列名是否正确。");
//            e.printStackTrace();
//            return;
//        }
//
//        // 提取计算结果
//        // Spark count() 返回 long
//        long resultsCount = metrics.getLong(0);
//        // Spark sum() 返回 Double 或 null，需要处理可能的空值
//        Double totalAmount = metrics.isNullAt(1) ? 0.0 : metrics.getDouble(1);
//
//        // 假设 transfer_count = results_count (即欺诈结果记录数)
//        long transferCount = resultsCount;
//
//        System.out.printf("指标计算完成：结果数=%d，总交易数=%d，总金额=%.2f\n",
//                resultsCount, transferCount, totalAmount);
//
//        // 2. 更新 MySQL 数据库
//        String sql = "UPDATE fraud_tasks SET " +
//                "status = ?, end_time = ?, progress = 1.00, " +
//                "result_count = ?, transfer_count = ?, total_amount = ? " +
//                "WHERE id = ?";
//
//        try (Connection conn = DriverManager.getConnection(dbUrl, dbUser, dbPassword);
//             PreparedStatement stmt = conn.prepareStatement(sql)) {
//
//            // 设置参数
//            stmt.setString(1, "COMPLETED"); // status
//            stmt.setTimestamp(2, Timestamp.valueOf(LocalDateTime.now())); // end_time
//            stmt.setLong(3, resultsCount);    // result_count
//            stmt.setLong(4, transferCount);   // transfer_count
//            stmt.setDouble(5, totalAmount);   // total_amount
//            stmt.setString(6, taskId);        // id (WHERE 条件)
//
//            int rowsAffected = stmt.executeUpdate();
//
//            if (rowsAffected > 0) {
//                System.out.println("MySQL 任务表更新成功！Task ID: " + taskId);
//            } else {
//                System.out.println("MySQL 任务表更新失败：未找到 Task ID: " + taskId + " 对应的记录。");
//            }
//
//        } catch (Exception e) {
//            System.err.println("错误：更新 MySQL 任务表时发生 JDBC 异常。");
//            e.printStackTrace();
//        }
//    }
//}
