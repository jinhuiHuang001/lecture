# 服务器部署检查清单

## 🔧 服务器连接问题诊断

### 当前配置
- **服务器地址**: `http://47.99.222.139:8081`
- **应用端口**: `8081` (已在application.properties中配置)
- **问题**: 端口测试超时

### 📋 检查清单

#### 1. 服务器端检查
- [ ] **应用是否正在运行？**
  ```bash
  # 检查Java进程
  ps aux | grep java
  # 或
  jps -l
  ```

- [ ] **端口是否被占用？**
  ```bash
  # 检查端口8081是否被监听
  netstat -tlnp | grep 8081
  # 或
  ss -tlnp | grep 8081
  ```

- [ ] **防火墙设置**
  ```bash
  # CentOS/RHEL
  firewall-cmd --list-ports
  firewall-cmd --add-port=8081/tcp --permanent
  firewall-cmd --reload
  
  # Ubuntu/Debian
  ufw status
  ufw allow 8081
  ```

- [ ] **安全组配置** (如果是云服务器)
  - 确保安全组允许入站流量通过端口8081
  - 检查源IP限制

#### 2. 应用配置检查
- [ ] **application.properties配置正确**
  ```properties
  server.port=8081
  ```

- [ ] **应用启动日志**
  ```bash
  # 查看应用启动日志
  tail -f logs/application.log
  # 或
  journalctl -u your-app-service -f
  ```

#### 3. 网络连接测试
- [ ] **本地测试**
  ```bash
  # 在服务器本地测试
  curl http://localhost:8081/api/dashboard/overview
  curl http://127.0.0.1:8081/api/dashboard/overview
  ```

- [ ] **外部测试**
  ```bash
  # 从其他机器测试
  curl http://47.99.222.139:8081/api/dashboard/overview
  telnet 47.99.222.139 8081
  ```

#### 4. 常见问题解决方案

##### 问题1: 应用未启动
**解决方案:**
```bash
# 启动应用
java -jar your-app.jar
# 或使用systemd服务
systemctl start your-app-service
systemctl status your-app-service
```

##### 问题2: 端口被占用
**解决方案:**
```bash
# 查找占用端口的进程
lsof -i :8081
# 杀死进程
kill -9 <PID>
```

##### 问题3: 防火墙阻止
**解决方案:**
```bash
# CentOS/RHEL
firewall-cmd --add-port=8081/tcp --permanent
firewall-cmd --reload

# Ubuntu/Debian
ufw allow 8081

# 临时关闭防火墙测试
systemctl stop firewalld  # CentOS
systemctl stop ufw        # Ubuntu
```

##### 问题4: 安全组未开放
**解决方案:**
- 登录云服务器控制台
- 找到安全组配置
- 添加入站规则：端口8081，协议TCP，源0.0.0.0/0

##### 问题5: 应用配置错误
**解决方案:**
- 检查application.properties
- 确认server.port=8081
- 检查数据库连接配置
- 查看启动日志中的错误信息

### 🛠️ 快速诊断命令

```bash
# 1. 检查应用状态
ps aux | grep java

# 2. 检查端口监听
netstat -tlnp | grep 8081

# 3. 检查防火墙
firewall-cmd --list-ports

# 4. 本地测试
curl -v http://localhost:8081/api/dashboard/overview

# 5. 查看应用日志
tail -f logs/application.log
```

### 📞 联系信息
如果以上步骤都无法解决问题，请提供以下信息：
1. 服务器操作系统版本
2. 应用启动日志
3. 防火墙配置
4. 安全组配置截图
5. 网络连接测试结果

### 🔍 使用诊断工具
1. 打开 `network-diagnostic.html` 文件
2. 点击"运行完整诊断"按钮
3. 查看诊断结果和解决方案建议


