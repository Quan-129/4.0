export const days=['Nhà nước và bộ máy','Pháp luật và quy phạm','Tội phạm','Hình phạt và án treo','Dân sự','Thừa kế cơ bản','Thừa kế nâng cao','Hợp đồng lao động','Bài tập lao động','Kiến thức bổ sung'];
export type Axis={marks:{at:number,label:string}[],bands:{from:number,to:number,label:string}[],caption:string};
export type Part={title:string,text:string,visual:string[][],flow?:boolean,axis?:Axis};
export type Cluster={id:number,title:string,parts:Part[]};
const part=(title:string,text:string,visual:string[][],flow=false,axis?:Axis):Part=>({title,text,visual,flow,axis});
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
]},
{id:4,title:'Pháp luật và văn bản',parts:[
part('Ôn ngày 11.1 — Nhà nước','Năm đặc trưng: lãnh thổ, quyền lực công cộng đặc biệt, chủ quyền, thuế bắt buộc, ban hành pháp luật. Quốc hội lập pháp; Chính phủ hành pháp; Tòa án xét xử; Viện kiểm sát công tố.',[['Nhà nước','5 đặc trưng'],['Quốc hội','Lập pháp'],['Chính phủ','Hành pháp'],['Tòa án','Xét xử'],['Viện kiểm sát','Công tố']]),
part('Pháp luật là gì?','Pháp luật: hệ thống quy tắc xử sự chung do Nhà nước ban hành hoặc thừa nhận, bảo đảm thực hiện. Ba thuộc tính: phổ biến, hình thức chặt chẽ, Nhà nước bảo đảm.',[['Phổ biến','Áp dụng nhiều lần cho các chủ thể thuộc phạm vi điều chỉnh'],['Hình thức chặt chẽ','Quy định rõ ràng'],['Nhà nước bảo đảm','Không chỉ bằng cưỡng chế']]),
part('Hình thức và cấu trúc','Hình thức bên ngoài: tập quán pháp, án lệ, văn bản quy phạm pháp luật. Cấu trúc bên trong: ngành luật, chế định, quy phạm.',[['Hình thức bên ngoài','Tập quán pháp · Án lệ · VBQPPL'],['Ngành luật','Ví dụ: luật dân sự'],['Chế định','Ví dụ: thừa kế'],['Quy phạm','Một quy tắc xử sự chung']]),
part('Văn bản quy phạm hay cá biệt?','Văn bản quy phạm pháp luật chứa quy tắc chung, ban hành đúng thẩm quyền, hình thức, trình tự, thủ tục. Nghị định hợp lệ khác quyết định xử phạt riêng X.',[['Nghị định chứa quy tắc chung','VBQPPL'],['Quyết định xử phạt riêng X','Văn bản áp dụng pháp luật'],['Công văn nhắc lịch họp','Văn bản hành chính']]),
part('Ai ban hành văn bản gì?','Quốc hội: luật. Chính phủ: nghị định, nghị quyết. Bộ trưởng: thông tư. Hội đồng nhân dân: nghị quyết. Ủy ban nhân dân: quyết định theo thẩm quyền.',[['Quốc hội','Hiến pháp, bộ luật, luật, nghị quyết'],['UBTV Quốc hội','Pháp lệnh, nghị quyết'],['Chủ tịch nước','Lệnh, quyết định'],['Chính phủ / Thủ tướng','Nghị định, nghị quyết / quyết định'],['HĐTP TANDTC / Bộ trưởng','Nghị quyết / thông tư'],['HĐND / UBND có thẩm quyền','Nghị quyết / quyết định']]),
part('Hiệu lực và xung đột','Hiệu lực: thời gian, lãnh thổ, đối tượng. Cùng vấn đề có quy định khác nhau: ưu tiên hiệu lực pháp lý cao hơn; cùng cơ quan thì ưu tiên văn bản sau.',[['1. Phạm vi áp dụng','Thời gian · Lãnh thổ · Đối tượng'],['2. Hiệu lực pháp lý','Luật cao hơn thông tư'],['3. Cùng cơ quan','Xét văn bản ban hành sau']],true)
]},
{id:5,title:'Cấu trúc quy phạm pháp luật',parts:[
part('Ba bộ phận','Giả định trả lời ai, trong hoàn cảnh nào. Quy định trả lời phải làm, được làm, không được làm gì. Chế tài là hậu quả pháp lý bất lợi khi vi phạm.',[['Giả định','Ai? Khi nào?'],['Quy định','Phải, được, cấm gì?'],['Chế tài','Vi phạm chịu hậu quả gì?']],true),
part('Dạng đủ ba bộ phận','Ví dụ giả định: Sinh viên khi dùng phòng thí nghiệm phải ghi sổ; nếu không ghi thì bị xử lý theo nội quy.',[['Giả định','Sinh viên khi dùng phòng thí nghiệm'],['Quy định','Phải ghi sổ'],['Điều kiện vi phạm','Không ghi sổ'],['Chế tài','Bị xử lý theo nội quy']],true),
part('Dạng thiếu chế tài','Người giữ hồ sơ phải bảo mật: giả định là người giữ hồ sơ, quy định là phải bảo mật. Không nêu chế tài.',[['Giả định','Người giữ hồ sơ'],['Quy định','Phải bảo mật'],['Chế tài','Không thể hiện trực tiếp']]),
part('Dạng quy định ẩn','Tiết lộ hồ sơ mật gây thiệt hại phải bồi thường: theo bài giảng, giả định là điều kiện nêu trên; chế tài là bồi thường; quy định cấm tiết lộ hiểu ngầm.',[['Giả định','Người tiết lộ hồ sơ mật gây thiệt hại'],['Quy định','Không được tiết lộ (hiểu ngầm)'],['Chế tài','Bồi thường']]),
part('Bẫy khi tách quy phạm','Một điều luật không nhất thiết nêu đủ ba bộ phận. Không nhầm điều kiện vi phạm với hậu quả. Không tự suy ra mức phạt.',[['Nếu không ghi sổ','Điều kiện vi phạm'],['Bị xử lý','Hậu quả bất lợi'],['Lưu ý','Nếu xét nghĩa vụ bồi thường độc lập, phải bồi thường có thể là quy định']])
]},
{id:6,title:'Quan hệ và thực hiện pháp luật',parts:[
part('Quan hệ pháp luật','Quan hệ pháp luật gồm chủ thể, khách thể, quyền và nghĩa vụ. Mua sách: chủ thể là người mua, bán; khách thể là lợi ích nhận sách, tiền.',[['A mua sách từ B','Chủ thể: A và B'],['Khách thể','Lợi ích nhận sách, nhận tiền'],['Nội dung','Quyền và nghĩa vụ giao sách, trả tiền']]),
part('Năng lực và sự kiện pháp lý','Năng lực pháp luật: khả năng có quyền, nghĩa vụ. Năng lực hành vi: khả năng xác lập, thực hiện quyền, nghĩa vụ bằng hành vi. Sự kiện pháp lý: hành vi hoặc sự biến.',[['Trẻ sơ sinh','Có thể hưởng thừa kế, không tự ký hợp đồng'],['Ký hợp đồng','Hành vi'],['Qua đời','Sự biến, mở thừa kế'],['Hệ quả','Phát sinh, thay đổi, chấm dứt quan hệ pháp luật']]),
part('Bốn hình thức thực hiện','Tuân thủ: không vượt đèn đỏ. Thi hành: nộp thuế. Sử dụng: thực hiện quyền khiếu nại. Áp dụng: cơ quan có thẩm quyền ra quyết định xử phạt.',[['Tuân thủ','Không làm điều cấm'],['Thi hành','Thực hiện nghĩa vụ'],['Sử dụng','Thực hiện quyền'],['Áp dụng','Giải quyết vụ việc theo thẩm quyền']]),
part('Vi phạm pháp luật','Vi phạm pháp luật: hành vi trái luật, có lỗi, xâm hại quan hệ xã hội; chủ thể có năng lực trách nhiệm pháp lý.',[['Hành vi','Hành động hoặc không hành động'],['Trái pháp luật','Làm điều cấm hoặc không làm nghĩa vụ'],['Lỗi','Cố ý hoặc vô ý'],['Chủ thể','Có năng lực trách nhiệm pháp lý']]),
part('Trách nhiệm và bài tập tổng hợp','Trách nhiệm: hình sự, hành chính, dân sự, kỷ luật. Nghị định chứa quy tắc chung đúng luật: VBQPPL. Quyết định phạt riêng X: áp dụng. X nộp phạt: thi hành.',[['Hình sự','Hình phạt do phạm tội'],['Hành chính','Xử phạt vi phạm hành chính'],['Dân sự','Bồi thường thiệt hại'],['Kỷ luật','Xử lý kỷ luật'],['Bẫy','Có thiệt hại chưa chắc có lỗi; dân sự có ngoại lệ không phụ thuộc lỗi']])
]},
{id:7,title:'Tội phạm và cấu thành',parts:[
part('Ôn 11.2','Giả định: ai, khi nào. Quy định: phải, được, cấm. Chế tài: hậu quả bất lợi. Tuân thủ: không làm điều cấm; thi hành: nghĩa vụ; sử dụng: quyền; áp dụng: quyết định cá biệt.',[['Quy phạm','Giả định → Quy định → Chế tài'],['Thực hiện pháp luật','Tuân thủ · Thi hành · Sử dụng · Áp dụng']]),
part('Khái niệm tội phạm','Tội phạm là hành vi nguy hiểm cho xã hội, được Bộ luật Hình sự quy định, do chủ thể có năng lực trách nhiệm hình sự thực hiện có lỗi.',[['Hành vi nguy hiểm','Không phải mọi vi phạm đều là tội phạm'],['BLHS quy định','Phải có căn cứ hình sự'],['Chủ thể và lỗi','Đủ điều kiện luật định; pháp nhân thương mại chỉ chịu TNHS trong phạm vi luật quy định']]),
part('Bốn yếu tố cấu thành','Khách thể: quan hệ xã hội bị xâm hại. Mặt khách quan: hành vi, hậu quả, nhân quả. Chủ thể: tuổi và năng lực. Mặt chủ quan: lỗi, động cơ, mục đích.',[['Khách thể','Quyền sở hữu'],['Mặt khách quan','Hành vi lấy tài sản; hậu quả, nhân quả nếu cấu thành yêu cầu'],['Chủ thể','Người đủ tuổi, đủ năng lực hoặc pháp nhân thương mại đủ điều kiện'],['Mặt chủ quan','Lỗi, động cơ, mục đích tùy cấu thành']]),
part('Bẫy khách thể và đối tượng','Trộm điện thoại: quyền sở hữu là khách thể, điện thoại là đối tượng tác động. Lỗi thuộc mặt chủ quan. Không phải mọi tội đều đòi hỏi hậu quả thực tế.',[['Khách thể','Quan hệ sở hữu'],['Đối tượng tác động','Chiếc điện thoại'],['Bẫy','Lỗi không thuộc mặt khách quan']]),
part('Trục tuổi chịu trách nhiệm hình sự','Dưới 14 tuổi: không chịu trách nhiệm hình sự. Từ đủ 14 đến dưới 16: chỉ tội rất nghiêm trọng hoặc đặc biệt nghiêm trọng thuộc danh mục Điều 12. Đủ 16: mọi tội, trừ ngoại lệ.',[['A 15 tuổi, ngoài danh mục','Không chịu TNHS theo điều kiện tuổi'],['B 17 tuổi, đủ cấu thành, không ngoại lệ','Chịu TNHS; dưới 18 tuổi có quy định riêng']],false,{marks:[{at:0,label:'0'},{at:36,label:'14'},{at:70,label:'16'},{at:100,label:'18+'}],bands:[{from:0,to:36,label:'Dưới 14'},{from:36,to:70,label:'14 ≤ tuổi < 16'},{from:70,to:100,label:'Từ đủ 16'}],caption:'Mốc tuổi tại thời điểm thực hiện hành vi; khoảng cách minh họa, không theo tỷ lệ.'}),
part('Năng lực trách nhiệm hình sự','Bệnh làm mất khả năng nhận thức hoặc điều khiển hành vi tại thời điểm thực hiện: xét Điều 21. Có bệnh nhưng vẫn nhận thức và điều khiển được không tự động miễn trách nhiệm.',[['Xét đúng thời điểm','Khi thực hiện hành vi'],['Mất nhận thức hoặc điều khiển','Xét điều kiện Điều 21'],['Lưu ý phiên bản','Khung học BLHS 2015 sửa đổi; người dưới 18 áp dụng quy định riêng']])
]},
{id:8,title:'Bốn loại lỗi và loại trừ',parts:[
part('Cố ý trực tiếp và gián tiếp','Cố ý trực tiếp: thấy trước và mong hậu quả. Cố ý gián tiếp: thấy trước, không mong nhưng có ý thức để mặc hậu quả.',[['Trực tiếp','Thấy trước + mong muốn'],['Gián tiếp','Thấy trước + để mặc']]),
part('Hai loại vô ý','Vô ý quá tự tin: thấy trước nhưng tin hậu quả không xảy ra hoặc ngăn được. Vô ý cẩu thả: không thấy trước dù phải và có thể thấy trước.',[['Quá tự tin','Thấy trước → tin tránh được'],['Cẩu thả','Không thấy → phải và có thể thấy']]),
part('Sự kiện bất ngờ','Không thể hoặc không buộc phải thấy trước hậu quả là sự kiện bất ngờ, không chịu trách nhiệm hình sự về hậu quả đó. Khác cẩu thả ở nghĩa vụ và khả năng dự liệu.',[['Cẩu thả','Phải VÀ có thể thấy trước'],['Sự kiện bất ngờ','Không thể HOẶC không buộc phải thấy trước']]),
part('Bài mẫu 05 và biến thể','Mong hậu quả: cố ý trực tiếp. Để mặc: cố ý gián tiếp. Tin tránh được: quá tự tin. Quên kiểm tra dù phải và có thể thấy: cẩu thả. Không thể dự liệu: bất ngờ.',[['Có thấy trước?','Có → mong / để mặc / tin tránh'],['Không thấy trước?','Phải và có thể thấy → cẩu thả; nếu không thể hoặc không buộc phải thấy → bất ngờ']]),
part('Phòng vệ chính đáng','Phòng vệ chính đáng là chống trả cần thiết người đang xâm phạm lợi ích được bảo vệ. Vượt quá giới hạn phải xem xét trách nhiệm riêng.',[['Hành vi đang xâm phạm','Chống trả cần thiết'],['Đủ điều kiện','Không phải tội phạm'],['Vượt giới hạn','Xem xét trách nhiệm riêng']]),
part('Tình thế cấp thiết','Không còn cách khác, gây thiệt hại nhỏ hơn thiệt hại cần ngăn ngừa: tình thế cấp thiết. Ví dụ buộc phá cửa cứu người khi không có lựa chọn khác.',[['Thiệt hại gây ra','Phá cửa'],['Thiệt hại cần ngăn','Nguy hiểm đến người'],['Điều kiện','Không còn cách khác; thiệt hại gây ra nhỏ hơn']])
]},
{id:9,title:'Phân loại, giai đoạn và thời hiệu',parts:[
part('Phân loại theo khung','Mức cao nhất của khung: đến 3 năm, ít nghiêm trọng; trên 3 đến 7, nghiêm trọng; trên 7 đến 15, rất nghiêm trọng; trên 15, đặc biệt nghiêm trọng.',[['Ít nghiêm trọng','Phạt tiền, cải tạo không giam giữ hoặc tù đến 3 năm'],['Đặc biệt nghiêm trọng','Trên 15 đến 20 năm, chung thân hoặc tử hình'],['Bài 06','Khung 2–7 năm, tuyên 2 năm: nghiêm trọng, lấy 7 năm']],false,{marks:[{at:0,label:'0'},{at:25,label:'3'},{at:50,label:'7'},{at:75,label:'15'},{at:100,label:'20+'}],bands:[{from:0,to:25,label:'≤ 3'},{from:25,to:50,label:'> 3–7'},{from:50,to:75,label:'> 7–15'},{from:75,to:100,label:'> 15'}],caption:'Mức tối đa của khung áp dụng, đơn vị năm tù; mốc minh họa không theo tỷ lệ.'}),
part('Giai đoạn phạm tội','Chuẩn bị: tạo điều kiện, chỉ chịu trách nhiệm với tội luật quy định. Chưa đạt: đã thực hiện nhưng bị cản ngoài ý muốn. Hoàn thành: đủ dấu hiệu cấu thành.',[['Chuẩn bị','Tạo điều kiện'],['Chưa đạt','Bị cản ngoài ý muốn'],['Hoàn thành','Đủ dấu hiệu cấu thành']],true),
part('Tự ý nửa chừng chấm dứt','Tự dừng dù vẫn có thể tiếp tục: xét miễn trách nhiệm hình sự về tội định phạm. Nếu hành vi đã làm cấu thành tội khác, vẫn chịu trách nhiệm về tội đó.',[['Tự nguyện dừng','Xét Điều 16'],['Bị ngăn cản','Chưa đạt, không phải tự ý dừng'],['Đã cấu thành tội khác','Vẫn xét trách nhiệm riêng']]),
part('Đồng phạm','Đồng phạm: từ hai người trở lên cố ý cùng thực hiện một tội. Tổ chức: chủ mưu; thực hành: trực tiếp; xúi giục: thúc đẩy; giúp sức: cố ý hỗ trợ.',[['Tổ chức','Chủ mưu, cầm đầu, chỉ huy'],['Thực hành','Trực tiếp thực hiện'],['Xúi giục','Kích động, thúc đẩy'],['Giúp sức','Tạo điều kiện tinh thần hoặc vật chất'],['Bẫy','Chỉ có mặt chưa đủ kết luận đồng phạm']]),
part('Thời hiệu truy cứu','Ít nghiêm trọng: 5 năm; nghiêm trọng: 10; rất nghiêm trọng: 15; đặc biệt nghiêm trọng: 20. Một số tội không áp dụng thời hiệu.',[['Ít','5 năm'],['Nghiêm trọng','10 năm'],['Rất nghiêm trọng','15 năm'],['Đặc biệt','20 năm']]),
part('Tính lại thời hiệu — bài 09','Tội nghiêm trọng năm 2020, hết thời hiệu năm 2030. Tội mới năm 2025 có khung tối đa trên 1 năm tù: tính lại đến 2035. Trốn tránh và có truy nã: tính lại từ đầu thú hoặc bị bắt.',[['Tội mới trong thời hiệu','Khung tối đa > 1 năm tù'],['Mốc ban đầu','01/01/2020 + 10 năm = 01/01/2030'],['Tính lại','01/01/2025 + 10 năm = 01/01/2035']],false,{marks:[{at:0,label:'2020'},{at:33.333,label:'2025'},{at:66.667,label:'2030'},{at:100,label:'2035'}],bands:[{from:0,to:66.667,label:'10 năm ban đầu'},{from:33.333,to:100,label:'10 năm tính lại'}],caption:'Giả định cả hai tội áp dụng thời hiệu, không trốn tránh và không có tình tiết khác.'})
]}];
/** Stable cluster IDs: three per published day. Future days stay unpublished until content exists. */
export const clustersForDay=(day:number)=>clusters.filter(c=>Math.floor((c.id-1)/3)===day-111);
export type EventKind='segment'|'star'|'self_report'|'segment_star';
export type ShadowEvent={user_id:string,event_id:string,cluster_id:number,kind:EventKind,value:number,created_at?:string};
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
