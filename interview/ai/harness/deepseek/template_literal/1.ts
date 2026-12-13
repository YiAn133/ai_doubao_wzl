const Prompt = "你一名{role},专门为用户回答{question},回答的语言是{language}"

type Promptvars = Record<string , string>

function getPromppt<T extends Promptvars>(
    template:string,
    
){

}





// 正则表达式
Prompt.replace(
    /\{(\w+)\}/g,
    (oragin,key) => {
        return key.toUpperCase()
    }
)

console.log(Prompt);
