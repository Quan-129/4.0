import {clusters as source} from './sp1007-shadowing-domain.ts';
import type {Leaf,Game} from './garden-domain.ts';
export type GardenCourseCode='SP1037'|'SP1007';
// SP1007-CĐR_NỘI DUNG TRỌNG TÂM.docx: six official chapters.
export const lawTitles=[
 'Những vấn đề cơ bản về Nhà nước và pháp luật',
 'Luật hình sự, tố tụng hình sự và luật phòng, chống tham nhũng',
 'Luật dân sự và luật tố tụng dân sự',
 'Pháp luật về lao động',
 'Pháp luật về sở hữu trí tuệ',
 'Pháp luật về quyền con người'
];
export function lawChapterOf(clusterId:number):number{
 if(!Number.isInteger(clusterId)||clusterId<1||clusterId>30)throw Error('Cụm SP1007 ngoài phạm vi');
 if(clusterId<=6)return 1;
 if(clusterId<=12||clusterId===30)return 2;
 if(clusterId<=21)return 3;
 if(clusterId<=27)return 4;
 return clusterId===28?5:6;
}
export const lawLeaves:Leaf[]=source.filter(c=>c.id<=30).flatMap(c=>{
 const day=111+Math.floor((c.id-1)/3);
 const cluster={id:c.id,day,title:c.title,parts:c.parts.map(p=>({...p,sourceSlides:[],visualType:(p.flow?'flow':'compare') as 'flow'|'compare'}))};
 return cluster.parts.flatMap((part,index)=>/^(Ôn\s|Tổng ôn\s)/u.test(part.title)?[]:[{id:'SP1007:'+c.id+':'+index,cluster,index,chapter:lawChapterOf(c.id),part:{...part,axis:c.parts[index].axis,tree:c.parts[index].tree,tables:c.parts[index].tables,sourceLabel:'SP1007 · Ngày 11.'+(day-110)},kind:/bẫy|phân biệt/i.test(part.title)?'trap':/bài|ví dụ|vận dụng|quy đổi|công thức|tính/i.test(part.title)?'application':'key',typing:part.visual.map(([a,b])=>a+(b?': '+b:'')).join('; ')} as Leaf]);
}).sort((a,b)=>a.chapter-b.chapter||a.cluster.id-b.cluster.id||a.index-b.index);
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
13:1|Đặc điểm của quan hệ dân sự theo đoạn học là gì?|Bình đẳng, thỏa thuận, tự định đoạt|Mệnh lệnh và phục tùng hành chính|Chỉ quan hệ tài sản|Chỉ quan hệ nhân thân
13:2|Người 17 tuổi bán xe máy phải đăng ký thì cần gì?|Sự đồng ý của người đại diện theo quy định|Luôn tự quyết như người đủ 18 tuổi|Không được giao dịch dù có đại diện|Chỉ cần bên mua đồng ý
13:3|Trường hợp nào đạt điều kiện năng lực theo bài 16?|10 tuổi mua bữa sáng phù hợp|5 tuổi tự mua máy tính|17 tuổi bán xe đăng ký không có đồng ý|Cả ba trường hợp
13:4|Điều kiện nào thuộc dấu hiệu pháp nhân?|Tài sản độc lập và tự chịu trách nhiệm|Không có cơ cấu tổ chức|Luôn nhân danh thành viên khác|Không cần thành lập hợp pháp
13:5|Điều kiện nào cần xét khi đánh giá hiệu lực giao dịch?|Năng lực phù hợp, tự nguyện, nội dung hợp pháp và hình thức nếu luật bắt buộc|Chỉ cần hai bên ký|Chỉ cần có tài sản|Luôn phải công chứng mọi giao dịch
14:0|Xe máy phải đăng ký được xếp vào nhóm nào?|Động sản|Bất động sản|Giấy tờ có giá|Quyền tài sản thay cho vật
14:1|Tiền cho thuê nhà thuộc loại nào?|Lợi tức|Hoa lợi|Quyền chiếm hữu|Quyền định đoạt
14:2|Động sản không đăng ký chuyển không đền bù cho người ngay tình: chủ sở hữu có thể đòi không theo bài học?|Có|Không trong mọi trường hợp|Chỉ khi đã đăng ký|Chỉ nếu người nhận trả tiền
14:3|A cho B mượn máy không đăng ký, B bán cho C ngay tình: theo giả định bài 17b, A có đòi C được không?|Không|Có vì mọi giao dịch đều vô hiệu|Có vì C không trả tiền|Có vì tài sản rời A ngoài ý chí
14:4|B lấy cắp máy rồi bán C ngay tình: theo bài 17c, A có thể đòi máy không?|Có|Không vì C ngay tình|Không vì C trả tiền|Chỉ khi máy đăng ký
14:5|A cho mượn máy, B tặng C, C tặng D ngay tình: theo biến thể 22 nếu không có căn cứ sở hữu khác thì sao?|A có thể đòi D|A chỉ được đòi B|D luôn có quyền sở hữu|A mất quyền đòi khi C nhận máy
15:0|Điểm phân biệt chính giữa cầm cố và thế chấp?|Cầm cố giao tài sản, thế chấp về nguyên tắc không giao|Cả hai bắt buộc giao tài sản|Thế chấp giao tài sản, cầm cố không giao|Cả hai chuyển quyền sở hữu
15:1|Biện pháp bảo đảm trả lại động sản thuê là gì?|Ký cược|Đặt cọc|Ký quỹ|Bảo lãnh
15:2|Bên thứ ba cam kết thực hiện thay nghĩa vụ đến hạn là biện pháp nào?|Bảo lãnh|Cầm cố|Ký cược|Thế chấp
15:3|Khi tính bồi thường ngoài hợp đồng cần xử lý phần lỗi bị hại thế nào?|Trừ phần thiệt hại tương ứng lỗi bị hại|Luôn bồi thường toàn bộ bất kể lỗi bị hại|Không bồi thường nếu có bất kỳ lỗi bị hại|Chỉ xét thiệt hại mà không xét nhân quả
15:4|Thiệt hại 24 triệu, lỗi bị hại 25%: số bồi thường theo bài 18?|18 triệu|6 triệu|24 triệu|30 triệu
15:5|Nhiều người cùng gây thiệt hại, không xác định được mức lỗi thì phân chia thế nào?|Chia đều phần trách nhiệm|Người đầu tiên chịu toàn bộ|Người cuối cùng chịu toàn bộ|Không ai phải bồi thường
16:1|Di sản ròng được xác định như thế nào?|Phần chung của người chết cộng tài sản riêng trừ nghĩa vụ và chi phí từ di sản|Toàn bộ tài sản chung cộng tài sản riêng|Tài sản riêng trừ một nửa nghĩa vụ|Toàn bộ tài sản chung không trừ nợ
16:2|Bài 19: chung 1200, nợ chung 120, riêng 210, nợ riêng 30, mai táng 20. Di sản ròng?|700 triệu|540 triệu|750 triệu|1240 triệu
16:3|Bài 19: di sản 700, ba suất đều. B có riêng 540 từ tài sản chung, tổng B giữ và nhận?|773⅓ triệu|233⅓ triệu|700 triệu|540 triệu
16:4|Nghĩa vụ tài sản của người chết được thanh toán khi nào?|Trước khi chia di sản|Sau khi chia hết di sản|Chỉ khi tất cả người hưởng đồng ý|Không phải thanh toán từ di sản
16:5|Thời hiệu yêu cầu chia di sản bất động sản theo đoạn học?|30 năm|10 năm|3 năm|20 năm
17:0|Ai thuộc hàng thừa kế thứ nhất?|Con nuôi hợp pháp|Anh ruột|Ông nội|Cháu ruột
17:1|Nguyên tắc chia giữa những người cùng hàng?|Hưởng phần bằng nhau|Người lớn tuổi nhận gấp đôi|Chia theo mức đóng góp mặc định|Người ở hàng sau luôn hưởng cùng
17:2|Di sản 720, vợ B, con C sống, con D chết trước có X,Y. X hưởng bao nhiêu?|120 triệu|240 triệu|180 triệu|360 triệu
17:3|Biến thể 33: một suất gốc 360, nhánh C có X và nhánh Y gồm Z,W. Z nhận bao nhiêu?|90 triệu|180 triệu|360 triệu|120 triệu
17:4|Người đã thành thai trước khi mở thừa kế và sinh ra còn sống được xử lý thế nào?|Dành suất thừa kế nếu đủ điều kiện|Luôn bị loại do chưa sinh lúc mở thừa kế|Chỉ được nhận tài sản riêng của mẹ|Chỉ hưởng nếu đã đủ 18 tuổi
17:5|Biến thể 35: ba người X,Y,M cùng hàng được hưởng 660 triệu. Mỗi người nhận?|220 triệu|330 triệu|165 triệu|660 triệu
18:0|Con chết cùng thời điểm người để lại di sản: cháu đủ điều kiện hưởng phần theo pháp luật của cha mẹ bằng cơ chế nào?|Thừa kế thế vị|Chia di sản lần hai|Suất bắt buộc của cháu|Chuyển nhượng di sản
18:1|Con sống khi mở thừa kế rồi chết sau: phần con được hưởng xử lý thế nào?|Đưa vào di sản của con và chia lần hai|Tự động chia thế vị trực tiếp|Trả hết vào khối di sản ban đầu|Mất toàn bộ quyền hưởng
18:2|Biến thể 34: A chết, di sản 900, vợ B và hai con C,D. C sống khi A chết, phần C là bao nhiêu?|300 triệu|450 triệu|150 triệu|0 triệu
18:3|Biến thể 34: C chết sau, riêng 150 cộng phần hưởng 300, ba người B,E,X. X nhận?|150 triệu|300 triệu|450 triệu|100 triệu
18:4|Từ chối nhận di sản hợp lệ có tự động phát sinh thế vị không?|Không|Có trong mọi trường hợp|Có nếu người từ chối đã thành niên|Có nếu di sản là bất động sản
18:5|Người được chỉ định hưởng di chúc chết trước người lập di chúc: phần liên quan xử lý thế nào?|Không hiệu lực, xét chia theo pháp luật|Cháu tự nhận nguyên suất di chúc|Luôn chuyển cho người lập di chúc|Luôn chia cho người thừa kế hàng hai
19:1|Người đủ 15 đến dưới 18 tuổi lập di chúc cần điều kiện gì theo bài học?|Văn bản và cha mẹ hoặc giám hộ đồng ý|Chỉ lập miệng|Không cần đồng ý|Không bao giờ được lập
19:2|Di chúc tự viết và ký có bắt buộc người làm chứng không theo đoạn học?|Không|Luôn cần hai người|Luôn cần một người|Luôn cần ba người
19:3|Di chúc miệng: thời hạn xác nhận chữ ký hoặc điểm chỉ người làm chứng?|5 ngày làm việc|3 tháng|5 tháng|30 ngày
19:4|Phần di chúc chưa định đoạt được chia thế nào?|Theo pháp luật|Luôn chia cho người hưởng di chúc nhiều nhất|Luôn để lại cho người lập di chúc|Không được phân chia
19:5|Người bị truất quyền theo di chúc cần xét thêm điều gì?|Diện hưởng bắt buộc và phạm vi truất quyền|Tự động không có quyền theo Điều 621|Tự động chuyển suất cho con|Tự động hưởng toàn bộ di sản
20:0|nBB trong công thức suất bắt buộc là gì?|Số suất giả định nếu toàn bộ di sản chia theo pháp luật|Số người thuộc diện bắt buộc|Số người nhận di chúc|Số suất thực chia phần pháp luật trong mọi trường hợp
20:1|Ai thuộc diện hưởng bắt buộc nếu không có ngoại lệ?|Con thành niên không có khả năng lao động|Mọi cháu thế vị|Mọi anh chị em ruột|Mọi con thành niên có khả năng lao động
20:2|Công thức mức tối thiểu M của người hưởng bắt buộc theo đoạn học?|2D/(3 × nBB)|D/nPL|2D/(3 × nPL) trong mọi trường hợp|D/(2 × nBB)
20:3|Người trích bù cũng thuộc diện bắt buộc: mức trích tối đa theo quy ước lớp?|min(DC, max(0, P − M))|Toàn bộ P|M bất kể P|DC + M
20:4|D=900, nBB=3, B,C mỗi người thiếu 200; D,F nhận DC 450 mỗi người. Mỗi người D,F còn?|250 triệu|450 triệu|200 triệu|500 triệu
20:5|Biến thể 31: C thiếu 240; B chỉ trích được 30, D:F phân bổ phần còn thiếu 2:1. Kết quả của D?|400 triệu|420 triệu|240 triệu|200 triệu
21:0|Sau khi tính thiếu suất bắt buộc, bước tiếp theo theo quy trình?|Trích bù rồi kiểm tổng|Tách lại tài sản chung từ đầu|Đếm người bắt buộc làm nBB|Cộng tài sản riêng vợ chồng vào tổng chia
21:1|Bài 21: D=600, DC C300, PL300, ba suất PL, B thiếu 33⅓. Kết quả B?|133⅓ triệu|100 triệu|200 triệu|366⅔ triệu
21:2|Bài 24: D840, DC480, PL360, bốn suất. Sau trích bù, X hưởng?|45 triệu|90 triệu|140 triệu|470 triệu
21:3|Biến thể 29: D900, DC540, PL360, loại F và G, bốn suất. Kết quả C?|510 triệu|540 triệu|150 triệu|90 triệu
21:4|Biến thể 30: D960, nBB=2 theo quy ước đề, F nhận DC toàn bộ. B hưởng?|320 triệu|480 triệu|640 triệu|160 triệu
21:5|Biến thể 32: D1200, C chết cùng A, X,Y thế vị. Kết quả Y?|120 triệu|240 triệu|266⅔ triệu|693⅓ triệu
22:1|Độ tuổi học nghề, tập nghề để làm việc thông thường theo đoạn học?|Đủ 14 tuổi|Đủ 6 tuổi|Đủ 15 tuổi trong mọi trường hợp|Đủ 18 tuổi trong mọi trường hợp
22:2|NSDLĐ chi kinh phí đào tạo nâng cao trình độ: cần lập gì?|Hợp đồng đào tạo|Chỉ thỏa thuận miệng không cần ghi chi phí|Hợp đồng đặt cọc|Hợp đồng thuê tài sản
22:3|Thử việc đối với công việc cần trình độ cao đẳng trở lên tối đa?|60 ngày|180 ngày|30 ngày|6 ngày làm việc
22:4|Bài 25: lương công việc 14 triệu, thử việc hưởng tối thiểu bao nhiêu?|11,9 triệu|11 triệu|12,6 triệu|14 triệu bắt buộc
22:5|Trong thời gian thử việc, mỗi bên có thể hủy thế nào?|Không cần báo trước, không bồi thường|Phải báo trước 45 ngày|Phải bồi thường nửa tháng lương|Chỉ được hủy khi bên kia đồng ý
23:0|Thỏa thuận có việc làm, trả lương và chịu quản lý dù tên khác là gì?|Hợp đồng lao động|Luôn là hợp đồng dịch vụ|Hợp đồng tặng cho|Hợp đồng vay
23:1|Hợp đồng lao động xác định thời hạn tối đa bao lâu?|36 tháng|12 tháng|24 tháng|60 tháng
23:2|HĐ 24 tháng hết hạn, tiếp tục làm 40 ngày không ký mới: theo bài 26 chuyển thành loại nào?|Không xác định thời hạn|HĐ 24 tháng mới tự động|HĐ dưới 1 tháng|HĐ thử việc
23:3|Đề nghị sửa đổi HĐLĐ cần báo trước ít nhất?|3 ngày làm việc|30 ngày|45 ngày|60 ngày
23:4|Tạm chuyển công việc quá 60 ngày làm việc cộng dồn trong năm cần gì?|NLĐ đồng ý bằng văn bản|Chỉ NSDLĐ đồng ý|Không cần điều kiện|Chỉ thông báo miệng
23:5|Lương cũ 20 triệu, sau 30 ngày làm việc tạm chuyển, lương mới 15 triệu: tối thiểu theo tỷ lệ 85% nếu không vướng mức tối thiểu?|17 triệu|15 triệu|20 triệu|11,9 triệu
24:0|NLĐ đơn phương nghỉ việc thông thường có phải nêu lý do không?|Không, nhưng phải báo trước trừ trường hợp được miễn|Luôn phải nêu lý do|Không bao giờ phải báo trước|Phải có sự đồng ý của NSDLĐ
24:1|NLĐ nghỉ thông thường với HĐ không xác định thời hạn báo trước ít nhất?|45 ngày|30 ngày|3 ngày làm việc|60 ngày
24:2|Trường hợp nào có thể là căn cứ nghỉ không báo trước theo đoạn học?|Bị quấy rối tình dục tại nơi làm việc|Muốn đổi việc dù không có căn cứ miễn|Hết một tuần thử việc đã ký HĐLĐ|Có hợp đồng 36 tháng bất kể tình huống
24:3|Nghề đặc thù, HĐ từ 12 tháng trở lên: mốc báo trước theo đoạn học?|Ít nhất 120 ngày|45 ngày|30 ngày|3 ngày làm việc
24:4|NLĐ bỏ việc không lý do chính đáng 5 ngày làm việc liên tục: NSDLĐ có thể xem xét gì?|Đơn phương chấm dứt không báo trước|Bắt buộc chỉ khi đủ 20 ngày liên tục|Không có quyền chấm dứt|Luôn phải báo trước 45 ngày
24:5|Khi NSDLĐ muốn đơn phương chấm dứt, phải kiểm tra gì?|Căn cứ, loại hợp đồng, báo trước và trường hợp bị cấm|Chỉ loại hợp đồng|Chỉ tiền lương|Chỉ ý muốn NSDLĐ
25:1|Bài 28: 6 triệu nửa tháng lương, 4 triệu thiếu báo trước, 8 triệu đào tạo. Tổng bồi thường?|18 triệu|10 triệu|14 triệu|22 triệu
25:2|Bài 29: NSDLĐ trái luật, nhận lại; các khoản 30,30,7,5 triệu. Tổng?|67,5 triệu|60 triệu|37,5 triệu|30 triệu
25:3|NSDLĐ không muốn nhận lại, NLĐ đồng ý: khoản thỏa thuận thêm tối thiểu?|2 tháng lương|Nửa tháng lương|1 tháng lương|3 ngày lương
25:4|Thời gian làm việc tính trợ cấp là gì?|Thời gian thực tế trừ BHTN và thời gian đã trả trợ cấp|Toàn bộ thời gian làm việc không trừ|Chỉ thời gian BHTN|Thời gian thực tế cộng BHTN
25:5|Bài 30: t=2 năm, lương 12 triệu, trợ cấp thôi việc theo 0,5 tháng mỗi năm?|12 triệu|24 triệu|6 triệu|48 triệu
26:0|Hệ số làm thêm ban ngày vào ngày nghỉ hằng tuần?|200%|150%|300%|130%
26:1|Làm thêm ban đêm vào ngày nghỉ hằng tuần theo đoạn học?|270%|200%|210%|390%
26:2|Bài 31: 270.000 + 480.000 + 360.000 đồng. Tổng tiền làm thêm?|1.110.000 đồng|1.010.000 đồng|1.210.000 đồng|960.000 đồng
26:3|Biến thể 46: W=100.000, 2 giờ đêm thường 130%, 1 giờ thêm đêm 200%. Tổng?|460.000 đồng|430.000 đồng|400.000 đồng|390.000 đồng
26:4|Tổ chức thời giờ bình thường theo tuần: tối đa bao nhiêu giờ mỗi ngày và mỗi tuần?|10 giờ/ngày, 48 giờ/tuần|10 giờ/ngày, 60 giờ/tuần|12 giờ/ngày, 48 giờ/tuần|8 giờ/ngày, 60 giờ/tuần
26:5|Thời gian nghỉ hằng tuần thông thường tối thiểu?|24 giờ liên tục|12 giờ liên tục|8 giờ liên tục|48 giờ bắt buộc trong mọi trường hợp
27:0|Hình thức nào không được dùng thay kỷ luật lao động?|Phạt tiền, cắt lương|Khiển trách|Cách chức|Sa thải
27:1|Ai có trách nhiệm chứng minh lỗi khi xử lý kỷ luật?|NSDLĐ|NLĐ phải tự chứng minh mình có lỗi|Người làm chứng bất kỳ|Cơ quan thuế
27:2|Mốc bỏ việc không lý do chính đáng để xem xét sa thải theo đoạn học?|5 ngày cộng dồn trong 30 ngày hoặc 20 trong 365 ngày|5 ngày liên tục là điều kiện duy nhất|3 ngày trong 30 ngày|10 ngày trong 365 ngày
27:3|Sơ suất, thiệt hại không nghiêm trọng trong ngưỡng luật: mức bồi thường tối đa?|3 tháng lương và không vượt thiệt hại|10 tháng lương luôn|Toàn bộ lương năm|30% thiệt hại luôn
27:4|Bài 32b: lương sau khoản bắt buộc 8 triệu, giới hạn khấu trừ tháng 30%. Tối đa?|2,4 triệu|8 triệu|2,7 triệu|3 triệu
27:5|Khi tính trách nhiệm vật chất, cần tách hai giới hạn nào?|Trần bồi thường và trần khấu trừ hằng tháng|Trần thời hiệu và trần nghỉ phép|Trần thử việc và trần báo trước|Trần tiền lương và trần BHTN
28:1|Ba nhóm quyền SHTT theo đoạn học?|Quyền tác giả và liên quan, sở hữu công nghiệp, quyền đối với giống cây trồng|Chỉ sáng chế, nhãn hiệu, kiểu dáng|Chỉ quyền tác giả và tài sản hữu hình|Chỉ quyền nhân thân và quyền công dân
28:2|Điều kiện nào phân biệt sáng chế với giải pháp hữu ích theo đoạn học?|Sáng chế yêu cầu tính sáng tạo, giải pháp hữu ích không phải hiểu biết thông thường|Giải pháp hữu ích không cần tính mới|Sáng chế không cần áp dụng công nghiệp|Cả hai chỉ bảo hộ hình dáng
28:3|Dấu hiệu phân biệt hàng hóa, dịch vụ là đối tượng nào?|Nhãn hiệu|Sáng chế|Kiểu dáng công nghiệp|Giống cây trồng
28:4|Quyền tác giả phát sinh khi nào theo đoạn học?|Khi tác phẩm được sáng tạo và thể hiện dưới hình thức vật chất nhất định|Chỉ khi được cấp văn bằng|Chỉ khi đăng ký nhãn hiệu|Chỉ sau khi tác phẩm bán ra
28:5|Chuyển quyền sử dụng đối tượng SHTT có làm đổi chủ sở hữu không?|Không, chỉ cho phép khai thác|Có trong mọi trường hợp|Chỉ đổi chủ khi hợp đồng bằng lời|Luôn chấm dứt quyền sở hữu
29:0|Quyền nào là quyền con người của mọi người theo đoạn học?|Quyền sống|Quyền bầu cử Quốc hội Việt Nam|Quyền ứng cử Quốc hội Việt Nam|Quyền chỉ dành cho công dân đủ 21 tuổi
29:1|Theo cách tiếp cận trong bài, độc lập dân tộc gắn với gì?|Tự do, hạnh phúc của nhân dân|Chỉ quyền sở hữu công nghiệp|Chỉ quyền lực hành chính|Chỉ lợi ích kinh tế cá nhân
29:2|Quyền nào được đoạn học xếp vào nhóm gắn với công dân?|Bầu cử, ứng cử|Quyền sống|Bình đẳng trước pháp luật|Tự do tín ngưỡng
29:3|Tuổi bầu cử và ứng cử theo đoạn học lần lượt là?|Đủ 18 và đủ 21 tuổi|Đủ 16 và đủ 18 tuổi|Đủ 21 và đủ 18 tuổi|Đủ 18 và đủ 18 tuổi
29:4|Hạn chế quyền con người, quyền công dân theo Điều 14 phải căn cứ vào gì?|Quy định của luật và lý do cần thiết được nêu|Ý muốn riêng của cơ quan bất kỳ|Nội quy không cần căn cứ luật|Mọi trường hợp không cần lý do
29:5|Cơ quan thực hiện xét xử để bảo vệ quyền là gì?|Tòa án|Hiệp hội sinh viên|Cơ quan thuế|Cơ sở đào tạo
30:0|Ba dấu hiệu tham nhũng theo bài học?|Người có chức vụ quyền hạn, lợi dụng chức vụ quyền hạn, vì vụ lợi|Mọi người, mọi vi phạm, mọi thiệt hại|Có chức vụ, có lỗi, không cần vụ lợi|Chỉ nhận tiền, không cần chức vụ
30:1|Chiếm đoạt tài sản được giao quản lý theo tình huống trong bài là hành vi nào?|Tham ô|Nhận hối lộ|Chuyển nhượng|Khiếu nại
30:2|Biện pháp phòng ngừa tham nhũng nào được nêu?|Công khai minh bạch và kiểm soát xung đột lợi ích|Che giấu thông tin tài sản|Không kiểm soát thu nhập|Chỉ xử lý sau khi thiệt hại
30:3|Hoạt động nào giúp phát hiện tham nhũng theo đoạn học?|Thanh tra, kiểm toán, phản ánh, tố cáo|Chỉ chuyển giao quyền SHTT|Chỉ ký hợp đồng lao động|Chỉ chia tài sản chung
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
