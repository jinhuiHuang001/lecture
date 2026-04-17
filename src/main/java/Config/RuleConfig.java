package Config;

import lombok.Getter;
import lombok.Setter;

import java.util.*;

//todo 定义规则配置

public class RuleConfig {

    @Getter @Setter
    private String RuleID;  //规则编码
    @Getter @Setter
    private String RuleExpression;  //规则表达，例如“A>0 and B>0 and C=0”
//    @Getter @Setter
//    private List<String> metrics;     // 规则涉及的指标名称列表
//    @Getter @Setter
//    private String CreateTime;  //创建时间


    @Getter @Setter
    private String TaskID;  //当前任务ID
    @Getter @Setter
    private String ClickhouseUrl;   //数据库url
    @Getter @Setter
    private String MySQLUrl;
    @Getter @Setter
    private String ClickhouseUser;  //数据库名称
    @Getter @Setter
    private String MySQLUser;
    @Getter @Setter
    private String ClickhousePassword;  //数据库密码
    @Getter @Setter
    private String MySQLPassword;
//
//    // 读取 ClickHouse 时可选优化
//    @Getter @Setter
//    public Integer NumPartitions = 8;
//    @Getter @Setter
//    public Integer FetchSize = 50000;

}
