export const days=['Nhà nước và bộ máy','Pháp luật và quy phạm','Tội phạm','Hình phạt và án treo','Dân sự','Thừa kế cơ bản','Thừa kế nâng cao','Hợp đồng lao động','Bài tập lao động','Kiến thức bổ sung'];
export type Part={title:string,text:string,visual:string[][],flow?:boolean};
export type Cluster={id:number,title:string,parts:Part[]};
const part=(title:string,text:string,visual:string[][],flow=false):Part=>({title,text,visual,flow});
export const clusters:Cluster[]=[
{id:1,title:'Nguồn gốc và bản chất',parts:[
part('Nhà nước là gì?','Nhà nước là tổ chức quyền lực chính trị đặc biệt, quản lý xã hội bằng pháp luật.',[['Nhà nước','Quyền lực chính trị đặc biệt'],['Quản lý xã hội','Bằng pháp luật']]),
part('Nhà nước ra đời thế nào?','Theo Mác và Lênin, phân công lao động (chăn nuôi, thủ công, thương nghiệp) dẫn đến tư hữu, phân hóa giai cấp, mâu thuẫn không thể điều hòa và Nhà nước ra đời.',[['Phân công lao động','Chăn nuôi · Thủ công · Thương nghiệp'],['Tư hữu',''],['Phân hóa giai cấp',''],['Mâu thuẫn không thể điều hòa',''],['Nhà nước ra đời','']],true),
part('Các học thuyết khác','Thần quyền: thần linh. Gia trưởng: gia đình. Khế ước: thỏa thuận xã hội. Bạo lực: chinh phục.',[['Thần quyền','Thần linh'],['Gia trưởng','Gia đình'],['Khế ước','Thỏa thuận'],['Bạo lực','Chinh phục']]),
part('Hai mặt bản chất','Tính giai cấp: bảo vệ lợi ích giai cấp thống trị. Tính xã hội: giải quyết công việc chung, ví dụ giáo dục và y tế.',[['Tính giai cấp','Lợi ích giai cấp'],['Tính xã hội','Giáo dục · Y tế']]),
part('Năm đặc trưng','Quản lý theo lãnh thổ, quyền lực công cộng đặc biệt, chủ quyền quốc gia, quy định và thu thuế bắt buộc, ban hành pháp luật.',[['Lãnh thổ','Tỉnh, xã'],['Quyền lực công','Cơ quan cưỡng chế'],['Chủ quyền','Đối nội, đối ngoại'],['Thuế','Thuế theo luật'],['Pháp luật','Quy tắc bắt buộc']]),
part('Ví dụ và chức năng','Cơ quan có thẩm quyền được xử phạt theo luật, hội sinh viên không có quyền đó. Đối nội: quản lý xã hội. Đối ngoại: bảo vệ chủ quyền và hợp tác.',[['Đối nội','Quản lý xã hội'],['Đối ngoại','Chủ quyền, hợp tác']])
]},
{id:2,title:'Nguyên tắc tổ chức',parts:[
part('Bộ máy nhà nước','Hệ thống cơ quan từ trung ương đến địa phương, thực hiện chức năng và nhiệm vụ của Nhà nước.',[['Trung ương','Cơ quan trung ương'],['Địa phương','Cơ quan địa phương']]),
part('Hai nguyên tắc về quyền lực','Quyền lực thuộc về Nhân dân. Quyền lực nhà nước thống nhất, có phân công, phối hợp và kiểm soát giữa các cơ quan thực hiện ba quyền.',[['Nhân dân','Chủ thể quyền lực'],['Quyền lực thống nhất','Phân công · Phối hợp · Kiểm soát'],['Ba quyền','Lập pháp · Hành pháp · Tư pháp']],true),
part('Ba nguyên tắc còn lại','Đảng lãnh đạo. Tổ chức và quản lý bằng Hiến pháp, pháp luật. Tập trung dân chủ.',[['Đảng lãnh đạo','Định hướng lãnh đạo'],['Hiến pháp, pháp luật','Căn cứ tổ chức, quản lý'],['Tập trung dân chủ','Nguyên tắc tổ chức']]),
part('Bầu cử và bẫy thi','Bầu cử: phổ thông, bình đẳng, trực tiếp, bỏ phiếu kín. Phân công không đồng nghĩa với phân lập. Đảng lãnh đạo không làm thay Nhà nước.',[['Phổ thông','Theo điều kiện luật định'],['Bình đẳng','Giá trị phiếu ngang nhau'],['Trực tiếp','Tự bỏ phiếu'],['Bỏ phiếu kín','Bảo mật lựa chọn']])
]},
{id:3,title:'Nhận diện cơ quan',parts:[
part('Quốc hội và Chính phủ','Quốc hội: quyền lực nhà nước cao nhất, lập hiến, lập pháp, quyết định vấn đề quan trọng, giám sát tối cao. Chính phủ: hành chính nhà nước cao nhất, hành pháp.',[['Quốc hội','Quyền lực cao nhất; lập hiến, lập pháp'],['Chính phủ','Hành chính cao nhất; hành pháp']]),
part('Chủ tịch nước, Tòa án, Viện kiểm sát','Chủ tịch nước: đứng đầu Nhà nước, đại diện đối nội, đối ngoại. Tòa án: xét xử, tư pháp. Viện kiểm sát: công tố, kiểm sát hoạt động tư pháp.',[['Chủ tịch nước','Đứng đầu Nhà nước'],['Tòa án','Xét xử'],['Viện kiểm sát','Công tố, kiểm sát tư pháp']]),
part('Chính quyền địa phương','Hội đồng nhân dân: quyền lực địa phương, do cử tri bầu. Ủy ban nhân dân: hành chính địa phương, do Hội đồng nhân dân cùng cấp bầu.',[['Cử tri','Bầu HĐND'],['HĐND','Bầu UBND cùng cấp'],['UBND','Hành chính địa phương']],true),
part('Tổ chức và hệ thống chính trị','Chính quyền địa phương gồm cấp tỉnh và xã. Tòa án, Viện kiểm sát có cấp tối cao, tỉnh, khu vực và hệ thống quân sự. Đảng, Mặt trận không phải cơ quan nhà nước.',[['Chính quyền cấp tỉnh','Tỉnh, thành phố'],['Chính quyền cấp xã','Xã, phường, đặc khu'],['Tòa án và Viện kiểm sát','Hệ thống tổ chức riêng']]),
part('Hỏi đáp vận dụng','Ai ban hành luật? Quốc hội. Ai tổ chức thi hành? Chính phủ. Ai xét xử? Tòa án. Ai công tố? Viện kiểm sát.',[['Ban hành luật','Quốc hội'],['Tổ chức thi hành','Chính phủ'],['Xét xử','Tòa án'],['Công tố','Viện kiểm sát']])
]}];
export type EventKind='segment'|'star'|'self_report';
export type ShadowEvent={user_id:string,event_id:string,cluster_id:number,kind:EventKind,value:number,created_at?:string};
export function clusterState(events:ShadowEvent[],id:number){const entries=events.filter(e=>e.cluster_id===id);const selfReported=entries.some(e=>e.kind==='self_report');const done=new Set(entries.filter(e=>e.kind==='segment').map(e=>e.value));const star=entries.filter(e=>e.kind==='star').at(-1)?.value===1;const c=clusters.find(x=>x.id===id);return {selfReported,done,star,completed:selfReported||!!c&&c.parts.every((_,i)=>done.has(i))};}
export const shadowDay=(n:number)=>n>=111&&n<=121&&Number.isInteger(n);
export const norm=(s:string)=>s.normalize('NFC').toLocaleLowerCase('vi');
export const matches=(a:string,b:string)=>norm(a)===norm(b);
