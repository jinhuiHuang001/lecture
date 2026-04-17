# TaskCreateParams


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**name** | **string** | 任务名称 | [default to undefined]
**description** | **string** | 任务描述 | [optional] [default to undefined]
**indicators** | **Array&lt;string&gt;** | 使用的指标ID列表 | [default to undefined]
**rules** | **Array&lt;string&gt;** | 使用的规则ID列表 | [default to undefined]
**dataRange** | [**TaskCreateParamsDataRange**](TaskCreateParamsDataRange.md) |  | [default to undefined]
**priority** | **string** | 任务优先级 | [optional] [default to PriorityEnum_Normal]

## Example

```typescript
import { TaskCreateParams } from './api';

const instance: TaskCreateParams = {
    name,
    description,
    indicators,
    rules,
    dataRange,
    priority,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
