import {createElement,Fragment,type ReactNode} from 'react';
import {studyMathSpans,type MathNode,type MathSpan} from './study-math-domain';
function mathElement(node:MathNode,key?:number):ReactNode{
 return createElement(node.tag,{key},node.value??node.children?.map((c,i)=>mathElement(c,i)));
}
export function Formula({span}:{span:MathSpan}){
 return createElement('math',{className:'study-math',display:'inline','aria-label':span.raw},createElement('semantics',null,mathElement(span.node),createElement('annotation',{encoding:'text/plain'},span.raw)));
}
export function MathText({text,enabled=true}:{text:string,enabled?:boolean}){
 if(!enabled)return <>{text}</>;
 const spans=studyMathSpans(text),chars=Array.from(text.normalize('NFC'));let start=0;
 return <>{spans.map(s=>{const before=chars.slice(start,s.start).join('');start=s.end;return <Fragment key={s.start}>{before}<Formula span={s}/></Fragment>;})}{chars.slice(start).join('')}</>;
}
