// IM1025 pilot: original study notes, numerical datasets transcribed from Bài 2 and Quiz 08.
// No original PDF, quiz options, attempts or personal information in this public repository.
export const days=['Hoạch định và Gantt','AON và CPM','PERT cơ bản','PERT nâng cao','Rút ngắn tiến độ','Tối ưu chi phí','EVM cơ bản','Chỉ số và dự báo','EVM nâng cao','Kết thúc và tổng ôn'];
export type Task={id:string,t:number,before:string[]};
export const bai2:Task[]=[{id:'A',t:5,before:[]},{id:'B',t:3,before:[]},{id:'C',t:8,before:['A']},{id:'D',t:7,before:['A','B']},{id:'E',t:7,before:[]},{id:'F',t:4,before:['C','D','E']},{id:'G',t:5,before:['F']}];
export const quiz08:Task[]=[{id:'A',t:4,before:[]},{id:'B',t:6,before:[]},{id:'C',t:3,before:[]},{id:'D',t:5,before:['A']},{id:'E',t:4,before:['A','B']},{id:'F',t:6,before:['C']},{id:'G',t:3,before:['D','E']},{id:'H',t:5,before:['E','F']},{id:'I',t:4,before:['G','H']},{id:'J',t:2,before:['I']}];
export const variant=quiz08.map(t=>({...t,t:t.id==='D'?9:t.t}));
export type Row=Task&{es:number,ef:number,ls:number,lf:number,sl:number};
export function schedule(tasks:Task[]){
 if(!tasks.length||new Set(tasks.map(t=>t.id)).size!==tasks.length||tasks.some(t=>!t.id||!Number.isFinite(t.t)||t.t<=0||t.before.some(b=>!tasks.some(x=>x.id===b))))throw Error('Dữ kiện mạng không hợp lệ');
 const rows:Row[]=[];const pending=[...tasks];
 while(pending.length){const i=pending.findIndex(t=>t.before.every(b=>rows.some(r=>r.id===b)));if(i<0)throw Error('Mạng có vòng lặp');const t=pending.splice(i,1)[0];const es=Math.max(0,...t.before.map(b=>rows.find(r=>r.id===b)!.ef));rows.push({...t,es,ef:es+t.t,ls:0,lf:0,sl:0});}
 const duration=Math.max(...rows.map(r=>r.ef));
 for(const r of [...rows].reverse()){const after=rows.filter(x=>x.before.includes(r.id));r.lf=after.length?Math.min(...after.map(x=>x.ls)):duration;r.ls=r.lf-r.t;r.sl=r.ls-r.es;}
 return {rows,duration};
}
export type Gantt={tasks:Task[],active:string[],known:string[],marker?:number,showLate?:boolean};
export type Part={title:string,text:string,visual:string[][],cues:number[],source:string,chart?:Gantt,table?:undefined,math?:string};
export type Cluster={id:number,day:number,title:string,parts:Part[]};
function p(title:string,text:string,source:string,visual:string[][],chart?:Gantt,math?:string):Part{return {title,text,source,visual,cues:visual.map((_,i)=>Array.from(text.normalize('NFC')).length),chart,math};}
const ch4='Ch4 · slide 4-1–4-32; vở ghi Ngày 01–02';
const source2='Mục 06 · panel Bài 2; slide 4-32';
const q8='Mục 05 · Quiz 08, trang 1–5';
function forward(tasks:Task[],source:string){const {rows,duration}=schedule(tasks);return rows.map((r,i)=>{
 const predecessor=r.before.map(b=>rows.find(x=>x.id===b)!.ef);
 const expr=predecessor.length>1?'max('+predecessor.join(', ')+')':String(predecessor[0]??0);
 const es='ES('+r.id+') = '+expr+(predecessor.length>1?' = '+r.es:'');
 const ef='EF('+r.id+') = '+r.es+' + '+r.t+' = '+r.ef;
 const part=p('Tính công tác '+r.id,es+'; '+ef,source,[[r.before.length?'Chờ '+r.before.join(', '):'Không có công tác trước',es],['Kết thúc sớm',ef]],{tasks,active:[r.id],known:rows.slice(0,i).map(x=>x.id)},es+'; '+ef);part.cues[0]=es.length;return part;
 });}
