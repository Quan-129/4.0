import type {Question} from './domain';
export default function TypingExplanation({question}:{question:Question}){
 const explanation=question.explanation?.trim(),example=question.example?.trim();
 return <section className="typing-explanation" aria-label="Giải thích đáp án"><h3>Giải thích</h3>{explanation?<p>{explanation}</p>:<p className="muted">Tài liệu chưa có phần giải thích cho câu này.</p>}{example&&<><h3>Ví dụ</h3><p>{example}</p></>}</section>;
}
