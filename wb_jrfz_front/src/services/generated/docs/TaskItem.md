# TaskItem


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 任务ID | [optional] [default to undefined]
**name** | **string** | 任务名称 | [optional] [default to undefined]
**description** | **string** | 任务描述 | [optional] [default to undefined]
**indicators** | **Array&lt;string&gt;** | 使用的指标ID列表 | [optional] [default to undefined]
**rules** | **Array&lt;string&gt;** | 使用的规则ID列表 | [optional] [default to undefined]
**dataRange** | [**TaskItemDataRange**](TaskItemDataRange.md) |  | [optional] [default to undefined]
**priority** | **string** | 任务优先级 | [optional] [default to undefined]
**status** | **string** | 任务状态 | [optional] [default to undefined]
**progress** | **number** | 任务进度 | [optional] [default to undefined]
**createTime** | **string** | 创建时间 | [optional] [default to undefined]
**startTime** | **string** | 开始时间 | [optional] [default to undefined]
**endTime** | **string** | 结束时间 | [optional] [default to undefined]
**creator** | **string** | 创建人 | [optional] [default to undefined]
**resultCount** | **number** | 结果数量 | [optional] [default to undefined]

## Example

```typescript
import { TaskItem } from './api';

const instance: TaskItem = {
    id,
    name,
    description,
    indicators,
    rules,
    dataRange,
    priority,
    status,
    progress,
    createTime,
    startTime,
    endTime,
    creator,
    resultCount,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
