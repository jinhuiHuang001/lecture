# ResultList


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**data** | [**Array&lt;ResultItem&gt;**](ResultItem.md) |  | [optional] [default to undefined]
**total** | **number** | 总数 | [optional] [default to undefined]
**current** | **number** | 当前页 | [optional] [default to undefined]
**pageSize** | **number** | 每页数量 | [optional] [default to undefined]
**success** | **boolean** | 是否成功 | [optional] [default to undefined]

## Example

```typescript
import { ResultList } from './api';

const instance: ResultList = {
    data,
    total,
    current,
    pageSize,
    success,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