function c(id:number,title:string,parts:Part[]):Cluster{return {id,day:111,title,parts};}
export const clusters:Cluster[]=[
 c(11101,'Hiểu hoạch định',[
 p('Bản chất','Hoạch định là quyết định trước các hành động để đạt mục tiêu dự án trong môi trường đã dự báo.',ch4,[['Mục tiêu','Hành động → kết quả']]),
 p('Mục đích','Phân tích công việc, dự báo khó khăn, thiết lập nguồn lực, phối hợp kiểm soát và cung cấp dữ liệu cho kế hoạch tương lai.',ch4,[['Phân tích','Công việc và trình tự'],['Dự báo','Khó khăn và đối sách'],['Kiểm soát','Tiến độ, chi phí, nguồn lực']]),
 p('Câu hỏi hoạch định','What: làm gì; How: làm thế nào; When: khi nào; Who: ai làm; How much: chi phí; Resources: nguồn lực.',ch4,[['What / How','Nội dung và phương pháp'],['When / Who','Thời gian và người thực hiện'],['How much / Resources','Chi phí và nguồn lực']]),
 p('Lợi ích và bẫy','Kế hoạch tạo chuẩn để phối hợp và kiểm soát. Kế hoạch có thể được điều chỉnh trong vòng đời dự án.',ch4,[['Kế hoạch','Chuẩn kiểm soát'],['Thực tế','So sánh và điều chỉnh']])
 ]),
 c(11102,'SMART và WBS',[
 p('Sáu bước','Xác định mục tiêu, xác định công việc, tổ chức, kế hoạch tài chính và nguồn lực, lập tiến độ, kế hoạch kiểm soát.',ch4,[['1–2','Mục tiêu → công việc'],['3–4','Tổ chức → tài chính và nguồn lực'],['5–6','Tiến độ → kiểm soát']]),
 p('SMART','S: Specific; M: Measurable; A: Assignable; R: Realistic; T: Time-bound.',ch4,[['S / M','Cụ thể / đo được'],['A / R','Phân công được / thực tiễn'],['T','Giới hạn thời gian']]),
 p('WBS','WBS phân rã dự án thành các gói công việc để xác định đầy đủ phạm vi, nguồn lực, thời gian, chi phí và trách nhiệm.',ch4,[['Dự án','Hạng mục → gói công việc']]),
 p('Gói công việc','Gói công việc có kết quả đo được, điểm bắt đầu và kết thúc rõ, ước tính được nguồn lực và kiểm soát được.',ch4,[['Gói công việc','Đo được · ước tính được · kiểm soát được']]),
 p('Phân biệt','WBS phân rã công việc, không trực tiếp biểu diễn thứ tự thời gian như sơ đồ tiến độ.',ch4,[['WBS','Phân rã'],['Gantt','Tiến độ']])
 ]),
 c(11103,'Tổ chức và kiểm soát',[
 p('Tổ chức','Xác định nhân sự, phân công trách nhiệm và quyền lực, thiết lập phối hợp và dòng thông tin.',ch4,[['Tổ chức','Nhân sự → trách nhiệm → phối hợp']]),
 p('Ma trận trách nhiệm','R thực hiện, A chịu trách nhiệm giải trình, C được tham vấn, I được thông báo. R không nhất thiết là A.',ch4,[['R / A','Thực hiện / giải trình'],['C / I','Tham vấn / thông báo']]),
 p('Nguồn lực','Từ WBS xác định nguồn lực từng công việc, dự toán chi phí, tổng hợp ngân sách và kế hoạch dòng tiền.',ch4,[['WBS','Nguồn lực → dự toán'],['Tài chính','Ngân sách + dòng tiền']]),
 p('Tiến độ và kiểm soát','Lập tiến độ xác định thời gian và trình tự. Kế hoạch kiểm soát quy định mốc đánh giá, người kiểm soát và tiêu chuẩn.',ch4,[['Tiến độ','Khi nào thực hiện'],['Kiểm soát','Đo lường và so sánh']]),
 p('Tiêu chuẩn','Content: đủ nội dung; Understandability: dễ hiểu; Changeability: có thể thay đổi; Usability: có thể sử dụng.',ch4,[['Content / Understandability','Đủ, rõ'],['Changeability / Usability','Điều chỉnh, sử dụng được']])
 ]),
 c(11104,'Đọc Gantt đúng quy ước',[
 p('Trục và thanh','Trục tung là công tác, trục hoành là thời gian. Thanh [s; f) có độ dài f - s.',q8,[['Trục tung','Công tác'],['Trục hoành','Thời gian']]),
 p('Ưu nhược điểm','Gantt dễ vẽ, dễ đọc nhưng khó thể hiện quan hệ trước sau phức tạp. Không suy đường găng chỉ từ độ dài thanh.',ch4+'; '+q8+' câu 6',[['Gantt','Dễ đọc thời gian'],['Giới hạn','Cần thêm quan hệ trước sau']]),
 p('Quy trình','ES là bắt đầu sớm, EF là kết thúc sớm, t là thời lượng. Dự án bắt đầu tại mốc 0.',source2,[['ES / EF','Bắt đầu / kết thúc sớm'],['t','Thời lượng']]),
 p('Công thức','ES = max(EF trước); EF = ES + t',source2,[['Tính xuôi','ES lấy lớn nhất'],['Kết thúc','EF cộng thời lượng']],undefined,'ES = max(EF trước); EF = ES + t'),
 p('Đọc mốc','Tại thời điểm x, công tác đã xong nếu EF <= x; đang làm nếu ES <= x < EF.',q8,[['Hoàn thành','EF <= x'],['Đang thực hiện','ES <= x < EF']])
 ]),
 c(11105,'Bài 2 · lịch sớm',[
 p('Dữ kiện','Tính lịch sớm theo quan hệ trước sau và thời lượng tính bằng tuần; bắt đầu tại 0.',source2,[['Bảng dữ kiện','Công tác | trước | t']],{tasks:bai2,active:[],known:[]}),
 ...forward(bai2,source2),
 p('Thời gian dự án','T = max(EF) = 22 tuần; tuyến A-C-F-G dài 22 tuần.',source2,[['Thời gian dự án','22 tuần'],['Tuyến dài nhất','A-C-F-G']],{tasks:bai2,active:['A','C','F','G'],known:bai2.map(t=>t.id)},'T = 5 + 8 + 4 + 5 = 22'),
 p('Bẫy','F phải chờ cả C, D và E. Không cộng thời lượng mọi công tác song song.',source2,[['C / D / E','F chờ max(13,12,7)']],{tasks:bai2,active:['C','D','E','F'],known:bai2.map(t=>t.id)})
 ]),
 c(11106,'Quiz 08 · luyện gõ lịch sớm',[
 p('Dữ kiện','Lập Gantt lịch sớm cho mạng 10 công tác theo bảng; thời gian tính bằng tuần.',q8,[['Đọc bảng','Công tác | trước | t']],{tasks:quiz08,active:[],known:[]}),
 ...forward(quiz08,q8),
 p('Mốc 9','Tại mốc 9, A, B, C, D, F đã hoàn thành, kể cả D và F kết thúc đúng mốc 9. Có 5 công tác.',q8+' · câu 3',[['EF <= 9','A, B, C, D, F'],['Kết quả','5 công tác']],{tasks:quiz08,active:['A','B','C','D','F'],known:quiz08.map(t=>t.id),marker:9}),
 p('Thời gian dự án','T = EF(J) = 21 tuần. Tuyến B-E-H-I-J dài 21 tuần.',q8+' · câu 1, 5, 7, 10',[['Tuyến dài nhất','B-E-H-I-J'],['T','21 tuần']],{tasks:quiz08,active:['B','E','H','I','J'],known:quiz08.map(t=>t.id)},'T = 6 + 4 + 5 + 4 + 2 = 21'),
 p('Thay đổi D','Nếu D tăng từ 5 lên 9 tuần thì EF(D) = 13; ES(G) = max(13, 10) = 13; EF(G) = 16.',q8+' · câu 9',[['D','EF = 13'],['G','ES = 13; EF = 16']],{tasks:variant,active:['D','G'],known:variant.map(t=>t.id)}),
 p('Tính lại phần sau','ES(I) = max(16, 15) = 16; EF(I) = 20; EF(J) = 22. Dự án tăng 1 tuần.',q8+' · câu 9',[['I','ES 16; EF 20'],['J','EF 22']],{tasks:variant,active:['G','I','J'],known:variant.map(t=>t.id)}),
 p('Chuyển sang 11.2','Dự trữ và công tác không găng cần lượt tính ngược. Các câu 2, 4, 8 sẽ học cùng LS, LF, SL ở Ngày 11.2.',q8,[['Lịch sớm','Đã tính ES/EF'],['Lịch muộn','Học tiếp 11.2']])
 ])
];
export const clustersForDay=(day:number)=>clusters.filter(c=>c.day===day);
/** Reveal only after each authored semantic clause has been typed correctly. */
export function prefixLength(raw:string,target:string){const a=Array.from(norm(raw)),b=Array.from(norm(target));let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;return i;}
export const visibleCount=(part:Part,raw:string)=>{if(part.math){const a=Array.from(raw.normalize('NFC')),b=Array.from(part.text.normalize('NFC'));let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;return part.cues.filter(c=>i>=c).length;}return part.cues.filter(c=>prefixLength(raw,part.text)>=c).length;};
export type EventKind='segment'|'star'|'self_report'|'segment_star'|'review_segment';
export type ShadowEvent={user_id:string,event_id:string,cluster_id:number,kind:EventKind,value:number,created_at?:string,studied_at?:string};
export function clusterState(events:ShadowEvent[],id:number){const entries=events.filter(e=>e.cluster_id===id);const selfReported=entries.some(e=>e.kind==='self_report');const done=new Set(entries.filter(e=>e.kind==='segment').map(e=>e.value));const star=entries.filter(e=>e.kind==='star').at(-1)?.value===1;const c=clusters.find(x=>x.id===id);return {selfReported,done,star,completed:selfReported||!!c&&c.parts.every((_,i)=>done.has(i))};}
export const shadowDay=(n:number)=>n>=111&&n<=121&&Number.isInteger(n);
export const norm=(s:string)=>s.normalize('NFC').toLocaleLowerCase('vi');
export const matches=(a:string,b:string)=>norm(a)===norm(b);

