/** Keep the active line within a bounded reading band without moving the page. */
export function caretScrollTop(top:number,bottom:number,current:number,height:number,scrollHeight:number){
 const max=Math.max(0,scrollHeight-height);
 const margin=Math.min(24,Math.max(4,height*.12));
 const line=Math.max(1,bottom-top);
 let next=current;
 if(bottom>current+height-margin)next=top-Math.max(margin,(height-line)*.36);
 else if(top<current+margin)next=top-margin;
 return Math.max(0,Math.min(max,next));
}
export function followTypingCaret(container:HTMLElement|null,caret:HTMLElement|null,editor?:HTMLTextAreaElement|null){
 if(!container||!caret||!container.contains(caret))return;
 const box=container.getBoundingClientRect(),rect=caret.getBoundingClientRect();
 const top=rect.top-box.top-container.clientTop+container.scrollTop,bottom=rect.bottom-box.top-container.clientTop+container.scrollTop;
 // Hidden text input is positioned at the real visual cursor, so native input/IME scrolling never seeks the first line.
 if(editor){editor.style.top=Math.max(0,top)+'px';editor.style.left=Math.max(0,Math.min(container.clientWidth-2,rect.left-box.left-container.clientLeft+container.scrollLeft))+'px';}
 const next=caretScrollTop(top,bottom,container.scrollTop,container.clientHeight,container.scrollHeight);
 if(Math.abs(next-container.scrollTop)>.5)container.scrollTop=next;
}
