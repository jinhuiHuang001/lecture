package com.example.fraud.service;

import com.example.fraud.dto.FraudDetectionRequest;
import com.example.fraud.dto.FraudDetectionResult;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStreamReader;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Service
public class SparkTaskService {

    @Value("${spark.jar.path:./spark-task.jar}")
    private String sparkJarPath;

    @Value("${spark.home:C:/spark/spark-3.5.0-bin-hadoop3}")
    private String sparkHome;

    @Value("${spark.clickhouse.url}")
    private String sparkClickhouseUrl;

    @Value("${spark.clickhouse.user}")
    private String sparkClickhouseUser;

    @Value("${spark.clickhouse.password}")
    private String sparkClickhousePassword;

    @Value("${spark.mysql.url}")
    private String sparkMysqlUrl;

    @Value("${spark.mysql.user}")
    private String sparkMysqlUser;

    @Value("${spark.mysql.password}")
    private String sparkMysqlPassword;

    private final ExecutorService executorService = Executors.newCachedThreadPool();
    private final ConcurrentHashMap<String, Process> runningTasks = new ConcurrentHashMap<>();

    /**
     * 异步执行欺诈检测任务
     */
    @Async
    public CompletableFuture<FraudDetectionResult> detectFraud(FraudDetectionRequest request) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                // 构建规则JSON
                String ruleJson = buildRuleJson(request);

                // 将JSON压缩为一行，不进行额外的转义（ProcessBuilder会自动处理）
                String escapedJson = ruleJson.replace("\n", "").replace(" ", "");

                // 执行Spark任务
                String sparkJars = sparkHome + "/jars/*";
                // 尝试多个可能的驱动路径
                String clickhouseDriver = findDriverJar(sparkHome + "/jars", "clickhouse");
                String mysqlDriver = findDriverJar(sparkHome + "/jars", "mysql");
                String classpath = sparkJarPath + ":" + sparkJars;

                if (clickhouseDriver != null) {
                    classpath += ":" + clickhouseDriver;
                }
                if (mysqlDriver != null) {
                    classpath += ":" + mysqlDriver;
                }

                ProcessBuilder pb = new ProcessBuilder(
                        "java", "-cp", classpath, "RunAPP.Main", escapedJson);

                // 设置环境变量
                pb.environment().put("SPARK_HOME", sparkHome);
                pb.environment().put("HADOOP_HOME", sparkHome);

                System.out.println("执行Spark JAR命令:");
                System.out.println("java -cp " + classpath + " RunAPP.Main \"" + escapedJson + "\"");
                System.out.println("SPARK_HOME: " + sparkHome);
                System.out.println("原始JSON: " + ruleJson);
                System.out.println("转义后JSON: " + escapedJson);

                Process process = pb.start();

                // 保存任务进程
                runningTasks.put(request.getTaskId(), process);

                // 读取输出
                String output = readProcessOutput(process);
                String error = readProcessError(process);

                int exitCode = process.waitFor();

