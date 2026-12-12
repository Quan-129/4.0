// IM1025 pilot: original study notes, numerical datasets transcribed from Bài 2 and Quiz 08.
// No original PDF, quiz options, attempts or personal information in this public repository.
export const days=['Hoạch định và Gantt','AON và CPM','PERT cơ bản','PERT nâng cao','Rút ngắn tiến độ','Tối ưu chi phí','EVM cơ bản','Chỉ số và dự báo','EVM nâng cao','Kết thúc và tổng ôn'];
export type Task={id:string,t:number,before:string[],label?:string};
export const bai2:Task[]=[{id:'A',t:5,before:[]},{id:'B',t:3,before:[]},{id:'C',t:8,before:['A']},{id:'D',t:7,before:['A','B']},{id:'E',t:7,before:[]},{id:'F',t:4,before:['C','D','E']},{id:'G',t:5,before:['F']}];
export const quiz08:Task[]=[{id:'A',t:4,before:[]},{id:'B',t:6,before:[]},{id:'C',t:3,before:[]},{id:'D',t:5,before:['A']},{id:'E',t:4,before:['A','B']},{id:'F',t:6,before:['C']},{id:'G',t:3,before:['D','E']},{id:'H',t:5,before:['E','F']},{id:'I',t:4,before:['G','H']},{id:'J',t:2,before:['I']}];
// Slide 4-28: dự án lắp đặt thiết bị lọc không khí. Bảng 4-30 cho % hoàn thành.
export const airFilter:Task[]=[
 {id:'A',t:2,before:[],label:'Bộ phận bên trong'},
 {id:'B',t:3,before:[],label:'Mái và sàn'},
 {id:'C',t:2,before:['A'],label:'Ống gom khói'},
 {id:'D',t:4,before:['B'],label:'Bê tông và khung'},
 {id:'E',t:4,before:['C'],label:'Cửa lò chịu nhiệt'},
 {id:'F',t:3,before:['C'],label:'Hệ thống kiểm soát'},
 {id:'G',t:5,before:['D','E'],label:'Thiết bị lọc khí'},
 {id:'H',t:2,before:['F','G'],label:'Kiểm tra và thử nghiệm'}
];
export const airProgress:Record<string,number>={A:100,B:100,C:100,D:100,E:60,F:0,G:0,H:0};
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
export type Gantt={tasks:Task[],active:string[],known:string[],marker?:number,showLate?:boolean,progress?:Record<string,number>,reveal?:string[][],network?:boolean};
export type Part={title:string,text:string,visual:string[][],cues:number[],source:string,chart?:Gantt,table?:undefined,math?:string;diagram?:'wbs'|'raci'|'roles'};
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
 const part=p('Tính công tác '+r.id,es+'; '+ef,source,[[r.before.length?'Chờ '+r.before.join(', '):'Không có công tác trước',es],['Kết thúc sớm',ef]],{tasks,active:[r.id],known:rows.slice(0,i).map(x=>x.id),network:tasks===bai2},es+'; '+ef);part.cues[0]=es.length;return part;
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
 p('Gói công việc','Gói công việc có kết quả đo được, liên hệ mục tiêu dự án, bắt đầu và kết thúc rõ, quản lý và dự toán được; thường độc lập, gồm chuỗi công việc liên tục.',ch4,[['Gói công việc','Đo được · ước tính được · kiểm soát được']]),
 p('Phân biệt','WBS phân rã công việc, không trực tiếp biểu diễn thứ tự thời gian như sơ đồ tiến độ.',ch4,[['WBS','Phân rã'],['Gantt','Tiến độ']])
 ]),
 c(11103,'Tổ chức và kiểm soát',[
 p('Tổ chức','Xác định nhân sự, phân công trách nhiệm và quyền lực, thiết lập phối hợp và dòng thông tin.',ch4,[['Tổ chức','Nhân sự → trách nhiệm → phối hợp']]),
 p('Ma trận trách nhiệm','R thực hiện; A chịu trách nhiệm giải trình; C được tham vấn; I được thông báo. Ma trận nối công việc với người có trách nhiệm.',ch4,[['R / A','Thực hiện / giải trình'],['C / I','Tham vấn / thông báo']]),
 p('Nguồn lực','Từ WBS xác định nguồn lực từng công việc, dự toán chi phí, tổng hợp ngân sách và kế hoạch dòng tiền.',ch4,[['WBS','Nguồn lực → dự toán'],['Tài chính','Ngân sách + dòng tiền']]),
 p('Tiến độ và kiểm soát','Lập tiến độ xác định thời lượng, bắt đầu, kết thúc, nguồn lực, mốc, trình tự, công tác quan trọng và cân đối thời gian với chi phí.',ch4,[['Tiến độ','Khi nào thực hiện'],['Kiểm soát','Đo lường và so sánh']]),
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
 p('Dữ kiện','Tính lịch sớm theo quan hệ trước sau và thời lượng tính bằng tuần; bắt đầu tại 0.',source2,[['Bảng dữ kiện','Công tác | trước | t']],{tasks:bai2,active:[],known:[],network:true}),
 ...forward(bai2,source2),
 p('Thời gian dự án','T = max(EF) = 22 tuần; tuyến A-C-F-G dài 22 tuần.',source2,[['Thời gian dự án','22 tuần'],['Tuyến dài nhất','A-C-F-G']],{tasks:bai2,active:['A','C','F','G'],known:bai2.map(t=>t.id),network:true},'T = 5 + 8 + 4 + 5 = 22'),
 p('Bẫy','F phải chờ cả C, D và E. Không cộng thời lượng mọi công tác song song.',source2,[['C / D / E','F chờ max(13,12,7)']],{tasks:bai2,active:['C','D','E','F'],known:bai2.map(t=>t.id),network:true})
 ]),
 c(11106,'Quiz 08 · luyện gõ lịch sớm',[
 p('Dữ kiện','Lập Gantt lịch sớm cho mạng 10 công tác theo bảng; thời gian tính bằng tuần.',q8,[['Đọc bảng','Công tác | trước | t']],{tasks:quiz08,active:[],known:[]}),
 ...forward(quiz08,q8),
 p('Mốc 9','Tại mốc 9, A, B, C, D, F đã hoàn thành, kể cả D và F kết thúc đúng mốc 9. Có 5 công tác.',q8+' · câu 3',[['EF <= 9','A, B, C, D, F'],['Kết quả','5 công tác']],{tasks:quiz08,active:['A','B','C','D','F'],known:quiz08.map(t=>t.id),marker:9}),
 p('Thời gian dự án','T = EF(J) = 21 tuần. Tuyến B-E-H-I-J dài 21 tuần.',q8+' · câu 1, 5, 7, 10',[['Tuyến dài nhất','B-E-H-I-J'],['T','21 tuần']],{tasks:quiz08,active:['B','E','H','I','J'],known:quiz08.map(t=>t.id)},'T = 6 + 4 + 5 + 4 + 2 = 21'),
 p('Thay đổi D','Nếu D tăng từ 5 lên 9 tuần thì EF(D) = 13; ES(G) = max(13, 10) = 13; EF(G) = 16.',q8+' · câu 9',[['D','EF = 13'],['G','ES = 13; EF = 16']],{tasks:variant,active:['D','G'],known:variant.filter(t=>!['D','G','I','J'].includes(t.id)).map(t=>t.id)}),
 p('Tính lại phần sau','ES(I) = max(16, 15) = 16; EF(I) = 20; EF(J) = 22. Dự án tăng 1 tuần.',q8+' · câu 9',[['I','ES 16; EF 20'],['J','EF 22']],{tasks:variant,active:['G','I','J'],known:variant.filter(t=>!['I','J'].includes(t.id)).map(t=>t.id)}),
 p('Chuyển sang 11.2','Dự trữ và công tác không găng cần lượt tính ngược. Các câu 2, 4, 8 sẽ học cùng LS, LF, SL ở Ngày 11.2.',q8,[['Lịch sớm','Đã tính ES/EF'],['Lịch muộn','Học tiếp 11.2']])
 ])
];

