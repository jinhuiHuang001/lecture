package loader;

import org.apache.spark.sql.Dataset;
import org.apache.spark.sql.Row;
import org.apache.spark.sql.SaveMode;

import java.util.Properties;

public class MySQLWriter {
    public static void writer(Dataset<Row> df, String url, String user, String pass, String table){
        Properties prop = new Properties();
        prop.setProperty("user", user);
        prop.setProperty("password", pass);
        prop.setProperty("driver", "com.mysql.cj.jdbc.Driver");

        System.out.println("写入数据到 MySQL 的"+table+"表中。");
        try{
            df.write()
                    .mode(SaveMode.Append)
                    .jdbc(url,table,prop);
            System.out.println("写入成功");
        }catch(Exception e){
            System.err.println("写入失败："+e.getMessage());
            e.printStackTrace();
        }
    }
}
