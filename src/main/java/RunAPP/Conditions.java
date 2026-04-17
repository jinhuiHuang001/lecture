//package RunAPP;
//
//import Config.MetricConfig;
//import org.apache.spark.sql.Column;
//import org.apache.spark.sql.functions;
//
//import java.util.ArrayList;
//import java.util.List;
//
//import static org.apache.spark.sql.functions.col;
//import static org.apache.spark.sql.functions.lit;
//
//public class Conditions {
//    /**
//     * 将一个 Condition 列表转换为一个复合的 Spark Column 表达式
//     *
//     * @param conditions 包含所有条件的列表
//     * @return 组合后的 Spark Column 表达式
//     */
//    public static Column toPredicate(List<MetricConfig.Condition> conditions) {
//        // 如果条件列表为空，则返回一个永远为真的表达式
//        if (conditions == null || conditions.isEmpty()) {
//            return lit(true);
//        }
//
//        // 初始化一个布尔表达式，从 true 开始，以确保 and 操作正确
//        Column conditionPredicate = lit(true);
//
//        for (MetricConfig.Condition condition : conditions) {
//            // 动态构建单个过滤条件
//            Object value = condition.getValue();
//            // 判断 value 的数据结构（单值还是数组）
//            if (value instanceof ArrayList) {
//                @SuppressWarnings("unchecked")
//                ArrayList<String> values = (ArrayList<String>) value;
//                conditionPredicate = conditionPredicate.and(toPredicateForArray(condition.getField(), condition.getOperator(), values));
//            } else {
//                conditionPredicate = conditionPredicate.and(toPredicateForSingle(condition.getField(), condition.getOperator(), value));
//            }
//        }
//
//        return conditionPredicate;
//    }
//
//    /**
//     * 构建用于数组比较的 Spark Column 表达式（例如 IN, NOT IN）
//     *
//     * @param field    字段名称
//     * @param operator 运算符
//     * @param values   值列表
//     * @return Spark Column 表达式
//     */
//    private static Column toPredicateForArray(String field, String operator, ArrayList<String> values) {
//        Column column = col(field);
//        switch (operator.toUpperCase()) {
//            case "IN":
//                return column.isin(values.toArray());
//            case "NOT IN":
//                return functions.not(column.isin(values.toArray()));
//            default:
//                throw new IllegalArgumentException("不支持的数组运算符: " + operator);
//        }
//    }
//
//    /**
//     * 构建用于单值比较的 Spark Column 表达式
//     *
//     * @param field    字段名称
//     * @param operator 运算符
//     * @param value    值
//     * @return Spark Column 表达式
//     */
//    private static Column toPredicateForSingle(String field, String operator, Object value) {
//        Column column = col(field);
//        try {
//            switch (operator.toUpperCase()) {
//                case "EQ":
//                case "=":
//                    return column.equalTo(lit(value));
//                case "NEQ":
//                case "!=":
//                    return column.notEqual(lit(value));
//                case "GT":
//                case ">":
//                    return column.gt(lit(value));
//                case "LT":
//                case "<":
//                    return column.lt(lit(value));
//                case "GE":
//                case ">=":
//                    return column.geq(lit(value));
//                case "LE":
//                case "<=":
//                    return column.leq(lit(value));
//                default:
//                    throw new IllegalArgumentException("不支持的运算符: " + operator);
//            }
//        } catch (Exception e) {
//            throw new IllegalArgumentException("无法将值 " + value + " 用于运算符 " + operator + "： " + e.getMessage());
//        }
//    }
//}
