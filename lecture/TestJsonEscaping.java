public class TestJsonEscaping {
    public static void main(String[] args) {
        String ruleJson = "{\n" +
                "  \"ruleID\": \"t-001.\",\n" +
                "  \"taskID\": \"task-1\",\n" +
                "  \"ruleExpression\": \"C > 10000\",\n" +
                "  \"clickhouseUrl\": \"jdbc:clickhouse://8.154.40.206:8123/default\",\n" +
                "  \"clickhouseUser\": \"default\",\n" +
                "  \"clickhousePassword\": \"123456\",\n" +
                "  \"mySQLUrl\": \"jdbc:MySQL://43.249.207.228:3306/fraud_detection_simple\",\n" +
                "  \"mySQLUser\": \"root\",\n" +
                "  \"mySQLPassword\": \"qweasd\"\n" +
                "}";
        
        System.out.println("原始JSON:");
        System.out.println(ruleJson);
        
        // 应用转义逻辑
        String escapedJson = ruleJson.replace("\"", "\\\"").replace("\n", "").replace(" ", "");
        
        System.out.println("\n转义后的JSON:");
        System.out.println(escapedJson);
        
        System.out.println("\n命令行格式:");
        System.out.println("java -jar ./spark-task.jar \"" + escapedJson + "\"");
    }
}
