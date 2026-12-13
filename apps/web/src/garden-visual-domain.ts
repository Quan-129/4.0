import {norm,type Part} from './sp1037-shadowing-domain.ts';
// Anchors checked against the exact 11.x source paragraphs, one per visual item.
// null means the visual adds contextual information; reveal it at completion.
export const visualAnchors:Record<string,(string|null)[]>={
  "1:0": [
    "toàn diện và sâu sắc",
    "những vấn đề cơ bản của cách mạng Việt Nam"
  ],
  "1:1": [
    "chủ nghĩa Mác - Lênin",
    "truyền thống tốt đẹp của dân tộc",
    "tinh hoa văn hóa nhân loại"
  ],
  "1:2": [
    "Đảng và dân tộc ta",
    "giành thắng lợi"
  ],
  "2:0": [
    "UNESCO ra nghị quyết",
    "100 năm ngày sinh"
  ],
  "2:1": [
    "năm 1991",
    "kim chỉ nam cho hành động"
  ],
  "3:0": [
    "di sản của Người",
    "vận động trong thực tiễn"
  ],
  "3:1": [
    "duy vật lịch sử",
    "thước đo hiệu quả"
  ],
  "3:2": [
    "bảo đảm khách quan",
    "công việc thực tế"
  ],
  "3:3": [
    "xét đúng hoàn cảnh",
    "xét mối liên hệ",
    "đổi mới để thích nghi"
  ],
  "4:0": [
    "lôgíc và lịch sử",
    "hoạt động thực tiễn",
    "chuyên ngành, liên ngành"
  ],
  "4:1": [
    "tư duy lý luận",
    "bồi dưỡng lòng yêu nước",
    "phong cách công tác"
  ],
  "6:0": [
    "Pháp xâm lược Việt Nam",
    "trên toàn cõi Việt Nam",
    "Cần Vương năm 1885 thất bại",
    null
  ],
  "6:1": [
    "nông dân với địa chủ phong kiến",
    "tư sản với vô sản",
    "dân tộc Việt Nam với thực dân Pháp"
  ],
  "6:2": [
    "ảnh hưởng đến phong trào yêu nước Việt Nam",
    "chiến lược đúng đắn",
    null
  ],
  "6:3": [
    "phong trào công nhân và yêu nước",
    "chuẩn bị thành lập Đảng",
    "chấm dứt khủng hoảng đường lối"
  ],
  "7:0": [
    "trong các nước tư bản",
    "giữa các nước đế quốc",
    "các dân tộc thuộc địa với chủ nghĩa đế quốc"
  ],
  "7:1": [
    "thắng lợi đầu tiên của chủ nghĩa Mác - Lênin",
    "Quốc tế Cộng sản ra đời",
    "các phong trào cách mạng thế giới"
  ],
  "8:0": [
    "tri thức, tình cảm và ý chí",
    "tin theo Lênin và Quốc tế III"
  ],
  "8:1": [
    "Con người là vốn quý nhất",
    "đoàn kết dân tộc gắn với quốc tế",
    "văn hóa là động lực và mục tiêu cách mạng"
  ],
  "9:0": [
    "không tiếp thu máy móc",
    "làm việc thiện",
    "bảo vệ môi trường",
    "chủ nghĩa Tam dân của Tôn Trung Sơn"
  ],
  "9:1": [
    "Tự do - Bình đẳng - Bác ái",
    "phải có chọn lọc"
  ],
  "9:2": [
    null,
    "cơ sở lý luận quyết định",
    "tìm ra con đường cứu nước"
  ],
  "10:0": [
    "cứu dân, cứu nước",
    "phê phán và đổi mới",
    "tầm nhìn chiến lược",
    "tận hiếu với dân"
  ],
  "10:1": [
    "tự học và hoạt động cách mạng",
    "tình cảnh thuộc địa",
    "hiểu biết tiến lên lý luận",
    "bổ sung và phát triển lý luận"
  ],
  "10:2": [
    "Việt Nam và thế giới",
    "tinh hoa nhân loại và chủ nghĩa Mác - Lênin",
    "tổng kết thực tiễn của Hồ Chí Minh"
  ],
  "12:0": [
    "truyền thống quê hương, gia đình và dân tộc",
    "chí hướng tìm con đường cứu nước mới"
  ],
  "12:1": [
    "chống thuế ở Trung Kỳ",
    "trường Dục Thanh",
    "không tán thành khuynh hướng cứu nước của họ"
  ],
  "13:0": [
    "Qua thực tiễn nhiều nước",
    "sự đồng cảnh của nhân dân lao động"
  ],
  "13:1": [
    "trở lại Pháp",
    "gia nhập Đảng Xã hội Pháp",
    "Yêu sách của nhân dân An Nam"
  ],
  "13:2": [
    "tìm thấy con đường cách mạng vô sản",
    "tìm thấy con đường cách mạng vô sản",
    "sáng lập Đảng Cộng sản Pháp"
  ],
  "14:0": [
    "truyền bá chủ nghĩa Mác - Lênin",
    "Hội Việt Nam Cách mạng Thanh niên",
    "chuẩn bị thành lập Đảng"
  ],
  "14:1": [
    "Hội nghị thành lập Đảng",
    "Chương trình tóm tắt"
  ],
  "14:2": [
    "đi tới xã hội cộng sản",
    "liên minh công nông",
    "bộ phận cách mạng thế giới",
    "chấm dứt khủng hoảng đường lối và tổ chức lãnh đạo"
  ],
  "15:0": [
    "tả khuynh dẫn tới hiểu lầm",
    "1931 - 1933",
    "trở lại Liên Xô năm 1934"
  ],
  "15:1": [
    "trở về Tổ quốc",
    "giải phóng dân tộc lên hàng đầu",
    "lập Mặt trận Việt Minh"
  ],
  "15:2": [
    "vượt qua tình thế hiểm nghèo",
    "kháng chiến chống Pháp",
    "hai nhiệm vụ chiến lược"
  ],
  "15:3": [
    "Không có gì quý hơn độc lập, tự do",
    "để lại Di chúc",
    "vận dụng và phát triển"
  ],
  "16:0": [
    "bắt đầu xây dựng xã hội mới",
    "nền tảng tư tưởng, kim chỉ nam"
  ],
  "16:1": [
    "gắn với tiến bộ xã hội",
    "dân chủ, hòa bình, hợp tác và phát triển"
  ],
  "16:2": [
    "xóa bỏ nghèo nàn, lạc hậu",
    "bình đẳng cùng có lợi",
    "sức mạnh nội lực với sức mạnh thời đại"
  ],
  "16:3": [
    "chí hướng yêu nước",
    "con đường cứu nước",
    "cơ bản tư tưởng về cách mạng Việt Nam",
    "giữ vững đường lối",
    "phát triển và hoàn thiện"
  ],
  "19:0": [
    "Yêu sách của nhân dân An Nam",
    "Chánh cương vắn tắt"
  ],
  "19:1": [
    "quyền tự do, độc lập của Việt Nam",
    "quyết tâm giữ nước",
    "không có gì quý hơn độc lập, tự do"
  ],
  "20:0": [
    "Độc lập dân tộc phải gắn liền",
    "hạnh phúc của nhân dân",
    "giặc đói, giặc dốt và giặc ngoại xâm"
  ],
  "20:1": [
    "Độc lập phải thật sự",
    "tất cả các lĩnh vực",
    "Hiệp định Sơ bộ ngày 6/3/1946"
  ],
  "20:2": [
    "Thư gửi đồng bào Nam Bộ năm 1946",
    "lời khẳng định năm 1958",
    "Di chúc năm 1969"
  ],
  "21:0": [
    "Cách mạng Tháng Mười Nga năm 1917",
    "Luận cương của Lênin năm 1920",
    "con đường cách mạng vô sản"
  ],
  "21:1": [
    "vào thực tiễn Việt Nam",
    "gắn độc lập dân tộc với chủ nghĩa xã hội"
  ],
  "21:2": [
    "Đảng Cộng sản lãnh đạo",
    "vai trò đảng cách mệnh",
    "Đại hội II năm 1951"
  ],
  "22:0": [
    "đại đoàn kết toàn dân tộc",
    "liên minh công - nông làm nền tảng",
    "sự nghiệp của quần chúng"
  ],
  "22:1": [
    "chủ động, sáng tạo",
    "quan hệ bình đẳng, hỗ trợ nhau",
    "thắng lợi trước cách mạng vô sản ở chính quốc"
  ],
  "22:2": [
    "sức sống của chủ nghĩa đế quốc",
    "những năm 1960"
  ],
  "23:0": [
    "quan điểm của Mác và Lênin",
    "hoàn cảnh lịch sử Việt Nam",
    "bạo lực cách mạng của quần chúng"
  ],
  "23:1": [
    "chính trị và quân sự",
    "chính trị và vũ trang",
    "hoàn cảnh lịch sử cụ thể"
  ],
  "23:2": [
    "thống nhất lãnh thổ",
    "tính chủ động và phương pháp"
  ],

  "26:0": [
    "dân giàu, nước mạnh",
    "Nhân dân lao động làm chủ",
    "lợi ích cá nhân nằm trong lợi ích tập thể"
  ],
  "26:1": [
    "quy luật khách quan",
    "đánh đổ đế quốc và phong kiến",
    "giai đoạn đầu của chủ nghĩa cộng sản"
  ],
  "26:2": [
    "chế độ dân chủ",
    "lực lượng sản xuất hiện đại",
    "trình độ phát triển cao",
    "Đảng Cộng sản"
  ],
  "27:0": [
    "xã hội dân chủ",
    "gắn với mục tiêu chính trị",
    "khoa học và đại chúng",
    "công bằng, văn minh"
  ],
  "27:1": [
    "nhân dân giữ vai trò quyết định",
    "Lợi ích của dân",
    "không thể tách rời nhau"
  ],
  "27:2": [
    "quyền lợi và trách nhiệm",
    "Đảng là người cầm lái",
    "con người xã hội chủ nghĩa"
  ],
  "28:0": [
    "xã hội cũ thành xã hội mới",
    "nông nghiệp lạc hậu",
    "không kinh qua giai đoạn phát triển tư bản chủ nghĩa"
  ],
  "28:1": [
    "chế độ dân chủ",
    "nền kinh tế mới hiện đại",
    "di tích thuộc địa và nô dịch",
    "những quan hệ cũ"
  ],
  "28:2": [
    "chủ nghĩa Mác - Lênin",
    "giữ vững độc lập dân tộc",
    "các nước anh em",
    "xây đi đôi với chống"
  ],
  "29:0": [
    "Độc lập dân tộc là cơ sở, tiền đề",
    "dân tộc và dân chủ",
    "đi tới xã hội cộng sản"
  ],
  "29:1": [
    "dân chủ trên mọi mặt",
    "xóa áp bức bóc lột",
    "nền tảng phát triển đất nước"
  ],
  "29:2": [
    "vai trò lãnh đạo tuyệt đối của Đảng Cộng sản",
    "đại đoàn kết toàn dân tộc",
    "cách mạng thế giới"
  ],
  "30:0": [
    "độc lập dân tộc và chủ nghĩa xã hội",
    "nền tảng phát triển đất nước"
  ],
  "30:1": [
    "quyền lực nhà nước thuộc về nhân dân",
    "quyền, nghĩa vụ công dân",
    "hệ thống chính trị thống nhất, hiệu quả"
  ],
  "30:2": [
    "đạo đức, lối sống",
    "tự diễn biến, tự chuyển hóa",
    "Đảng xứng đáng là Đảng cầm quyền"
  ],

  "33:0": [
    "yêu cầu phát triển của dân tộc Việt Nam",
    "vận động, tổ chức quần chúng",
    "vô sản giai cấp mọi nơi"
  ],
  "33:1": [
    "chủ nghĩa Mác - Lênin",
    "phong trào công nhân",
    "phong trào yêu nước"
  ],
  "33:2": [
    "Hội Việt Nam Cách mạng Thanh niên",
    "phong trào vô sản hóa",
    "Đảng Cộng sản Việt Nam ra đời",
    "đi lên chủ nghĩa xã hội"
  ],
  "34:0": [
    "giai cấp và con người",
    "mọi hoạt động phải nhằm mục đích đó",
    "lợi ích của dân, của nước"
  ],
  "34:1": [
    "lương tâm, trí tuệ, danh dự của dân tộc",
    "tiến bộ của dân tộc và nhân loại",
    "trong sạch, vững mạnh"
  ],
  "34:2": [
    "Hiến pháp và pháp luật",
    "đội ngũ đảng viên",
    "bảo vệ lợi ích dân tộc Việt Nam",
    "mất quyền lãnh đạo"
  ],
  "35:0": [
    "chủ nghĩa Mác - Lênin làm tư tưởng, kim chỉ nam",
    "tập trung dân chủ"
  ],
  "35:1": [
    "phê bình và tự phê bình",
    "kỷ luật nghiêm minh, tự giác",
    "thường xuyên tự chỉnh đốn"
  ],
  "35:2": [
    "đoàn kết thống nhất trong Đảng",
    "liên hệ mật thiết với nhân dân",
    "đoàn kết quốc tế"
  ],
  "36:0": [
    "nghị quyết và chủ trương",
    "học tập nâng cao trình độ",
    "năng động, sáng tạo",
    "phòng chống tiêu cực"
  ],
  "36:1": [
    "dân hiểu rõ và thi hành",
    "đặt chính sách cho đúng",
    "cán bộ là cái gốc của mọi công việc"
  ],
  "36:2": [
    "huấn luyện thiết thực",
    "sắp xếp sử dụng tốt",
    "chống bệnh địa phương cục bộ",
    "kiểm tra và giúp đỡ cán bộ"
  ],
  "37:0": [
    "đường lối, chủ trương đúng đắn",
    "tổ chức thực hiện tốt đường lối, chủ trương",
    "công tác chỉnh đốn Đảng"
  ],
  "37:1": [
    "chủ trương của Đảng",
    "học tập thật tốt tư tưởng Hồ Chí Minh",
    "sánh vai với các cường quốc năm châu"
  ],
  "37:2": [
    "nguyên tắc xây dựng Đảng",
    "tổ chức thực hiện đường lối"
  ],

  "40:0": [
    "giữ vai trò lãnh đạo",
    "định hướng xã hội chủ nghĩa",
    "nguyên tắc tập trung dân chủ"
  ],
  "40:1": [
    "nhiều thế hệ người Việt Nam",
    "quyền lợi của nhân dân, dân tộc làm nền tảng",
    "bảo vệ độc lập, tự do và xây dựng đất nước"
  ],
  "40:2": [
    "vận mệnh quốc gia, dân tộc",
    "các đại diện do họ lựa chọn, bầu ra"
  ],
  "41:0": [
    "ủy quyền của nhân dân",
    "bãi miễn đại biểu",
    "công cụ quyền lực của nhân dân"
  ],
  "41:1": [
    "vị thế của nhân dân đối với quyền lực nhà nước",
    "quyền và nghĩa vụ của người dân",
    "năng lực thực hiện quyền dân chủ"
  ],
  "41:2": [
    "lợi ích và nguyện vọng của nhân dân",
    "cần kiệm liêm chính",
    "việc có hại cho dân thì tránh"
  ],
  "41:3": [
    "vui sau thiên hạ",
    "trọng dụng hiền tài"
  ],
  "42:0": [
    "bị án tù chính trị",
    "cải cách nền pháp lý",
    "tự do báo chí và ngôn luận",
    "tự do lập hội và hội họp"
  ],
  "42:1": [
    "cư trú ở nước ngoài và xuất dương",
    "trường kỹ thuật và chuyên nghiệp",
    "thay chế độ ra sắc lệnh bằng chế độ ra đạo luật",
    "Nghị viện Pháp"
  ],
  "42:2": [
    "phổ thông đầu phiếu",
    "bỏ phiếu kín thành công",
    "Chủ tịch Chính phủ liên hiệp đầu tiên"
  ],
  "43:0": [
    "Hiến pháp và pháp luật",
    "đưa pháp luật vào cuộc sống",
    "giám sát việc thực thi",
    "tôn trọng và tuân thủ pháp luật"
  ],
  "43:1": [
    "đầy đủ các quyền con người",
    "chăm lo lợi ích của mọi người",
    "hình ảnh tù binh Pháp"
  ],
  "44:0": [
    "giữ vững bản chất Nhà nước",
    "hoạt động có hiệu quả",
    "thoái hóa, biến chất"
  ],
  "44:1": [
    "kiểm tra, giám sát của cấp ủy",
    "phân công, phân nhiệm giữa các cơ quan nhà nước",
    "dựa vào nhân dân để kiểm soát",
    "từ trên xuống và từ dưới lên"
  ],
  "44:2": [
    "vơ vét tiền của, lợi lộc",
    "giặc nội xâm",
    "gây mất đoàn kết",
    "Chủ nghĩa cá nhân là căn bệnh mẹ"
  ],
  "45:0": [
    "quyền làm chủ của nhân dân",
    "kiểm tra thường xuyên",
    "giáo dục, cảm hóa làm chủ yếu"
  ],
  "45:1": [
    "trách nhiệm nêu gương càng lớn",
    "sức mạnh của chủ nghĩa yêu nước"
  ],
  "45:2": [
    "quyền con người, quyền công dân",
    "phân công, phối hợp và kiểm soát quyền lực",
    "xây dựng đội ngũ cán bộ, công chức",
    "hách dịch, cửa quyền"
  ],
  "45:3": [
    "đổi mới phương thức lãnh đạo",
    "vai trò, trách nhiệm của Đảng",
    "yếu tố quyết định thành công xây dựng Nhà nước"
  ],

  "49:0": [
    "quyết định thành bại của cách mạng",
    "chính sách và phương pháp tập hợp",
    "không thay đổi chủ trương đại đoàn kết"
  ],
  "49:1": [
    "nhiệm vụ hàng đầu",
    "yêu cầu khách quan của quần chúng",
    "vì độc lập, tự do, hạnh phúc"
  ],
  "50:0": [
    "tất cả người Việt Nam yêu nước",
    "tập hợp đông đảo quần chúng",
    "quan hệ giai cấp và dân tộc"
  ],
  "50:1": [
    "Công nhân, nông dân và trí thức",
    "khối đoàn kết càng mở rộng",
    "Đoàn kết trong Đảng"
  ],
  "50:2": [
    "lợi ích khác biệt chính đáng",
    "truyền thống yêu nước, nhân nghĩa, đoàn kết",
    "lòng khoan dung, độ lượng",
    "niềm tin vào nhân dân"
  ],
  "50:3": [
    "Mười chính sách lớn của Việt Minh",
    "ruộng đất, lao động, giáo dục, kinh tế, đối ngoại",
    "tập hợp rộng rãi nhân dân bằng lợi ích chung"
  ],
  "51:0": [
    "Khối đại đoàn kết toàn dân tộc",
    "Mặt trận dân tộc thống nhất",
    "lực lượng to lớn, có sức mạnh"
  ],
  "51:1": [
    "Hội phản đế đồng minh năm 1930",
    "Phản đế liên minh năm 1935",
    "Phản đế năm 1936",
    "Dân chủ Đông Dương năm 1938",
    "Phản đế Đông Dương năm 1939"
  ],
  "51:2": [
    "Việt Minh năm 1941",
    "Mặt trận Liên Việt năm 1951",
    "năm 1955 và 1976"
  ],
  "51:3": [
    "liên minh công nhân, nông dân, trí thức",
    "vừa là thành viên, vừa là lực lượng lãnh đạo Mặt trận",
    "vạch đường lối và phương pháp phù hợp"
  ],
  "51:4": [
    "hiệp thương dân chủ",
    "đảng phái, dân tộc, tôn giáo",
    "lợi ích chung của dân tộc"
  ],
  "51:5": [
    "giúp đỡ nhau cùng tiến bộ",
    "lấy cái chung hạn chế cái riêng",
    "phê bình cái sai trên lập trường thân ái, vì nước, vì dân"
  ],
  "52:0": [
    "vận động quần chúng",
    "động lực phát triển kinh tế, xã hội và văn hóa",
    "giáo dục, tuyên truyền, hướng dẫn"
  ],
  "52:1": [
    "từng giai cấp, dân tộc, vùng miền",
    "tập hợp, giáo dục, rèn luyện",
    "bảo vệ quyền, lợi ích của mình"
  ],
  "52:2": [
    "trong Mặt trận dân tộc thống nhất",
    "khối đại đoàn kết càng mạnh mẽ, bền vững",
    "sợi dây gắn kết Đảng với nhân dân"
  ],
  "53:0": [
    "yếu tố vật chất và tinh thần",
    "sức mạnh phong trào cách mạng thế giới",
    "kết hợp sức mạnh dân tộc với sức mạnh thời đại"
  ],
  "53:1": [
    "hòa bình, độc lập dân tộc và chủ nghĩa xã hội",
    "chủ nghĩa quốc tế vô sản",
    "củng cố đoàn kết các lực lượng cách mạng thế giới"
  ],
  "53:2": [
    "chủ nghĩa sôvanh",
    "chủ nghĩa quốc tế vô sản"
  ],
  "54:0": [
    "cộng sản và công nhân quốc tế",
    "phong trào giải phóng dân tộc",
    "phong trào hòa bình, dân chủ",
    "phong trào phản chiến của nhân dân các nước"
  ],
  "54:1": [
    "thắng lợi của chủ nghĩa cộng sản",
    "giữa các dân tộc thuộc địa",
    "cách mạng vô sản chính quốc"
  ],
  "54:2": [
    "hòa bình, dân chủ, tự do và công lý",
    "khơi gợi lương tri thế giới",
    "Phong trào phản chiến của nhân dân các nước"
  ],
  "55:0": [
    "vấn đề có tính nguyên tắc",
    "Mặt trận Việt Nam – Lào – Campuchia",
    "Mặt trận nhân dân Á - Phi",
    "Mặt trận nhân dân thế giới"
  ],
  "55:1": [
    "nhân dân chính quốc và thuộc địa",
    "giúp Lào và Campuchia thành lập mặt trận yêu nước",
    "quyền tự quyết của mỗi dân tộc"
  ],
  "55:2": [
    "châu Á, châu Phi giành độc lập",
    "Hội Liên hiệp thuộc địa tại Pháp",
    "Hội Liên hiệp các dân tộc bị áp bức tại Trung Quốc"
  ],
  "55:3": [
    "lực lượng đồng minh chống phát xít",
    "nâng cao vị thế Việt Nam",
    "các nước xã hội chủ nghĩa và bạn bè quốc tế"
  ],
  "56:0": [
    "thống nhất mục tiêu và lợi ích",
    "có lý, có tình",
    "các lực lượng tiến bộ trên thế giới"
  ],
  "56:1": [
    "độc lập, tự chủ",
    "giúp đỡ của các lực lượng quốc tế",
    "tăng thêm nội lực"
  ],
  "57:0": [
    "hoạch định đường lối của Đảng",
    "dưới sự lãnh đạo của Đảng",
    "với đoàn kết quốc tế",
    "65 năm nghĩa tình Việt Nam – Cuba năm 2025"
  ],
  "57:1": [
    "Đẩy mạnh tuyên truyền",
    "quản lý của Nhà nước",
    "quan hệ lợi ích giữa các giai cấp, tầng lớp",
    "quan hệ mật thiết giữa nhân dân với Đảng, Nhà nước",
    "phá hoại, chia rẽ khối đại đoàn kết"
  ],
  "57:2": [
    "dân giàu, nước mạnh, dân chủ, công bằng, văn minh",
    "hòa bình, độc lập, phát triển",
    "tự lực tự cường",
    "làm hạt nhân đoàn kết"
  ],

  "61:0": [
    "theo nghĩa rộng",
    "theo phương thức sử dụng công cụ sinh hoạt",
    "theo nghĩa hẹp",
    "theo nghĩa hẹp hơn"
  ],
  "61:1": [
    "mọi phương thức sinh hoạt",
    "đòi hỏi của sự sinh tồn",
    "phương thức sử dụng các kết quả đó"
  ],
  "62:0": [
    "giải phóng chính trị",
    "mở đường cho văn hóa phát triển",
    "phục vụ nhiệm vụ chính trị"
  ],
  "62:1": [
    "kiến trúc thượng tầng",
    "tác động tích cực trở lại kinh tế"
  ],
  "62:2": [
    "Cách mạng giải phóng dân tộc",
    "giải phóng xã hội",
    "văn hóa phát triển"
  ],
  "63:0": [
    "tự tôn dân tộc",
    "lễ hội, truyền thống",
    "xây dựng và bảo vệ Tổ quốc"
  ],
  "63:1": [
    "chắt lọc tinh hoa văn hóa nhân loại",
    "hợp với tinh thần dân chủ",
    "văn hóa dân tộc làm gốc"
  ],
  "64:0": [
    "toàn bộ tiến trình cách mạng",
    "vật chất và tinh thần",
    "văn hóa đạo đức"
  ],
  "64:1": [
    "một nội dung quan trọng",
    "rất phong phú",
    "đấu tranh trên lĩnh vực văn hóa"
  ],
  "64:2": [
    "phục vụ",
    "tư tưởng, khát vọng của nhân dân"
  ],
  "64:3": [
    "trước Cách mạng tháng Tám",
    "trong kháng chiến chống thực dân Pháp",
    "thời kỳ xây dựng chủ nghĩa xã hội"
  ],
  "65:0": [
    "gia đình, anh em, họ hàng, bè bạn",
    "đồng bào cả nước",
    "cả loài người",
    "cấu trúc kinh tế, xã hội cụ thể"
  ],
  "65:1": [
    "vừa là mục tiêu, vừa là động lực",
    "giải phóng dân tộc",
    "chế độ dân chủ nhân dân",
    "tiến dần lên chủ nghĩa xã hội"
  ],
  "65:2": [
    "giành lại độc lập cho dân tộc",
    "giai cấp này đối với giai cấp khác",
    "bất bình đẳng xã hội"
  ],
  "65:3": [
    "mọi người là chủ, văn minh, tiến bộ",
    "điều kiện xã hội làm tha hóa con người"
  ],
  "65:4": [
    "kết hợp chặt chẽ với nhau",
    "một phần giải phóng xã hội và giải phóng con người",
    "mở đường cho giải phóng xã hội, giải phóng giai cấp và giải phóng con người"
  ],
  "65:5": [
    "vốn quý nhất",
    "động lực quyết định thành công",
    "sự nghiệp của quần chúng nhân dân",
    "sức mạnh đoàn kết của nhân dân"
  ],
  "66:0": [
    "vừa cấp bách vừa lâu dài",
    "ý nghĩa chiến lược",
    "xây dựng con người xã hội chủ nghĩa"
  ],
  "66:1": [
    "tinh thần làm chủ xã hội chủ nghĩa",
    "hăng hái bảo vệ Tổ quốc",
    "tinh thần quốc tế trong sáng",
    "phong cách quần chúng"
  ],
  "66:2": [
    "tự rèn luyện, tu dưỡng",
    "xây dựng cơ chế, tính khoa học"
  ],
  "67:0": [
    "đúng đắn vai trò của văn hóa",
    "công nghiệp hóa, hiện đại hóa và hội nhập quốc tế"
  ],

  "71:0": [
    "tiêu chuẩn hàng đầu của người cách mạng",
    "quyết định thành bại công việc",
    "vững vàng trước thử thách"
  ],
  "71:1": [
    "lấy hiệu quả thực tế làm thước đo",
    "Đạo đức là tiêu chuẩn cho mục đích, hành động",
    "tài năng là phương tiện thực hiện"
  ],
  "71:2": [
    "rèn luyện đạo đức",
    "tri thức",
    "thể chất",
    "thẩm mỹ"
  ],
  "72:0": [
    "chi phối các phẩm chất khác",
    "trung với vua, hiếu với cha mẹ",
    "đạo đức mới trung với nước, hiếu với dân"
  ],
  "72:1": [
    "suốt đời phấn đấu cho Đảng, cho cách mạng",
    "kính trọng dân, lấy dân làm gốc"
  ],
  "73:0": [
    "siêng năng, chăm chỉ",
    "không lãng phí, không xa xỉ"
  ],
  "73:1": [
    "không tham lam",
    "thẳng thắn, trung thực, thật thà"
  ],
  "73:2": [
    "công tâm, công bằng",
    "có quan hệ chặt chẽ",
    "làm kiểu mẫu cho dân"
  ],
  "73:3": [
    "Trong Di chúc",
    "không tổ chức phúng điếu linh đình",
    "tiền bạc của nhân dân"
  ],
  "74:0": [
    "nhân ái sâu sắc, rộng rãi",
    "lập trường giai cấp công nhân",
    "yêu đất nước"
  ],
  "74:1": [
    "Tháng 6/1947",
    "Ngày thương binh",
    "người có công với nước"
  ],
  "74:2": [
    "nhân dân thế giới",
    "biệt lập, bá quyền",
    "đoàn kết, hợp tác quốc tế",
    "tinh thần quốc tế trong sáng"
  ],
  "75:0": [
    "Nói đi đôi với làm, nêu gương",
    "thống nhất giữa lý luận và thực tiễn",
    "phương pháp luận trong cuộc sống"
  ],
  "75:1": [
    "gương mẫu trong lời nói và việc làm",
    "chú trọng đạo làm gương",
    "hành vi đạo đức hằng ngày"
  ],
  "76:0": [
    "chuẩn mực đạo đức mới",
    "suy thoái đạo đức",
    "Xây đi đôi với chống"
  ],
  "76:1": [
    "ý thức đạo đức lành mạnh",
    "tự giác nhận thức trách nhiệm đạo đức",
    "lứa tuổi, ngành nghề, giai cấp"
  ],
  "76:2": [
    "tập tục lạc hậu",
    "loại trừ chủ nghĩa cá nhân",
    "tính tổ chức và tính kỷ luật"
  ],
  "77:0": [
    "tự giác tu dưỡng đạo đức của mỗi người",
    "hạnh phúc nhân dân",
    "thường xuyên được giáo dục và tự giáo dục"
  ],
  "77:1": [
    "ngàn cân treo sợi tóc",
    "khiêm tốn tự phê bình",
    "tự rèn luyện và nêu gương"
  ],
  "77:2": [
    "tôn trọng lợi ích chung",
    "tự giác tu dưỡng lâu dài",
    "công nghiệp hóa, hiện đại hóa và hội nhập quốc tế"
  ]

};
export function visualThresholds(id:string,part:Part):number[]{const text=norm(part.text),a=visualAnchors[id.replace(/^SP1037:/,'')];return part.visual.map((_,i)=>{const key=id.startsWith('SP1007:')?[part.visual[i]?.[0],part.visual[i]?.[1]].filter(Boolean).sort((x,y)=>y.length-x.length).find(x=>text.includes(norm(x))):a?.[i];const at=key?text.indexOf(norm(key)):-1;return at<0?Array.from(text).length:Array.from(text.slice(0,at+norm(key!).length)).length})}
