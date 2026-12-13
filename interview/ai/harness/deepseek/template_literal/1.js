"use strict";
const Prompt2 = "你一名{role},专门为用户回答{question},回答的语言是{language}";
// 正则表达式
Prompt2.replace(/\{(\w+)\}/g, (oragin, key) => {
    console.log(oragin , key);
    
    return key.toUpperCase();
});
console.log(Prompt2);