// Keep existing ordinals stable. Additional audited segments are appended, not inserted.
const byId=(id:number)=>clusters.find(c=>c.id===id)!;
const s=(img:number,slide:string)=>'Mục 01 · IMG_'+img+' · slide '+slide;
byId(11101).parts.push(
 p('Chín lợi ích','Kế hoạch giúp đạt mục tiêu, đúng trình tự, xác định thời gian, chi phí, chất lượng, dùng nguồn lực hiệu quả, kiểm soát, phối hợp, động viên, huy động vốn và cung cấp dữ liệu.',s(7796,'4-5, 4-7'),[['Lập kế hoạch','Mục tiêu → phối hợp → kiểm soát']]),
 p('Đối tác dự án','Nhà thầu dùng tiến độ để điều phối và dự báo nguồn lực; khách hàng theo dõi mốc và hiệu quả; kiến trúc sư, kỹ sư và các bên liên quan phối hợp theo giai đoạn.',s(7796,'4-8'),[['Nhà thầu','Điều phối'],['Khách hàng','Mốc và hiệu quả'],['Kỹ sư, đối tác','Phối hợp']]),
 p('Chi phí hoạch định','Theo ví dụ trên slide: hóa dầu và thiết kế hay thay đổi 2-4%; công nghiệp hoặc xây dựng phức tạp 1-2%; thiết kế ít đổi sau hợp đồng 0,5%.',s(7796,'4-9'),[['Nhiều thay đổi','2–4%'],['Phức tạp','1–2%'],['Ít thay đổi','0,5%']]),
 p('Ai lập kế hoạch?','Chính phủ lập quy hoạch tổng quan; doanh nghiệp tư nhân hoạch định tài chính; quản lý dự án phối hợp thiết kế và xây dựng; nhà thầu và đốc công lập chi tiết.',s(7796,'4-10'),[['Cấp cao','Tổng quan'],['Quản lý dự án','Phối hợp'],['Đội thi công','Chi tiết']])
);
byId(11102).parts.push(
 p('Phạm vi và nghiệm thu','Xác định phạm vi, hoạt động chính, kết quả kỹ thuật, thời gian, ngân sách, nguồn lực và tiêu chuẩn nghiệm thu.',s(7797,'4-13'),[['Phạm vi','Việc cần làm'],['Nghiệm thu','Kết quả cần đạt']]),
 p('Hai cách vẽ WBS','WBS dạng cây hoặc danh sách có mã phân cấp. Ví dụ ngôi nhà: xây dựng gồm móng, tường mái; hệ thống nước gồm ống nước, cống thoát; hệ thống điện gồm dây dẫn, thiết bị.',s(7797,'4-15, 4-16'),[['Ngôi nhà','Xây dựng | nước | điện'],['Danh sách','Mã phân cấp']])
);
byId(11103).parts.push(
 p('Công cụ tổ chức','Dùng biểu đồ trách nhiệm, biểu đồ tổ chức và sơ đồ dòng thông tin để phân công, phối hợp, báo cáo.',s(7797,'4-17, 4-18'),[['Trách nhiệm','Ai làm và chịu trách nhiệm'],['Dòng thông tin','Ai cần báo cáo']]),
 p('Tài chính và nguồn lực','Dự kiến nguồn lực từng hoạt động, lập ngân sách và kiểm soát tài chính, dự toán dòng tiền và chi tiêu bất ngờ.',s(7797,'4-19'),[['Nguồn lực','Ngân sách'],['Chi tiêu','Dòng tiền và dự phòng']]),
 p('Kế hoạch kiểm soát','Đặt mốc kiểm tra, xác định ai kiểm tra khi nào và bằng cách nào, chuẩn chất lượng, nhận diện và phân tích rủi ro, lập đối sách.',s(7798,'4-21'),[['Mốc','Ai, khi nào, thế nào'],['Chất lượng','Chuẩn đánh giá'],['Rủi ro','Đối sách']]),
 p('Lỗi hoạch định','Lỗi hoạch định: mục tiêu mơ hồ, quá nhiều việc trong ít thời gian, dữ liệu và tài chính thiếu, thiếu hệ thống, nhân sự và mốc chưa rõ, đánh giá sai, thiếu phối hợp.',s(7798,'4-24'),[['Lỗi đầu vào','Mục tiêu, dữ liệu, nguồn lực'],['Hậu quả','Thiếu chuẩn kiểm soát']])
);
byId(11104).parts.push(
 p('Ba công cụ','Gantt dễ đọc với dự án ít phức tạp; kỹ thuật đường cân bằng dùng cho công việc lặp lại; CPM và PERT mô tả mạng quan hệ nhiều bước.',s(7798,'4-25'),[['Gantt','Thanh thời gian'],['LOB','Công việc lặp'],['CPM / PERT','Mạng']]),
 p('Đầu vào và đầu ra','Đầu vào gồm WBS, quan hệ trước sau, thời gian và nguồn lực. Đầu ra gồm thời gian dự án, công tác găng, dự trữ, nguồn lực và tiến triển.',s(7798,'4-26'),[['Đầu vào','WBS, quan hệ, thời lượng, nguồn lực'],['Xử lý','Gantt / CPM / PERT'],['Đầu ra','Tiến độ, găng, dự trữ']])
);
const airSource='Mục 01 · IMG_7798, IMG_7799 · slide 4-27–4-30';
const air=schedule(airFilter);
clusters.push(c(11107,'Ví dụ slide · lắp thiết bị lọc khí',[
 p('Đề và dữ kiện','Dự án lọc khí có tám công tác. Hãy đọc bảng và lập lịch sớm từ mốc 0; yêu cầu hoàn thành trong 16 tuần.',airSource,[['Dữ kiện','8 công tác · tuần']],{tasks:airFilter,active:[],known:[]}),
 ...forward(airFilter,airSource),
 p('Kết luận kế hoạch','T = 2 + 2 + 4 + 5 + 2 = 15 tuần; tuyến A-C-E-G-H. Lịch sớm đáp ứng giới hạn 16 tuần.',airSource,[['Tuyến dài nhất','A-C-E-G-H'],['T = 15','Còn 1 tuần so với giới hạn']],{tasks:airFilter,active:['A','C','E','G','H'],known:air.rows.map(x=>x.id)}),
 p('Đọc Gantt kiểm soát','Theo bảng trên slide 4-30: A, B, C, D hoàn thành 100%; E hoàn thành 60%; F, G, H bằng 0%. Không đồng nhất phần đã làm với phần thời gian kế hoạch.',s(7799,'4-30'),[['Kế hoạch','Thanh nền'],['Thực tế','Phần trăm hoàn thành; không phải phần trăm thời gian']],{tasks:airFilter,active:[],known:air.rows.map(x=>x.id),progress:airProgress})
]));
// Provide precise citations in the original pilot for the first-pass segments.
const precise:Record<string,string>={'Bản chất':s(7795,'4-4'),'Mục đích':s(7796,'4-6'),'Câu hỏi hoạch định':s(7795,'4-4'),'Lợi ích và bẫy':s(7795,'4-4')+'; '+s(7796,'4-5, 4-11'),'Sáu bước':s(7796,'4-11'),'SMART':s(7796,'4-12'),'WBS':s(7797,'4-13'),'Gói công việc':s(7797,'4-14'),'Phân biệt':s(7797,'4-13–4-16')+'; '+s(7798,'4-27'),'Tổ chức':s(7797,'4-17'),'Ma trận trách nhiệm':s(7797,'4-18'),'Nguồn lực':s(7797,'4-19'),'Tiến độ và kiểm soát':s(7797,'4-20')+'; '+s(7798,'4-21'),'Tiêu chuẩn':s(7798,'4-23'),'Trục và thanh':s(7798,'4-27')+'; '+q8,'Ưu nhược điểm':s(7799,'4-31')+'; '+q8+' câu 6'};
for(const cluster of clusters)for(const part of cluster.parts)if(precise[part.title])part.source=precise[part.title];
const qlabels=['Khảo sát hiện trạng','Lập phương án công nghệ','Lựa chọn nhà cung cấp','Chuẩn bị mặt bằng','Hoàn thiện thiết kế','Mua sắm thiết bị','Lắp đặt hạ tầng','Lắp đặt thiết bị','Chạy thử tích hợp','Nghiệm thu bàn giao'];
quiz08.forEach((t,i)=>t.label=qlabels[i]);
variant.forEach((t,i)=>t.label=qlabels[i]);
// Source-specific visuals; original segment ordinal remains unchanged.
for(const cluster of clusters)for(const part of cluster.parts){
 if(part.title==='Hai cách vẽ WBS')part.diagram='wbs';
 if(part.title==='Ma trận trách nhiệm')part.diagram='raci';
 if(part.title==='Ai lập kế hoạch?')part.diagram='roles';
 // Text corrections above may change length. Only generated ES/EF parts have a distinct semantic boundary.
 if(!part.math)part.cues=part.visual.map(()=>Array.from(part.text.normalize('NFC')).length);
}
export function workload(parts:Part[],charsPerMinute=180,readSeconds=8){
 const chars=parts.reduce((n,p)=>n+Array.from(p.text.normalize('NFC')).length,0);
 const speed=Number.isFinite(charsPerMinute)?Math.max(60,Math.min(360,charsPerMinute)):180;
 const reading=Number.isFinite(readSeconds)?Math.max(0,readSeconds):8;
 return {segments:parts.length,chars,minutes:Math.ceil(chars/speed+parts.length*reading/60)};
}
// Theory is a reading aid (like SP1007/SP1037/IM1019), not a reward for typing.
export const isExercise=(part:Part)=>!!part.chart;
export const requiresContinue=(part:Part)=>isExercise(part);
export function exerciseAxisMax(tasks:Task[]){return Math.max(5,Math.ceil(tasks.reduce((sum,t)=>sum+t.t,0)/5)*5);}
export function exerciseBrief(part:Part){
 const g=part.chart;if(!g)return null;
 const variantCase=g.tasks===variant;
 const name=g.tasks===bai2?'Bài 2 · Lịch sớm và mạng AON':g.tasks===airFilter?'Ví dụ slide 4-28 · Lắp thiết bị lọc không khí':variantCase?'Quiz 08 · Biến thể thời lượng D':'Quiz 08 · Mạng 10 công tác';
 const task=g.tasks.find(t=>g.active.length===1&&t.id===g.active[0]);
 const question=variantCase?'Tăng thời lượng D từ 5 lên 9 tuần; tính lại lịch sớm các công tác bị ảnh hưởng và thời gian dự án.':g.progress?'Dựa vào tỷ lệ hoàn thành trong bảng slide 4-30, đối chiếu kế hoạch với khối lượng đã hoàn thành.':g.marker!==undefined?'Đếm các công tác đã hoàn thành tại mốc '+g.marker+' tuần.':g.tasks===airFilter?'Lập lịch sớm cho 8 công tác, kiểm tra yêu cầu hoàn thành trong 16 tuần.':'Từ bảng công tác, quan hệ trước sau và thời lượng, tính ES, EF, thời gian dự án và tuyến dài nhất.';
 const step=task?'Tính công tác '+task.id+': '+(task.before.length?'chờ '+task.before.join(', '):'không có công tác trước')+'; t = '+task.t+' tuần.':part.title==='Dữ kiện'||part.title==='Đề và dữ kiện'?'Đọc kỹ bảng trước khi gõ.':part.title;
 return {name,question,step};
}
// Explicit intermediate checkpoints in the two variant explanations.
for(const cluster of clusters)for(const part of cluster.parts){
 if(part.title==='Thay đổi D'&&part.chart){part.cues[0]=Array.from(part.text.split(';')[0]).length;part.chart.reveal=[['D'],['G']];}
 if(part.title==='Tính lại phần sau'&&part.chart){part.cues[0]=Array.from(part.text.split('; EF(J)')[0]).length;part.chart.reveal=[['I'],['J']];}
}
export function cueState(part:Part,raw:string){
 const g=part.chart;
 // Data-only introduction and all theory are readable before typing.
 const n=!g||!g.active.length&&!g.progress?part.visual.length:visibleCount(part,raw);
 const complete=visibleCount(part,raw)===part.visual.length;
 const staged=g?.reveal?.slice(0,n).flat()??[];
 const ef=new Set<string>(g?[...g.known,...staged,...(complete?g.active:[])]:[]);
 const es=new Set<string>(ef);
 if(g&&part.math&&n>0&&g.active.length===1)es.add(g.active[0]);
 return {n,complete,es,ef};
}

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
