# RuleCreateParams


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**name** | **string** | 规则名称 | [default to undefined]
**code** | **string** | 规则编码 | [default to undefined]
**description** | **string** | 规则描述 | [optional] [default to undefined]
**indicators** | **Array&lt;string&gt;** | 关联指标ID列表 | [default to undefined]
**logic** | **string** | 逻辑关系 | [default to undefined]
**threshold** | **number** | 触发阈值 | [optional] [default to undefined]
**priority** | **number** | 优先级 | [optional] [default to undefined]

## Example

```typescript
import { RuleCreateParams } from './api';

const instance: RuleCreateParams = {
    name,
    code,
    description,
    indicators,
    logic,
    threshold,
    priority,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
