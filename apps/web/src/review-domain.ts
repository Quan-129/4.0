import type {MindPlan,MindNode,MindTask} from './mindmap-domain';
export const REVIEW_CODE='SP1007_REVIEW';
export const reviewDay=(course:string,day:number)=>course==='SP1007'&&day===6;
export const practiceDay=(course:string,day:number)=>Number.isInteger(day)&&day<=10&&(course==='CO3117'?day>=1:course==='IM1019'?day>=5:(course==='SP1007'||course==='SP1037')&&day>=6);
export const practiceSourceCounts:Record<number,number>={6:78,7:69,8:101,9:58,10:62};
export const practiceTitles:Record<number,string>={6:'Thừa kế',7:'Pháp luật lao động',8:'Chấm dứt HĐLĐ & quyền lợi lao động',9:'Sở hữu trí tuệ',10:'Quyền con người & phòng chống tham nhũng'};
export const thoughtPracticeSourceCounts:Record<number,number>={6:37,7:41,8:42,9:40,10:44};
export const thoughtPracticeTitles:Record<number,string>={6:'Đảng Cộng sản Việt Nam',7:'Nhà nước của dân, do dân, vì dân',8:'Đại đoàn kết toàn dân tộc và đoàn kết quốc tế',9:'Văn hóa và đạo đức cách mạng',10:'Con người, rèn luyện đạo đức và tổng ôn'};
export const marketingPracticeSourceCounts:Record<number,number>={5:51,6:52,7:57,8:51,9:53,10:56};
export const marketingPracticeTitles:Record<number,string>={5:'Sản phẩm, thương hiệu và bao bì',6:'Sản phẩm mới, NPD, PLC và dị biệt hóa',7:'Định giá và bài tập tính toán',8:'Phân phối và quản trị kênh',9:'Truyền thông Marketing',10:'Tổng ôn và vận dụng STP – 4P'};
export const mlPracticeSourceCounts:Record<number,number>={1:28,2:27,3:27,4:30,5:24,6:26,7:23,8:21,9:48,10:49};
export const mlPracticeTitles:Record<number,string>={1:'SVM tuyến tính',2:'Lagrange, Dual và KKT',3:'Kernel và Soft Margin',4:'PCA và eigenvector',5:'PCA giảm chiều và SVD',6:'Fisher LDA',7:'Ensemble và Bagging',8:'Boosting và AdaBoost',9:'Bayesian Network, Naive Bayes và Logistic',10:'Maximum Entropy, HMM, CRF và tổng ôn'};
export const practiceTitle=(day:number,course='SP1007')=>(course==='CO3117'?mlPracticeTitles:course==='IM1019'?marketingPracticeTitles:course==='SP1037'?thoughtPracticeTitles:practiceTitles)[day];
export const practiceSourceCount=(day:number,course='SP1007')=>(course==='CO3117'?mlPracticeSourceCounts:course==='IM1019'?marketingPracticeSourceCounts:course==='SP1037'?thoughtPracticeSourceCounts:practiceSourceCounts)[day];
export const practiceFileName=(day:number,course='SP1007')=>course==='SP1007'&&day===6?'SP1007_NGAY_06_GO_VAN_DUNG_19_CAU_IMPORT.json':course+'_NGAY_'+String(day).padStart(2,'0')+'_GO_VAN_DUNG_IMPORT.json';
export const practiceCode=(course:string)=>course==='CO3117'?'CO3117_PRACTICE':course==='IM1019'?'IM1019_PRACTICE':course==='SP1037'?'SP1037_PRACTICE':'SP1007_PRACTICE';
export const practiceCourse=(materialCode?:string)=>materialCode==='CO3117_PRACTICE'?'CO3117':materialCode==='IM1019_PRACTICE'?'IM1019':materialCode==='SP1037_PRACTICE'?'SP1037':'SP1007';
export const mlInteractiveByDay={1:['svm-margin'],2:['lagrange-line'],3:['kernel-map','soft-slack'],4:['pca-angle'],5:['pca-variance','pca-reconstruction'],6:['lda-angle'],7:['bootstrap-draw','ensemble-correlation','majority-prob'],8:['adaboost-alpha','adaboost-weights','weighted-vote'],9:['bayes-posterior','logistic-scores'],10:['entropy-binary','logistic-scores','hmm-paths','crf-scores']} as const;
export type MLInteractive=typeof mlInteractiveByDay[keyof typeof mlInteractiveByDay][number];
export function parseMLInteractive(v:unknown,course:string,day:number):MLInteractive{
 const allowed=mlInteractiveByDay[day as keyof typeof mlInteractiveByDay] as readonly string[]|undefined;
 if(course!=='CO3117'||typeof v!=='string'||!allowed?.includes(v))throw Error('Mô phỏng tương tác không hợp lệ với môn/ngày');
 return v as MLInteractive;
}
export type SimStep={title:string,text:string,formula?:string,visual?:string[],interactive?:MLInteractive};
export type SimLesson={kind:'theory'|'exercise',title:string,intro:string,refs:number[],steps:SimStep[]};
export type ReviewRef={nodeId:string,lesson:number,sourceRefs:number[]};
type Obj=Record<string,unknown>;
function obj(v:unknown):Obj{if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Dữ liệu không hợp lệ');return v as Obj;}
function arr(v:unknown,max:number,min=1):unknown[]{if(!Array.isArray(v)||v.length<min||v.length>max)throw Error('Danh sách không hợp lệ');return v;}
function str(v:unknown,max=4000):string{if(typeof v!=='string'||!v.trim()||v!==v.trim()||v.normalize('NFC')!==v||v.length>max)throw Error('Văn bản không hợp lệ');return v;}
function num(v:unknown,min:number,max:number):number{if(typeof v!=='number'||!Number.isInteger(v)||v<min||v>max)throw Error('Chỉ số không hợp lệ');return v;}
function refs(v:unknown){return arr(v,78).map(x=>num(x,1,78));}
export function parseReviewPack(value:unknown){
 const p=obj(value);if(p.schema_version!=='review-1.0'||p.course!=='SP1007'||p.day!==6)throw Error('Chọn gói ôn thi SP1007 Ngày 06');
 const passages=arr(p.passages,200).map(x=>str(x)),raw=obj(p.plan);if(raw.version!=='1.0'||!Array.isArray(raw.originals)||raw.originals.length)throw Error('Sai phiên bản ôn thi');
 const nodes:MindNode[]=arr(raw.nodes,200).map(x=>{const n=obj(x);return {id:str(n.id,100),parent_id:n.parent_id===null?null:str(n.parent_id,100),title:str(n.title,200),kind:str(n.kind,100),prepare:str(n.prepare),order:num(n.order,0,200),depth:num(n.depth,1,10)};});
 const ids=new Set(nodes.map(n=>n.id)),root=nodes.filter(n=>n.parent_id===null);if(ids.size!==nodes.length||root.length!==1||root[0].depth!==1)throw Error('Sai gốc cây');
 for(const n of nodes){if(n.parent_id!==null&&nodes.find(p=>p.id===n.parent_id)?.depth!==n.depth-1)throw Error('Sai tầng cây');}
 const max=Math.max(...nodes.map(n=>n.depth)),tasks:MindTask[]=arr(raw.tasks,200).map(x=>{const t=obj(x),kind=t.kind;if(kind!=='node'&&kind!=='level'&&kind!=='day')throw Error('Sai loại nhiệm vụ');return {id:str(t.id,100),kind,depth:num(t.depth,1,max),title:str(t.title,200),start:num(t.start,0,passages.length-1),end:num(t.end,1,passages.length),...(kind==='node'?{nodeId:str(t.nodeId,100)}:{})};});
 let at=0;for(const t of tasks){if(t.start!==at||t.end<=t.start)throw Error('Sai thứ tự đoạn');at=t.end;}if(at!==passages.length||new Set(tasks.map(t=>t.id)).size!==tasks.length)throw Error('Thiếu đoạn');
 const expected=Array.from({length:max},(_,i)=>i+1).flatMap(depth=>[...nodes.filter(n=>n.depth===depth).map(n=>({kind:'node',depth,nodeId:n.id})),{kind:'level',depth,nodeId:undefined}]);expected.push({kind:'day',depth:max,nodeId:undefined});
 if(tasks.length!==expected.length||tasks.some((t,i)=>t.kind!==expected[i].kind||t.depth!==expected[i].depth||t.nodeId!==expected[i].nodeId))throw Error('Sai thứ tự mở tầng');
 const simulation:SimLesson[]=arr(raw.simulation,100).map(x=>{const l=obj(x),kind=l.kind;if(kind!=='theory'&&kind!=='exercise')throw Error('Sai loại mô phỏng');return {kind,title:str(l.title,200),intro:str(l.intro),refs:refs(l.refs),steps:arr(l.steps,50).map(x=>{const s=obj(x);return {title:str(s.title,200),text:str(s.text),...(s.formula!==undefined?{formula:str(s.formula)}:{}),...(s.visual!==undefined?{visual:arr(s.visual,20,0).map(v=>str(v,500))}:{})};})};});
 if(simulation.length!==25||simulation.reduce((n,l)=>n+l.steps.length,0)!==113||new Set(simulation.flatMap(l=>l.refs)).size!==78)throw Error('Thiếu bài hoặc đoạn nguồn');
 const reviewRefs:ReviewRef[]=arr(raw.reviewRefs,100).map(x=>{const r=obj(x),nodeId=str(r.nodeId,100),lesson=num(r.lesson,1,simulation.length),sourceRefs=refs(r.sourceRefs);if(!ids.has(nodeId)||JSON.stringify(sourceRefs)!==JSON.stringify(simulation[lesson-1].refs))throw Error('Sai liên kết bài ôn');return {nodeId,lesson,sourceRefs};});
 if(reviewRefs.length!==simulation.length||new Set(reviewRefs.map(r=>r.lesson)).size!==simulation.length||new Set(reviewRefs.map(r=>r.nodeId)).size!==reviewRefs.length)throw Error('Thiếu liên kết mô phỏng');
 const plan:MindPlan={version:'1.0',title:str(raw.title,200),nodes,tasks,originals:[],simulation,reviewRefs};
 if(new TextEncoder().encode(JSON.stringify(plan)).length>190000||new TextEncoder().encode(JSON.stringify(passages)).length>190000)throw Error('Gói quá lớn');
 return {passages,plan};
}
export function isReviewPack(value:unknown){return (value as {schema_version?:unknown}|null)?.schema_version==='review-1.0';}

export const PRACTICE_CODE='SP1007_PRACTICE';
export type DiagramNode={name:string,note:string,dead:boolean,children:DiagramNode[]};
export type StudyDiagram={kind:'flow'|'group',title:string,items:string[]}|{kind:'tree',title:string,root:DiagramNode}|{kind:'split',title:string,values:[string,number][]};
export type SimulationDiagram={lesson:number,step:number,lessonTitle:string,stepTitle:string,diagrams:StudyDiagram[]};
function diagramNode(v:unknown,depth=0):DiagramNode{if(depth>4)throw Error('Sơ đồ gia đình quá sâu');const n=obj(v);if(typeof n.dead!=='boolean')throw Error('Sai trạng thái sơ đồ');return {name:str(n.name,160),note:n.note===''?'':str(n.note,300),dead:n.dead,children:arr(n.children,12,0).map(x=>diagramNode(x,depth+1))};}
function diagrams(v:unknown):StudyDiagram[]{if(v===undefined)return [];return arr(v,5,0).map(x=>{const d=obj(x),title=str(d.title,200);if(d.kind==='flow'||d.kind==='group')return {kind:d.kind,title,items:arr(d.items,16).map(t=>str(t,500))};if(d.kind==='tree')return {kind:'tree',title,root:diagramNode(d.root)};if(d.kind==='split'){const values=arr(d.values,16).map(x=>{const a=arr(x,2,2),n=a[1];if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>1e12)throw Error('Sai giá trị sơ đồ');return [str(a[0],160),n] as [string,number];});if(!values.some(v=>v[1]>0))throw Error('Sơ đồ không có tổng dương');return {kind:'split',title,values};}throw Error('Sai loại sơ đồ');});}
export function isCompactPracticePack(value:unknown){return (value as {schema_version?:unknown}|null)?.schema_version==='practice-compact-1.0';}
export type PracticeQuestion={id:string,typeId:string,title:string,round:number,totalRounds:number,refs:number[],start:number,end:number,labels:string[],diagrams?:StudyDiagram[][]};
export function isPracticePack(value:unknown){return isCompactPracticePack(value)||(value as {schema_version?:unknown}|null)?.schema_version==='practice-1.0';}
export function parsePracticePack(value:unknown){
 const p=obj(value),compact=isCompactPracticePack(p);if(!isPracticePack(p)||typeof p.course!=='string'||typeof p.day!=='number'||!practiceDay(p.course,p.day)||(!compact&&(p.course!=='SP1007'||p.day!==6)))throw Error('Chọn gói Gõ vận dụng đúng môn và ngày: SP1007/SP1037 (06–10), IM1019 (05–10), CO3117 (01–10)');const day=p.day,course=p.course,sourceCount=practiceSourceCount(day,course),legacyDay6=course==='SP1007'&&day===6,needsSimulation=!legacyDay6;const sourceRefs=(v:unknown)=>arr(v,sourceCount).map(x=>num(x,1,sourceCount));
 const base=compact?undefined:parseReviewPack(p.base),passages:string[]=[],questions:PracticeQuestion[]=[],ids=new Set<string>(),texts=new Set<string>(),groups=new Map<string,PracticeQuestion[]>();
 for(const x of arr(p.questions,60)){
  const q=obj(x),id=str(q.id,100),typeId=str(q.typeId,100),title=str(q.title,200),round=num(q.round,1,compact?1:3),totalRounds=num(q.totalRounds,compact?1:2,compact?1:3),source=sourceRefs(q.refs),start=passages.length;
  if(ids.has(id)||questions.at(-1)?.typeId===typeId||new Set(source).size!==source.length)throw Error('Câu trùng hoặc dạng lặp liền nhau');ids.add(id);
  const labels:string[]=[],visuals:StudyDiagram[][]=[];for(const x of arr(q.parts,10,4)){const a=obj(x);labels.push(str(a.label,100));passages.push(str(a.text));visuals.push(compact?diagrams(a.diagrams):[]);}
  if(labels[0]!=='Câu hỏi'||labels.at(-2)!=='Giải thích'||labels.at(-1)!=='Mẹo nhớ'||texts.has(passages[start]))throw Error('Sai thứ tự bước hoặc trùng đề');texts.add(passages[start]);
  const item={id,typeId,title,round,totalRounds,refs:source,start,end:passages.length,labels,...(compact?{diagrams:visuals}:{})};const group=groups.get(typeId)??[];if(round!==group.length+1||group.some(g=>g.title!==title||g.totalRounds!==totalRounds))throw Error('Sai số lần gặp');group.push(item);groups.set(typeId,group);questions.push(item);
 }
 if((legacyDay6&&(questions.length!==(compact?19:43)||groups.size!==19))||(needsSimulation&&groups.size!==questions.length)||[...groups.values()].some(g=>g.length!==g[0].totalRounds)||new Set(questions.flatMap(q=>q.refs)).size!==sourceCount||passages.length>200)throw Error('Thiếu dạng, câu hoặc nguồn');
 const simulation:SimLesson[]|undefined=needsSimulation?arr(p.simulation,60).map(x=>{const l=obj(x),kind=l.kind;if(kind!=='theory'&&kind!=='exercise')throw Error('Sai loại mô phỏng');return {kind,title:str(l.title,200),intro:str(l.intro),refs:sourceRefs(l.refs),steps:arr(l.steps,50).map(x=>{const s=obj(x);return {title:str(s.title,200),text:str(s.text),...(s.formula!==undefined?{formula:str(s.formula)}:{}),...(s.visual!==undefined?{visual:arr(s.visual,20,0).map(v=>str(v,500))}:{}),...(s.interactive!==undefined?{interactive:parseMLInteractive(s.interactive,course,day)}:{})};})};}):base?.plan.simulation;
 if(needsSimulation&&(!simulation||new Set(simulation.flatMap(l=>l.refs)).size!==sourceCount))throw Error('Mô phỏng thiếu nguồn Ngày '+day);
 const simulationDiagrams:SimulationDiagram[]=compact?arr(p.simulationDiagrams??[],needsSimulation?200:113,0).map(x=>{const a=obj(x);return {lesson:num(a.lesson,0,needsSimulation?(simulation?.length??1)-1:24),step:num(a.step,0,49),lessonTitle:str(a.lessonTitle,200),stepTitle:str(a.stepTitle,200),diagrams:diagrams(a.diagrams)};}):[];
 if(needsSimulation&&simulationDiagrams.some(d=>simulation?.[d.lesson]?.title!==d.lessonTitle||simulation?.[d.lesson]?.steps[d.step]?.title!==d.stepTitle))throw Error('Sơ đồ không khớp bài và bước mô phỏng');
 if(new Set(simulationDiagrams.map(x=>x.lesson+':'+x.step)).size!==simulationDiagrams.length)throw Error('Trùng sơ đồ mô phỏng');
 const plan:MindPlan={version:'1.0',title:practiceTitle(day,course)+' · Gõ vận dụng',nodes:[],tasks:[],originals:[],...(simulation?{simulation}:{}),practice:questions,...(compact?{simulationDiagrams}:{})};
 if(new TextEncoder().encode(JSON.stringify(plan)).length>190000||new TextEncoder().encode(JSON.stringify(passages)).length>190000)throw Error('Gói quá lớn');
 return {passages,plan};
}
export function practiceAt(questions:PracticeQuestion[],ordinal:number){return questions.find(q=>ordinal>=q.start&&ordinal<q.end);}
export function practiceCompleted(q:PracticeQuestion,done:Set<number>){for(let i=q.start;i<q.end;i++)if(!done.has(i))return false;return true;}

export function compactPractice<T extends {mindmap?:MindPlan|null,day_no?:number,course_code?:string}>(material:T|undefined){const q=material?.mindmap?.practice,day=material?.day_no??6,course=practiceCourse(material?.course_code);return q?.length&&practiceDay(course,day)&&(course==='SP1007'&&day===6?q.length===19:!!material?.mindmap?.simulation?.length)&&q.every(x=>x.totalRounds===1&&x.round===1)?material:undefined;}
