// CO3117 — pilot, Ngày 11.1. Source: NaiveBayes.pdf, slides 3–38.
// Extra worked Gaussian and Play Tennis inference examples explicitly labelled.
export const days=['Naive Bayes','Bayesian Network','HMM','SVM cơ bản','SVM nâng cao','PCA','LDA','Ensemble','Discriminative Models','CRF và tổng hợp'];
export type DataTable={headers:string[],rows:string[][]};
export type Part={title:string,text:string,visual:string[][],cues:number[],flow?:boolean,axis?:undefined,source:string,diagram?:'network'|'gaussian',table?:DataTable};
export type Cluster={id:number,day:number,title:string,parts:Part[]};
type Clause=[string,string,string];
function part(title:string,source:string,clauses:Clause[],extra:Partial<Pick<Part,'diagram'|'table'|'flow'>>={}):Part{
 const text=clauses.map(c=>c[0]).join(' ');
 let offset=0;const cues=clauses.map(c=>{offset+=Array.from(c[0]).length+1;return offset-2;});
 return {title,source,text,visual:clauses.map(c=>[c[1],c[2]]),cues,flow:true,...extra};
}
export const tennis=[
 ['Sunny','Hot','High','Weak','No'],['Sunny','Hot','High','Strong','No'],['Overcast','Hot','High','Weak','Yes'],['Rain','Mild','High','Weak','Yes'],['Rain','Cool','Normal','Weak','Yes'],['Rain','Cool','Normal','Strong','No'],['Overcast','Cool','Normal','Strong','Yes'],['Sunny','Mild','High','Weak','No'],['Sunny','Cool','Normal','Weak','Yes'],['Rain','Mild','Normal','Weak','Yes'],['Sunny','Mild','Normal','Strong','Yes'],['Overcast','Mild','High','Strong','Yes'],['Overcast','Hot','Normal','Weak','Yes'],['Rain','Mild','High','Strong','No']
] as const;
const features=['Outlook','Temperature','Humidity','Wind'];
const values=[['Sunny','Overcast','Rain'],['Hot','Mild','Cool'],['High','Normal'],['Weak','Strong']];
export const classCount=(c:string)=>tennis.filter(r=>r[4]===c).length;
export const featureCount=(d:number,v:string,c:string)=>tennis.filter(r=>r[4]===c&&r[d]===v).length;
const fmt=(x:number)=>Number(x.toPrecision(7)).toString();
export const score=(prior:number,factors:number[])=>factors.reduce((s,x)=>s*x,prior);
export const posterior=(scores:number[])=>{const z=scores.reduce((s,x)=>s+x,0);return z>0?scores.map(x=>x/z):null;};
export const gaussian=(x:number,mu:number,variance:number)=>Math.exp(-((x-mu)**2)/(2*variance))/Math.sqrt(2*Math.PI*variance);
export function sampleStats(xs:number[]){if(xs.length<2)throw Error('Cần ít nhất hai mẫu');const mean=xs.reduce((s,x)=>s+x,0)/xs.length;return {mean,variance:xs.reduce((s,x)=>s+(x-mean)**2,0)/(xs.length-1)};}
export const tennisScore=(x:string[],c:string)=>score(classCount(c)/tennis.length,x.map((v,d)=>featureCount(d,v,c)/classCount(c)));
const table=(headers:string[],rows:string[][]):DataTable=>({headers,rows});
const allRows=table(['#',...features,'Play'],tennis.map((r,i)=>[String(i+1),...r]));
const countRows=table(['Đặc trưng','Giá trị','Yes','No'],values.flatMap((vs,d)=>vs.map(v=>[features[d],v,String(featureCount(d,v,'Yes')),String(featureCount(d,v,'No'))])));
const probRows=table(['Đặc trưng','Giá trị','P(·|Yes)','P(·|No)'],values.flatMap((vs,d)=>vs.map(v=>[features[d],v,featureCount(d,v,'Yes')+'/9 = '+fmt(featureCount(d,v,'Yes')/9),featureCount(d,v,'No')+'/5 = '+fmt(featureCount(d,v,'No')/5)])));
const scores1=[score(.001,[.8,.95,.3]),score(.999,[.3,.2,.6])];
const scores2=[scores1[0]*.999,scores1[1]*.002];
const testX=['Sunny','Cool','High','Strong'];
const playScores=['Yes','No'].map(c=>tennisScore(testX,c));
export const clusters:Cluster[]=[
{id:1,day:111,title:'Bản chất và cấu trúc mô hình',parts:[
part('Naive Bayes là gì?','Slide 3–4',[
 ['Naive Bayes là một trường hợp đơn giản của mạng Bayes.','Mạng Bayes','Mô hình xác suất có hướng'],
 ['Biến lớp C là cha của các biến đặc trưng quan sát X.','C → X₁, X₂, …, Xᴅ','Nhãn lớp và dữ liệu quan sát']
],{diagram:'network'}),
part('Giả thiết độc lập có điều kiện','Slide 3–5',[
 ['Khi biết lớp C, mỗi đặc trưng độc lập với toàn bộ các đặc trưng còn lại.','Xᵢ ⊥ X₋ᵢ | C','Độc lập có điều kiện, không phải độc lập vô điều kiện'],
 ['Giả thiết này rất mạnh nên mô hình được gọi là Naive Bayes.','Naive','Đơn giản hóa cách tính xác suất']
],{diagram:'network'}),
part('Phân phối đồng thời và tham số','Slide 5–8',[
 ['Xác suất đồng thời bằng xác suất lớp nhân với tích các xác suất đặc trưng có điều kiện.','P(C,X₁,…,Xᴅ) = P(C) × ∏ᵢ P(Xᵢ|C)','Prior × likelihood'],
 ['Tham số mô hình gồm phân phối lớp và phân phối từng đặc trưng trong từng lớp.','P(C); P(Xᵢ|C)','Rời rạc: bảng xác suất; liên tục: tham số phân phối']
],{diagram:'network'}),
part('Hai giai đoạn phân lớp','Slide 9–11',[
 ['Huấn luyện dùng dữ liệu có nhãn để ước lượng các tham số.','Training','Dữ liệu → prior và likelihood'],
 ['Suy luận dùng các tham số đã học để tìm lớp có xác suất hậu nghiệm lớn nhất.','Inference','x → P(C|x) → argmax']
])
]},
{id:2,day:111,title:'Học tham số rời rạc — Play Tennis',parts:[
part('Tính xác suất tiên nghiệm','Slide 17–18, 25–27',[
 ['Đếm số mẫu của mỗi lớp rồi chia cho tổng số mẫu.','P(Y) = count(Y)/N','14 mẫu: 9 Yes, 5 No'],
 ['Xác suất tiên nghiệm cho biết tần suất lớp trước khi quan sát đặc trưng.','Prior','Yes = 9/14; No = 5/14']
],{table:table(['Lớp','Số mẫu','Prior'],['Yes','No'].map(c=>[c,String(classCount(c)),classCount(c)+'/14 = '+fmt(classCount(c)/14)]))}),
part('Lọc dữ liệu theo lớp','Slide 19–21, 28–29',[
 ['Chia tập huấn luyện thành từng nhóm theo nhãn lớp.','Lọc cột Play','Yes: 9 dòng; No: 5 dòng'],
 ['Chỉ dùng các mẫu của lớp đang xét khi học phân phối có điều kiện.','Nhóm Yes và No','Không trộn mẫu của hai lớp']
],{table:allRows}),
part('Đếm tần suất theo đặc trưng','Slide 30, 32',[
 ['Trong từng nhóm lớp, lập histogram cho từng cột đặc trưng.','Histogram','Đếm Outlook, Temperature, Humidity, Wind'],
 ['Mỗi histogram có tổng tần suất bằng số mẫu của lớp đó.','Kiểm tra','Mỗi đặc trưng: Yes tổng 9; No tổng 5']
],{table:countRows}),
part('Ước lượng xác suất có điều kiện','Slide 31–37',[
 ['Chia số lần xuất hiện của giá trị đặc trưng cho số mẫu thuộc lớp đang xét.','P(Xᵢ=v|C=c) = count(v,c)/count(c)','Ví dụ Overcast: 4/9 khi Yes, 0/5 khi No'],
 ['Tổng xác suất các giá trị của cùng một đặc trưng trong một lớp bằng một.','Kiểm tra CPT','Giữ phân số chính xác; 2/9 ≈ 0.2222']
],{table:probRows}),
part('Hoàn thiện tham số','Slide 6–8, 38',[
 ['Mô hình rời rạc lưu một bảng prior và một bảng xác suất có điều kiện cho mỗi đặc trưng.','Mô hình đã học','P(Y), P(O|Y), P(T|Y), P(H|Y), P(W|Y)'],
 ['Giá trị chưa xuất hiện trong lớp có xác suất bằng không nếu chỉ dùng tần suất.','Bẫy','Một thừa số bằng 0 làm điểm lớp bằng 0; làm trơn là nội dung bổ sung, không tự áp dụng']
],{diagram:'network',table:probRows})
]},
{id:3,day:111,title:'Học tham số liên tục — Gaussian',parts:[
part('Phân nhóm theo lớp','Slide 22–23',[
 ['Đối với đặc trưng liên tục, vẫn chia dữ liệu theo nhãn lớp.','N = N₁ + … + Nₖ','Mỗi lớp có một nhóm mẫu'],
 ['Giả sử mỗi đặc trưng trong mỗi lớp tuân theo một phân phối Gaussian riêng.','Gaussian theo lớp','Mỗi cặp lớp và đặc trưng có μ, σ²']
],{diagram:'gaussian'}),
part('Ước lượng trung bình','Slide 24; số liệu minh họa bổ sung',[
 ['Trung bình là tổng các giá trị đặc trưng trong lớp chia cho số mẫu của lớp.','μ = (Σ xᵢ)/Nₖ','Ví dụ 1, 2, 3: (1+2+3)/3 = '+sampleStats([1,2,3]).mean],
 ['Trung bình xác định vị trí tâm của phân phối Gaussian.','Tâm μ','Dịch đường cong theo giá trị trung bình']
],{diagram:'gaussian'}),
part('Ước lượng phương sai','Slide 24; số liệu minh họa bổ sung',[
 ['Phương sai đo độ phân tán của các giá trị quanh trung bình.','Σ(xᵢ−μ)²','Ví dụ: (1−2)²+(2−2)²+(3−2)² = 2'],
 ['Theo slide, phương sai mẫu bằng tổng bình phương độ lệch chia cho số mẫu trừ một.','σ² = Σ(xᵢ−μ)²/(Nₖ−1)','2/(3−1) = '+sampleStats([1,2,3]).variance+'; cần Nₖ ≥ 2']
],{diagram:'gaussian'}),
part('Tính mật độ và dùng trong suy luận','Slide 23–24; số liệu minh họa bổ sung',[
 ['Thay giá trị quan sát vào hàm mật độ Gaussian của lớp đang xét.','p(x) = exp(−(x−μ)²/(2σ²))/√(2πσ²)','x=2, μ=2, σ²=1: '+fmt(gaussian(2,2,1))],
 ['Dùng mật độ thay cho xác suất rời rạc khi tính điểm lớp.','Lưu ý','Mật độ không phải xác suất tại một điểm; σ² phải dương']
],{diagram:'gaussian'})
]},
{id:4,day:111,title:'Suy luận và quy trình giải đề',parts:[
part('Định lý Bayes và điểm lớp','Slide 10–11',[
 ['Hậu nghiệm bằng tiên nghiệm nhân khả năng quan sát rồi chia cho xác suất bằng chứng.','P(C|x) = P(C)P(x|C)/P(x)','Posterior = prior × likelihood / evidence'],
 ['Khi chỉ chọn lớp, bỏ mẫu số chung và so sánh các điểm lớp.','s(c) = P(c) × ∏ᵢ P(xᵢ|c)','Chọn argmax s(c); chỉ chuẩn hóa khi cần hậu nghiệm']
]),
part('Ví dụ 1 — Tra xác suất đúng điều kiện','Slide 12–14 (dữ liệu minh họa, không dùng chẩn đoán)',[
 ['Với mỗi lớp, tra đúng giá trị quan sát trong các bảng xác suất có điều kiện.','x = [+, +, −]','Khó thở +, đau ngực +, ho −'],
 ['Nhân tiên nghiệm với các xác suất vừa tra để tính điểm của từng lớp.','Điểm hai lớp','K+: 0.001×0.8×0.95×0.3 = '+fmt(scores1[0])+'; K−: 0.999×0.3×0.2×0.6 = '+fmt(scores1[1])]
],{table:table(['Thừa số','K+','K−'],[['Prior','0.001','0.999'],['Khó thở +','0.8','0.3'],['Đau ngực +','0.95','0.2'],['Ho −','0.3','0.6'],['Điểm',...scores1.map(fmt)]])}),
part('Chuẩn hóa và kết luận','Slide 10–14; hậu nghiệm tính bổ sung',[
 ['Chia điểm mỗi lớp cho tổng điểm của tất cả lớp để thu được xác suất hậu nghiệm.','P(c|x) = s(c)/Σ s(j)','Tổng điểm = '+fmt(scores1.reduce((a,b)=>a+b,0))],
 ['Chọn lớp có hậu nghiệm lớn nhất, không nhầm điểm chưa chuẩn hóa với xác suất.','Dự đoán của mô hình','K− có điểm lớn hơn; không phải kết luận y khoa']
],{table:table(['Lớp','Điểm','Hậu nghiệm'],['K+','K−'].map((c,i)=>[c,fmt(scores1[i]),fmt(posterior(scores1)![i])]))}),
part('Ví dụ 2 — Thêm đặc trưng mới','Slide 15–16 (dữ liệu minh họa)',[
 ['Khi thêm một đặc trưng độc lập có điều kiện, nhân điểm cũ với xác suất của quan sát mới trong từng lớp.','X-Ray +','K+: ×0.999; K−: ×0.002'],
 ['So sánh lại các điểm vì bằng chứng mới có thể làm thay đổi lớp dự đoán.','Điểm cập nhật','K+: '+fmt(scores2[0])+'; K−: '+fmt(scores2[1])+' → mô hình chọn K+']
],{table:table(['Lớp','Điểm cũ','Hệ số mới','Điểm mới'],['K+','K−'].map((c,i)=>[c,fmt(scores1[i]),i===0?'0.999':'0.002',fmt(scores2[i])]))}),
part('Vận dụng Play Tennis','Slide 25–38; mẫu suy luận mới từ bảng gốc',[
 ['Sau khi học tham số, lấy đúng xác suất theo bốn đặc trưng của mẫu cần phân lớp.','Mẫu mới','Sunny, Cool, High, Strong'],
 ['Tính tích với prior của từng lớp, sau đó chọn lớp có điểm lớn nhất.','So sánh','Yes: '+fmt(playScores[0])+'; No: '+fmt(playScores[1])+' → No']
],{table:table(['Thừa số','Yes','No'],[['Prior','9/14','5/14'],...testX.map((v,d)=>[features[d]+'='+v,featureCount(d,v,'Yes')+'/9',featureCount(d,v,'No')+'/5']),['Điểm',...playScores.map(fmt)],['Hậu nghiệm',...posterior(playScores)!.map(fmt)]])}),
part('Log và sườn bài thi','Slide 11; trường hợp biên bổ sung',[
 ['Có thể lấy log của tích để chuyển thành tổng log mà không đổi lớp có điểm lớn nhất.','log₂ s(c) = log₂ P(c) + Σᵢ log₂ P(xᵢ|c)','Thừa số bằng 0 → log điểm = −∞'],
 ['Quy trình giải là tra hoặc học tham số, tính điểm từng lớp, chuẩn hóa nếu được yêu cầu và kết luận.','Sườn giải','Nếu mọi điểm bằng 0, không thể chuẩn hóa; kiểm tra mô hình và đề bài']
])
]}
];
export const clustersForDay=(day:number)=>clusters.filter(c=>c.day===day);
/** Reveal only after each authored semantic clause has been typed correctly. */
export function prefixLength(raw:string,target:string){const a=Array.from(norm(raw)),b=Array.from(norm(target));let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;return i;}
export const visibleCount=(part:Part,raw:string)=>part.cues.filter(c=>prefixLength(raw,part.text)>=c).length;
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
export function segmentStarValue(index:number,enabled:boolean){if(!Number.isInteger(index)||index<0||index>5)throw Error('Đoạn không hợp lệ');return index*2+(enabled?1:0);}
export function starredSegments(events:ShadowEvent[],cluster:Cluster){
 const result=new Set<number>();
 for(const e of events){if(e.cluster_id!==cluster.id||e.kind!=='segment_star'||!Number.isInteger(e.value)||e.value<0||e.value>11)continue;const index=Math.floor(e.value/2);if(index>=cluster.parts.length)continue;if(e.value%2)result.add(index);else result.delete(index);}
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
