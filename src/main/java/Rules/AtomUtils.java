package Rules;

import Config.AtomConfig;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

//todo 接收一个规则字符串，将其解析成最小单位的规则
public class AtomUtils {
    //todo 用来匹配形如 变量名+操作符+数值 这样的结构
    //      ([A-Za-z_][A-Za-z0-9_]*): 这是捕获组 1。它用于匹配变量名（在代码中称为 code）。规则是：必须以字母或下划线开头，后面可以跟任意数量的字母、数字或下划线。\\s*: 匹配任意数量的空白字符（比如空格）。
    //      (>=|<=|=|>|<): 这是捕获组 2。它用于匹配比较操作符。\\s*: 再次匹配空白字符。
    //      ([0-9]+(?:\\.[0-9]+)?): 这是捕获组 3。它用于匹配数值，这个值可以是整数（如 100）或小数（如 99.5）。
    private static final Pattern P = Pattern.compile("([A-Za-z_][A-Za-z0-9_]*)\\s*(>=|<=|=|>|<)\\s*([0-9]+(?:\\.[0-9]+)?)");

    public static List<AtomConfig> extractAtomConfigs(String expression){
        List<AtomConfig> atomList = new ArrayList<>();
        //创建一个 Matcher 对象，用上面定义的正则表达式去匹配输入的 expression 字符串。
        Matcher m = P.matcher(expression);
        //循环找下一个
        while(m.find()){
            //捕获变量名
            String code = m.group(1).trim();
            //捕获操作符
            String op = m.group(2);
            //捕获值
            double value = Double.parseDouble(m.group(3));
            atomList.add(new AtomConfig(code,op,value));
        }
        return atomList;
    }

    public static Set<String> extractCodes(String expression){
        List<AtomConfig> atoms = extractAtomConfigs(expression);
        Set<String> s = new HashSet<>();
        for(AtomConfig atomConfig : atoms){
            s.add(atomConfig.getCode());
        }
        return s;
    }
}
