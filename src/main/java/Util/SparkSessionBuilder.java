package Util;

import org.apache.spark.sql.SparkSession;

//todo 进行对spark的初始化
public class SparkSessionBuilder {
    public static SparkSession build(String appName) {
        return SparkSession.builder()
                .appName(appName)
                //单节点用local
                .master("local[*]")
                .getOrCreate();
    }
}
