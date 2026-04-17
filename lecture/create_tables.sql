-- 创建欺诈检测系统数据库表
-- 使用前请确保已连接到正确的数据库

USE fraud_detection_simple;

-- 删除已存在的表（如果需要重新创建）
DROP TABLE IF EXISTS fraud_indicators;
DROP TABLE IF EXISTS fraud_tasks;
DROP TABLE IF EXISTS users;

-- 创建用户表
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(255) NOT NULL COMMENT '密码',
    email VARCHAR(100) NOT NULL UNIQUE COMMENT '邮箱地址',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) COMMENT '用户表' COLLATE = utf8mb4_unicode_ci;

-- 创建欺诈指标表
CREATE TABLE fraud_indicators (
    id VARCHAR(255) NOT NULL COMMENT '指标ID (主键/唯一标识)',
    code VARCHAR(255) NULL COMMENT '指标代码',
    description TEXT NULL COMMENT '指标描述',
    enabled VARCHAR(50) NULL COMMENT '是否启用',
    subjectType VARCHAR(255) NULL COMMENT '主体类型',
    lookback_value INT NULL COMMENT '回溯值',
    lookback_unit VARCHAR(50) NULL COMMENT '回溯单位',
    type VARCHAR(50) NULL COMMENT '指标类型',
    trigger_event VARCHAR(255) NULL COMMENT '触发事件',
    triggerConditions_field VARCHAR(255) NULL COMMENT '触发条件字段',
    triggerConditions_operator VARCHAR(50) NULL COMMENT '触发条件运算符',
    triggerConditions_value INT NULL COMMENT '触发条件值',
    triggerWindow_value INT NULL COMMENT '触发窗口值',
    triggerWindow_unit VARCHAR(50) NULL COMMENT '触发窗口单位',
    targetEvent VARCHAR(255) NULL COMMENT '目标事件',
    targetConditions_field VARCHAR(255) NULL COMMENT '目标条件字段',
    targetConditions_operator VARCHAR(50) NULL COMMENT '目标条件运算符',
    targetConditions_value INT NULL COMMENT '目标条件值',
    method VARCHAR(50) NULL COMMENT '检测方法',
    deduplicateBy VARCHAR(255) NULL COMMENT '去重依据字段',
    PRIMARY KEY (id)
) COMMENT '欺诈指标表' COLLATE = utf8mb4_unicode_ci;

-- 创建索引
CREATE INDEX idx_type ON fraud_indicators (type);
CREATE INDEX idx_enabled ON fraud_indicators (enabled);
CREATE INDEX idx_subjectType ON fraud_indicators (subjectType);

-- 创建欺诈检测任务表
CREATE TABLE fraud_tasks (
    id VARCHAR(36) NOT NULL COMMENT '任务ID (主键/唯一标识)',
    name VARCHAR(255) NOT NULL COMMENT '任务名称',
    creator VARCHAR(50) NULL COMMENT '任务创建者',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '任务创建时间',
    start_time DATETIME NULL COMMENT '任务实际开始执行时间',
    end_time DATETIME NULL COMMENT '任务结束时间',
    status ENUM('PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED') DEFAULT 'PENDING' NOT NULL COMMENT '任务状态',
    priority ENUM('LOW', 'MEDIUM', 'HIGH') DEFAULT 'MEDIUM' NOT NULL COMMENT '任务优先级',
    progress FLOAT NULL COMMENT '任务进度百分比 (0.00 - 1.00)',
    result_count BIGINT UNSIGNED NULL COMMENT '本次任务产生的欺诈结果记录数',
    transfer_count BIGINT UNSIGNED NULL COMMENT '本次任务分析的总交易笔数',
    total_amount DOUBLE NULL COMMENT '本次任务分析涉及的总金额',
    ruleExpression VARCHAR(255) NULL COMMENT '规则表达式',
    PRIMARY KEY (id)
) COMMENT '欺诈检测任务表' COLLATE = utf8mb4_unicode_ci;

-- 创建索引
CREATE INDEX idx_create_time ON fraud_tasks (create_time);
CREATE INDEX idx_status ON fraud_tasks (status);

-- 注意：结果表已移除，后续将使用ClickHouse来处理结果数据

-- 插入一些示例数据
INSERT INTO users (username, password, email) VALUES 
('admin', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDi', 'admin@example.com'),
('testuser', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDi', 'test@example.com');

-- 插入示例指标
INSERT INTO fraud_indicators (id, code, description, enabled, subjectType, lookback_value, lookback_unit, type, trigger_event, triggerConditions_field, triggerConditions_operator, triggerConditions_value, triggerWindow_value, triggerWindow_unit, targetEvent, targetConditions_field, targetConditions_operator, targetConditions_value, method, deduplicateBy) VALUES 
('ind_001', 'HIGH_FREQ_TRANS', '检测用户高频交易行为', 'true', 'USER', 24, 'HOUR', 'FREQUENCY', 'TRANSACTION', 'amount', '>', 1000, 1, 'HOUR', 'TRANSACTION', 'count', '>', 10, 'COUNT', 'transaction_id'),
('ind_002', 'LARGE_AMOUNT_TRANS', '检测异常大额交易', 'true', 'USER', 7, 'DAY', 'AMOUNT', 'TRANSACTION', 'amount', '>', 50000, 1, 'DAY', 'TRANSACTION', 'amount', '>', 100000, 'SUM', 'transaction_id');

-- 插入示例任务
INSERT INTO fraud_tasks (id, name, creator, status, priority, progress, result_count, transfer_count, total_amount, ruleExpression) VALUES 
('task_001', '每日欺诈检测任务', 'admin', 'PENDING', 'MEDIUM', 0.0, 0, 0, 0.0, 'amount > 10000 AND frequency > 5'),
('task_002', '实时交易监控', 'admin', 'PENDING', 'HIGH', 0.0, 0, 0, 0.0, 'amount > 50000 OR suspicious_pattern = true');

-- 显示创建结果
SELECT 'Tables created successfully!' as message;
SELECT COUNT(*) as user_count FROM users;
SELECT COUNT(*) as indicator_count FROM fraud_indicators;
SELECT COUNT(*) as task_count FROM fraud_tasks;

