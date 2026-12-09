import type {MindPlan,MindNode,MindTask} from './mindmap-domain';
import {practiceTitle,type PracticeQuestion} from './review-domain.ts';
const inheritance=[
 ['Mở thừa kế & tài sản',['mo-thua-ke','nguoi-nhan','tai-san','di-san-rong']],
 ['Người hưởng & thế vị',['hang-thua-ke','hon-nhan','moc-chet','chia-the-vi','chia-theo-luat']],
 ['Di chúc',['hieu-luc-di-chuc','hinh-thuc-di-chuc','di-chuc-mieng']],
 ['Quyền hưởng & suất bắt buộc',['tu-choi-truat-quyen','suat-bat-buoc','mot-nguoi-nhan-di-chuc','nhieu-nguoi-nhan-di-chuc']],
 ['Bài tổng hợp & thời hiệu',['di-chuc-mot-phan','bai-tong-hop','thoi-hieu']]
] as const;
const labor=[['Quan hệ lao động','labor-'],['Học nghề & đào tạo','training-'],['Thử việc','probation-'],['Hợp đồng lao động','contract-'],['Tạm chuyển công việc','transfer-']] as const;
const topicGroups:Record<number,readonly (readonly [string,string])[]>={7:labor,8:[['Chấm dứt & đơn phương','exit-'],['Bồi thường & trợ cấp','remedy-'],['Lương, thời giờ & nghỉ','wage-'],['Kỷ luật & trách nhiệm vật chất','discipline-']],9:[['Khái quát SHTT','ip-'],['Sáng chế & giải pháp hữu ích','patent-'],['Kiểu dáng công nghiệp','design-'],['Nhãn hiệu','mark-'],['Chuyển giao quyền','transfer-']],10:[['Nền tảng quyền','rights-'],['Quyền dân sự, chính trị','civil-'],['Quyền kinh tế, xã hội, văn hóa','social-'],['Cơ chế bảo vệ','protect-'],['Phòng chống tham nhũng','corruption-'],['Tổng ôn','recap-']]};
const thoughtGroups:Record<number,readonly (readonly [string,string])[]>={
 6:[['Vai trò và sự ra đời của Đảng','party-'],['Đảng đạo đức, văn minh','ethics-'],['Tám nguyên tắc hoạt động','principle-'],['Cán bộ, đảng viên và công tác cán bộ','cadre-']],
 7:[['Nhà nước và dân chủ','state-'],['Nhà nước pháp quyền','law-'],['Kiểm soát quyền lực','control-'],['Phòng chống tiêu cực','negative-'],['Vận dụng','apply-']],
 8:[['Vai trò và lực lượng đoàn kết','unity-'],['Điều kiện đoàn kết','conditions-'],['Mặt trận dân tộc thống nhất','front-'],['Phương thức xây dựng','methods-'],['Đoàn kết quốc tế','international-'],['Vận dụng','apply-']],
 9:[['Khái niệm, quan hệ và vai trò văn hóa','culture-'],['Bản sắc văn hóa','identity-'],['Xây dựng văn hóa mới','newculture-'],['Đạo đức là gốc và giáo dục','ethics-'],['Chuẩn mực đạo đức','standards-']],
 10:[['Nguyên tắc rèn luyện đạo đức','training-'],['Con người và giải phóng con người','human-'],['Vận dụng','apply-'],['Tổng ôn sáu chương','recap-']]
};
const marketingGroups:Record<number,readonly (readonly [string,string])[]>={
 5:[['Giá trị và mục đích mua','product-'],['Phân loại hàng tiêu dùng','consumer-'],['Thuộc tính sản phẩm','attribute-'],['Thương hiệu và bao bì','brand-'],['Nhóm và họ sản phẩm','mix-']],
 6:[['Sản phẩm mới và quy trình NPD','npd-'],['Vòng đời và chiến lược PLC','plc-'],['Thành công và thất bại','success-'],['Dị biệt hóa','difference-']],
 7:[['Giá, thị trường và quy trình','price-'],['Co giãn cầu','elasticity-'],['Chi phí và phương pháp định giá','cost-'],['Giá sản phẩm mới','launch-'],['Điều chỉnh giá','adjust-']],
 8:[['Vai trò kênh và trung gian','channel-'],['Cấu trúc kênh','structure-'],['Thiết kế và đánh giá','design-'],['Quản lý thành viên','manage-'],['Mâu thuẫn kênh','conflict-']],
 9:[['Tổng quan và đẩy–kéo','promotion-'],['Giao tiếp và AIDA','communication-'],['Quảng cáo','advertising-'],['Khuyến mãi','salespromo-'],['Giao tiếp bán hàng','selling-'],['Quan hệ công chúng','pr-']],
 10:[['Khái niệm nền tảng','foundation-'],['Môi trường và MIS','environment-'],['Hành vi mua','buyer-'],['STP và cạnh tranh','stp-'],['4P và tổng hợp','mix-']]
};
const mlGroups:Record<number,readonly (readonly [string,string])[]>={1:[['Hàm quyết định và hình học','svm-'],['Maximum Margin và ràng buộc','margin-']],2:[['Tối ưu có ràng buộc','lagrange-'],['Primal và KKT','primal-'],['Dual và dự đoán','dual-']],3:[['Ánh xạ và Kernel','kernel-'],['Soft Margin và KKT','soft-']],4:[['PCA: mục tiêu và hình chiếu','pca-purpose'],['Hình chiếu và chuẩn hóa','pca-projection'],['Centering và covariance','pca-center'],['Ma trận covariance','pca-covariance'],['Eigenvector và phương sai','pca-eigen'],['Tính chất và bẫy','pca-properties'],['Bài tính cơ bản','pca-calc']],5:[['Giảm chiều và tái tạo','reduce-'],['SVD và liên hệ PCA','svd-']],6:[['Mục tiêu và tâm lớp','lda-purpose'],['Tâm lớp và scatter','lda-means'],['Scatter','lda-scatter'],['Tiêu chí và hướng','lda-fisher'],['Giải hướng Fisher','lda-direction'],['Bài tính cơ bản','lda-calc'],['Đa lớp và kiểm dữ kiện','lda-multi'],['Kiểm dữ kiện','lda-data']],7:[['Ensemble và sai số','ensemble-'],['Bootstrap','bootstrap-'],['Bagging','bagging-'],['Bỏ phiếu','vote-']],8:[['AdaBoost: bản chất, lỗi, cập nhật và bỏ phiếu','boost-']],9:[['Mô hình sinh và phân biệt','bayes-'],['Mạng Bayes','bn-'],['Naive Bayes','nb-'],['Logistic và đặc trưng','logistic-']],10:[['Maximum Entropy','maxent-'],['Hidden Markov Model','hmm-'],['Conditional Random Field','crf-'],['Tổng ôn','recap-']]};
export function practiceMap(plan:MindPlan,day:number,course='SP1007'):MindPlan{
 const questions=plan.practice??[],nodes:MindNode[]=[],tasks:MindTask[]=[];
 const root='practice:root';
 nodes.push({id:root,parent_id:null,order:0,title:practiceTitle(day,course)??plan.title,kind:'root',prepare:'',depth:1});
 const topics=course==='CO3117'?mlGroups[day]:course==='IM1019'?marketingGroups[day]:course==='SP1037'?thoughtGroups[day]:topicGroups[day];const groups=topics?topics.map(([title,prefix])=>({title,match:(q:PracticeQuestion)=>q.typeId.startsWith(prefix)})):inheritance.map(([title,ids])=>({title,match:(q:PracticeQuestion)=>(ids as readonly string[]).includes(q.typeId)}));
 const assigned=new Set<string>();
 const allGroups=[...groups,{title:'Kiến thức khác',match:(_:PracticeQuestion)=>true}];
 allGroups.forEach((g,i)=>{const list=questions.filter(q=>!assigned.has(q.id)&&g.match(q));if(!list.length)return;const parent='practice:group:'+i;nodes.push({id:parent,parent_id:root,order:i,title:g.title,kind:'group',prepare:'',depth:2});
  list.forEach((q,j)=>{assigned.add(q.id);const id='practice:question:'+q.id,number=questions.indexOf(q)+1;nodes.push({id,parent_id:parent,order:j,title:String(number).padStart(2,'0')+' · '+q.title,kind:'question',prepare:'Gõ câu hỏi, lời giải, giải thích và mẹo nhớ. Xong câu sẽ quay về cây.',depth:3});tasks.push({id,kind:'node',nodeId:id,depth:3,title:'Câu '+number+'/'+questions.length+' · '+q.title,start:q.start,end:q.end});});
 });
 tasks.sort((a,b)=>a.start-b.start);
 return {...plan,nodes,tasks};
}
export function practiceNodeDone(plan:MindPlan,nodeId:string,done:Set<number>){
 const descendants=new Set([nodeId]);
 for(const n of plan.nodes){if(n.parent_id&&descendants.has(n.parent_id))descendants.add(n.id);}
 const tasks=plan.tasks.filter(t=>t.nodeId&&descendants.has(t.nodeId));
 return tasks.length>0&&tasks.every(t=>Array.from({length:t.end-t.start},(_,i)=>done.has(t.start+i)).every(Boolean));
}
