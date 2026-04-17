-- ClickHouse 表创建脚本
-- 在 ClickHouse 的 default 数据库中执行

-- 删除现有表（如果存在）
DROP TABLE IF EXISTS fraud_results;

-- 创建 fraud_results 表
CREATE TABLE fraud_results (
    id String,
    task_id String,
    data String,
    generated_at DateTime,
    created_at DateTime
) ENGINE = MergeTree()
ORDER BY (id, created_at)
SETTINGS index_granularity = 8192;

-- 插入一些测试数据
INSERT INTO fraud_results (id, task_id, data, generated_at, created_at) VALUES
('result_001', 'task_001', '{"fraudScore": 0.85, "riskLevel": "HIGH", "detectedPatterns": ["高频交易", "异常金额"], "confidence": 0.92}', '2024-01-01 10:00:00', '2024-01-01 10:00:00'),
('result_002', 'task_001', '{"fraudScore": 0.45, "riskLevel": "MEDIUM", "detectedPatterns": ["时间异常"], "confidence": 0.75}', '2024-01-01 11:00:00', '2024-01-01 11:00:00'),
('result_003', 'task_002', '{"fraudScore": 0.95, "riskLevel": "CRITICAL", "detectedPatterns": ["金额异常", "频率异常", "时间异常"], "confidence": 0.98}', '2024-01-01 12:00:00', '2024-01-01 12:00:00');
