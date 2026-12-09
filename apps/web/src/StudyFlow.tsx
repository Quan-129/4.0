import {TypingMeter} from './TypingStudy';
type Props={active:'read'|'typing'|'practice',canRead:boolean,canType:boolean,canPractice:boolean,canGame:boolean,typing:{covered:number,total:number},answered:number,total:number,simulation?:boolean,simulationProgress?:{completed:number,total:number},openSimulation?:()=>void,openRead?:()=>void,openTyping?:()=>void,openPractice?:()=>void,openTarget?:()=>void,openEndless?:()=>void};
export default function StudyFlow(p:Props){
 return <section className="study-flow" aria-label="Ba bước học trong ngày">
  <div className="study-flow-track" role="group" aria-label="Các bước học">
   <button className="study-flow-node" aria-current={p.active==='read'?'step':undefined} disabled={!p.canRead&&!p.simulation} onClick={p.canRead?p.openRead:p.openSimulation}><span className="study-step-no">1</span><span className="study-step-content"><strong>{p.simulation?'Học':'Vở ghi'}</strong><small>{p.simulation?'Vở ghi · Mô phỏng':p.canRead?'Đọc · Hiểu':'Chưa có tài liệu'}</small></span></button>
   <span className="study-flow-link" aria-hidden="true">→</span>
   <button className="study-flow-node" aria-current={p.active==='typing'?'step':undefined} disabled={!p.canType} onClick={p.openTyping}><span className="study-step-no">2</span><span className="study-step-content"><strong>{p.simulation?'Gõ vận dụng':'Luyện gõ'}</strong><TypingMeter label="Tiến độ gõ" value={p.typing.covered} total={p.typing.total} green/></span></button>
   <span className="study-flow-link" aria-hidden="true">→</span>
   <button className="study-flow-node" aria-current={p.active==='practice'?'step':undefined} disabled={!p.canPractice} onClick={p.openPractice}><span className="study-step-no">3</span><span className="study-step-content"><strong>Trắc nghiệm</strong>{p.canPractice?<TypingMeter label="Trắc nghiệm" value={p.answered} total={p.total}/>:<small>Chưa có trắc nghiệm</small>}</span></button>
  </div>
  {p.active==='read'&&p.simulation&&<div className="study-practice-modes simulation-tabs" role="group" aria-label="Bước 1 – Học">{p.canRead&&<button className="primary" onClick={p.openRead}>Vở ghi</button>}<button onClick={p.openSimulation}>Mô phỏng{p.simulationProgress?.total?<small> · {p.simulationProgress.completed}/{p.simulationProgress.total} bài</small>:null}</button></div>}
  {p.active==='practice'&&p.canPractice&&<div className="study-practice-modes" role="group" aria-label="Bước 3 – Chế độ luyện tập"><button className="primary" aria-current="page" onClick={p.openPractice}>Trắc nghiệm</button>{p.canGame&&<><button onClick={p.openTarget}>◎ Học mục tiêu</button><button onClick={p.openEndless}>∞ Vô hạn</button></>}</div>}
 </section>;
}
