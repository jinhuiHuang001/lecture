#!/bin/bash

echo "🔧 修复数据库驱动问题"
echo "====================="

# 检查驱动文件是否存在
echo "📋 检查驱动文件:"

# 检查ClickHouse驱动
echo "1. ClickHouse驱动:"
if [ -f "/opt/spark/jars/clickhouse-jdbc-0.4.6.jar" ]; then
    echo "   ✅ /opt/spark/jars/clickhouse-jdbc-0.4.6.jar 存在"
    ls -lh /opt/spark/jars/clickhouse-jdbc-0.4.6.jar
else
    echo "   ❌ /opt/spark/jars/clickhouse-jdbc-0.4.6.jar 不存在"
    echo "   查找其他ClickHouse驱动:"
    ls /opt/spark/jars/clickhouse*.jar 2>/dev/null || echo "   未找到ClickHouse驱动"
fi

echo ""

# 检查MySQL驱动
echo "2. MySQL驱动:"
if [ -f "/opt/spark/jars/mysql-connector-j-8.0.33.jar" ]; then
    echo "   ✅ /opt/spark/jars/mysql-connector-j-8.0.33.jar 存在"
    ls -lh /opt/spark/jars/mysql-connector-j-8.0.33.jar
else
    echo "   ❌ /opt/spark/jars/mysql-connector-j-8.0.33.jar 不存在"
    echo "   查找其他MySQL驱动:"
    ls /opt/spark/jars/mysql*.jar 2>/dev/null || echo "   未找到MySQL驱动"
fi

echo ""

# 检查所有JAR文件
echo "3. /opt/spark/jars/ 目录内容:"
echo "   总JAR文件数量: $(ls /opt/spark/jars/*.jar 2>/dev/null | wc -l)"
echo "   前10个JAR文件:"
ls /opt/spark/jars/*.jar 2>/dev/null | head -10

echo ""

# 检查当前目录的spark-task.jar
echo "4. 当前目录的spark-task.jar:"
if [ -f "./spark-task.jar" ]; then
    echo "   ✅ ./spark-task.jar 存在"
    ls -lh ./spark-task.jar
else
    echo "   ❌ ./spark-task.jar 不存在"
fi

echo ""

# 提供解决方案
echo "🔧 解决方案:"
echo ""

# 方案1：下载缺失的驱动
echo "方案1: 下载缺失的驱动文件"
echo "如果驱动文件不存在，请下载："
echo ""
echo "ClickHouse驱动:"
echo "wget https://repo1.maven.org/maven2/com/clickhouse/clickhouse-jdbc/0.4.6/clickhouse-jdbc-0.4.6.jar -O /opt/spark/jars/clickhouse-jdbc-0.4.6.jar"
echo ""
echo "MySQL驱动:"
echo "wget https://repo1.maven.org/maven2/com/mysql/mysql-connector-j/8.0.33/mysql-connector-j-8.0.33.jar -O /opt/spark/jars/mysql-connector-j-8.0.33.jar"
echo ""

# 方案2：使用现有的驱动
echo "方案2: 使用现有的驱动文件"
echo "如果存在其他版本的驱动，请更新SparkTaskService中的路径"
echo ""

# 方案3：检查类路径
echo "方案3: 检查类路径配置"
echo "当前类路径:"
echo "./spark-task.jar:/opt/spark/jars/*:/opt/spark/jars/clickhouse-jdbc-0.4.6.jar:/opt/spark/jars/mysql-connector-j-8.0.33.jar"
echo ""

# 测试驱动加载
echo "🧪 测试驱动加载:"
echo ""

# 创建测试脚本
cat > test-driver-loading.java << 'EOF'
import java.sql.DriverManager;
import java.sql.Driver;
import java.util.Enumeration;

public class test-driver-loading {
    public static void main(String[] args) {
        System.out.println("已加载的JDBC驱动:");
        Enumeration<Driver> drivers = DriverManager.getDrivers();
        while (drivers.hasMoreElements()) {
            Driver driver = drivers.nextElement();
            System.out.println("  " + driver.getClass().getName());
        }
        
        System.out.println("\n尝试加载ClickHouse驱动:");
        try {
            Class.forName("com.clickhouse.jdbc.ClickHouseDriver");
            System.out.println("  ✅ ClickHouse驱动加载成功");
        } catch (ClassNotFoundException e) {
            System.out.println("  ❌ ClickHouse驱动加载失败: " + e.getMessage());
        }
        
        System.out.println("\n尝试加载MySQL驱动:");
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            System.out.println("  ✅ MySQL驱动加载成功");
        } catch (ClassNotFoundException e) {
            System.out.println("  ❌ MySQL驱动加载失败: " + e.getMessage());
        }
    }
}
EOF

echo "编译并运行驱动测试..."
javac test-driver-loading.java
if [ $? -eq 0 ]; then
    java -cp ./spark-task.jar:/opt/spark/jars/*:/opt/spark/jars/clickhouse-jdbc-0.4.6.jar:/opt/spark/jars/mysql-connector-j-8.0.33.jar test-driver-loading
else
    echo "编译失败，跳过驱动测试"
fi

# 清理
rm -f test-driver-loading.java test-driver-loading.class

echo ""
echo "📝 下一步操作:"
echo "1. 检查驱动文件是否存在"
echo "2. 如果不存在，下载相应的驱动文件"
echo "3. 重新测试Spark任务执行"
