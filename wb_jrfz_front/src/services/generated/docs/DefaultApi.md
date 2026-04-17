# DefaultApi

All URIs are relative to *http://localhost:8080*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**createIndicator**](#createindicator) | **POST** /api/fraud/indicators | |
|[**createRule**](#createrule) | **POST** /api/fraud/rules | |
|[**createTask**](#createtask) | **POST** /api/fraud/tasks | |
|[**deleteIndicator**](#deleteindicator) | **DELETE** /api/fraud/indicators/{id} | |
|[**deleteRule**](#deleterule) | **DELETE** /api/fraud/rules/{id} | |
|[**deleteTask**](#deletetask) | **DELETE** /api/fraud/tasks/{id} | |
|[**getCurrentUser**](#getcurrentuser) | **GET** /api/auth/currentUser | |
|[**getDashboardOverview**](#getdashboardoverview) | **GET** /api/dashboard/overview | |
|[**getIndicatorById**](#getindicatorbyid) | **GET** /api/fraud/indicators/{id} | |
|[**getIndicators**](#getindicators) | **GET** /api/fraud/indicators | |
|[**getNotices**](#getnotices) | **GET** /api/notices | |
|[**getResultById**](#getresultbyid) | **GET** /api/fraud/results/{id} | |
|[**getResults**](#getresults) | **GET** /api/fraud/results | |
|[**getRuleById**](#getrulebyid) | **GET** /api/fraud/rules/{id} | |
|[**getRules**](#getrules) | **GET** /api/fraud/rules | |
|[**getStatistics**](#getstatistics) | **GET** /api/dashboard/statistics | |
|[**getTaskById**](#gettaskbyid) | **GET** /api/fraud/tasks/{id} | |
|[**getTasks**](#gettasks) | **GET** /api/fraud/tasks | |
|[**login**](#login) | **POST** /api/auth/login | |
|[**logout**](#logout) | **POST** /api/auth/logout | |
|[**startTask**](#starttask) | **POST** /api/fraud/tasks/{id}/start | |
|[**stopTask**](#stoptask) | **POST** /api/fraud/tasks/{id}/stop | |
|[**updateIndicator**](#updateindicator) | **PUT** /api/fraud/indicators/{id} | |
|[**updateRule**](#updaterule) | **PUT** /api/fraud/rules/{id} | |
|[**updateTask**](#updatetask) | **PUT** /api/fraud/tasks/{id} | |

# **createIndicator**
> IndicatorItem createIndicator(indicatorCreateParams)

创建反欺诈指标

### Example

```typescript
import {
    DefaultApi,
    Configuration,
    IndicatorCreateParams
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let indicatorCreateParams: IndicatorCreateParams; //指标信息

const { status, data } = await apiInstance.createIndicator(
    indicatorCreateParams
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **indicatorCreateParams** | **IndicatorCreateParams**| 指标信息 | |


### Return type

**IndicatorItem**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 创建成功 |  -  |
|**400** | 参数错误 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **createRule**
> RuleItem createRule(ruleCreateParams)

创建反欺诈规则

### Example

```typescript
import {
    DefaultApi,
    Configuration,
    RuleCreateParams
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let ruleCreateParams: RuleCreateParams; //规则信息

const { status, data } = await apiInstance.createRule(
    ruleCreateParams
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **ruleCreateParams** | **RuleCreateParams**| 规则信息 | |


### Return type

**RuleItem**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 创建成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **createTask**
> TaskItem createTask(taskCreateParams)

创建分析任务

### Example

```typescript
import {
    DefaultApi,
    Configuration,
    TaskCreateParams
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let taskCreateParams: TaskCreateParams; //任务信息

const { status, data } = await apiInstance.createTask(
    taskCreateParams
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **taskCreateParams** | **TaskCreateParams**| 任务信息 | |


### Return type

**TaskItem**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 创建成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **deleteIndicator**
> Logout200Response deleteIndicator()

删除指标

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let id: string; //指标ID (default to undefined)

const { status, data } = await apiInstance.deleteIndicator(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] | 指标ID | defaults to undefined|


### Return type

**Logout200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 删除成功 |  -  |
|**404** | 指标不存在 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **deleteRule**
> Logout200Response deleteRule()

删除规则

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let id: string; //规则ID (default to undefined)

const { status, data } = await apiInstance.deleteRule(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] | 规则ID | defaults to undefined|


### Return type

**Logout200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 删除成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **deleteTask**
> Logout200Response deleteTask()

删除任务

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let id: string; //任务ID (default to undefined)

const { status, data } = await apiInstance.deleteTask(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] | 任务ID | defaults to undefined|


### Return type

**Logout200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 删除成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getCurrentUser**
> CurrentUser getCurrentUser()

获取当前用户信息

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

const { status, data } = await apiInstance.getCurrentUser();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**CurrentUser**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 获取成功 |  -  |
|**401** | 未授权 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getDashboardOverview**
> DashboardOverview getDashboardOverview()

获取仪表板概览数据

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let timeRange: 'today' | 'week' | 'month' | 'year'; //时间范围 (optional) (default to 'month')

const { status, data } = await apiInstance.getDashboardOverview(
    timeRange
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **timeRange** | [**&#39;today&#39; | &#39;week&#39; | &#39;month&#39; | &#39;year&#39;**]**Array<&#39;today&#39; &#124; &#39;week&#39; &#124; &#39;month&#39; &#124; &#39;year&#39;>** | 时间范围 | (optional) defaults to 'month'|


### Return type

**DashboardOverview**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 获取成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getIndicatorById**
> IndicatorItem getIndicatorById()

获取指标详情

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let id: string; //指标ID (default to undefined)

const { status, data } = await apiInstance.getIndicatorById(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] | 指标ID | defaults to undefined|


### Return type

**IndicatorItem**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 获取成功 |  -  |
|**404** | 指标不存在 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getIndicators**
> IndicatorList getIndicators()

获取反欺诈指标列表

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let current: number; //当前页码 (optional) (default to 1)
let pageSize: number; //每页数量 (optional) (default to 10)
let name: string; //指标名称（模糊搜索） (optional) (default to undefined)
let status: 'active' | 'inactive'; //状态筛选 (optional) (default to undefined)

const { status, data } = await apiInstance.getIndicators(
    current,
    pageSize,
    name,
    status
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **current** | [**number**] | 当前页码 | (optional) defaults to 1|
| **pageSize** | [**number**] | 每页数量 | (optional) defaults to 10|
| **name** | [**string**] | 指标名称（模糊搜索） | (optional) defaults to undefined|
| **status** | [**&#39;active&#39; | &#39;inactive&#39;**]**Array<&#39;active&#39; &#124; &#39;inactive&#39;>** | 状态筛选 | (optional) defaults to undefined|


### Return type

**IndicatorList**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 获取成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getNotices**
> NoticeList getNotices()

获取系统通知

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

const { status, data } = await apiInstance.getNotices();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**NoticeList**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 获取成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getResultById**
> ResultItem getResultById()

获取结果详情

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let id: string; //结果ID (default to undefined)

const { status, data } = await apiInstance.getResultById(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] | 结果ID | defaults to undefined|


### Return type

**ResultItem**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 获取成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getResults**
> ResultList getResults()

获取分析结果列表

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let current: number; //当前页码 (optional) (default to 1)
let pageSize: number; //每页数量 (optional) (default to 10)
let taskId: string; //任务ID (optional) (default to undefined)
let riskLevel: 'high' | 'medium' | 'low'; //风险等级 (optional) (default to undefined)

const { status, data } = await apiInstance.getResults(
    current,
    pageSize,
    taskId,
    riskLevel
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **current** | [**number**] | 当前页码 | (optional) defaults to 1|
| **pageSize** | [**number**] | 每页数量 | (optional) defaults to 10|
| **taskId** | [**string**] | 任务ID | (optional) defaults to undefined|
| **riskLevel** | [**&#39;high&#39; | &#39;medium&#39; | &#39;low&#39;**]**Array<&#39;high&#39; &#124; &#39;medium&#39; &#124; &#39;low&#39;>** | 风险等级 | (optional) defaults to undefined|


### Return type

**ResultList**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 获取成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getRuleById**
> RuleItem getRuleById()

获取规则详情

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let id: string; //规则ID (default to undefined)

const { status, data } = await apiInstance.getRuleById(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] | 规则ID | defaults to undefined|


### Return type

**RuleItem**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 获取成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getRules**
> RuleList getRules()

获取反欺诈规则列表

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let current: number; //当前页码 (optional) (default to 1)
let pageSize: number; //每页数量 (optional) (default to 10)
let name: string; //规则名称（模糊搜索） (optional) (default to undefined)
let status: 'active' | 'inactive'; //状态筛选 (optional) (default to undefined)

const { status, data } = await apiInstance.getRules(
    current,
    pageSize,
    name,
    status
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **current** | [**number**] | 当前页码 | (optional) defaults to 1|
| **pageSize** | [**number**] | 每页数量 | (optional) defaults to 10|
| **name** | [**string**] | 规则名称（模糊搜索） | (optional) defaults to undefined|
| **status** | [**&#39;active&#39; | &#39;inactive&#39;**]**Array<&#39;active&#39; &#124; &#39;inactive&#39;>** | 状态筛选 | (optional) defaults to undefined|


### Return type

**RuleList**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 获取成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getStatistics**
> StatisticsData getStatistics()

获取统计数据

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let type: 'task' | 'result' | 'indicator' | 'rule'; //统计类型 (optional) (default to undefined)
let startDate: string; //开始日期 (optional) (default to undefined)
let endDate: string; //结束日期 (optional) (default to undefined)

const { status, data } = await apiInstance.getStatistics(
    type,
    startDate,
    endDate
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **type** | [**&#39;task&#39; | &#39;result&#39; | &#39;indicator&#39; | &#39;rule&#39;**]**Array<&#39;task&#39; &#124; &#39;result&#39; &#124; &#39;indicator&#39; &#124; &#39;rule&#39;>** | 统计类型 | (optional) defaults to undefined|
| **startDate** | [**string**] | 开始日期 | (optional) defaults to undefined|
| **endDate** | [**string**] | 结束日期 | (optional) defaults to undefined|


### Return type

**StatisticsData**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 获取成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getTaskById**
> TaskItem getTaskById()

获取任务详情

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let id: string; //任务ID (default to undefined)

const { status, data } = await apiInstance.getTaskById(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] | 任务ID | defaults to undefined|


### Return type

**TaskItem**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 获取成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getTasks**
> TaskList getTasks()

获取分析任务列表

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let current: number; //当前页码 (optional) (default to 1)
let pageSize: number; //每页数量 (optional) (default to 10)
let status: 'pending' | 'running' | 'completed' | 'failed'; //任务状态 (optional) (default to undefined)

const { status, data } = await apiInstance.getTasks(
    current,
    pageSize,
    status
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **current** | [**number**] | 当前页码 | (optional) defaults to 1|
| **pageSize** | [**number**] | 每页数量 | (optional) defaults to 10|
| **status** | [**&#39;pending&#39; | &#39;running&#39; | &#39;completed&#39; | &#39;failed&#39;**]**Array<&#39;pending&#39; &#124; &#39;running&#39; &#124; &#39;completed&#39; &#124; &#39;failed&#39;>** | 任务状态 | (optional) defaults to undefined|


### Return type

**TaskList**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 获取成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **login**
> LoginResult login(loginParams)

用户登录

### Example

```typescript
import {
    DefaultApi,
    Configuration,
    LoginParams
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let loginParams: LoginParams; //登录参数

const { status, data } = await apiInstance.login(
    loginParams
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **loginParams** | **LoginParams**| 登录参数 | |


### Return type

**LoginResult**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 登录成功 |  -  |
|**401** | 认证失败 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **logout**
> Logout200Response logout()

用户登出

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

const { status, data } = await apiInstance.logout();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**Logout200Response**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 登出成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **startTask**
> TaskItem startTask()

启动分析任务

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let id: string; //任务ID (default to undefined)

const { status, data } = await apiInstance.startTask(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] | 任务ID | defaults to undefined|


### Return type

**TaskItem**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 启动成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **stopTask**
> TaskItem stopTask()

停止分析任务

### Example

```typescript
import {
    DefaultApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let id: string; //任务ID (default to undefined)

const { status, data } = await apiInstance.stopTask(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**string**] | 任务ID | defaults to undefined|


### Return type

**TaskItem**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 停止成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **updateIndicator**
> IndicatorItem updateIndicator(indicatorUpdateParams)

更新指标

### Example

```typescript
import {
    DefaultApi,
    Configuration,
    IndicatorUpdateParams
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let id: string; //指标ID (default to undefined)
let indicatorUpdateParams: IndicatorUpdateParams; //更新的指标信息

const { status, data } = await apiInstance.updateIndicator(
    id,
    indicatorUpdateParams
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **indicatorUpdateParams** | **IndicatorUpdateParams**| 更新的指标信息 | |
| **id** | [**string**] | 指标ID | defaults to undefined|


### Return type

**IndicatorItem**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 更新成功 |  -  |
|**404** | 指标不存在 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **updateRule**
> RuleItem updateRule(ruleUpdateParams)

更新规则

### Example

```typescript
import {
    DefaultApi,
    Configuration,
    RuleUpdateParams
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let id: string; //规则ID (default to undefined)
let ruleUpdateParams: RuleUpdateParams; //更新的规则信息

const { status, data } = await apiInstance.updateRule(
    id,
    ruleUpdateParams
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **ruleUpdateParams** | **RuleUpdateParams**| 更新的规则信息 | |
| **id** | [**string**] | 规则ID | defaults to undefined|


### Return type

**RuleItem**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 更新成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **updateTask**
> TaskItem updateTask(taskUpdateParams)

更新任务状态

### Example

```typescript
import {
    DefaultApi,
    Configuration,
    TaskUpdateParams
} from './api';

const configuration = new Configuration();
const apiInstance = new DefaultApi(configuration);

let id: string; //任务ID (default to undefined)
let taskUpdateParams: TaskUpdateParams; //更新的任务信息

const { status, data } = await apiInstance.updateTask(
    id,
    taskUpdateParams
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **taskUpdateParams** | **TaskUpdateParams**| 更新的任务信息 | |
| **id** | [**string**] | 任务ID | defaults to undefined|


### Return type

**TaskItem**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: application/json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | 更新成功 |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