/** Count actual completed ordinals, not whole clusters. Self-reported clusters count as complete. */
export function segmentProgress(list:Cluster[],state:(id:number)=>ReturnType<typeof clusterState>){
 const segments=list.flatMap(c=>{const v=state(c.id);return c.parts.map((_,index)=>({clusterId:c.id,index,done:v.selfReported||v.done.has(index)}));});
 const total=segments.length,done=segments.filter(x=>x.done).length;
 return {segments,total,done,percent:total?Math.floor(done/total*100):0};
}

/** Encoded value: ordinal * 2 + enabled; legacy cluster stars remain separate. */
export function segmentStarValue(index:number,enabled:boolean){if(!Number.isInteger(index)||index<0||index>99)throw Error('Đoạn không hợp lệ');return index*2+(enabled?1:0);}
export function starredSegments(events:ShadowEvent[],cluster:Cluster){
 const result=new Set<number>();
 for(const e of events){if(e.cluster_id!==cluster.id||e.kind!=='segment_star'||!Number.isInteger(e.value)||e.value<0||e.value>199)continue;const index=Math.floor(e.value/2);if(index>=cluster.parts.length)continue;if(e.value%2)result.add(index);else result.delete(index);}
 return result;
}
export function starredItems(list:Cluster[],getStars:(c:Cluster)=>Set<number>){return list.flatMap(cluster=>cluster.parts.flatMap((_,index)=>getStars(cluster).has(index)?[{cluster,index}]:[]));}

