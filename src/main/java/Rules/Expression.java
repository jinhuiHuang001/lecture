package Rules;

import org.apache.spark.sql.*;

import java.util.*;

import static org.apache.spark.sql.functions.*;

//todo 创造一个解析器，用来解析指标
public class Expression {

    //todo 词法类型，包含了括号、逻辑词、比较运算符、标识符和数字
    enum Type {LPAREN, RPAREN, AND, OR, GE, LE, EQ, GT, LT, IDENT, NUMBER, EOF}

    //todo 该类封装了词法类型(Type token)和原始文本(String text)
    static class Tok {
        final Type token;
        final String text;

        Tok(Type token, String text) {
            this.token = token;
            this.text = text;
        }

        @Override
        public String toString() {
            return token + "(" + text + ")";
        }
    }

    //todo 分词器：将字符串切成词
    //  扫描输入的字符串，并根据预定义的规则将其分解成一系列的Tok对象
    //      每个对象包含词的类型和文本内容
    static class Lexer {
        private final String s;
        private int i = 0;

        Lexer(String s) {
            this.s = s;
        }

        //todo 根据当前的字符识别出下一个词
        Tok next() {
            int n = s.length();
            //首先跳过空格
            while (i < n && Character.isWhitespace(s.charAt(i))) {
                i++;
            }
            if (i >= n) {
                return new Tok(Type.EOF, null);
            }

            char c = s.charAt(i);

            //识别括号
            if (c == '(') {
                i++;
                return new Tok(Type.LPAREN, s);
            }
            if (c == ')') {
                i++;
                return new Tok(Type.RPAREN, s);
            }

            //识别比较运算符
            if (c == '>') {
                if (i + 1 < n && s.charAt(i + 1) == '=') {
                    i += 2;
                    return new Tok(Type.GE, ">=");
                }
                i++;
                return new Tok(Type.GT, ">");
            }
            if (c == '<') {
                if (i + 1 < n && s.charAt(i + 1) == '=') {
                    i += 2;
                    return new Tok(Type.LE, "<=");
                }
                i++;
                return new Tok(Type.LT, "<");
            }
            if (c == '=') {
                i++;
                return new Tok(Type.EQ, "=");
            }

            //标识符或者逻辑符
            if (Character.isLetter(c) || c == '_') {
                int start = i;
                //判断是字符还是数字
                while (i < n && (Character.isLetterOrDigit(s.charAt(i)) || s.charAt(i) == '_')) {
                    i++;
                }
                String word = s.substring(start, i);
                //变成大写
                String up = word.toUpperCase(Locale.ROOT);
                //获取逻辑符号
                if (up.equals("AND")) return new Tok(Type.AND, "AND");
                if (up.equals("OR")) return new Tok(Type.OR, "OR");
                //获取标识符
                return new Tok(Type.IDENT, word);
            }

            //数字，可以有小数
            if (Character.isDigit(c)) {
                int start = i;
                while (i < n && (Character.isDigit(s.charAt(i)) || s.charAt(i) == '.')) {
                    i++;
                }
                return new Tok(Type.NUMBER, s.substring(start, i));
            }

            //抛出错误
            throw new IllegalStateException("存在非法字符：" + i + "，位置为：" + c);
        }
    }

    //todo 语法解释器
    //  理解词的含义并构建结构
    //      接收 Lexer 提供的词，并根据语法规则将它们组合起来，最终生成一个可执行的 Spark Column 对象
    static class Parser {

        //储存从Lexer切取的所有数据
        private final List<Tok> tokens;

        //指针，指向正在解析的tokens
        private int p = 0;

        //存放解析完毕的合格指标名称
        private final Set<String> allowed;

