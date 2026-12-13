// Topic-based links, not a new learning-progress event.
const links:Record<number,number[]>={1:[1],2:[2],3:[2],4:[3,4],5:[5],6:[6,7],7:[8],8:[9],9:[10,11],10:[12,13],11:[14],12:[15],13:[17],14:[18,19],15:[17,19],16:[20,26],17:[21,26],18:[22,21,26],19:[23,24],20:[24,25,26],21:[26,20,21,22,23,24,25],22:[27,28],23:[29],24:[30],25:[31],26:[33],27:[32,33],28:[34,35],29:[36],30:[16]};
export function relatedLawMaps(cluster:number,title=''){
 const ids=links[cluster]??[];
 const prefer=cluster===4&&/văn bản|hiệu lực|thẩm quyền/i.test(title)?4:cluster===6&&/vi phạm|trách nhiệm/i.test(title)?7:cluster===9&&/giai đoạn|đồng phạm|chưa đạt|chuẩn bị/i.test(title)?11:cluster===10&&/tổng hợp/i.test(title)?13:cluster===14&&/đòi|ngay tình|bài|mượn/i.test(title)?19:cluster===20&&/trích|bù|tỷ lệ/i.test(title)?25:cluster===22&&/thử việc/i.test(title)?28:cluster===27&&/vật chất/i.test(title)?33:cluster===28&&/chuyển giao|chuyển nhượng|sử dụng/i.test(title)?35:ids[0];
 return ids.slice().sort((a,b)=>Number(b===prefer)-Number(a===prefer));
}