export type ShadowItem={cluster:Cluster,index:number};
export const shadowItemKey=(item:ShadowItem)=>item.cluster.id+':'+item.index;
export function adjacentShadowItem(items:ShadowItem[],item:ShadowItem,delta:-1|1){const i=items.findIndex(x=>shadowItemKey(x)===shadowItemKey(item));return i<0?undefined:items[i+delta];}
export function chooseShadowItem(items:ShadowItem[],selectedKey:string|null,state:(id:number)=>ReturnType<typeof clusterState>){
 return (selectedKey===null?undefined:items.find(x=>shadowItemKey(x)===selectedKey))??items.find(x=>{const v=state(x.cluster.id);return !v.completed&&!v.done.has(x.index);});
}

export const reviewIntervals=[1,3,7] as const;
export type ReviewInterval=typeof reviewIntervals[number];
export type DueReview={cluster:Cluster,index:number,interval:ReviewInterval,dueDate:string};
export const reviewValue=(index:number,interval:ReviewInterval)=>index*10+interval;
// Date boundary is UTC+07:00 (course calendar), not server receipt time.
function dayNumber(iso:string){const t=Date.parse(iso);return Number.isFinite(t)?Math.floor((t+7*3600000)/86400000):null;}
export function dueReviews(events:ShadowEvent[],now=new Date().toISOString()){
 const today=dayNumber(now);if(today===null)return [];
 const result:DueReview[]=[];
 for(const cluster of clusters)for(let index=0;index<cluster.parts.length;index++){
  const starts=events.filter(e=>e.cluster_id===cluster.id&&e.kind==='segment'&&e.value===index).map(e=>dayNumber(e.studied_at??e.created_at??'')).filter((n):n is number=>n!==null);
  if(!starts.length)continue;const first=Math.min(...starts);
  for(const interval of reviewIntervals){
   if(first+interval>today||events.some(e=>e.cluster_id===cluster.id&&e.kind==='review_segment'&&e.value===reviewValue(index,interval)))continue;
   result.push({cluster,index,interval,dueDate:new Date((first+interval)*86400000).toISOString().slice(0,10)});
  }
 }
 return result.sort((a,b)=>a.dueDate.localeCompare(b.dueDate)||a.cluster.id-b.cluster.id||a.index-b.index);
}
