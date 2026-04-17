package repo;

import Config.MetricConfig;
import org.apache.spark.sql.Dataset;
import org.apache.spark.sql.Row;
import org.apache.spark.sql.SparkSession;

import static org.apache.spark.sql.functions.*;

//todo 从指标定义表查单个指标的配置
//         根据传入的指标 code，去数据库的 fraud_indicators 表里查询对应的配置，并将这些配置信息封装成一个 MetricConfig Java 对象返回。
public class MetricRepo {
    public static MetricConfig loadMetricConfig(SparkSession spark, String url, String user, String pass, String code ) {
        //todo 读取和过滤数据
        Dataset<Row> df = spark.read()
                .format("jdbc")
                .option("url", url)
                .option("dbtable","fraud_indicators")
                .option("user",user)
                .option("password",pass)
                .load()
                /// 在整个 MetricEvents 表中进行筛选，只保留 code 列的值与传入的 code 参数相等的那些行
                .filter(col("code").equalTo(lit(code)))
                /// 找到第一个就停止
                .limit(1);

        // todo 通过一个行动操作 (Action)，触发上面定义的整个计算过程（加载、过滤），然后从结果中取出第一行数据
        Row row = df.first();
        if(row == null){
            System.err.println("找不到对应的指标:"+code);
            return null;
        }

        //todo 进行数据映射
        MetricConfig metricConfig = new MetricConfig();
        try {
            // 从 Row 对象中，根据列名取出对应的值，然后设置到 MetricConfig 对象的相应字段中
            metricConfig.setId(row.getAs("id"));
            metricConfig.setCode(row.getAs("code"));
            metricConfig.setDescription(row.getAs("description"));
            metricConfig.setEnabled(row.getAs("enabled"));
            metricConfig.setSubjectType(row.getAs("subject_type"));
            // Spark JDBC 读取的数值类型可能是 Long 或其他，为确保安全，先转成 String 再解析为 int
            // 对于数据库中的 INT NULL 字段，Spark 返回 Integer，需要 MetricConfig 接受 Integer 包装类来安全处理 NULL 值。
            // 进行了显式类型转换 (Integer) 以提高健壮性。
            metricConfig.setLookback_value((Integer) row.getAs("lookback_value"));
            metricConfig.setLookback_unit((String) row.getAs("lookback_unit"));
            metricConfig.setType((String) row.getAs("type"));

            metricConfig.setTrigger_event(row.getAs("trigger_event"));
            metricConfig.setTriggerConditions_field(row.getAs("trigger_conditions_field"));
            metricConfig.setTriggerConditions_operator(row.getAs("trigger_conditions_operator"));
            metricConfig.setTriggerConditions_value(row.getAs("trigger_conditions_value"));
            metricConfig.setTriggerWindow_value(row.getAs("trigger_window_value"));
            metricConfig.setTriggerWindow_unit(row.getAs("trigger_window_unit"));

            metricConfig.setTargetEvent(row.getAs("target_event"));
            metricConfig.setTargetConditions_field(row.getAs("target_conditions_field"));
            metricConfig.setTargetConditions_operator(row.getAs("target_conditions_operator"));
            metricConfig.setTargetConditions_value(row.getAs("target_conditions_value"));
            metricConfig.setMethod(row.getAs("method"));
            metricConfig.setDeduplicateBy(row.getAs("deduplicate_by"));

            // 返回完整的 MetricConfig 对象
            return metricConfig;
        } catch (Exception e) {
            System.err.println("映射 MetricConfig 时出错: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }
}
