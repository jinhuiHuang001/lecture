#!/bin/bash

echo "📥 下载数据库驱动"
echo "=================="

# 创建jars目录（如果不存在）
mkdir -p /opt/spark/jars

echo "1. 下载ClickHouse驱动..."
if [ ! -f "/opt/spark/jars/clickhouse-jdbc-0.4.6.jar" ]; then
    echo "   正在下载 clickhouse-jdbc-0.4.6.jar..."
    wget -q https://repo1.maven.org/maven2/com/clickhouse/clickhouse-jdbc/0.4.6/clickhouse-jdbc-0.4.6.jar -O /opt/spark/jars/clickhouse-jdbc-0.4.6.jar
    if [ $? -eq 0 ]; then
        echo "   ✅ ClickHouse驱动下载成功"
        ls -lh /opt/spark/jars/clickhouse-jdbc-0.4.6.jar
    else
        echo "   ❌ ClickHouse驱动下载失败"
    fi
else
    echo "   ✅ ClickHouse驱动已存在"
    ls -lh /opt/spark/jars/clickhouse-jdbc-0.4.6.jar
fi

echo ""

echo "2. 下载MySQL驱动..."
if [ ! -f "/opt/spark/jars/mysql-connector-j-8.0.33.jar" ]; then
    echo "   正在下载 mysql-connector-j-8.0.33.jar..."
    wget -q https://repo1.maven.org/maven2/com/mysql/mysql-connector-j/8.0.33/mysql-connector-j-8.0.33.jar -O /opt/spark/jars/mysql-connector-j-8.0.33.jar
    if [ $? -eq 0 ]; then
        echo "   ✅ MySQL驱动下载成功"
        ls -lh /opt/spark/jars/mysql-connector-j-8.0.33.jar
    else
        echo "   ❌ MySQL驱动下载失败"
    fi
else
    echo "   ✅ MySQL驱动已存在"
    ls -lh /opt/spark/jars/mysql-connector-j-8.0.33.jar
fi

echo ""

echo "3. 验证驱动文件..."
echo "   ClickHouse驱动:"
if [ -f "/opt/spark/jars/clickhouse-jdbc-0.4.6.jar" ]; then
    echo "   ✅ /opt/spark/jars/clickhouse-jdbc-0.4.6.jar 存在"
    jar -tf /opt/spark/jars/clickhouse-jdbc-0.4.6.jar | grep -i clickhouse | head -3
else
    echo "   ❌ ClickHouse驱动不存在"
fi

echo ""
echo "   MySQL驱动:"
if [ -f "/opt/spark/jars/mysql-connector-j-8.0.33.jar" ]; then
    echo "   ✅ /opt/spark/jars/mysql-connector-j-8.0.33.jar 存在"
    jar -tf /opt/spark/jars/mysql-connector-j-8.0.33.jar | grep -i mysql | head -3
else
    echo "   ❌ MySQL驱动不存在"
fi

echo ""
echo "4. 设置文件权限..."
chmod 644 /opt/spark/jars/*.jar 2>/dev/null
echo "   ✅ 文件权限设置完成"

echo ""
echo "🎉 驱动下载完成！"
echo "现在可以重新测试Spark任务执行了。"
