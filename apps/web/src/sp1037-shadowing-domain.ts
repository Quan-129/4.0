// SP1037: Days 11.1–11.2. Sources: lecture slides 8–77; CĐR 15/01/2026.
export const days=["Khái niệm và phương pháp nghiên cứu","Cơ sở hình thành tư tưởng","Quá trình hình thành và phát triển","Độc lập dân tộc","Chủ nghĩa xã hội","Đảng Cộng sản Việt Nam","Nhà nước của dân, do dân, vì dân","Đại đoàn kết và đoàn kết quốc tế","Văn hóa và con người","Đạo đức và vận dụng"];
export type Part={title:string,text:string,visual:string[][],sourceSlides:number[],visualType:'compare'|'flow'|'timeline'|'tree',flow?:boolean};
export type Cluster={id:number,day:number,title:string,parts:Part[],reviewOf?:number};
export const clusters:Cluster[]=[
  {
    "id": 1,
    "day": 111,
    "title": "Khái niệm tư tưởng Hồ Chí Minh",
    "parts": [
      {
        "title": "Bản chất và phạm vi",
        "text": "Tư tưởng Hồ Chí Minh là một hệ thống quan điểm toàn diện và sâu sắc về những vấn đề cơ bản của cách mạng Việt Nam.",
        "visual": [
          [
            "Hệ thống quan điểm",
            "Toàn diện và sâu sắc"
          ],
          [
            "Phạm vi",
            "Những vấn đề cơ bản của cách mạng Việt Nam"
          ]
        ],
        "sourceSlides": [
          8
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Ba nguồn lý luận",
        "text": "Đó là kết quả vận dụng và phát triển sáng tạo chủ nghĩa Mác - Lênin vào điều kiện cụ thể của nước ta, kế thừa và phát triển truyền thống tốt đẹp của dân tộc, tiếp thu tinh hoa văn hóa nhân loại.",
        "visual": [
          [
            "Mác - Lênin",
            "Vận dụng, phát triển sáng tạo"
          ],
          [
            "Truyền thống dân tộc",
            "Kế thừa, phát triển"
          ],
          [
            "Tinh hoa nhân loại",
            "Tiếp thu"
          ]
        ],
        "sourceSlides": [
          8
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Giá trị",
        "text": "Tư tưởng Hồ Chí Minh là tài sản tinh thần vô cùng to lớn và quý giá của Đảng và dân tộc ta, mãi mãi soi đường cho sự nghiệp cách mạng của nhân dân ta giành thắng lợi.",
        "visual": [
          [
            "Tài sản tinh thần",
            "Đảng và dân tộc"
          ],
          [
            "Giá trị chỉ đường",
            "Sự nghiệp cách mạng"
          ]
        ],
        "sourceSlides": [
          8
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 2,
    "day": 111,
    "title": "Nhận thức và ghi nhận",
    "parts": [
      {
        "title": "Ghi nhận quốc tế",
        "text": "Năm 1987, UNESCO ra nghị quyết ghi nhận năm 1990 là dịp kỷ niệm 100 năm ngày sinh Chủ tịch Hồ Chí Minh, anh hùng giải phóng dân tộc và nhà văn hóa kiệt xuất của Việt Nam.",
        "visual": [
          [
            "1987",
            "Nghị quyết UNESCO"
          ],
          [
            "1990",
            "Kỷ niệm 100 năm ngày sinh"
          ]
        ],
        "sourceSlides": [
          12
        ],
        "visualType": "timeline",
        "flow": true
      },
      {
        "title": "Đại hội VII",
        "text": "Đại hội VII năm 1991 khẳng định Đảng lấy chủ nghĩa Mác - Lênin và tư tưởng Hồ Chí Minh làm nền tảng tư tưởng, kim chỉ nam cho hành động. Đây là cột mốc nhận thức của Đảng.",
        "visual": [
          [
            "1991",
            "Đại hội VII"
          ],
          [
            "Mác - Lênin + TTHCM",
            "Nền tảng tư tưởng, kim chỉ nam"
          ]
        ],
        "sourceSlides": [
          10,
          11
        ],
        "visualType": "timeline",
        "flow": true
      }
    ]
  },
  {
    "id": 3,
    "day": 111,
    "title": "Đối tượng và phương pháp luận",
    "parts": [
      {
        "title": "Hai đối tượng",
        "text": "Môn học nghiên cứu toàn bộ quan điểm của Hồ Chí Minh thể hiện trong di sản của Người và quá trình hệ thống quan điểm ấy vận động trong thực tiễn.",
        "visual": [
          [
            "Di sản",
            "Hệ thống quan điểm"
          ],
          [
            "Thực tiễn",
            "Quá trình vận động của quan điểm"
          ]
        ],
        "sourceSlides": [
          14
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Cơ sở và mục tiêu",
        "text": "Phương pháp luận dựa trên chủ nghĩa duy vật biện chứng và duy vật lịch sử của Mác - Lênin. Giải phóng con người là thước đo hiệu quả tư duy và hoạt động cách mạng.",
        "visual": [
          [
            "Duy vật biện chứng + duy vật lịch sử",
            "Cơ sở phương pháp luận"
          ],
          [
            "Giải phóng con người",
            "Mục tiêu, thước đo"
          ]
        ],
        "sourceSlides": [
          16,
          18
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Hai nguyên tắc thống nhất",
        "text": "Thống nhất tính đảng và tính khoa học: giữ lập trường giai cấp công nhân, quan điểm Mác - Lênin và đường lối của Đảng, đồng thời bảo đảm khách quan. Thống nhất lý luận và thực tiễn: đưa lý luận vào công việc thực tế.",
        "visual": [
          [
            "Đảng - khoa học",
            "Lập trường + khách quan"
          ],
          [
            "Lý luận - thực tiễn",
            "Vận dụng vào thực tế"
          ]
        ],
        "sourceSlides": [
          17,
          19
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Ba quan điểm nghiên cứu",
        "text": "Lịch sử - cụ thể: xét đúng hoàn cảnh. Toàn diện và hệ thống: xét mối liên hệ quanh hạt nhân độc lập, tự do, dân chủ và chủ nghĩa xã hội. Kế thừa và phát triển: đổi mới để thích nghi.",
        "visual": [
          [
            "Lịch sử - cụ thể",
            "Hoàn cảnh"
          ],
          [
            "Toàn diện - hệ thống",
            "Mối liên hệ"
          ],
          [
            "Kế thừa - phát triển",
            "Đổi mới"
          ]
        ],
        "sourceSlides": [
          20,
          22,
          24,
          25
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 4,
    "day": 111,
    "title": "Phương pháp và ý nghĩa học tập",
    "parts": [
      {
        "title": "Ba nhóm phương pháp",
        "text": "Phương pháp lôgíc và lịch sử; phân tích văn bản kết hợp nghiên cứu hoạt động thực tiễn của Hồ Chí Minh; phương pháp chuyên ngành, liên ngành.",
        "visual": [
          [
            "Lôgíc và lịch sử",
            "Trình tự và bản chất"
          ],
          [
            "Văn bản và thực tiễn",
            "Kết hợp hai nguồn"
          ],
          [
            "Chuyên ngành, liên ngành",
            "Góc nhìn nghiên cứu"
          ]
        ],
        "sourceSlides": [
          26
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Ba ý nghĩa học tập",
        "text": "Học môn này giúp nâng cao năng lực tư duy lý luận; giáo dục và thực hành đạo đức cách mạng, củng cố niềm tin khoa học, trau dồi tình cảm cách mạng, bồi dưỡng lòng yêu nước; rèn luyện phương pháp và phong cách công tác.",
        "visual": [
          [
            "Tư duy",
            "Năng lực lý luận"
          ],
          [
            "Đạo đức",
            "Niềm tin, tình cảm, lòng yêu nước"
          ],
          [
            "Phong cách",
            "Phương pháp công tác"
          ]
        ],
        "sourceSlides": [
          28
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },

  {
    "id": 5,
    "day": 112,
    "reviewOf": 111,
    "title": "Ôn Ngày 11.1 (+1 ngày)",
    "parts": [
      {
        "title": "Khái niệm và vị trí",
        "text": "Tư tưởng Hồ Chí Minh là hệ thống quan điểm toàn diện, sâu sắc về những vấn đề cơ bản của cách mạng Việt Nam. Đại hội VII năm 1991 khẳng định chủ nghĩa Mác - Lênin và tư tưởng Hồ Chí Minh là nền tảng tư tưởng, kim chỉ nam cho hành động của Đảng.",
        "visual": [
          [
            "Khái niệm",
            "Hệ thống quan điểm"
          ],
          [
            "1991",
            "Đại hội VII"
          ]
        ],
        "sourceSlides": [
          8,
          11
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Phương pháp nghiên cứu",
        "text": "Hai đối tượng: hệ thống quan điểm và quá trình vận động trong thực tiễn. Phương pháp luận: thống nhất tính đảng và khoa học, lý luận và thực tiễn; lịch sử - cụ thể, toàn diện - hệ thống, kế thừa và phát triển.",
        "visual": [
          [
            "Hai đối tượng",
            "Quan điểm và thực tiễn"
          ],
          [
            "Năm nguyên tắc",
            "2 thống nhất + 3 quan điểm"
          ]
        ],
        "sourceSlides": [
          14,
          17,
          19,
          20,
          22,
          25
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 6,
    "day": 112,
    "title": "Cơ sở thực tiễn Việt Nam",
    "parts": [
      {
        "title": "Từ xâm lược đến khai thác thuộc địa",
        "text": "Năm 1858, Pháp xâm lược Việt Nam. Sau Hiệp ước Pa-tơ-nốt năm 1884, Pháp thiết lập sự thống trị trên toàn cõi Việt Nam. Phong trào Cần Vương năm 1885 thất bại, cho thấy hệ tư tưởng phong kiến đã lỗi thời.",
        "visual": [
          [
            "1858",
            "Pháp xâm lược"
          ],
          [
            "1884",
            "Hiệp ước Pa-tơ-nốt"
          ],
          [
            "1885",
            "Phong trào Cần Vương"
          ],
          [
            "Sau bình định",
            "Khai thác thuộc địa"
          ]
        ],
        "sourceSlides": [
          34,
          35,
          36
        ],
        "visualType": "timeline",
        "flow": true
      },
      {
        "title": "Biến đổi xã hội và mâu thuẫn",
        "text": "Nông dân chiếm 95% dân số theo slide; địa chủ được củng cố; xuất hiện công nhân, tư sản, tiểu tư sản. Ba mâu thuẫn: dân tộc Việt Nam với thực dân Pháp, nông dân với địa chủ phong kiến, tư sản với vô sản.",
        "visual": [
          [
            "Nông dân ↔ địa chủ",
            "Mâu thuẫn giai cấp"
          ],
          [
            "Tư sản ↔ vô sản",
            "Mâu thuẫn giai cấp"
          ],
          [
            "Dân tộc Việt Nam ↔ thực dân Pháp",
            "Mâu thuẫn dân tộc"
          ]
        ],
        "sourceSlides": [
          37,
          38
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Khủng hoảng đường lối",
        "text": "Cách mạng dân chủ tư sản Trung Quốc và Duy Tân Nhật Bản ảnh hưởng đến phong trào yêu nước Việt Nam. Khuynh hướng dân chủ tư sản thất bại vì giai cấp tư sản còn non yếu và chưa có đường lối, chiến lược đúng đắn.",
        "visual": [
          [
            "Ảnh hưởng từ Trung Quốc, Nhật Bản",
            "Khuynh hướng dân chủ tư sản"
          ],
          [
            "Tư sản non yếu + thiếu đường lối đúng",
            "Thất bại"
          ],
          [
            "Yêu cầu lịch sử",
            "Tìm con đường cứu nước mới"
          ]
        ],
        "sourceSlides": [
          39,
          40
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Điều kiện hình thành đường lối mới",
        "text": "Công nhân phát triển thành giai cấp, đấu tranh từ thô sơ đến đình công, bãi công. Hồ Chí Minh truyền bá chủ nghĩa Mác - Lênin vào phong trào công nhân và yêu nước, chuẩn bị thành lập Đảng, góp phần chấm dứt khủng hoảng đường lối.",
        "visual": [
          [
            "Phong trào công nhân + yêu nước",
            "Điều kiện tiếp nhận lý luận"
          ],
          [
            "Truyền bá Mác - Lênin",
            "Chuẩn bị thành lập Đảng"
          ],
          [
            "Đường lối mới",
            "Chấm dứt khủng hoảng"
          ]
        ],
        "sourceSlides": [
          41,
          42,
          43,
          44
        ],
        "visualType": "flow",
        "flow": true
      }
    ]
  },
  {
    "id": 7,
    "day": 112,
    "title": "Cơ sở thực tiễn thế giới",
    "parts": [
      {
        "title": "Ba mâu thuẫn quốc tế",
        "text": "Chủ nghĩa tư bản chuyển sang giai đoạn đế quốc. Ba mâu thuẫn chủ yếu: tư sản với vô sản trong các nước tư bản, giữa các nước đế quốc, giữa các dân tộc thuộc địa với chủ nghĩa đế quốc.",
        "visual": [
          [
            "Tư sản ↔ vô sản",
            "Trong nước tư bản"
          ],
          [
            "Đế quốc ↔ đế quốc",
            "Giữa các nước"
          ],
          [
            "Thuộc địa ↔ đế quốc",
            "Giải phóng dân tộc"
          ]
        ],
        "sourceSlides": [
          45,
          46
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Bước ngoặt thời đại",
        "text": "Cách mạng Tháng Mười Nga năm 1917 là thắng lợi đầu tiên của chủ nghĩa Mác - Lênin. Tháng 3/1919, Quốc tế Cộng sản ra đời. Nhà nước Xô viết, xây dựng chủ nghĩa xã hội ở Liên Xô và các phong trào cách mạng thế giới ảnh hưởng sâu sắc đến Hồ Chí Minh.",
        "visual": [
          [
            "1917",
            "Cách mạng Tháng Mười"
          ],
          [
            "3/1919",
            "Quốc tế III"
          ],
          [
            "Thực tiễn thế giới",
            "Nhà nước Xô viết, CNXH, các phong trào cách mạng"
          ]
        ],
        "sourceSlides": [
          47,
          48,
          49,
          50
        ],
        "visualType": "timeline",
        "flow": true
      }
    ]
  },
  {
    "id": 8,
    "day": 112,
    "title": "Truyền thống dân tộc",
    "parts": [
      {
        "title": "Động lực ban đầu",
        "text": "Chủ nghĩa yêu nước Việt Nam là tổng hòa tri thức, tình cảm và ý chí, tạo động lực dựng nước, giữ nước. Chính chủ nghĩa yêu nước ban đầu đã đưa Hồ Chí Minh tin theo Lênin và Quốc tế III.",
        "visual": [
          [
            "Tri thức + tình cảm + ý chí",
            "Chủ nghĩa yêu nước"
          ],
          [
            "Động lực ban đầu",
            "Đến với Lênin và Quốc tế III"
          ]
        ],
        "sourceSlides": [
          51,
          52
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Kế thừa và phát triển",
        "text": "Hồ Chí Minh kế thừa yêu nước gắn với yêu dân, đoàn kết, nhân ái, khoan dung, hòa hiếu, cần cù, dũng cảm, sáng tạo và tự hào lịch sử, văn hóa. Con người là vốn quý nhất; đoàn kết dân tộc gắn với quốc tế; văn hóa là động lực và mục tiêu cách mạng.",
        "visual": [
          [
            "Yêu nước, yêu dân",
            "Con người là vốn quý nhất"
          ],
          [
            "Đoàn kết, nhân ái",
            "Đoàn kết dân tộc và quốc tế"
          ],
          [
            "Truyền thống văn hóa",
            "Động lực và mục tiêu"
          ]
        ],
        "sourceSlides": [
          53,
          54,
          55,
          56
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 9,
    "day": 112,
    "title": "Tinh hoa nhân loại và Mác - Lênin",
    "parts": [
      {
        "title": "Phương Đông",
        "text": "Nho giáo: học những điều hay, không tiếp thu máy móc. Phật giáo: vị tha, yêu thương, làm việc thiện, sống hòa đồng. Lão giáo: gắn bó với thiên nhiên, bảo vệ môi trường. Người còn tìm hiểu tư tưởng Găngđi và chủ nghĩa Tam dân của Tôn Trung Sơn.",
        "visual": [
          [
            "Nho giáo",
            "Chọn lọc điều hay"
          ],
          [
            "Phật giáo",
            "Vị tha, làm thiện"
          ],
          [
            "Lão giáo",
            "Hòa đồng thiên nhiên"
          ],
          [
            "Cận hiện đại",
            "Găngđi, Tam dân"
          ]
        ],
        "sourceSlides": [
          57,
          58,
          59,
          60,
          61,
          62
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Phương Tây",
        "text": "Từ thời học ở trường Tiểu học Pháp - bản xứ ở Vinh, Hồ Chí Minh đã quan tâm khẩu hiệu của Cách mạng Pháp: Tự do - Bình đẳng - Bác ái. Tiếp thu tinh hoa văn hóa phải có chọn lọc.",
        "visual": [
          [
            "Cách mạng Pháp",
            "Tự do - Bình đẳng - Bác ái"
          ],
          [
            "Cách tiếp thu",
            "Chọn lọc, phát triển"
          ]
        ],
        "sourceSlides": [
          57,
          58,
          63
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Vai trò quyết định về lý luận",
        "text": "Chủ nghĩa Mác - Lênin là cơ sở lý luận quyết định bước phát triển mới về chất. Hồ Chí Minh vận dụng, bổ sung và phát triển sáng tạo học thuyết, tìm ra con đường cứu nước và trở thành người cộng sản.",
        "visual": [
          [
            "Yêu nước",
            "Động lực ban đầu"
          ],
          [
            "Mác - Lênin",
            "Cơ sở lý luận quyết định"
          ],
          [
            "Vận dụng sáng tạo",
            "Con đường cứu nước"
          ]
        ],
        "sourceSlides": [
          52,
          64,
          65,
          66,
          67,
          68
        ],
        "visualType": "flow",
        "flow": true
      }
    ]
  },
  {
    "id": 10,
    "day": 112,
    "title": "Nhân tố chủ quan và tổng hợp",
    "parts": [
      {
        "title": "Phẩm chất cá nhân",
        "text": "Hồ Chí Minh có lý tưởng cứu dân, cứu nước; tư duy độc lập, tự chủ, sáng tạo, phê phán và đổi mới; tầm nhìn chiến lược; tận trung với nước, tận hiếu với dân.",
        "visual": [
          [
            "Lý tưởng",
            "Cứu dân, cứu nước"
          ],
          [
            "Tư duy",
            "Độc lập, tự chủ, sáng tạo"
          ],
          [
            "Tầm nhìn",
            "Chiến lược"
          ],
          [
            "Phẩm chất",
            "Tận trung, tận hiếu"
          ]
        ],
        "sourceSlides": [
          69,
          70,
          71,
          72
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Tài năng hoạt động và tổng kết",
        "text": "Người khảo sát thực tế, tự học và hoạt động cách mạng; hiểu chủ nghĩa thực dân và tình cảnh thuộc địa. Thực hành sinh ra hiểu biết, hiểu biết tiến lên lý luận, lý luận lãnh đạo thực hành. Tổng kết thực tiễn để bổ sung và phát triển lý luận.",
        "visual": [
          [
            "Thực hành",
            "Khảo sát, hoạt động"
          ],
          [
            "Hiểu biết",
            "Nhận thức thực tiễn"
          ],
          [
            "Lý luận",
            "Khái quát, phát triển"
          ],
          [
            "Thực hành mới",
            "Vận dụng và tổng kết"
          ]
        ],
        "sourceSlides": [
          70,
          73,
          74,
          75,
          76
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Phân biệt ba nhóm cơ sở",
        "text": "Cơ sở thực tiễn gồm Việt Nam và thế giới. Cơ sở lý luận gồm truyền thống dân tộc, tinh hoa nhân loại và chủ nghĩa Mác - Lênin. Nhân tố chủ quan gồm phẩm chất và tài năng hoạt động, tổng kết thực tiễn của Hồ Chí Minh.",
        "visual": [
          [
            "Thực tiễn",
            "Việt Nam + thế giới"
          ],
          [
            "Lý luận",
            "Dân tộc + nhân loại + Mác - Lênin"
          ],
          [
            "Chủ quan",
            "Phẩm chất + tài năng"
          ]
        ],
        "sourceSlides": [
          33,
          44,
          50,
          51,
          57,
          64,
          69,
          73,
          77
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  }

];
export const clustersForDay=(day:number)=>clusters.filter(c=>c.day===day);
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

/** Day-relative review plan; only published review clusters are actionable. */
export const reviewOffsets=[1,3,7] as const;
export const reviewDueDays=(sourceDay:number)=>reviewOffsets.map(offset=>sourceDay+offset);
export const reviewProgressForDay=(day:number,state:(id:number)=>ReturnType<typeof clusterState>)=>segmentProgress(clustersForDay(day).filter(c=>c.reviewOf!==undefined),state);
export const newProgressForDay=(day:number,state:(id:number)=>ReturnType<typeof clusterState>)=>segmentProgress(clustersForDay(day).filter(c=>c.reviewOf===undefined),state);
