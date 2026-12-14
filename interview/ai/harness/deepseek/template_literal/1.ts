// Record<K, V>  是TS 内置工具类型，表示键为K 类型， 职为V 类型的对象 
type PromptVars = Record<string, string | number>;

const prompt2 = "你是一个{role}, 请用{language}回答问题：{question}";
// 告诉ts, 这个函数支持接收一个自定义类型T
function parsePrompt<T extends PromptVars>(
  template: string,
  vars: T,
  defaults: Partial<T>={}
):string {
  const values = {
    ...defaults,
    ...vars
  };
  return template.replace(
    /\{(\w+)\}/g,
    (_, key: string) => {
      if (!(key in values)) {
        throw new Error(`缺少变量${key}`);
      } 
      return String(values[key])
    }
  )
}

// const result = parsePrompt<PromptVars>(
//   prompt2,
//   {
//     role: "AI 助手",
//     language: "中文",
//     question: "什么是TypeScript"
//   },
//   {
//     language: "中文"
//   }
// )

// console.log(result);

try {

  const result = parsePrompt<PromptVars>(
    prompt2,
    {
      role: "AI 助手",
      language: "中文"
    },
    {
      language: "英文"
    }
  )
  console.log(result);
} catch (error) {
  console.log((error as Error).message);
}
