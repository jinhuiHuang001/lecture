# IndicatorCreateParams


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**name** | **string** | 指标名称 | [default to undefined]
**code** | **string** | 指标编码 | [default to undefined]
**description** | **string** | 指标描述 | [optional] [default to undefined]
**type** | **string** | 指标类型 | [default to undefined]
**threshold** | **number** | 阈值 | [optional] [default to undefined]
**unit** | **string** | 单位 | [optional] [default to undefined]

## Example

```typescript
import { IndicatorCreateParams } from './api';

const instance: IndicatorCreateParams = {
    name,
    code,
    description,
    type,
    threshold,
    unit,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