                if (exitCode == 0) {
                    return parseFraudDetectionResult(output, request);
                } else {
                    System.err.println("欺诈检测失败，错误信息: " + error);
                    throw new RuntimeException("欺诈检测任务执行失败");
                }

            } catch (Exception e) {
                System.err.println("执行欺诈检测任务时发生异常: " + e.getMessage());
                e.printStackTrace();
                throw new RuntimeException("欺诈检测服务异常", e);
            }
        }, executorService);
    }

    /**
     * 启动Spark任务（保持向后兼容）
     */
    public CompletableFuture<String> startSparkTask(String taskId, String ruleId, String ruleExpression) {
        FraudDetectionRequest request = new FraudDetectionRequest(
                ruleId, taskId, ruleExpression,
                sparkClickhouseUrl, sparkClickhouseUser, sparkClickhousePassword,
                sparkMysqlUrl, sparkMysqlUser, sparkMysqlPassword);

        return detectFraud(request).thenApply(result -> {
            if ("SUCCESS".equals(result.getStatus())) {
                return "任务启动成功";
            } else {
                throw new RuntimeException("任务启动失败: " + result.getMessage());
            }
        });
    }

    /**
     * 停止Spark任务
     */
    public boolean stopSparkTask(String taskId) {
        Process process = runningTasks.get(taskId);
        if (process != null && process.isAlive()) {
            process.destroy();
            runningTasks.remove(taskId);
            System.out.println("Spark任务已停止，TaskID: " + taskId);
            return true;
        }
        return false;
    }

    /**
     * 检查任务是否正在运行
     */
    public boolean isTaskRunning(String taskId) {
        Process process = runningTasks.get(taskId);
        return process != null && process.isAlive();
    }

    /**
     * 构建规则JSON
     */
    private String buildRuleJson(FraudDetectionRequest request) {
        String ruleJson = String.format(
                "{\n" +
                        "  \"ruleID\": \"%s\",\n" +
                        "  \"taskID\": \"%s\",\n" +
                        "  \"ruleExpression\": \"%s\",\n" +
                        "  \"clickhouseUrl\": \"%s\",\n" +
                        "  \"clickhouseUser\": \"%s\",\n" +
                        "  \"clickhousePassword\": \"%s\",\n" +
                        "  \"mySQLUrl\": \"%s\",\n" +
                        "  \"mySQLUser\": \"%s\",\n" +
                        "  \"mySQLPassword\": \"%s\"\n" +
                        "}",
                request.getRuleId(),
                request.getTaskId(),
                request.getRuleExpression(),
                request.getClickhouseUrl(),
                request.getClickhouseUser(),
                request.getClickhousePassword(),
                request.getMysqlUrl(),
                request.getMysqlUser(),
                request.getMysqlPassword());

        System.out.println("生成的ruleJson参数:");
        System.out.println(ruleJson);

        return ruleJson;
    }

    /**
     * 读取进程输出
     */
    private String readProcessOutput(Process process) throws IOException {
        StringBuilder output = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(process.getInputStream()))) {
            String line;
            while ((line = reader.readLine()) != null) {
                output.append(line).append("\n");
                System.out.println("Spark输出: " + line);
            }
        }
        return output.toString();
    }

    /**
     * 读取进程错误输出
     */
    private String readProcessError(Process process) throws IOException {
        StringBuilder error = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(process.getErrorStream()))) {
            String line;
            while ((line = reader.readLine()) != null) {
                error.append(line).append("\n");
                System.err.println("Spark错误: " + line);
            }
        }
        return error.toString();
    }

    /**
     * 解析欺诈检测结果
     */
    private FraudDetectionResult parseFraudDetectionResult(String output, FraudDetectionRequest request) {
        FraudDetectionResult result = new FraudDetectionResult(
                request.getTaskId(),
                request.getRuleId(),
                "SUCCESS",
                "欺诈检测任务执行成功");

        result.setEndTime(LocalDateTime.now());

        // 解析输出内容
        List<String> outputLines = new ArrayList<>();
        String[] lines = output.split("\n");
        for (String line : lines) {
            if (!line.trim().isEmpty()) {
                outputLines.add(line);
            }
        }
        result.setOutput(outputLines);

        // 尝试从输出中提取统计信息
        for (String line : outputLines) {
            if (line.contains("总笔数")) {
                try {
                    String[] parts = line.split("=");
                    if (parts.length > 1) {
                        result.setTotalRecords(Integer.parseInt(parts[1].trim()));
                    }
                } catch (NumberFormatException e) {
                    // 忽略解析错误
                }
            }
        }

        return result;
    }

    /**
     * 查找驱动JAR文件
     */
    private String findDriverJar(String jarsDir, String driverType) {
        File dir = new File(jarsDir);
        if (!dir.exists() || !dir.isDirectory()) {
            System.err.println("JAR目录不存在: " + jarsDir);
            return null;
        }

        File[] files = dir
                .listFiles((d, name) -> name.toLowerCase().contains(driverType.toLowerCase()) && name.endsWith(".jar"));

        if (files != null && files.length > 0) {
            String foundJar = files[0].getAbsolutePath();
            System.out.println("找到" + driverType + "驱动: " + foundJar);
            return foundJar;
        } else {
            System.err.println("未找到" + driverType + "驱动JAR文件在目录: " + jarsDir);
            return null;
        }
    }

}
