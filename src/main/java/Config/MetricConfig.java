package Config;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;


//todo 定义一个指标的元数据配置
// 这个类代表一个指标的配置，与数据库中的 fraud_indicators 表结构直接对应
@Getter @Setter
public class MetricConfig {
    // 指标的唯一ID
    private String id;
    // 指标的唯一编码
    private String code;
    // 指标名称
    private String name;
    // 指标描述
    private String description;
    // 指标是否启用
    private String enabled;
    // 规则作用的实体类型，例如 "account", "device", "ip"
    private String subjectType;
    // 时间回溯窗口值
    private int lookback_value;
    // 时间回溯窗口单位
    private String lookback_unit;
    // 指标类型，如 "periodic" 或 "event_driven"
    private String type;

    // 触发事件名称
    private String trigger_event;
    // 触发条件字段
    private String triggerConditions_field;
    // 触发条件操作符
    private String triggerConditions_operator;
    // 触发条件值
    private int triggerConditions_value;
    // 触发窗口值
    private int triggerWindow_value;
    // 触发窗口单位
    private String triggerWindow_unit;

    // 目标事件名称
    private String targetEvent;
    // 目标条件字段
    private String targetConditions_field;
    // 目标条件操作符
    private String targetConditions_operator;
    // 目标条件值
    private int targetConditions_value;
    // 聚合方法
    private String method;
    // 去重字段
    private String deduplicateBy;
}

/* {
  "id": "ind_002",
  "name": "login_to_outgoing_count",
  "description": "账户近30天内登录后5分钟内发起大额转出的次数",
  "enabled": true,
  "subjectType": "account",
  "lookback": { "value": 30, "unit": "day" },
  "type": "event_driven",
  "trigger": {
    "event": "login",
    "conditions": [],
    "window": { "value": 5, "unit": "minute" }
  },
  "aggregation": {
    "targetEvent": "large_outgoing",
    "targetConditions": [
      { "field": "amount", "operator": ">=", "value": 50000, "unit": "CNY" }
    ],
    "method": "count",
    "deduplicateBy": "transactionId"
  }
 } **/