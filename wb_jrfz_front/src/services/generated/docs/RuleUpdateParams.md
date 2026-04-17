# RuleUpdateParams


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**name** | **string** | 规则名称 | [optional] [default to undefined]
**description** | **string** | 规则描述 | [optional] [default to undefined]
**indicators** | **Array&lt;string&gt;** | 关联指标ID列表 | [optional] [default to undefined]
**logic** | **string** | 逻辑关系 | [optional] [default to undefined]
**threshold** | **number** | 触发阈值 | [optional] [default to undefined]
**priority** | **number** | 优先级 | [optional] [default to undefined]
**status** | **string** | 状态 | [optional] [default to undefined]

## Example

```typescript
import { RuleUpdateParams } from './api';

const instance: RuleUpdateParams = {
    name,
    description,
    indicators,
    logic,
    threshold,
    priority,
    status,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
