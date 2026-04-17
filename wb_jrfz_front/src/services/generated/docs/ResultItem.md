# ResultItem


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 结果ID | [optional] [default to undefined]
**taskId** | **string** | 任务ID | [optional] [default to undefined]
**accountId** | **string** | 账户ID | [optional] [default to undefined]
**accountName** | **string** | 账户名称 | [optional] [default to undefined]
**riskLevel** | **string** | 风险等级 | [optional] [default to undefined]
**riskScore** | **number** | 风险评分 | [optional] [default to undefined]
**triggeredRules** | [**Array&lt;ResultItemTriggeredRulesInner&gt;**](ResultItemTriggeredRulesInner.md) | 触发的规则 | [optional] [default to undefined]
**indicatorValues** | [**Array&lt;ResultItemIndicatorValuesInner&gt;**](ResultItemIndicatorValuesInner.md) | 指标值 | [optional] [default to undefined]
**details** | **object** | 详细信息 | [optional] [default to undefined]
**createTime** | **string** | 创建时间 | [optional] [default to undefined]

## Example

```typescript
import { ResultItem } from './api';

const instance: ResultItem = {
    id,
    taskId,
    accountId,
    accountName,
    riskLevel,
    riskScore,
    triggeredRules,
    indicatorValues,
    details,
    createTime,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
