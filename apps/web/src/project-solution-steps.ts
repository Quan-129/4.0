import type {MapQuestion} from './sp1007-map-questions.ts';
export type CaseTable=NonNullable<MapQuestion['caseTable']>;
export type Ref={row:number;col:number;label:string};
export type SolutionStep={title:string;formula:string;substitution:string;meaning:string;refs:Ref[];headers:string[];rows:string[][];active:number;resultRefs?:{row:number;col:number}[];bars?:{id:string;es:number;ef:number}[]};
const fmt=(n:number)=>Number.isFinite(n)?String(Math.round(n*10000)/10000):'—';
const ref=(t:CaseTable,r:number,c:number,label?:string):Ref=>({row:r,col:c,label:label??t.rows[r][0]+' · '+t.headers[c]});
function builder(headers:string[],rows:string[][]){
 const steps:SolutionStep[]=[];
 const add=(title:string,formula:string,substitution:string,meaning:string,refs:Ref[],active=-1,bars?:SolutionStep['bars'],resultRefs?:SolutionStep['resultRefs'])=>steps.push({title,formula,substitution,meaning,refs,headers:[...headers],rows:rows.map(r=>[...r]),active,resultRefs,bars:bars?.map(b=>({...b}))});
 return {steps,add};
}
const sum=(a:number[])=>a.reduce((s,v)=>s+v,0);
function network(q:MapQuestion,t:CaseTable){
 const ids=t.rows.map(r=>r[0]),pred=t.rows.map(r=>r[1]==='–'?[]:r[1].split(', ')),dur=t.rows.map(r=>Number(r[2]));
 const es:Record<string,number>={},ef:Record<string,number>={},ls:Record<string,number>={},lf:Record<string,number>={};
 const rows=ids.map((id,i)=>[id,fmt(dur[i]),'—','—','—','—','—']);const b=builder(['Công tác','t','ES','EF','LS','LF','SL'],rows);
 for(let i=0;i<ids.length;i++){const id=ids[i],p=pred[i],values=p.map(x=>ef[x]);if(values.some(v=>!Number.isFinite(v)))return [];es[id]=values.length?Math.max(...values):0;ef[id]=es[id]+dur[i];rows[i][2]=fmt(es[id]);rows[i][3]=fmt(ef[id]);const inputs=[ref(t,i,1),ref(t,i,2)];
 b.add('Lượt đi · công tác '+id,'ES = max(EF tiền nhiệm); EF = ES + t',(p.length?'ES_'+id+' = max('+values.join(', ')+') = '+es[id]:'ES_'+id+' = 0 (không có tiền nhiệm)')+'\nEF_'+id+' = '+es[id]+' + '+dur[i]+' = '+ef[id],(p.length?p.map(x=>'EF_'+x+' = '+ef[x]+' lấy từ bảng kết quả bước trước').join('; ')+'. ':'Không cần chờ công tác trước. ')+'Công tác '+id+' bắt đầu tại '+es[id]+', kết thúc tại '+ef[id]+'.',inputs,i,ids.filter(x=>x in ef).map(x=>({id:x,es:es[x],ef:ef[x]})),p.map(x=>({row:ids.indexOf(x),col:3})));
 }
 const end=Math.max(...Object.values(ef)),bars=ids.map(id=>({id,es:es[id],ef:ef[id]}));
 for(let i=ids.length-1;i>=0;i--){const id=ids[i],next=ids.filter((_,j)=>pred[j].includes(id)),values=next.map(x=>ls[x]);lf[id]=values.length?Math.min(...values):end;ls[id]=lf[id]-dur[i];rows[i][4]=fmt(ls[id]);rows[i][5]=fmt(lf[id]);rows[i][6]=fmt(ls[id]-es[id]);
 b.add('Lượt về · công tác '+id,'LF = min(LS kế nhiệm); LS = LF − t; SL = LS − ES',(next.length?'LF_'+id+' = min('+values.join(', ')+') = '+lf[id]:'LF_'+id+' = '+end+' (kết thúc dự án)')+'\nLS_'+id+' = '+lf[id]+' − '+dur[i]+' = '+ls[id]+'\nSL_'+id+' = '+ls[id]+' − '+es[id]+' = '+(ls[id]-es[id]),(next.length?next.map(x=>'LS_'+x+' = '+ls[x]+' từ bước trước').join('; ')+'. ':'Lấy thời điểm kết thúc lớn nhất từ lượt đi. ')+'Dự trữ '+(ls[id]-es[id])+'; '+(ls[id]===es[id]?'đây là công tác găng.':'có thể trì hoãn trong giới hạn dự trữ toàn phần.'),[ref(t,i,2),...next.map(x=>ref(t,ids.indexOf(x),1))],i,bars,[...next.map(x=>({row:ids.indexOf(x),col:4})),{row:i,col:2}]);
 }
 const critical=ids.filter(id=>ls[id]===es[id]);
 b.add('Kết luận lịch dự án','T = max(EF); SL = 0 ⇒ công tác găng','T = max('+Object.values(ef).join(', ')+') = '+end,'Các công tác găng: '+critical.join(', ')+'. Các mốc ES/EF/LS/LF đã hoàn tất trong bảng.',[], -1,bars);
 if(t.headers.includes('Phương sai (ngày²)')&&critical.length){
 const refs=critical.map(id=>ref(t,ids.indexOf(id),3)),variances=critical.map(id=>Number(t.rows[ids.indexOf(id)][3])),v=sum(variances),sd=Math.sqrt(v);
 // Quiz 10 source case has a single critical path. Do not sum across multiple critical paths.
 const single=critical.every((id,i)=>i===0||pred[ids.indexOf(id)].includes(critical[i-1]));
 if(single&&v>0){const pRows=[['TE',fmt(end)],['Σ phương sai','—'],['σ','—'],['Ts','—'],['Z','—'],['P','—']],p=builder(['Đại lượng','Kết quả'],pRows);
 pRows[1][1]=fmt(v);pRows[2][1]=fmt(sd);p.add('PERT · độ lệch chuẩn','σ = √Σ phương sai đường găng','σ = √('+variances.join(' + ')+') = √'+v+' ≈ '+fmt(sd)+' ngày','Chỉ lấy phương sai của '+critical.join('–')+'; đơn vị phương sai là ngày², độ lệch chuẩn là ngày.',refs,2);
 if(q.map===14&&end===28&&v===21){pRows[3][1]='26';pRows[4][1]='−0,44';p.add('PERT · chuẩn hóa thời hạn 26 ngày','Z = (Ts − TE)/σ','Z = (26 − '+end+')/√'+v+' ≈ −0,44','26 ngày lấy từ yêu cầu Quiz 10; TE và σ lấy từ hai bước trước. Z âm nghĩa là thời hạn thấp hơn kỳ vọng.',[],4);pRows[5][1]='33,00%';p.add('PERT · tra bảng chuẩn','P(T ≤ Ts) ≈ Φ(Z)','Φ(−0,44) = 0,3300 = 33,00%','Theo bảng chuẩn đã làm tròn Z của Quiz 10, xác suất hoàn thành trong 26 ngày xấp xỉ 33%.',[],5)}
 b.steps.push(...p.steps)}
 }
 if(t.headers.includes('Công lao động/tuần')){const loads=Array.from({length:end},(_,i)=>[i+'–'+(i+1),'—','—']);const p=builder(['Khoảng tuần','Công tác đang chạy','Tải'],loads);for(let i=0;i<end;i++){const active=ids.filter(id=>es[id]<=i&&i<ef[id]),values=active.map(id=>Number(t.rows[ids.indexOf(id)][3]));loads[i][1]=active.join(', ');loads[i][2]=fmt(sum(values));p.add('Tải nguồn lực · tuần '+i+'–'+(i+1),'R(t) = tổng tải công tác đang chạy',values.join(' + ')+' = '+sum(values),'Chọn công tác có ES ≤ t < EF từ lịch sớm; tải '+sum(values)+' công lao động/tuần'+(sum(values)>11?', vượt mức tham chiếu 11.':'.'),active.map(id=>ref(t,ids.indexOf(id),3)),i,bars)}b.steps.push(...p.steps)}
 return b.steps;
}
function evm(q:MapQuestion,t:CaseTable){
 const rows=t.rows.map(r=>[r[0],r[1],'—','—',r[4]]);rows.push(['Tổng','—','—','—','—']);const b=builder(['Công tác','BAC','PV','EV','AC'],rows);
 const bac=t.rows.map(r=>Number(r[1])),pv=t.rows.map(r=>Number(r[1])*Number(r[2])/100),ev=t.rows.map(r=>Number(r[1])*Number(r[3])/100),ac=t.rows.map(r=>Number(r[4]));
 for(let i=0;i<t.rows.length;i++){const r=t.rows[i];rows[i][2]=fmt(pv[i]);rows[i][3]=fmt(ev[i]);b.add('Tính giá trị công tác '+r[0],'PV = BAC × % kế hoạch; EV = BAC × % thực hiện','PV_'+r[0]+' = '+r[1]+' × '+r[2]+'% = '+pv[i]+'\nEV_'+r[0]+' = '+r[1]+' × '+r[3]+'% = '+ev[i],'PV là giá trị công việc dự kiến; EV là giá trị khối lượng thực sự làm được, theo ngân sách. AC = '+r[4]+' lấy trực tiếp từ đề.',[ref(t,i,1),ref(t,i,2),ref(t,i,3),ref(t,i,4)],i)}
 const B=sum(bac),P=sum(pv),E=sum(ev),A=sum(ac);rows[rows.length-1]=['Tổng',fmt(B),fmt(P),fmt(E),fmt(A)];
 b.add('Tổng hợp dự án','Tổng BAC, PV, EV, AC = cộng từng công tác','BAC = '+bac.join(' + ')+' = '+B+'\nPV = '+pv.join(' + ')+' = '+P+'\nEV = '+ev.join(' + ')+' = '+E+'\nAC = '+ac.join(' + ')+' = '+A,'Cộng các cột đã tính. Đây là dữ liệu đầu vào của các chỉ số dự án.',t.rows.map((_,i)=>ref(t,i,4)),rows.length-1);
 const mRows=[['CV','—'],['SV','—'],['AV','—'],['CPI','—'],['SPI','—'],['ETC','—'],['EAC','—'],['VAC','—'],['PCIB','—'],['PCIC','—']],m=builder(['Chỉ số dự án','Kết quả'],mRows);
 const add=(i:number,f:string,s:string,v:number,meaning:string,suffix='')=>{mRows[i][1]=fmt(v)+suffix;m.add('EVM · '+mRows[i][0],f,s,meaning,[],i)};
 add(0,'CV = EV − AC','CV = '+E+' − '+A+' = '+(E-A),E-A,'EV, AC lấy từ dòng Tổng vừa tính. '+(E<A?'CV âm: vượt chi phí so với giá trị làm ra.':'CV không âm: không vượt chi phí so với giá trị làm ra.'));
 add(1,'SV = EV − PV','SV = '+E+' − '+P+' = '+(E-P),E-P,'EV, PV từ dòng Tổng. '+(E<P?'SV âm: chậm tiến độ theo giá trị.':'SV không âm: đạt hoặc vượt kế hoạch theo giá trị.'));
 add(2,'AV = PV − AC','AV = '+P+' − '+A+' = '+(P-A),P-A,'PV và AC từ dòng Tổng. AV không đủ để kết luận hiệu quả vì chưa xét EV.');
 const cpi=E/A,spi=E/P;if(A>0&&P>0){add(3,'CPI = EV / AC',E+' / '+A+' ≈ '+fmt(cpi),cpi,'Mỗi đơn vị chi phí thực tế tạo ra '+fmt(cpi)+' đơn vị giá trị. Giữ tỷ số chưa làm tròn ở bước sau.');add(4,'SPI = EV / PV',E+' / '+P+' ≈ '+fmt(spi),spi,'Tỷ lệ giá trị làm ra so với kế hoạch tại ngày đánh giá.')}
 if(cpi>0&&Number.isFinite(cpi)&&B>0){const etc=(B-E)/cpi,eac=A+etc;add(5,'ETC = (BAC − EV) / CPI','('+B+' − '+E+') / ('+E+'/'+A+') = '+fmt(etc),etc,'Chi phí ước tính cho phần việc còn lại, giả định hiệu suất CPI hiện tại tiếp tục. BAC, EV từ dòng Tổng; CPI từ bước trước.');add(6,'EAC = AC + ETC',A+' + '+fmt(etc)+' = '+fmt(eac),eac,'Tổng chi phí dự báo khi hoàn thành. AC từ đề tổng hợp, ETC từ bước trước.');add(7,'VAC = BAC − EAC',B+' − '+fmt(eac)+' = '+fmt(B-eac),B-eac,(B<eac?'VAC âm: dự báo vượt ngân sách.':'VAC không âm: dự báo không vượt ngân sách.'));add(8,'PCIB = EV / BAC × 100%',E+' / '+B+' × 100% = '+fmt(E/B*100)+'%',E/B*100,'Tỷ lệ giá trị đã làm ra so với ngân sách toàn dự án.','%');if(eac>0)add(9,'PCIC = AC / EAC × 100%',A+' / '+fmt(eac)+' × 100% = '+fmt(A/eac*100)+'%',A/eac*100,'Tỷ lệ thực chi so với chi phí hoàn thành dự báo.','%')}
 // Keep the totals visible in every metric frame, not only the previous page.
 for(const step of m.steps){step.meaning='Dòng Tổng: BAC='+B+', PV='+P+', EV='+E+', AC='+A+'. '+step.meaning;step.rows.unshift(['BAC · PV · EV · AC',[B,P,E,A].join(' · ')]);step.active++}
 return [...b.steps,...m.steps];
}
function threePoint(t:CaseTable){const rows=t.rows.map(r=>[r[0],'—','—']);const b=builder(['Cung','te (ngày)','Phương sai (ngày²)'],rows);for(let i=0;i<t.rows.length;i++){const [id,a,m,z]=t.rows[i],te=(Number(a)+4*Number(m)+Number(z))/6,v=((Number(z)-Number(a))/6)**2;rows[i][1]=fmt(te);rows[i][2]=fmt(v);b.add('PERT · cung '+id,'te = (a + 4m + b)/6; σ² = [(b − a)/6]²','te = ('+a+' + 4×'+m+' + '+z+')/6 = '+fmt(te)+'\nσ² = [('+z+' − '+a+')/6]² = '+fmt(v),'a là lạc quan, m là khả dĩ nhất, b là bi quan; lấy từ cùng hàng '+id+'. te dùng để lập lịch kỳ vọng; phương sai đo mức biến động.',[ref(t,i,1),ref(t,i,2),ref(t,i,3)],i)}return b.steps}
function cost(t:CaseTable){const rows=t.rows.map(r=>[...r,'—']);const b=builder([...t.headers,'Tổng CP'],rows);for(let i=0;i<t.rows.length;i++){const [time,d,ind]=t.rows[i],total=Number(d)+Number(ind);rows[i][3]=fmt(total);b.add('Tổng chi phí · '+time+' tuần','TC = CPTT + CPGT',d+' + '+ind+' = '+total,'Chi phí trực tiếp và gián tiếp lấy cùng hàng '+time+' tuần.',[ref(t,i,1),ref(t,i,2)],i)}const min=Math.min(...rows.map(r=>Number(r[3])));b.add('Chọn thời gian tối ưu trong bảng','min(TC)','min('+rows.map(r=>r[3]).join(', ')+') = '+min,'Thời gian có tổng chi phí thấp nhất: '+rows.filter(r=>Number(r[3])===min).map(r=>r[0]).join(', ')+' tuần.',[],rows.findIndex(r=>Number(r[3])===min));return b.steps}
function crash(q:MapQuestion,t:CaseTable){
 const ids=t.rows.map(r=>r[0]),d=t.rows.map(r=>Number(r[2])),limit=t.rows.map(r=>Number(r[4])),rate=t.rows.map(r=>Number(r[5])),cost0=sum(t.rows.map(r=>Number(r[3]))),used=ids.map(()=>0),paths=[['A','B','D','F'],['A','C','D','F'],['A','C','E','F']];
 if(ids.join(',')!=='A,B,C,D,E,F')return [];
 const rows=ids.map((id,i)=>[id,fmt(d[i]),fmt(limit[i]),'0']);rows.push(['CPTT',fmt(cost0),'—','0']);rows.push(...paths.map(p=>[p.join('–'),'—','—','—']));
 const b=builder(['Công tác / tuyến','Thời lượng / CPTT','Rút còn lại','Rút lũy kế / CP'],rows);
 const lengths=()=>paths.map(p=>sum(p.map(id=>d[ids.indexOf(id)]-used[ids.indexOf(id)])));
 const refresh=()=>{let extra=0;ids.forEach((_,i)=>{rows[i][1]=fmt(d[i]-used[i]);rows[i][2]=fmt(limit[i]-used[i]);rows[i][3]=fmt(used[i]);extra+=used[i]*rate[i]});rows[ids.length][1]=fmt(cost0+extra);rows[ids.length][3]=fmt(extra);lengths().forEach((v,i)=>{rows[ids.length+1+i][1]=fmt(v)})};
 refresh();b.add('Lịch bình thường','T = max(độ dài các tuyến); CPTT = Σ CPTT BT',paths.map((p,i)=>p.join('–')+' = '+p.map(id=>d[ids.indexOf(id)]).join(' + ')+' = '+lengths()[i]).join('\n')+'\nCPTT = '+t.rows.map(r=>r[3]).join(' + ')+' = '+cost0,'Tuyến dài nhất là đường găng; chỉ giảm thời gian dự án nếu tất cả đường găng đều được rút.',ids.flatMap((_,i)=>[ref(t,i,2),ref(t,i,3)]));
 if(q.map===19||q.map===20){for(const [k,chosen] of [['C'],['E'],['D','E'],['F'],['B','E']].entries()){const old=lengths(),oldT=Math.max(...old),critical=paths.filter((_,i)=>old[i]===oldT).map(p=>p.join('–')),idx=chosen.map(id=>ids.indexOf(id)),delta=sum(idx.map(i=>rate[i]));if(idx.some(i=>used[i]>=limit[i]))break;idx.forEach(i=>used[i]++);refresh();b.add('Rút tiến độ · B'+(k+1),'ΔCP = Σ(1 tuần × CP rút/tuần); tính lại tất cả tuyến',chosen.map((id,j)=>id+': 1 × '+rate[idx[j]]).join('; ')+' ⇒ ΔCP = '+delta+'\nT = max('+lengths().join(', ')+') = '+Math.max(...lengths()),'Trước bước này, đường găng: '+critical.join('; ')+'. Rút '+chosen.join(' và ')+' theo phương án Quiz 11, cập nhật thời lượng, giới hạn rút và chi phí lũy kế. '+(k===2?'D + E = 70 < F = 110, tác động cả hai đường găng.':k===3?'F = 110 < B + E = 120.':''),idx.flatMap(i=>[ref(t,i,4),ref(t,i,5)]),idx[0]);}}
 if(q.map===18){for(let i=0;i<ids.length;i++)b.add('Giới hạn rút · '+ids[i],'t tối thiểu = t bình thường − rút tối đa',d[i]+' − '+limit[i]+' = '+(d[i]-limit[i]),'Thời gian tối thiểu của '+ids[i]+' là '+(d[i]-limit[i])+' tuần; không được rút vượt giới hạn.',[ref(t,i,2),ref(t,i,4)],i)}
 return b.steps;
}
function simple(q:MapQuestion,t:CaseTable){
 if(t.headers[1]==='Cung'){
 const arcs=t.rows.flatMap(([id,raw,d])=>raw.split(', ').map(c=>({id,from:c.split('→')[0],to:c.split('→')[1],d:Number(d)}))),nodes=Array.from(new Set(arcs.flatMap(a=>[a.from,a.to]))).sort((a,b)=>Number(a)-Number(b)),early:Record<string,number>={},late:Record<string,number>={},rows=nodes.map(n=>[n,'—','—']);const b=builder(['Sự kiện','Sớm','Muộn'],rows);
 for(let i=0;i<nodes.length;i++){const n=nodes[i],a=arcs.filter(a=>a.to===n),v=a.map(a=>early[a.from]+a.d);early[n]=v.length?Math.max(...v):0;rows[i][1]=fmt(early[n]);b.add('AOA · sự kiện '+n,'E(j) = max(E(i) + tᵢⱼ)',a.length?'max('+a.map(x=>early[x.from]+' + '+x.d).join(', ')+') = '+early[n]:'E('+n+') = 0','Thời điểm sớm của sự kiện '+n+'. '+a.map(x=>'Cung '+x.from+'→'+x.to+': E('+x.from+') từ bước trước; thời lượng '+x.d+' từ đề.').join(' '),a.map(x=>ref(t,t.rows.findIndex(r=>r[0]===x.id),2)),i,undefined,a.map(x=>({row:nodes.indexOf(x.from),col:1})))}
 const T=Math.max(...Object.values(early));for(let i=nodes.length-1;i>=0;i--){const n=nodes[i],a=arcs.filter(a=>a.from===n);late[n]=a.length?Math.min(...a.map(x=>late[x.to]-x.d)):T;rows[i][2]=fmt(late[n]);b.add('AOA · lượt về '+n,'L(i) = min(L(j) − tᵢⱼ)',a.length?'min('+a.map(x=>late[x.to]+' − '+x.d).join(', ')+') = '+late[n]:'L('+n+') = '+T,'Lấy thời điểm muộn của sự kiện kế tiếp và trừ thời lượng cung. '+(late[n]===early[n]?'Sự kiện không có độ dự trữ.':''),a.map(x=>ref(t,t.rows.findIndex(r=>r[0]===x.id),2)),i,undefined,a.map(x=>({row:nodes.indexOf(x.to),col:2})))}return b.steps
 }
 if(t.headers.includes('Lũy kế cuối tuần 2')){const rows=t.headers.slice(1).map(h=>[h,'—']);const b=builder(['Khoảng','Thực tế − kế hoạch'],rows);for(let c=1;c<t.headers.length;c++){const p=Number(t.rows[0][c]),a=Number(t.rows[1][c]);rows[c-1][1]=fmt(a-p);b.add('So sánh chi phí · '+t.headers[c],'Chênh lệch = thực tế − kế hoạch',a+' − '+p+' = '+(a-p),'Lấy hai ô cùng cột. Dương nghĩa là thực chi cao hơn kế hoạch; chưa phản ánh giá trị công việc hoàn thành.',[ref(t,0,c),ref(t,1,c)],c-1)}return b.steps}
 if(t.headers.length===2&&t.headers[1].includes('CPGT')){const rows=t.rows.map(r=>[...r,'—']);const b=builder([...t.headers,'Giảm so với hàng trước'],rows);for(let i=0;i<t.rows.length;i++){const cur=Number(t.rows[i][1]),prev=i?Number(t.rows[i-1][1]):cur;rows[i][2]=i?fmt(prev-cur):'—';b.add('Tra CPGT · '+t.rows[i][0]+' tuần',i?'Mức giảm = CPGT trước − CPGT sau':'CPGT lấy trực tiếp từ bảng',i?prev+' − '+cur+' = '+(prev-cur):fmt(cur),'Chi phí gián tiếp theo thời gian dự án. '+(i?'So sánh hai hàng thời lượng liên tiếp.':'Mốc ban đầu theo bảng.'),i?[ref(t,i-1,1),ref(t,i,1)]:[ref(t,i,1)],i)}return b.steps}
 return [];
}
export function solutionSteps(q:MapQuestion):SolutionStep[]{
 const t=q.caseTable;if(!t)return [];const h=t.headers;
 if(h.includes('% thực hiện'))return evm(q,t);
 if(h.includes('CP rút/tuần'))return crash(q,t);
 if(h.includes('a')&&h.includes('m')&&h.includes('b'))return threePoint(t);
 if(h.includes('CPTT')&&h.includes('CPGT'))return cost(t);
 if(h[1]==='Trước'&&t.rows.every(r=>Number.isFinite(Number(r[2]))))return network(q,t);
 return simple(q,t);
}
