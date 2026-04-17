# CurrentUser


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** | 用户ID | [optional] [default to undefined]
**name** | **string** | 用户姓名 | [optional] [default to undefined]
**username** | **string** | 用户名 | [optional] [default to undefined]
**avatar** | **string** | 头像URL | [optional] [default to undefined]
**email** | **string** | 邮箱 | [optional] [default to undefined]
**phone** | **string** | 手机号 | [optional] [default to undefined]
**department** | **string** | 部门 | [optional] [default to undefined]
**position** | **string** | 职位 | [optional] [default to undefined]
**employeeId** | **string** | 员工ID | [optional] [default to undefined]
**branch** | **string** | 分支机构 | [optional] [default to undefined]
**employeeType** | **string** | 员工类型 | [optional] [default to undefined]
**authority** | **Array&lt;string&gt;** | 用户权限 | [optional] [default to undefined]
**notifyCount** | **number** | 通知数量 | [optional] [default to undefined]
**unreadCount** | **number** | 未读数量 | [optional] [default to undefined]

## Example

```typescript
import { CurrentUser } from './api';

const instance: CurrentUser = {
    id,
    name,
    username,
    avatar,
    email,
    phone,
    department,
    position,
    employeeId,
    branch,
    employeeType,
    authority,
    notifyCount,
    unreadCount,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
