package Config;

import lombok.*;

//todo 原子子规则
@Getter
@AllArgsConstructor
public class AtomConfig {
    private final String code;  //指标名称
    private final String op;    //符号
    private final double value; //阈值
    public String normalized(){
        return code+op+value;
    }
}
