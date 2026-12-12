// CO3117 — pilot, Ngày 11.1. Source: NaiveBayes.pdf, slides 3–38.
// Extra worked Gaussian and Play Tennis inference examples explicitly labelled.
export const days=['Naive Bayes','Bayesian Network','HMM','SVM cơ bản','SVM nâng cao','PCA','LDA','Ensemble','Discriminative Models','CRF và tổng hợp'];
export type DataTable={headers:string[],rows:string[][]};
export type Part={title:string,text:string,visual:string[][],cues:number[],flow?:boolean,axis?:undefined,source:string,diagram?:'network'|'gaussian'|'email'|'emailK'|'chain'|'rain'|'scoresAB'|'scoresTennis'|'scoresTH',table?:DataTable,question?:string,practice?:boolean};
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

export const exerciseDays=['Naive Bayes và Bayesian Network','Hidden Markov Model','SVM cơ bản và Dual','Kernel và Soft Margin','PCA','LDA','Bagging và Bootstrap','AdaBoost','Logistic Regression và MaxEnt','CRF'];
export const exerciseDay=(n:number)=>Number.isInteger(n)&&n>=131&&n<=142;
export const coDayLabel=(n:number)=>n===121?'★ Đoạn sao Ngày 11':n===141?'★ Đoạn sao Ngày 12':n===142?'Vở A4 mang thi':n>=131?'Ngày 12.'+(n-130):'Ngày 11.'+(n-110);
export const a4Sections=[
 {title:'Xác suất và Bayes',lines:['P(A) = n(A)/N (chọn đều).','P(A|B) = P(A,B)/P(B); đọc điều kiện B trước.','P(A,B) = P(B) × P(A|B).','P(A|B) = P(B|A)P(A)/P(B).','P(B) = Σ_c P(c)P(B|c) (c phân hoạch).']},
 {title:'Mạng Bayes (BN)',lines:['DAG: xác định tập cha Pa(X_i) theo mũi tên vào.','P(x_1,…,x_D) = ∏_i P(x_i|Pa(X_i)).','Suy luận: cố định bằng chứng, nhân factor khớp biến chung; cộng theo biến ẩn; chuẩn hóa nếu cần hậu nghiệm.','Chuỗi A→B→C: A và C độc lập khi biết B. Không mặc định độc lập vô điều kiện.','Thêm cạnh X1→X2 vào NB: factor X2 thành P(X2|C,X1).']},
 {title:'Naive Bayes (NB)',lines:['Giả sử các đặc trưng độc lập có điều kiện khi biết lớp.','Prior: P(c)=N_c/N. Likelihood rời rạc: P(X_i=v|c)=n(v,c)/N_c.','Gaussian: μ=Σx/n; s²=Σ(x−μ)²/(n−1) theo slide NB; p(x|c)=exp[−(x−μ)²/(2s²)]/√(2πs²).','Điểm s(c)=P(c)∏_i P(x_i|c); dùng mật độ với đặc trưng liên tục.','Chọn argmax_c s(c). Hậu nghiệm = s(c)/Σ_j s(j).','Log: ln s(c)=ln P(c)+Σ_i ln P(x_i|c).']},
 {title:'Sườn giải và bẫy',lines:['Bảng: lớp | số mẫu | prior | likelihood từng đặc trưng | điểm | posterior.','Đếm theo đúng lớp; tổng CPT theo giá trị = 1. Không nhầm likelihood và posterior.','Chỉ chuẩn hóa khi đề hỏi xác suất; tổng hậu nghiệm = 1.','Điểm 0: không tự làm trơn nếu đề không yêu cầu. Mọi điểm 0: không chuẩn hóa được.','Gaussian cần n≥2, s²>0; mật độ không phải xác suất tại một điểm. Giữ phân số, tránh làm tròn sớm.']}
];
type ExerciseExtra=Partial<Pick<Part,'table'|'diagram'|'flow'|'question'|'practice'>>;
const ex=(title:string,page:string,question:string,clauses:Clause[],extra:ExerciseExtra={}):Part=>({...part(title,'V3 · '+page,clauses,extra),question,...extra});
const practice=(title:string,page:string,question:string,clauses:Clause[],extra:ExerciseExtra={}):Part=>ex(title,page,question,clauses,{...extra,practice:true});
const exCluster=(id:number,title:string,parts:Part[]):Cluster=>({id,day:131,title,parts});
const email='100 email: 20 rác (R), 80 thường (T). Trong nhóm R có 16 thư chứa từ khóa K; trong nhóm T có 8 thư chứa K.';
const p3='P(M)=0,3; P(U|M)=0,9; P(U|không M)=0,2. M: mưa, U: đường ướt.';
const ab='Hai lớp A,B. Prior A=0,6; B=0,4. Likelihood của A: 0,7 và 0,3; của B: 0,2 và 0,8.';
const jointTable=table(['Nhóm','Có K','Không K','Tổng'],[['Rác (R)','16','4','20'],['Thường (T)','8','72','80'],['Tổng','24','76','100']]);
const gaussianQ='Một lớp có ba số đo 1, 2, 3. Tính trung bình, phương sai mẫu và mật độ ở x=2.';
export const exerciseClusters:Cluster[]=[
exCluster(120101,'01.1 · Đếm trước, tính xác suất sau',[
ex('Đọc dữ kiện','tr.3',email,[
 ['Tổng số thư là số mẫu có thể được chọn.','N = 20 + 80 = 100','Mỗi ô là một email. Màu cam: rác; xanh: thường.'],
 ['Hai nhóm rác và thường không giao nhau và bao phủ toàn bộ dữ liệu.','20 rác + 80 thường','Một thư chỉ thuộc một nhóm.']
],{diagram:'email'}),
ex('Tính xác suất từng nhóm','tr.3',email,[
 ['Muốn tính xác suất chọn thư rác, chia số thư rác cho tổng số thư.','P(R) = 20/100 = 0.2 = 20%','Tử số 20 là số thư rác; mẫu số 100 là mọi thư.'],
 ['Muốn tính xác suất thư thường, vẫn dùng tổng số thư làm mẫu số.','P(T) = 80/100 = 0.8 = 80%','Kiểm tra: 0.2 + 0.8 = 1.']
],{diagram:'email'}),
practice('Tự luyện 01.1','tự luyện tr.2','Trong 50 thư có 15 thư rác. Tính xác suất mỗi lớp.',[
 ['Lấy số thư rác chia tổng số thư, số thư thường là phần còn lại.','P(R)=15/50=0.3; P(T)=35/50=0.7','35 = 50 − 15; tổng hai xác suất = 1.']
])
]),
exCluster(120102,'01.2 · Xác suất có điều kiện',[
ex('Đọc dấu điều kiện','tr.4',email,[
 ['Đọc bên phải dấu điều kiện trước để biết tập mẫu đang xét.','P(K|R): biết thư là rác','Chỉ xét 20 thư rác; trong đó 16 thư có K.'],
 ['Chia số thư vừa rác vừa có từ khóa cho số thư rác.','P(K|R) = 16/20 = 0.8','Không chia cho 100 vì đã biết R.']
],{diagram:'emailK'}),
ex('Đổi nhóm và đổi mẫu số','tr.4',email,[
 ['Khi điều kiện là thư thường, chỉ xét các mẫu thuộc nhóm thư thường.','P(K|T) = 8/80 = 0.1','Tử số 8, mẫu số 80.'],
 ['Xác suất đồng thời dùng toàn bộ dữ liệu, không dùng riêng một nhóm.','P(R,K) = 16/100 = 0.16','Khác với P(K|R) = 0.8.']
],{table:jointTable,diagram:'emailK'}),
practice('Tự luyện 01.2','tự luyện tr.2','Trong 30 thư thường có 6 thư chứa K. Tính P(K|T).',[
 ['Điều kiện là thư thường nên dùng số thư thường làm mẫu số.','P(K|T) = 6/30 = 0.2','20% trong nhóm thư thường.']
])
]),
exCluster(120103,'01.3 · Định lý Bayes',[
ex('Đảo chiều câu hỏi','tr.5',email+' Biết có K, hỏi xác suất rác.',[
 ['Khi biết thư chứa từ khóa, tập đang xét là tất cả thư có từ khóa.','16 + 8 = 24 thư có K','Mẫu số mới là 24, không phải 20 hay 100.'],
 ['Trong tập vừa lọc, số thư rác là tử số cần tìm.','P(R|K) = 16/24 = 2/3 ≈ 0.6667','Hai phần của 24 là 16 rác và 8 thường.']
],{diagram:'emailK'}),
ex('Nhân trong từng nhánh','tr.5',email,[
 ['Prior là xác suất lớp trước khi biết từ khóa, likelihood là tỷ lệ có từ khóa trong lớp.','P(R) = 20/100; P(K|R) = 16/20','Nhân: 0.2 × 0.8 = 0.16 = 16/100.'],
 ['Tính tương tự với thư thường để có phần còn lại của bằng chứng.','P(T)P(K|T) = (80/100) × (8/80)','0.8 × 0.1 = 0.08 = 8/100.']
],{diagram:'emailK'}),
ex('Cộng bằng chứng rồi chia','tr.5',email,[
 ['Xác suất thấy từ khóa bằng tổng xác suất của hai nhánh loại trừ nhau.','P(K) = 0.16 + 0.08 = 0.24','24 thư có K trên 100 thư.'],
 ['Hậu nghiệm bằng phần xác suất của lớp cần tìm chia cho toàn bộ bằng chứng.','P(R|K) = 0.16/0.24 = 2/3','Không đảo trực tiếp P(K|R) thành P(R|K).']
],{table:jointTable}),
practice('Tự luyện 01.3','tự luyện tr.3','Prior rác 0,3; likelihood K trong rác 0,6, trong thường 0,2. Tính P(R|K).',[
 ['Tính hai điểm bằng prior nhân likelihood rồi cộng chúng.','s(R)=0.3×0.6=0.18; s(T)=0.7×0.2=0.14','Tổng = 0.32.'],
 ['Chia điểm lớp rác cho tổng điểm để chuẩn hóa.','P(R|K) = 0.18/0.32 = 0.5625','56,25%.']
])
]),
exCluster(120104,'01.4 · Đọc mũi tên mạng Bayes',[
ex('Tìm cha của từng nút','tr.6','Mưa M → đường ướt U → trượt T. P(M)=0,3; P(U|M)=0,9; P(T|U)=0,2.',[
 ['Nút cha là nút có mũi tên đi vào nút đang xét.','M → U → T','M không cha; U có cha M; T có cha U.'],
 ['Xác suất đồng thời của mạng bằng tích xác suất mỗi nút khi biết các nút cha.','P(M,U,T) = P(M) × P(U|M) × P(T|U)','Không bỏ sót hoặc tự thêm biến điều kiện.']
],{diagram:'chain'}),
ex('Nhân theo đúng thứ tự','tr.6','Tính xác suất cả ba M, U, T cùng xảy ra với dữ kiện trên.',[
 ['Bắt đầu từ xác suất mưa rồi nhân xác suất đường ướt khi mưa.','0.3 × 0.9 = 0.27','0.27 là xác suất vừa mưa vừa ướt.'],
 ['Nhân thêm xác suất trượt khi biết đường ướt.','0.27 × 0.2 = 0.054','Cả ba cùng xảy ra: 5,4%.']
],{diagram:'chain'}),
practice('Tự luyện 01.4','tự luyện tr.3','A→B→C, P(A)=0,4; P(B|A)=0,5; P(C|B)=0,8. Tính xác suất đồng thời.',[
 ['Lấy xác suất của nút gốc rồi nhân lần lượt xác suất của các nút theo cha.','P(A,B,C)=0.4×0.5×0.8','0.4×0.5=0.2; 0.2×0.8=0.16.']
])
]),
exCluster(120105,'01.5 · Cộng bỏ biến không biết',[
ex('Hai nhánh đầy đủ','tr.7',p3+' Hỏi P(U).',[
 ['Chưa biết có mưa hay không nên phải xét cả hai trường hợp.','P(không M)=1−0.3=0.7','Hai nhánh bao phủ toàn bộ tình huống.'],
 ['Nhân xác suất trong từng nhánh để tìm phần đường ướt.','M: 0.3×0.9=0.27; không M: 0.7×0.2=0.14','Cả hai đều dẫn đến U.']
],{diagram:'rain'}),
ex('Loại biến ẩn bằng phép cộng','tr.7',p3,[
 ['Đề không hỏi trời có mưa hay không, nên cộng xác suất đường ướt ở hai nhánh.','P(U) = 0.27 + 0.14 = 0.41','41% là xác suất đường ướt chưa biết thời tiết.'],
 ['Khi nhân hai bảng factor, chỉ ghép các dòng có giá trị biến chung khớp nhau.','P(M) × P(U|M)','Ghép M với M; không M với không M.']
],{table:table(['M','P(M)','P(U|M)','Tích'],[['Có','0.3','0.9','0.27'],['Không','0.7','0.2','0.14']]),diagram:'rain'}),
ex('Độc lập có điều kiện và thêm cạnh','tr.7; bổ sung giải nghĩa từ slide BN','Chuỗi M→U→T; NB có C là cha X1 và X2.',[
 ['Trong chuỗi đơn giản, khi đã biết nút giữa thì hai đầu độc lập có điều kiện.','M ⊥ T | U','Không có nghĩa M và T luôn độc lập.'],
 ['Khi thêm cạnh giữa hai đặc trưng, tập cha của đặc trưng đích thay đổi.','P(C,X1,X2)=P(C)P(X1|C)P(X2|C,X1)','X1→X2 làm factor của X2 có thêm điều kiện X1.']
],{diagram:'chain'}),
practice('Tự luyện 01.5','tự luyện tr.4','P(A)=0,4; P(B|A)=0,7; P(B|không A)=0,1. Tính P(B).',[
 ['Tính xác suất nhánh còn lại rồi nhân trong mỗi nhánh và cộng.','P(B)=0.4×0.7+0.6×0.1','0.28+0.06=0.34.']
])
]),
exCluster(120106,'01.6 · Học bảng Play Tennis',[
ex('Đọc bảng gốc và đếm lớp','tr.8,102','14 dòng Play Tennis, đếm nhãn Yes và No.',[
 ['Đếm cột nhãn để biết số mẫu thuộc mỗi lớp.','N_Yes=9; N_No=5; N=14','Tách dữ liệu thành hai nhóm trước khi đếm đặc trưng.'],
 ['Prior bằng số mẫu của lớp chia tổng số mẫu.','P(Yes)=9/14; P(No)=5/14','Tổng hai prior bằng một.']
],{table:allRows}),
ex('Đếm Outlook trong từng lớp','tr.8,102','Outlook có Sunny, Overcast, Rain.',[
 ['Trong nhóm Yes, đếm từng giá trị Outlook mà không nhìn các dòng No.','Yes: Sunny 2, Overcast 4, Rain 3','2+4+3=9; chia từng số cho 9.'],
 ['Làm tương tự trong nhóm No, kể cả giá trị chưa xuất hiện.','No: Sunny 3, Overcast 0, Rain 2','3+0+2=5; chia từng số cho 5.']
],{table:table(['Outlook','Yes','No'],values[0].map(v=>[v,String(featureCount(0,v,'Yes')),String(featureCount(0,v,'No'))]))}),
ex('Chia từng tần suất','tr.8','Lập bảng xác suất Outlook theo nhãn.',[
 ['Xác suất một giá trị trong lớp bằng số lần xuất hiện chia số mẫu của lớp.','P(Overcast|Yes)=4/9; P(Overcast|No)=0/5','Mẫu số riêng: Yes 9, No 5.'],
 ['Kiểm tra tổng xác suất của mọi giá trị trong mỗi lớp phải bằng một.','Yes: (2+4+3)/9=1; No: (3+0+2)/5=1','Xác suất 0 có thể làm điểm lớp bằng 0.']
],{table:table(['Outlook','P(·|Yes)','P(·|No)'],values[0].map(v=>[v,featureCount(0,v,'Yes')+'/9',featureCount(0,v,'No')+'/5']))}),
ex('Hoàn thiện bảng cho bốn đặc trưng','tr.102; slide NB 25–38','Dùng 14 dòng gốc, tính toàn bộ likelihood.',[
 ['Lặp lại thao tác đếm và chia riêng cho từng cột đặc trưng trong mỗi lớp.','Outlook, Temperature, Humidity, Wind','Mỗi dòng ghi phân số để giữ độ chính xác.'],
 ['Không tự làm trơn khi đề yêu cầu ước lượng bằng tần suất.','Bảng likelihood hoàn chỉnh','Nếu cần làm trơn, phải đọc quy ước đề.']
],{table:probRows}),
practice('Tự luyện 01.6','tự luyện tr.4','No có Sunny 3, Overcast 0, Rain 2. Lập bảng xác suất.',[
 ['Cộng số đếm để có mẫu số của lớp rồi chia từng giá trị.','N_No=3+0+2=5','Sunny 3/5=0.6; Overcast 0; Rain 2/5=0.4.']
])
]),
exCluster(120107,'01.7 · Gaussian từng bước',[
ex('Tính tâm','tr.9',gaussianQ,[
 ['Trung bình là tổng các số đo chia cho số mẫu trong lớp.','μ = (1+2+3)/3 = 6/3 = 2','Ba điểm 1, 2, 3 nằm quanh tâm 2.']
],{diagram:'gaussian'}),
ex('Tính từng độ lệch','tr.9',gaussianQ,[
 ['Lấy từng số đo trừ trung bình để biết khoảng cách có dấu đến tâm.','1−2=−1; 2−2=0; 3−2=1','Nếu cộng trực tiếp, âm và dương triệt tiêu.'],
 ['Bình phương từng độ lệch để đo độ phân tán không âm.','(−1)²=1; 0²=0; 1²=1','Tổng bình phương độ lệch = 2.']
],{table:table(['x','x−μ','(x−μ)²'],[['1','−1','1'],['2','0','0'],['3','1','1']])}),
ex('Phương sai mẫu','tr.9',gaussianQ,[
 ['Theo quy ước slide Naive Bayes, chia tổng bình phương độ lệch cho số mẫu trừ một.','s² = (1+0+1)/(3−1) = 2/2 = 1','n=3. Không dùng mẫu số PCA cho bài Gaussian này.']
],{diagram:'gaussian'}),
ex('Thế số vào mật độ','tr.9',gaussianQ,[
 ['Khi giá trị quan sát bằng trung bình, hiệu giữa hai giá trị bằng không.','x−μ = 2−2 = 0','Tử số exp(−0²/(2×1)) = exp(0) = 1.'],
 ['Mẫu số là căn của hai pi nhân phương sai, rồi chia tử số cho mẫu số.','p(2)=1/sqrt(2*pi*1) ≈ 0.3989','Mật độ là chiều cao đường cong, không phải xác suất đúng tại x=2.']
],{diagram:'gaussian'}),
practice('Tự luyện 01.7','tự luyện tr.5','Mẫu 2, 4, 6: tính trung bình và phương sai mẫu.',[
 ['Cộng các số đo, chia số mẫu, rồi tính độ lệch của từng số.','μ=(2+4+6)/3=4','Độ lệch: −2, 0, 2.'],
 ['Cộng các bình phương độ lệch và chia cho số mẫu trừ một.','s²=(4+0+4)/(3−1)=8/2=4','Cần n≥2 và s²>0 khi dùng mật độ Gaussian.']
])
]),
exCluster(120108,'01.8 · Tính điểm rồi chọn lớp',[
ex('Nhận diện dữ kiện và giả thiết','tr.10',ab,[
 ['Prior là tỷ lệ lớp trước khi thấy mẫu, likelihood là mức phù hợp của từng đặc trưng với lớp.','A: 0.6; B: 0.4','Tra hai likelihood riêng cho từng lớp.'],
 ['Naive Bayes giả sử các đặc trưng độc lập có điều kiện khi biết lớp.','s(c)=P(c) × ∏ P(x_i|c)','Nhân trong cùng lớp, không nhân chéo.']
],{table:table(['Lớp','Prior','X1','X2'],[['A','0.6','0.7','0.3'],['B','0.4','0.2','0.8']])}),
ex('Tính điểm lớp A','tr.10',ab,[
 ['Lấy prior của lớp A nhân với likelihood đặc trưng đầu tiên.','0.6 × 0.7 = 0.42','0.6 từ prior A, 0.7 từ cột X1 của A.'],
 ['Nhân kết quả vừa có với likelihood đặc trưng thứ hai của cùng lớp.','s(A) = 0.42 × 0.3 = 0.126','0.3 từ cột X2 của A.']
],{table:table(['Thao tác','Kết quả'],[['Prior A × X1','0.42'],['× X2','0.126']])}),
ex('Tính điểm B và so sánh','tr.10',ab,[
 ['Lớp B dùng đúng các xác suất của lớp B theo cùng quy trình.','0.4×0.2=0.08; 0.08×0.8=0.064','s(B)=0.064.'],
 ['Lớp có điểm lớn hơn được chọn, vì mẫu số hậu nghiệm giống nhau.','0.126 > 0.064 → A','Chỉ hỏi lớp thì chưa cần chuẩn hóa.']
],{diagram:'scoresAB'}),
ex('Chuẩn hóa và kiểm tra','tr.10',ab,[
 ['Nếu đề hỏi hậu nghiệm, cộng tất cả điểm làm mẫu số chung.','Z = 0.126+0.064 = 0.19','Z là xác suất bằng chứng trong mô hình rời rạc.'],
 ['Chia điểm từng lớp cho tổng, rồi kiểm tra tổng hậu nghiệm bằng một.','P(A|x)=0.126/0.19≈0.6632','P(B|x)=0.064/0.19≈0.3368.']
],{diagram:'scoresAB'}),
practice('Tự luyện 01.8','tự luyện tr.5','Prior 0,5;0,5. Likelihood A: 0,8;0,5. B: 0,3;0,4. Tính lớp và hậu nghiệm.',[
 ['Nhân prior với hai likelihood của mỗi lớp để tìm điểm.','s(A)=0.5×0.8×0.5=0.2; s(B)=0.5×0.3×0.4=0.06','Tổng = 0.26.'],
 ['Chia từng điểm cho tổng và chọn lớp có điểm lớn nhất.','P(A|x)=0.2/0.26=10/13≈0.7692','P(B|x)=3/13≈0.2308; chọn A.']
])
]),
exCluster(120109,'Bài slide · Play Tennis tổng hợp',[
ex('Tra bảng gốc','tr.102','Mẫu mới Sunny, Cool, High, Strong. Tính điểm từng lớp.',[
 ['Tìm số đếm của từng giá trị quan sát trong chín mẫu Yes.','Yes: Sunny 2, Cool 3, High 3, Strong 3','Likelihood lần lượt 2/9, 3/9, 3/9, 3/9.'],
 ['Tìm số đếm tương ứng trong năm mẫu No.','No: Sunny 3, Cool 1, High 4, Strong 3','Likelihood lần lượt 3/5, 1/5, 4/5, 3/5.']
],{table:table(['Đặc trưng','Yes','No'],testX.map((v,i)=>[features[i]+'='+v,featureCount(i,v,'Yes')+'/9',featureCount(i,v,'No')+'/5']))}),
ex('Tính lần lượt từng thừa số','tr.102','Dùng đúng các prior và likelihood vừa tra.',[
 ['Điểm Yes bằng prior Yes nhân bốn likelihood trong nhóm Yes.','9/14 × 2/9 × 3/9 × 3/9 × 3/9 = 1/189','≈ '+fmt(playScores[0])],
 ['Điểm No dùng prior No và bốn likelihood của nhóm No.','5/14 × 3/5 × 1/5 × 4/5 × 3/5','≈ '+fmt(playScores[1])]
],{table:table(['Bước','Yes','No'],Array.from({length:5},(_,i)=>[i===0?'Prior':features[i-1],...['Yes','No'].map(c=>fmt(score(classCount(c)/14,testX.slice(0,i).map((v,d)=>featureCount(d,v,c)/classCount(c))))) ]))}),
ex('Kết luận và chuẩn hóa','tr.102','So sánh hai điểm đã tính.',[
 ['Lớp No có điểm lớn hơn nên mô hình chọn No.','s(No)>s(Yes)','Không gọi điểm là xác suất hậu nghiệm.'],
 ['Nếu hỏi hậu nghiệm, chia điểm No cho tổng hai điểm.','P(No|x)≈'+fmt(posterior(playScores)![1]),'P(Yes|x)≈'+fmt(posterior(playScores)![0])]
],{diagram:'scoresTennis'})
]),
exCluster(120110,'Bài slide · Hai ví dụ Naive Bayes',[
ex('Tra và nhân xác suất từng lớp','tr.104','Dữ liệu minh họa K+ và K− của slide, không dùng để chẩn đoán y khoa.',[
 ['Nhân prior của K dương lần lượt với ba xác suất quan sát của lớp đó.','0.001×0.8=0.0008; ×0.95=0.00076; ×0.3=0.000228','Điểm K+ = 0.000228.'],
 ['Tính tương tự cho K âm bằng các xác suất của K âm.','0.999×0.3=0.2997; ×0.2=0.05994; ×0.6=0.035964','Điểm K− = 0.035964; chọn K−.']
],{table:table(['Thừa số','K+','K−'],[['Prior','0.001','0.999'],['Quan sát 1','0.8','0.3'],['Quan sát 2','0.95','0.2'],['Quan sát 3','0.3','0.6']])}),
ex('Chuẩn hóa và thêm bằng chứng','tr.104','Quan sát mới có likelihood K+=0,999; K−=0,002.',[
 ['Hậu nghiệm ban đầu bằng điểm chia tổng điểm của hai lớp.','0.000228/(0.000228+0.035964)≈0.00630','K+ có hậu nghiệm khoảng 0,63%.'],
 ['Nếu đặc trưng mới độc lập có điều kiện, nhân điểm cũ với likelihood mới của từng lớp.','K+: 0.000228×0.999=0.000227772','K−: 0.035964×0.002=0.000071928; đổi sang K+.']
],{table:table(['Lớp','Điểm cũ','Likelihood mới','Điểm mới'],[['K+','0.000228','0.999','0.000227772'],['K−','0.035964','0.002','0.000071928']])})
]),
exCluster(120111,'TH-01 · Bài ghép phân lớp tin nhắn',[
practice('Bước 1 — prior','tự luyện tr.40,61','40 tin rác, 60 tin thường. Trong rác: 30 chứa A, 20 chứa B; trong thường: 6 chứa A, 15 chứa B. Giả sử độc lập có điều kiện. Hỏi prior, likelihood, điểm, posterior rác khi có cả A,B.',[
 ['Tính prior bằng số tin thuộc từng lớp chia tổng số tin.','P(R)=40/100=0.4; P(T)=60/100=0.6','Tổng số tin = 100.']
],{table:table(['Lớp','Số tin','Có A','Có B'],[['Rác','40','30','20'],['Thường','60','6','15']])}),
ex('Bước 2 — likelihood','tự luyện tr.61','Dùng dữ kiện TH-01 vừa đọc.',[
 ['Trong lớp rác, chia số tin chứa mỗi từ khóa cho số tin rác.','P(A|R)=30/40=0.75; P(B|R)=20/40=0.5','Mẫu số 40 cho cả hai.'],
 ['Trong lớp thường, dùng số tin thường làm mẫu số.','P(A|T)=6/60=0.1; P(B|T)=15/60=0.25','Mẫu số 60.']
],{table:table(['Lớp','P(A|lớp)','P(B|lớp)'],[['R','30/40','20/40'],['T','6/60','15/60']])}),
ex('Bước 3 — điểm và hậu nghiệm','tự luyện tr.61','Tính điểm của hai lớp khi thấy cả A và B.',[
 ['Nhân prior với hai likelihood trong từng lớp.','s(R)=0.4×0.75×0.5=0.15','s(T)=0.6×0.1×0.25=0.015.'],
 ['Cộng hai điểm rồi chia điểm rác cho tổng, cuối cùng chọn lớp lớn hơn.','P(R|A,B)=0.15/(0.15+0.015)=10/11≈0.9091','Chọn R; tổng điểm = 0.165.']
],{diagram:'scoresTH'})
]),
exCluster(120112,'Chốt sổ A4 · Dạng 01',[
ex('Nhận diện đề xác suất','Tổng hợp lý thuyết V3','Chép tay sườn tổng quát, không cần chép ví dụ số.',[
 ['Đề hỏi xác suất có điều kiện thì xác định tập đang xét trước, sau đó tìm tử số.','P(A|B)=P(A,B)/P(B)','Bayes: P(A|B)=P(B|A)P(A)/P(B).'],
 ['Nếu có biến chưa biết thì nhân trong mỗi trường hợp và cộng qua các trường hợp.','P(B)=Σ_c P(c)P(B|c)','Các lớp c phải tạo thành phân hoạch.']
]),
ex('Sườn mạng Bayes','Tổng hợp lý thuyết V3','Ghi công thức phân rã và suy luận.',[
 ['Xác định tập cha của mỗi nút rồi nhân các factor tương ứng.','P(x_1,…,x_D)=∏_i P(x_i|Pa(X_i))','Cố định bằng chứng, nhân factor khớp biến, cộng biến ẩn.'],
 ['Nếu hỏi hậu nghiệm thì chuẩn hóa kết quả sau khi loại biến ẩn.','P(Q|E)=P(Q,E)/P(E)','Độc lập có điều kiện không đồng nghĩa độc lập vô điều kiện.']
]),
ex('Sườn Naive Bayes','Tổng hợp lý thuyết V3','Ghi công thức tổng quát và mẫu bảng.',[
 ['Học prior bằng tần suất lớp và likelihood bằng tần suất trong từng lớp.','P(c)=N_c/N; P(X_i=v|c)=n(v,c)/N_c','Gaussian: tính μ, s² rồi dùng mật độ.'],
 ['Nhân prior với likelihood, chọn lớp có điểm cao nhất, chuẩn hóa nếu cần.','s(c)=P(c)∏_i P(x_i|c); P(c|x)=s(c)/Σ_j s(j)','Bảng: lớp | prior | từng likelihood | điểm | posterior.']
]),
ex('Công thức Gaussian và bẫy','Tổng hợp lý thuyết V3','Ghi phần dễ nhầm khi thi.',[
 ['Gaussian theo slide dùng phương sai mẫu và cần phương sai dương.','μ=Σx/n; s²=Σ(x−μ)²/(n−1)','p(x)=exp[−(x−μ)²/(2s²)]/√(2πs²).'],
 ['Không làm tròn sớm, không tự làm trơn và không chuẩn hóa khi mọi điểm bằng không.','Kiểm tra','Tổng CPT theo từng lớp = 1; tổng posterior = 1.']
])
])
];

clusters.push(...exerciseClusters);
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
