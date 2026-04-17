# DashboardOverview


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**totalTasks** | **number** | 任务总数 | [optional] [default to undefined]
**runningTasks** | **number** | 运行中任务数 | [optional] [default to undefined]
**completedTasks** | **number** | 已完成任务数 | [optional] [default to undefined]
**totalResults** | **number** | 结果总数 | [optional] [default to undefined]
**highRiskResults** | **number** | 高风险结果数 | [optional] [default to undefined]
**mediumRiskResults** | **number** | 中风险结果数 | [optional] [default to undefined]
**lowRiskResults** | **number** | 低风险结果数 | [optional] [default to undefined]
**activeIndicators** | **number** | 活跃指标数 | [optional] [default to undefined]
**activeRules** | **number** | 活跃规则数 | [optional] [default to undefined]
**recentTasks** | [**Array&lt;TaskItem&gt;**](TaskItem.md) | 最近任务 | [optional] [default to undefined]
**riskTrend** | [**Array&lt;DashboardOverviewRiskTrendInner&gt;**](DashboardOverviewRiskTrendInner.md) | 风险趋势 | [optional] [default to undefined]

## Example

```typescript
import { DashboardOverview } from './api';

const instance: DashboardOverview = {
    totalTasks,
    runningTasks,
    completedTasks,
    totalResults,
    highRiskResults,
    mediumRiskResults,
    lowRiskResults,
    activeIndicators,
    activeRules,
    recentTasks,
    riskTrend,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
