// Deliberately synthetic: verifies structure only; never served as actual study data.
export function fixturePacks(){
 const counts=[14,14,15,15,15,16,14,12,14,14,12,19,16,15,19,15],days=[1,1,1,2,2,3,3,4,4,4,5,5,6,6,7,7];
 return Array.from({length:7},(_,d)=>({schema:'n2-day-1',course:'kanji',day:d+1,source:'Synthetic test fixture',groups:counts.flatMap((count,i)=>days[i]===d+1?[{title:'Bài '+(i+60)+' · 試 (TEST)',items:Array.from({length:count},(_,j)=>{const n=(i+60)+'-'+(j+1);return {id:'k'+(i+60)+'-1-'+(j+1),jp:'試'+n,furigana:'かな'+n,romaji:'kana'+n,meaning:'Nghĩa '+n,hanviet:'HÁN '+n,source:'Synthetic fixture',steps:['Fixture'],styles:Array.from({length:4},()=>[{text:'Fixture'}])}})}]:[])}));
}
