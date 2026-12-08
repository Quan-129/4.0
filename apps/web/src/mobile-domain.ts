/** Mobile viewport and gesture helpers. No storage or game state mutation. */
export function keyboardIsOpen(layoutHeight:number,visibleHeight:number,focused:boolean,scale=1){return focused&&scale<=1.05&&layoutHeight-visibleHeight>100;}
export function pdfGesturePage(page:number,total:number,dx:number,dy:number,canPan:boolean){if(canPan||Math.abs(dx)<65||Math.abs(dx)<Math.abs(dy)*1.6)return page;return Math.max(1,Math.min(total,page+(dx<0?1:-1)));}
export function pdfGestureZoom(zoom:number,initial:number,last:number){if(initial<=0||last<=0||Math.abs(last/initial-1)<.08)return zoom;return Math.max(.75,Math.min(2.5,Math.round(zoom*last/initial*20)/20));}
