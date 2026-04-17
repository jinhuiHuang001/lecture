//package RunAPP;
//
//import Config.AtomConfig;
//import org.apache.spark.sql.Dataset;
//import org.apache.spark.sql.*;
//
//import java.util.*;
//import java.util.stream.Collectors;
//
//public class RiskEvaluator {
//
//    //todo 每个账户计算出具体的风险分数和等级
//    //combineDF:包含了所有账户，以及每个账户在每个原子规则（如A, B, C）上的命中情况
//    //atoms:所有原子规则的配置列表
//    public static Dataset<Row> evaluateRisk(Dataset<Row> combinedDf, List<AtomConfig> atoms) {
//        List<Column> atomicHitColumns = atoms.stream()
//                .map(atom -> functions.col(atom.getCode()).cast("int"))
//                .collect(Collectors.toList());
//
//        Column riskScoreColumn = atomicHitColumns.stream()
//                .reduce(functions.lit(0), Column::plus)
//                .as("risk_score");
//
//        functions.udf((Integer score) -> {
//            if (score >= 3) {
//                return "CRITICAL";
//            } else if (score >= 2) {
//                return "HIGH";
//            } else if (score >= 1) {
//                return "MEDIUM";
//            } else {
//                return "LOW";
//            }
//        }, org.apache.spark.sql.types.DataTypes.StringType()).as("mapToRiskLevel");
//
//        Dataset<Row> riskDf = combinedDf.withColumn("risk_score", riskScoreColumn)
//                .withColumn("risk_level", functions.callUDF("mapToRiskLevel", riskScoreColumn));
//
//        return riskDf.select("account_id", "risk_score", "risk_level");
//    }
//
//    public static Map<String, Object> getMaxRisk(Dataset<Row> riskDf) {
//        if (riskDf.isEmpty()) {
//            return null;
//        }
//
//        Double maxRiskScore = riskDf.agg(functions.max("risk_score")).head().getDouble(0);
//
//        String maxRiskLevel = riskDf.filter(functions.col("risk_score").equalTo(maxRiskScore))
//                .select("risk_level").head().getString(0);
//
//        Map<String, Object> result = new HashMap<>();
//        result.put("risk_score", maxRiskScore);
//        result.put("risk_level", maxRiskLevel);
//        return result;
//    }
//}
