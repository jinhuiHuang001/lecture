#!/bin/bash

echo "🔍 检查Spark JAR文件结构"
echo "=========================="

# 检查JAR文件是否存在
if [ -f "./spark-task.jar" ]; then
    echo "✅ spark-task.jar 文件存在"
    echo "文件大小: $(ls -lh ./spark-task.jar | awk '{print $5}')"
    echo "文件权限: $(ls -l ./spark-task.jar | awk '{print $1}')"
    echo ""
    
    # 检查JAR文件内容
    echo "📦 JAR文件内容结构:"
    jar -tf ./spark-task.jar | head -20
    echo ""
    
    # 检查MANIFEST文件
    echo "📋 MANIFEST.MF 内容:"
    jar -xf ./spark-task.jar META-INF/MANIFEST.MF
    if [ -f "META-INF/MANIFEST.MF" ]; then
        cat META-INF/MANIFEST.MF
        rm -rf META-INF/
    else
        echo "❌ 未找到MANIFEST.MF文件"
    fi
    echo ""
    
    # 检查主类是否存在
    echo "🔍 检查主类 RunAPP.Main:"
    if jar -tf ./spark-task.jar | grep -q "RunAPP/Main.class"; then
        echo "✅ 找到主类: RunAPP/Main.class"
    else
        echo "❌ 未找到主类: RunAPP/Main.class"
        echo "可用的类文件:"
        jar -tf ./spark-task.jar | grep "\.class$" | head -10
    fi
    echo ""
    
else
    echo "❌ spark-task.jar 文件不存在"
    echo "当前目录文件列表:"
    ls -la *.jar 2>/dev/null || echo "没有找到JAR文件"
fi

echo ""
echo "🔧 检查Spark环境:"
echo "SPARK_HOME: ${SPARK_HOME:-未设置}"
if [ -d "/opt/spark" ]; then
    echo "✅ /opt/spark 目录存在"
    echo "Spark版本: $(/opt/spark/bin/spark-submit --version 2>/dev/null | head -1 || echo '无法获取版本信息')"
else
    echo "❌ /opt/spark 目录不存在"
fi

echo ""
echo "📋 建议的修复步骤:"
echo "1. 确保spark-task.jar文件存在且包含正确的RunAPP.Main类"
echo "2. 检查JAR文件的MANIFEST.MF是否包含Main-Class属性"
echo "3. 验证所有依赖JAR文件路径是否正确"
echo "4. 测试修复后的命令:"
echo "   java -cp ./spark-task.jar:/opt/spark/jars/*:/opt/spark/jars/clickhouse-jdbc-0.4.6.jar:/opt/spark/jars/mysql-connector-j-8.0.33.jar RunAPP.Main '{}'"