        //todo 进行构造函数
        Parser(String expression, Set<String> allowed) {
            //先创建一个Lexer实例
            Lexer lexer = new Lexer(expression);
            List<Tok> list = new ArrayList<>();
            Tok t;
            //通过循环将token写入list里面
            while ((t = lexer.next()).token != Type.EOF) {
                list.add(t);
            }
            //标记表达式的结束
            list.add(new Tok(Type.EOF, ""));
            this.tokens = list;
            this.allowed = allowed;

            //todo 测试
            for (Tok tok : list) {
                System.out.println(tok);
            }

        }

        //只看当前p指针所在位置的token，不对其进行任何操作
        private Tok peek() {
            return tokens.get(p);
        }

        //读取完p指针所在位置的token，看完后指针向后移动一位
        private Tok consume() {
            return tokens.get(p++);
        }

        //如果当前的token与预期中的一样，则返回true，否则返回false
        private boolean match(Type t) {
            if ((peek().token == t)) {
                p++;
                return true;
            }
            return false;
        }

        //如果当前的token不符合预期的值，直接抛出错误异常
        private void expect(Type t, String msg) {
            if (!match(t)) {
                throw new IllegalArgumentException(msg + "，遇到：" + peek().text);
            }
        }

        boolean atEnd() {
            return peek().token == Type.EOF;
        }

        //todo 递归下降解析
        //     先处理优先级最低的OR
        Column parseExpr() {
            Column left = parseTerm();  //先解析左边的
            while (peek().token == Type.OR) {     //如果后面有"OR"
                consume();      //省略OR
                Column right = parseTerm();     //解析右边的
                left = left.or(right);  //将两个Column用"OR"连起来
            }
            return left;
        }

        //todo 再解析AND
        Column parseTerm() {
            Column left = parseFactor();
            while (peek().token == Type.AND) {
                consume();
                Column right = parseFactor();
                left = left.and(right);
            }
            return left;
        }

        //todo 再解析括号(最高优先级)
        Column parseFactor() {
            if (match(Type.LPAREN)) {   //遇到左括号时
                Column inner = parseExpr();     //调用最低优先级的方法来完成括号内完整表达式的实现
                expect(Type.RPAREN, "缺少右括号 ')'");   //确保有右括号在
                return inner;
            }
            return parseComparison();   //什么都没有就是一个最基本的表达式
        }

        //todo 最后解析基本表达式(A>0)
        Column parseComparison() {
            Tok id = consume();     //消耗并获取到标识符
            //错误异常检查
            if (id.token != Type.IDENT) {
                throw new IllegalArgumentException("需要指标名，遇到：" + id.text);
            }
            if (!allowed.contains(id.text)) {
                throw new IllegalArgumentException("未知指标：" + id.text);
            }
            Tok op = consume();     //消耗并获取运算符
            Tok num = consume();    //消耗并获取数字
            if (num.token != Type.NUMBER) {
                throw new IllegalArgumentException("比较运算符后需要数字，遇到：" + num.text);
            }
            //对字符数字进行转换
            double v;
            try {
                v = Double.parseDouble(num.text);
            } catch (NumberFormatException e) {
                throw new IllegalArgumentException("非法数字：" + num.text);
            }
            //根据运算符的类型生成Column
            Column c = col(id.text).cast("double"); // 添加 cast
            switch (op.token) {
                case EQ:
                    return c.equalTo(lit(v));
                case GT:
                    return c.gt(lit(v));
                case LT:
                    return c.lt(lit(v));
                case GE:
                    return c.geq(lit(v));
                case LE:
                    return c.leq(lit(v));
                default:
                    throw new IllegalArgumentException("不支持的运算符：" + op.text);
            }
        }

    }

    //todo 对外接口：把字符串表达式解析为 Spark Column（带优先级与校验）
    public static Column toPredicate(String expr, Set<String> allowedMetrics) {
        //创建一个实例，完成分词
        Parser p = new Parser(expr, allowedMetrics);
        //进行语法解析
        Column col = p.parseExpr();
        if (!p.atEnd()) {
            throw new IllegalArgumentException("表达式末尾存在多余内容，遇到：" + p.peek().text);
        }
        return col;
    }
}