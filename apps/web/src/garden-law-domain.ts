import {clusters as source,days as titles,type Axis} from './sp1007-shadowing-domain.ts';
import type {Leaf,Game} from './garden-domain.ts';
export type GardenCourseCode='SP1037'|'SP1007';
export const lawTitles=titles.slice(0,4);
export const lawLeaves:Leaf[]=source.filter(c=>c.id<=12).flatMap(c=>{
 const day=111+Math.floor((c.id-1)/3);
 const cluster={id:c.id,day,title:c.title,parts:c.parts.map(p=>({...p,sourceSlides:[],visualType:(p.flow?'flow':'compare') as 'flow'|'compare'}))};
 return cluster.parts.flatMap((part,index)=>/^Ôn\s/u.test(part.title)?[]:[{id:'SP1007:'+c.id+':'+index,cluster,index,chapter:day-110,part:{...part,axis:c.parts[index].axis,sourceLabel:'SP1007 · Ngày 11.'+(day-110)},kind:/bẫy|phân biệt/i.test(part.title)?'trap':/bài|ví dụ|vận dụng|quy đổi|công thức|tính/i.test(part.title)?'application':'key',typing:part.visual.map(([a,b])=>a+(b?': '+b:'')).join('; ')} as Leaf]);
});
// Each non-review source paragraph has one deliberately authored recall question.
// Correct answer is first in the bank; GameView shuffles presentation.
const questions=`
1:0|Nhà nước được định nghĩa bởi đặc điểm nào?|Tổ chức quyền lực chính trị đặc biệt, quản lý xã hội bằng pháp luật|Tổ chức tự nguyện quản lý thành viên bằng điều lệ|Cơ quan chỉ thực hiện quyền tư pháp|Hiệp hội kinh tế quản lý bằng hợp đồng
1:1|Theo Mác và Lênin, trình tự nào phù hợp với nguồn gốc nhà nước?|Phân công lao động → tư hữu → phân hóa giai cấp → mâu thuẫn không thể điều hòa|Tư hữu → nhà nước → phân công lao động → phân hóa giai cấp|Nhà nước → phân hóa giai cấp → tư hữu|Thỏa thuận xã hội → nhà nước → phân công lao động
1:2|Học thuyết khế ước giải thích sự ra đời nhà nước bằng gì?|Thỏa thuận xã hội|Thần linh|Sự phát triển gia đình|Chinh phục
1:3|Tính xã hội của nhà nước thể hiện trực tiếp ở đâu?|Giải quyết công việc chung như giáo dục, y tế|Chỉ bảo vệ lợi ích giai cấp thống trị|Chỉ thực hiện quyền cưỡng chế|Chỉ quản lý quan hệ đối ngoại
1:4|Nội dung nào là đặc trưng của nhà nước theo đoạn học?|Quy định và thu thuế bắt buộc|Chỉ quản lý theo quan hệ huyết thống|Thu phí tự nguyện từ thành viên|Không có chủ quyền quốc gia
1:5|Bảo vệ chủ quyền và hợp tác thuộc chức năng nào?|Đối ngoại|Đối nội|Tư pháp riêng biệt|Quản lý thành viên hội
2:0|Bộ máy nhà nước là gì?|Hệ thống cơ quan từ trung ương đến địa phương thực hiện chức năng nhà nước|Chỉ các cơ quan lập pháp trung ương|Tất cả tổ chức trong hệ thống chính trị|Chỉ các cơ quan hành chính địa phương
2:1|Quyền lực nhà nước thống nhất được thực hiện bằng cơ chế nào?|Phân công, phối hợp và kiểm soát giữa các cơ quan thực hiện ba quyền|Phân lập hoàn toàn ba quyền|Một cơ quan thực hiện mọi quyền không kiểm soát|Chỉ phối hợp giữa các cơ quan hành pháp
2:2|Nguyên tắc tổ chức bộ máy nhà nước nào được nêu?|Tập trung dân chủ|Phân quyền tuyệt đối|Tổ chức bằng tập quán thay pháp luật|Đảng làm thay mọi cơ quan nhà nước
2:3|Bốn nguyên tắc bầu cử là gì?|Phổ thông, bình đẳng, trực tiếp, bỏ phiếu kín|Phổ thông, bình đẳng, gián tiếp, công khai|Phổ thông, phân cấp, trực tiếp, công khai|Bình đẳng, đại diện, gián tiếp, bỏ phiếu kín
3:0|Cơ quan hành chính nhà nước cao nhất là cơ quan nào?|Chính phủ|Quốc hội|Tòa án|Viện kiểm sát
3:1|Cơ quan thực hành công tố và kiểm sát hoạt động tư pháp?|Viện kiểm sát|Tòa án|Chủ tịch nước|Chính phủ
3:2|Ủy ban nhân dân do ai bầu theo đoạn học?|Hội đồng nhân dân cùng cấp|Cử tri trực tiếp bầu|Tòa án cùng cấp|Viện kiểm sát cùng cấp
3:3|Chính quyền địa phương gồm những cấp nào theo tài liệu?|Cấp tỉnh và cấp xã|Cấp tỉnh, huyện và xã|Chỉ cấp tỉnh|Cấp khu vực và cấp tối cao
3:4|Cơ quan nào tổ chức thi hành luật?|Chính phủ|Quốc hội|Tòa án|Viện kiểm sát
4:1|Ba thuộc tính của pháp luật là gì?|Phổ biến, hình thức chặt chẽ, Nhà nước bảo đảm|Phổ biến, tự nguyện, không có hình thức|Cá biệt, hình thức chặt chẽ, hội tự bảo đảm|Phổ biến, bất thành văn, chỉ cưỡng chế
4:2|Trật tự cấu trúc bên trong pháp luật là gì?|Ngành luật → chế định → quy phạm|Án lệ → tập quán pháp → văn bản|Quy phạm → ngành luật → chế định|Chế tài → văn bản → án lệ
4:3|Quyết định xử phạt riêng X là gì?|Văn bản áp dụng pháp luật|Văn bản quy phạm pháp luật|Tập quán pháp|Án lệ
4:4|Bộ trưởng ban hành loại văn bản nào theo đoạn học?|Thông tư|Pháp lệnh|Luật|Nghị định
4:5|Cùng vấn đề, hai văn bản có hiệu lực pháp lý khác nhau thì ưu tiên gì?|Văn bản có hiệu lực pháp lý cao hơn|Văn bản có nhiều điều hơn|Văn bản ban hành sau bất kể hiệu lực|Văn bản cấp thấp hơn nhưng dễ áp dụng
5:0|Bộ phận trả lời phải, được, không được làm gì là gì?|Quy định|Giả định|Chế tài|Khách thể
5:1|Trong ví dụ phòng thí nghiệm, bị xử lý theo nội quy là gì?|Chế tài|Giả định|Quy định phải ghi sổ|Điều kiện vi phạm
5:2|Người giữ hồ sơ phải bảo mật: bộ phận nào không nêu trực tiếp?|Chế tài|Giả định|Quy định|Chủ thể của giả định
5:3|Theo cách tách của bài giảng, quy định ẩn trong ví dụ tiết lộ hồ sơ là gì?|Không được tiết lộ hồ sơ mật|Phải gây thiệt hại|Phải tiết lộ hồ sơ|Không được bồi thường
5:4|Khi tách một điều luật, kết luận nào đúng?|Không nhất thiết nêu đủ ba bộ phận|Luôn có đầy đủ ba bộ phận|Điều kiện vi phạm luôn là chế tài|Có thể tự suy ra mức phạt
6:0|Trong ví dụ mua sách, khách thể là gì?|Lợi ích nhận sách và tiền|Người mua và người bán|Quyền sở hữu của Nhà nước|Việc ký hợp đồng với tư cách chủ thể
6:1|Khả năng tự xác lập và thực hiện quyền bằng hành vi là gì?|Năng lực hành vi|Năng lực pháp luật|Sự biến pháp lý|Khách thể pháp lý
6:2|Cá nhân nộp thuế là hình thức nào?|Thi hành pháp luật|Tuân thủ pháp luật|Sử dụng pháp luật|Áp dụng pháp luật
6:3|Yếu tố nào thuộc dấu hiệu vi phạm pháp luật?|Hành vi trái luật, có lỗi|Mọi suy nghĩ chưa thành hành vi|Mọi thiệt hại bất kể lỗi|Mọi hành vi hợp pháp
6:4|X tự nộp tiền phạt theo quyết định xử phạt là gì?|Thi hành pháp luật|Áp dụng pháp luật|Sử dụng pháp luật|Ban hành văn bản quy phạm
7:1|Tội phạm phải được quy định trong văn bản nào theo khái niệm?|Bộ luật Hình sự|Nội quy cơ quan|Hợp đồng dân sự|Mọi thông tư hành chính
7:2|Lỗi, động cơ, mục đích thuộc yếu tố cấu thành nào?|Mặt chủ quan|Mặt khách quan|Khách thể|Chủ thể
7:3|Trong ví dụ trộm điện thoại, khách thể là gì?|Quyền sở hữu|Điện thoại|Người trộm|Lỗi cố ý
7:4|Người đủ 14 đến dưới 16 tuổi chịu TNHS về trường hợp nào?|Tội rất nghiêm trọng hoặc đặc biệt nghiêm trọng thuộc danh mục Điều 12|Mọi tội ít nghiêm trọng|Mọi tội không có ngoại lệ|Không chịu TNHS về bất kỳ tội nào
7:5|Khi xét năng lực TNHS của người có bệnh, điểm quan trọng là gì?|Mất khả năng nhận thức hoặc điều khiển lúc thực hiện hành vi|Chỉ cần có tên bệnh trong bệnh án|Chỉ xét thời điểm xét xử|Mọi người có bệnh đều mất năng lực TNHS
8:0|Thấy trước hậu quả, không mong nhưng để mặc là lỗi gì?|Cố ý gián tiếp|Cố ý trực tiếp|Vô ý quá tự tin|Vô ý cẩu thả
8:1|Thấy trước hậu quả nhưng tin có thể ngăn được là lỗi gì?|Vô ý quá tự tin|Cố ý gián tiếp|Vô ý cẩu thả|Cố ý trực tiếp
8:2|Không thể hoặc không buộc phải thấy trước hậu quả là trường hợp nào?|Sự kiện bất ngờ|Vô ý cẩu thả|Cố ý gián tiếp|Vô ý quá tự tin
8:3|Quên kiểm tra dù phải và có thể thấy trước hậu quả là gì?|Vô ý cẩu thả|Sự kiện bất ngờ|Cố ý trực tiếp|Vô ý quá tự tin
8:4|Điểm cốt lõi của phòng vệ chính đáng là gì?|Chống trả cần thiết người đang xâm phạm lợi ích được bảo vệ|Trả thù khi sự xâm phạm đã kết thúc|Gây thiệt hại tùy ý không cần thiết|Tạo nguy cơ mới không có xâm phạm
8:5|Trong tình thế cấp thiết, thiệt hại gây ra phải thế nào?|Nhỏ hơn thiệt hại cần ngăn ngừa|Luôn lớn hơn thiệt hại cần ngăn ngừa|Không cần so sánh thiệt hại|Luôn bằng thiệt hại cần ngăn ngừa
9:0|Khung hình phạt có mức cao nhất 7 năm tù thuộc loại tội nào?|Nghiêm trọng|Ít nghiêm trọng|Rất nghiêm trọng|Đặc biệt nghiêm trọng
9:1|Đã thực hiện tội phạm nhưng bị cản trở ngoài ý muốn là giai đoạn nào?|Phạm tội chưa đạt|Chuẩn bị phạm tội|Tội phạm hoàn thành|Tự ý nửa chừng chấm dứt
9:2|Tự ý dừng dù có thể tiếp tục, hành vi đã cấu thành tội khác thì sao?|Vẫn chịu TNHS về tội khác đã cấu thành|Được miễn mọi TNHS|Luôn bị xử về tội định phạm đã hoàn thành|Chỉ chịu trách nhiệm hành chính
9:3|Trong đồng phạm, người trực tiếp thực hiện tội phạm là ai?|Người thực hành|Người tổ chức|Người xúi giục|Người giúp sức
9:4|Thời hiệu truy cứu tội rất nghiêm trọng theo đoạn học là bao lâu?|15 năm|5 năm|10 năm|20 năm
9:5|Tội nghiêm trọng năm 2020, phạm tội mới năm 2025 có khung tối đa trên 1 năm tù: tính lại thời hiệu đến năm nào?|2035|2030|2040|2026
10:1|Mỗi tội có thể có bao nhiêu hình phạt chính?|Một hình phạt chính, có thể thêm bổ sung|Hai hình phạt chính bắt buộc|Chỉ hình phạt bổ sung|Không giới hạn hình phạt chính
10:2|Tổng hợp nhiều án tù có thời hạn, giới hạn tối đa theo bài học?|30 năm|20 năm|15 năm|3 năm
10:3|30 ngày cải tạo không giam giữ quy đổi thành bao nhiêu ngày tù?|10 ngày|30 ngày|90 ngày|15 ngày
10:4|Bài 11: 30 tháng CTKGG, 48 tháng tù, 2 tháng tạm giam. Còn phải chấp hành bao nhiêu tháng tù?|56 tháng|58 tháng|76 tháng|80 tháng
10:5|Phạt tiền và trục xuất có được quy đổi thành tù không?|Không quy đổi|Đều quy đổi theo tỷ lệ 3:1|Chỉ trục xuất quy đổi|Chỉ phạt tiền quy đổi
11:0|Để phân biệt tội cũ và tội mới cần căn cứ chủ yếu vào gì?|Ngày phạm tội|Chỉ ngày xét xử|Chỉ ngày bản án có hiệu lực|Ngày nhận tiền phạt
11:1|Tội cũ: công thức phần tù còn lại theo bài học?|min(30, A + B) − C|min(30, A − C + B)|A + B + C|min(30, A + B − C) − C
11:2|Bài 12a: A=18, B=17, C=4 năm, tội cũ. Còn bao nhiêu năm?|26 năm|30 năm|31 năm|35 năm
11:3|Tội mới: công thức phần tù phải chấp hành?|min(30, A − C + B)|min(30, A + B) − C|min(30, A + B + C)|A − B − C
11:4|Bài 12b: A=18, B=17, C=4 năm, tội mới. Còn bao nhiêu năm?|30 năm|26 năm|31 năm|35 năm
11:5|Bài 13: còn 18 tháng CTKGG, án mới 6 năm tù. Án chung?|6 năm 6 tháng|7 năm 6 tháng|6 năm 18 tháng|5 năm 6 tháng
12:0|Án treo được hiểu là gì?|Miễn chấp hành hình phạt tù có điều kiện|Một hình phạt chính độc lập|Miễn trách nhiệm hình sự|Đương nhiên áp dụng khi tù không quá 3 năm
12:1|Mức tù 4 tháng, thời gian thử thách án treo theo công thức là bao lâu?|12 tháng|8 tháng|4 tháng|60 tháng
12:2|Bài 14a: mức tù 27 tháng. Thử thách bao lâu?|54 tháng|27 tháng|60 tháng|48 tháng
12:3|Bài 14b: án cũ 27 tháng, án mới 24 tháng CTKGG, tạm giam 1 tháng. Còn bao nhiêu tháng tù?|34 tháng|35 tháng|16 tháng|50 tháng
12:4|Phát hiện tội đã thực hiện trước khi hưởng án treo: theo tài liệu, xử lý thế nào?|Không tự cộng cơ học hai án, xử lý theo hướng dẫn|Luôn cộng toàn bộ thành án tù mới|Luôn trừ thời gian thử thách như tù đã chấp hành|Luôn miễn hình phạt tội cũ
12:5|Chấp hành xong tù có đồng nghĩa đương nhiên xóa án tích không?|Không, phải xét điều kiện xóa án tích riêng|Có, trong mọi trường hợp|Có nếu đã qua xét xử|Có ngay khi khởi tố
`;
const bank=new Map(questions.trim().split('\n').map(line=>{const [id,prompt,...options]=line.split('|');return [id,{prompt,options}] as const}));
export function lawGame(leaf:Leaf,variant:number):Game{
 const q=bank.get(leaf.id.slice(7));
 if(!q||q.options.length!==4)throw Error('Missing legal recall: '+leaf.id);
 const explanation=leaf.part.text,raw=leaf.part.visual;
 const pairs=raw.filter(p=>p[0]&&p[1]).filter((p,i,a)=>a.findIndex(x=>x[0]===p[0]||x[1]===p[1])===i);
 const v=((variant%5)+5)%5;
 if(v===2&&leaf.part.flow&&raw.length>=2&&new Set(raw.map(p=>p[0])).size===raw.length)return {kind:'order',prompt:'Sắp xếp các bước theo mạch kiến thức trong bài',items:raw.map(([a,b])=>a+(b?' — '+b:'')),options:[],answers:raw.map((_,i)=>i),explanation};
 if(v===3&&pairs.length>=2)return {kind:'spot',prompt:'Chọn cặp bị ghép sai',items:pairs.map(([a,b],i)=>a+' — '+(i===0?pairs[1][1]:b)),options:[],answers:[0],explanation};
 if((v===0||v===1||v===2)&&pairs.length>=2)return {kind:v===1?'sort':'match',prompt:v===1?'Đưa đặc điểm về đúng nhóm':'Ghép khái niệm với nội dung tương ứng',items:pairs.map(p=>p[v===1?1:0]),options:pairs.map(p=>p[v===1?0:1]),answers:pairs.map((_,i)=>i),explanation};
 return {kind:'choice',prompt:q.prompt,items:[],answers:[0],options:q.options,explanation};
}
