// SP1037: Days 11.1–11.10. Sources: lecture slides 8–362; CĐR 15/01/2026.
export const days=["Khái niệm và phương pháp nghiên cứu","Cơ sở hình thành tư tưởng","Quá trình hình thành, phát triển và giá trị","Độc lập dân tộc","Chủ nghĩa xã hội","Đảng Cộng sản Việt Nam","Nhà nước của dân, do dân, vì dân","Đại đoàn kết và đoàn kết quốc tế","Văn hóa và con người","Đạo đức và vận dụng"];
export type Part={title:string,text:string,visual:string[][],sourceSlides:number[],visualType:'compare'|'flow'|'timeline'|'tree',flow?:boolean,stage?:number};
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
  },
  {
    "id": 11,
    "day": 113,
    "reviewOf": 112,
    "title": "Ôn Ngày 11.2 (+1 ngày)",
    "parts": [
      {
        "title": "Ba nhóm cơ sở",
        "text": "Cơ sở thực tiễn gồm Việt Nam và thế giới. Cơ sở lý luận gồm truyền thống dân tộc, tinh hoa văn hóa nhân loại và chủ nghĩa Mác - Lênin. Nhân tố chủ quan gồm phẩm chất và tài năng hoạt động, tổng kết thực tiễn.",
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
          51,
          69,
          77
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Phân biệt vai trò",
        "text": "Chủ nghĩa yêu nước là động lực ban đầu đưa Hồ Chí Minh đến với Lênin và Quốc tế III. Chủ nghĩa Mác - Lênin là cơ sở lý luận quyết định bước phát triển mới về chất.",
        "visual": [
          [
            "Yêu nước",
            "Động lực ban đầu"
          ],
          [
            "Mác - Lênin",
            "Cơ sở lý luận quyết định"
          ]
        ],
        "sourceSlides": [
          52,
          64,
          65,
          68
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 12,
    "day": 113,
    "title": "Giai đoạn 1 — Hình thành chí hướng",
    "parts": [
      {
        "title": "Đến 5/6/1911",
        "text": "Từ ngày 5/6/1911 trở về trước, Hồ Chí Minh hình thành tư tưởng yêu nước và chí hướng tìm con đường cứu nước mới, tiếp thu truyền thống quê hương, gia đình và dân tộc.",
        "visual": [
          [
            "Quê hương, gia đình, dân tộc",
            "Truyền thống tốt đẹp"
          ],
          [
            "Yêu nước",
            "Chí hướng tìm đường mới"
          ]
        ],
        "sourceSlides": [
          79,
          80,
          81
        ],
        "visualType": "flow",
        "flow": true,
        "stage": 1
      },
      {
        "title": "Tự tìm con đường mới",
        "text": "Năm 1908, Người tham gia phong trào chống thuế ở Trung Kỳ; năm 1910 dạy học ở trường Dục Thanh. Người khâm phục tinh thần yêu nước của các bậc tiền bối nhưng không tán thành khuynh hướng cứu nước của họ.",
        "visual": [
          [
            "1908",
            "Chống thuế ở Trung Kỳ"
          ],
          [
            "1910",
            "Trường Dục Thanh"
          ],
          [
            "Nhận thức",
            "Phê phán phương pháp cứu nước cũ"
          ]
        ],
        "sourceSlides": [
          82,
          83
        ],
        "visualType": "timeline",
        "flow": true,
        "stage": 1
      }
    ]
  },
  {
    "id": 13,
    "day": 113,
    "title": "Giai đoạn 2 — Tìm ra con đường cứu nước",
    "parts": [
      {
        "title": "6/6/1911–30/12/1920",
        "text": "Từ 6/6/1911 đến 30/12/1920, Người hình thành tư tưởng giải phóng dân tộc theo con đường cách mạng vô sản. Qua thực tiễn nhiều nước, Người nhận rõ bản chất chủ nghĩa thực dân và sự đồng cảnh của nhân dân lao động.",
        "visual": [
          [
            "1911–1917",
            "Khảo sát nhiều nước"
          ],
          [
            "Nhận thức mới",
            "Nhân dân lao động bị bóc lột có thể là bạn của nhau"
          ]
        ],
        "sourceSlides": [
          79,
          84,
          85
        ],
        "visualType": "flow",
        "flow": true,
        "stage": 2
      },
      {
        "title": "1917–1919: quyền tự do, dân chủ",
        "text": "Năm 1917, Người trở lại Pháp; năm 1919 gia nhập Đảng Xã hội Pháp. Ngày 18/6/1919, Nguyễn Ái Quốc gửi Yêu sách của nhân dân An Nam đến Hội nghị Vécxây, đòi quyền tự do, dân chủ.",
        "visual": [
          [
            "1917",
            "Trở lại Pháp"
          ],
          [
            "1919",
            "Đảng Xã hội Pháp"
          ],
          [
            "18/6/1919",
            "Yêu sách của nhân dân An Nam"
          ]
        ],
        "sourceSlides": [
          86,
          87
        ],
        "visualType": "timeline",
        "flow": true,
        "stage": 2
      },
      {
        "title": "1920: bước ngoặt",
        "text": "Năm 1920, nghiên cứu Luận cương của Lênin về vấn đề dân tộc và thuộc địa, Người tìm thấy con đường cách mạng vô sản; tán thành Quốc tế Cộng sản và tham gia sáng lập Đảng Cộng sản Pháp.",
        "visual": [
          [
            "Luận cương Lênin",
            "Tìm thấy con đường cứu nước"
          ],
          [
            "Bước ngoặt",
            "Yêu nước kết hợp lập trường vô sản"
          ],
          [
            "Quốc tế III",
            "Tham gia sáng lập Đảng Cộng sản Pháp"
          ]
        ],
        "sourceSlides": [
          88,
          89
        ],
        "visualType": "flow",
        "flow": true,
        "stage": 2
      }
    ]
  },
  {
    "id": 14,
    "day": 113,
    "title": "Giai đoạn 3 — Hình thành cơ bản đường lối",
    "parts": [
      {
        "title": "31/12/1920–3/2/1930",
        "text": "Từ 31/12/1920 đến 3/2/1930, Người hình thành những nội dung cơ bản tư tưởng về cách mạng Việt Nam; truyền bá chủ nghĩa Mác - Lênin, sáng lập Hội Việt Nam Cách mạng Thanh niên, chuẩn bị thành lập Đảng lấy Mác - Lênin làm cốt.",
        "visual": [
          [
            "Lý luận",
            "Truyền bá Mác - Lênin"
          ],
          [
            "Chính trị, tổ chức",
            "Hội Việt Nam Cách mạng Thanh niên"
          ],
          [
            "Đích đến",
            "Thành lập Đảng"
          ]
        ],
        "sourceSlides": [
          79,
          90,
          91,
          92
        ],
        "visualType": "flow",
        "flow": true,
        "stage": 3
      },
      {
        "title": "Cương lĩnh đầu tiên",
        "text": "Năm 1930, Người chủ trì Hội nghị thành lập Đảng, thông qua Chánh cương vắn tắt, Sách lược vắn tắt, Điều lệ tóm tắt và Chương trình tóm tắt.",
        "visual": [
          [
            "Hội nghị thành lập Đảng",
            "Năm 1930"
          ],
          [
            "Văn kiện",
            "Chánh cương, Sách lược, Điều lệ, Chương trình"
          ]
        ],
        "sourceSlides": [
          93
        ],
        "visualType": "compare",
        "flow": false,
        "stage": 3
      },
      {
        "title": "Nội dung và ý nghĩa",
        "text": "Làm tư sản dân quyền cách mạng và thổ địa cách mạng để đi tới xã hội cộng sản; giương cao độc lập dân tộc và chủ nghĩa xã hội; liên minh công nông là lực lượng cách mạng; cách mạng Việt Nam là bộ phận cách mạng thế giới. Đảng ra đời chấm dứt khủng hoảng đường lối và tổ chức lãnh đạo.",
        "visual": [
          [
            "Mục tiêu",
            "Đi tới xã hội cộng sản"
          ],
          [
            "Lực lượng",
            "Liên minh công nông"
          ],
          [
            "Quan hệ",
            "Cách mạng Việt Nam là bộ phận cách mạng thế giới"
          ],
          [
            "Ý nghĩa",
            "Chấm dứt khủng hoảng đường lối, tổ chức"
          ]
        ],
        "sourceSlides": [
          92,
          94,
          95
        ],
        "visualType": "compare",
        "flow": false,
        "stage": 3
      }
    ]
  },
  {
    "id": 15,
    "day": 113,
    "title": "Giai đoạn 4 và 5 — Thử thách, hoàn thiện",
    "parts": [
      {
        "title": "4/2/1930–28/1/1941",
        "text": "Từ 4/2/1930 đến 28/1/1941, Người vượt qua thử thách, giữ vững đường lối đúng đắn, sáng tạo. Quan điểm giáo điều tả khuynh dẫn tới hiểu lầm; Người bị giam ở Hồng Kông (1931 - 1933), trở lại Liên Xô năm 1934.",
        "visual": [
          [
            "10/1930",
            "Quan điểm tả khuynh, hiểu lầm"
          ],
          [
            "1931–1933",
            "Nhà tù ở Hồng Kông"
          ],
          [
            "1934–1938",
            "Hoạt động và học tập tại Liên Xô"
          ]
        ],
        "sourceSlides": [
          79,
          96,
          97
        ],
        "visualType": "timeline",
        "flow": true,
        "stage": 4
      },
      {
        "title": "Trở về Tổ quốc",
        "text": "Ngày 28/1/1941, Người trở về Tổ quốc. Hội nghị đặt giải phóng dân tộc lên hàng đầu, tạm gác khẩu hiệu cách mạng điền địa, chủ trương lập Mặt trận Việt Minh; hoàn chỉnh thêm một bước chuyển hướng chiến lược.",
        "visual": [
          [
            "28/1/1941",
            "Trở về Tổ quốc"
          ],
          [
            "Ưu tiên",
            "Giải phóng dân tộc"
          ],
          [
            "Chuyển hướng",
            "Tạm gác điền địa, lập Việt Minh"
          ]
        ],
        "sourceSlides": [
          98,
          99
        ],
        "visualType": "flow",
        "flow": true,
        "stage": 4
      },
      {
        "title": "1941–1969: phát triển hoàn thiện",
        "text": "Thời kỳ 1941 - 1969, tư tưởng Hồ Chí Minh và đường lối của Đảng cơ bản thống nhất. Năm 1945 - 1946 vượt qua tình thế hiểm nghèo; 1945 - 1954 kháng chiến chống Pháp; 1954 - 1969 thực hiện hai nhiệm vụ chiến lược.",
        "visual": [
          [
            "1945–1946",
            "Vượt qua tình thế hiểm nghèo"
          ],
          [
            "1945–1954",
            "Kháng chiến chống Pháp"
          ],
          [
            "1954–1969",
            "Hai nhiệm vụ chiến lược"
          ]
        ],
        "sourceSlides": [
          79,
          100,
          101
        ],
        "visualType": "timeline",
        "flow": true,
        "stage": 5
      },
      {
        "title": "Giá trị tiếp nối",
        "text": "Người nêu chân lý: Không có gì quý hơn độc lập, tự do; để lại Di chúc. Từ năm 1975, tư tưởng Hồ Chí Minh tiếp tục được Đảng vận dụng và phát triển trong thực tiễn cách mạng Việt Nam.",
        "visual": [
          [
            "Độc lập, tự do",
            "Chân lý"
          ],
          [
            "Di chúc",
            "Văn kiện lịch sử"
          ],
          [
            "Từ 1975",
            "Tiếp tục vận dụng và phát triển"
          ]
        ],
        "sourceSlides": [
          102
        ],
        "visualType": "flow",
        "flow": true,
        "stage": 5
      }
    ]
  },
  {
    "id": 16,
    "day": 113,
    "title": "Giá trị đối với Việt Nam và nhân loại",
    "parts": [
      {
        "title": "Hai giá trị đối với Việt Nam",
        "text": "Tư tưởng Hồ Chí Minh đưa cách mạng giải phóng dân tộc đến thắng lợi, bắt đầu xây dựng xã hội mới; đồng thời là nền tảng tư tưởng, kim chỉ nam cho cách mạng Việt Nam, soi đường thực hiện dân giàu, nước mạnh, dân chủ, công bằng, văn minh.",
        "visual": [
          [
            "Giá trị 1",
            "Thắng lợi giải phóng dân tộc, xây dựng xã hội mới"
          ],
          [
            "Giá trị 2",
            "Nền tảng tư tưởng, kim chỉ nam"
          ]
        ],
        "sourceSlides": [
          104,
          105,
          106
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Hai giá trị đối với nhân loại",
        "text": "Tư tưởng Hồ Chí Minh góp phần mở ra con đường giải phóng dân tộc gắn với tiến bộ xã hội; đóng góp vào cuộc đấu tranh vì độc lập dân tộc, dân chủ, hòa bình, hợp tác và phát triển.",
        "visual": [
          [
            "Giá trị 1",
            "Giải phóng dân tộc gắn với tiến bộ xã hội"
          ],
          [
            "Giá trị 2",
            "Độc lập, dân chủ, hòa bình, hợp tác, phát triển"
          ]
        ],
        "sourceSlides": [
          107,
          108,
          109
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Nguyên tắc hợp tác quốc tế",
        "text": "Hợp tác quốc tế không chỉ giành độc lập mà còn xóa bỏ nghèo nàn, lạc hậu; giữ vững độc lập chủ quyền, tôn trọng các dân tộc, bình đẳng cùng có lợi; kết hợp sức mạnh nội lực với sức mạnh thời đại.",
        "visual": [
          [
            "Mục tiêu",
            "Độc lập và phát triển"
          ],
          [
            "Nguyên tắc",
            "Chủ quyền, bình đẳng cùng có lợi"
          ],
          [
            "Nguồn lực",
            "Nội lực + sức mạnh thời đại"
          ]
        ],
        "sourceSlides": [
          109,
          110
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Chốt năm giai đoạn",
        "text": "Nhớ năm bước: hình thành chí hướng yêu nước; tìm ra con đường cứu nước; hình thành cơ bản tư tưởng về cách mạng Việt Nam; vượt qua thử thách, giữ vững đường lối; phát triển và hoàn thiện.",
        "visual": [
          [
            "Đến 5/6/1911",
            "Chí hướng"
          ],
          [
            "6/6/1911–30/12/1920",
            "Con đường"
          ],
          [
            "31/12/1920–3/2/1930",
            "Hình thành cơ bản"
          ],
          [
            "4/2/1930–28/1/1941",
            "Vượt thử thách"
          ],
          [
            "1941–1969",
            "Phát triển, hoàn thiện"
          ]
        ],
        "sourceSlides": [
          79,
          80,
          84,
          90,
          96,
          100
        ],
        "visualType": "timeline",
        "flow": true
      }
    ]
  },
  {
    "id": 17,
    "day": 114,
    "reviewOf": 113,
    "title": "Ôn Ngày 11.3 (+1 ngày)",
    "parts": [
      {
        "title": "Năm giai đoạn",
        "text": "Năm giai đoạn: hình thành chí hướng yêu nước; tìm ra con đường cứu nước; hình thành cơ bản tư tưởng cách mạng Việt Nam; vượt thử thách, giữ vững đường lối; phát triển và hoàn thiện.",
        "visual": [
          [
            "Đến 5/6/1911",
            "Chí hướng"
          ],
          [
            "6/6/1911–30/12/1920",
            "Con đường"
          ],
          [
            "31/12/1920–3/2/1930",
            "Hình thành cơ bản"
          ],
          [
            "4/2/1930–28/1/1941",
            "Vượt thử thách"
          ],
          [
            "1941–1969",
            "Hoàn thiện"
          ]
        ],
        "sourceSlides": [
          79,
          80,
          84,
          90,
          96,
          100
        ],
        "visualType": "timeline",
        "flow": true
      },
      {
        "title": "Giá trị tư tưởng",
        "text": "Đối với Việt Nam: đưa cách mạng giải phóng dân tộc đến thắng lợi, là nền tảng tư tưởng và kim chỉ nam. Đối với nhân loại: giải phóng dân tộc gắn với tiến bộ xã hội; độc lập, dân chủ, hòa bình, hợp tác và phát triển.",
        "visual": [
          [
            "Việt Nam",
            "Thắng lợi, nền tảng tư tưởng"
          ],
          [
            "Nhân loại",
            "Giải phóng, tiến bộ xã hội, hợp tác"
          ]
        ],
        "sourceSlides": [
          104,
          105,
          106,
          107,
          108,
          109
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 18,
    "day": 114,
    "reviewOf": 111,
    "title": "Ôn Ngày 11.1 (+3 ngày)",
    "parts": [
      {
        "title": "Khái niệm và phương pháp",
        "text": "Tư tưởng Hồ Chí Minh là hệ thống quan điểm toàn diện, sâu sắc về những vấn đề cơ bản của cách mạng Việt Nam. Phương pháp luận: hai thống nhất và ba quan điểm; học tập giúp nâng cao tư duy, rèn đạo đức và phong cách công tác.",
        "visual": [
          [
            "Khái niệm",
            "Hệ thống quan điểm"
          ],
          [
            "Hai thống nhất",
            "Đảng và khoa học; lý luận và thực tiễn"
          ],
          [
            "Ba quan điểm",
            "Lịch sử - cụ thể; toàn diện - hệ thống; kế thừa - phát triển"
          ],
          [
            "Ý nghĩa",
            "Tư duy, đạo đức, phong cách"
          ]
        ],
        "sourceSlides": [
          8,
          17,
          19,
          20,
          22,
          25,
          28
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 19,
    "day": 114,
    "title": "Độc lập, tự do là quyền thiêng liêng",
    "parts": [
      {
        "title": "Quyền của mọi dân tộc",
        "text": "Độc lập, tự do là quyền thiêng liêng, bất khả xâm phạm của tất cả các dân tộc. Năm 1919, Người gửi Yêu sách của nhân dân An Nam; năm 1930, Chánh cương vắn tắt xác định mục tiêu nước Nam hoàn toàn độc lập.",
        "visual": [
          [
            "1919",
            "Yêu sách của nhân dân An Nam"
          ],
          [
            "1930",
            "Chánh cương vắn tắt"
          ]
        ],
        "sourceSlides": [
          115,
          116
        ],
        "visualType": "timeline",
        "flow": true
      },
      {
        "title": "Khẳng định và bảo vệ độc lập",
        "text": "Tuyên ngôn Độc lập năm 1945 khẳng định quyền tự do, độc lập của Việt Nam. Năm 1946, Lời kêu gọi toàn quốc kháng chiến thể hiện quyết tâm giữ nước. Năm 1966, Người khẳng định không có gì quý hơn độc lập, tự do.",
        "visual": [
          [
            "1945",
            "Tuyên ngôn Độc lập"
          ],
          [
            "1946",
            "Lời kêu gọi toàn quốc kháng chiến"
          ],
          [
            "1966",
            "Không có gì quý hơn độc lập, tự do"
          ]
        ],
        "sourceSlides": [
          116
        ],
        "visualType": "timeline",
        "flow": true
      }
    ]
  },
  {
    "id": 20,
    "day": 114,
    "title": "Ba yêu cầu còn lại của độc lập dân tộc",
    "parts": [
      {
        "title": "Gắn với hạnh phúc nhân dân",
        "text": "Độc lập dân tộc phải gắn liền tự do, cơm no, áo ấm và hạnh phúc của nhân dân. Sau Cách mạng Tháng Tám, nhiệm vụ là chống giặc đói, giặc dốt và giặc ngoại xâm.",
        "visual": [
          [
            "Độc lập",
            "Không chỉ là chủ quyền"
          ],
          [
            "Nhân dân",
            "Tự do, cơm no, áo ấm, hạnh phúc"
          ],
          [
            "Nhiệm vụ sau 1945",
            "Chống đói, dốt, ngoại xâm"
          ]
        ],
        "sourceSlides": [
          117
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Độc lập thật sự",
        "text": "Độc lập phải thật sự, hoàn toàn và triệt để trên tất cả các lĩnh vực. Hiệp định Sơ bộ ngày 6/3/1946 được bài giảng dùng trong phần minh họa vấn đề độc lập dân tộc.",
        "visual": [
          [
            "Thật sự",
            "Không chỉ hình thức"
          ],
          [
            "Hoàn toàn, triệt để",
            "Tất cả các lĩnh vực"
          ],
          [
            "6/3/1946",
            "Hiệp định Sơ bộ"
          ]
        ],
        "sourceSlides": [
          118,
          119
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Thống nhất và toàn vẹn lãnh thổ",
        "text": "Độc lập dân tộc gắn liền với thống nhất và toàn vẹn lãnh thổ. Thư gửi đồng bào Nam Bộ năm 1946, lời khẳng định năm 1958 và Di chúc năm 1969 đều thể hiện tư tưởng Việt Nam là một.",
        "visual": [
          [
            "1946",
            "Thư gửi đồng bào Nam Bộ"
          ],
          [
            "1958",
            "Nước Việt Nam là một, dân tộc Việt Nam là một"
          ],
          [
            "1969",
            "Di chúc"
          ]
        ],
        "sourceSlides": [
          122,
          123
        ],
        "visualType": "timeline",
        "flow": true
      }
    ]
  },
  {
    "id": 21,
    "day": 114,
    "title": "Con đường và vai trò lãnh đạo",
    "parts": [
      {
        "title": "Con đường cách mạng vô sản",
        "text": "Cách mạng giải phóng dân tộc muốn thắng lợi phải đi theo con đường cách mạng vô sản. Cách mạng Tháng Mười Nga năm 1917 và Luận cương của Lênin năm 1920 có ảnh hưởng quyết định đến việc tìm đường cứu nước.",
        "visual": [
          [
            "1917",
            "Cách mạng Tháng Mười Nga"
          ],
          [
            "1920",
            "Luận cương về dân tộc và thuộc địa"
          ],
          [
            "Con đường",
            "Cách mạng vô sản"
          ]
        ],
        "sourceSlides": [
          124,
          125
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Tính phù hợp của con đường",
        "text": "Hồ Chí Minh vận dụng sáng tạo học thuyết Mác - Lênin vào thực tiễn Việt Nam, gắn độc lập dân tộc với chủ nghĩa xã hội; giải phóng dân tộc gắn với giải phóng xã hội, giai cấp và con người.",
        "visual": [
          [
            "Vận dụng sáng tạo",
            "Phù hợp thực tiễn Việt Nam và xu thế thời đại"
          ],
          [
            "Mục tiêu",
            "Độc lập dân tộc gắn với chủ nghĩa xã hội"
          ]
        ],
        "sourceSlides": [
          126
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Đảng Cộng sản lãnh đạo",
        "text": "Trong điều kiện Việt Nam, cách mạng giải phóng dân tộc muốn thắng lợi phải do Đảng Cộng sản lãnh đạo. Đường Kách mệnh nhấn mạnh vai trò đảng cách mệnh; Đại hội II năm 1951 khẳng định Đảng của giai cấp công nhân, nhân dân lao động và dân tộc Việt Nam.",
        "visual": [
          [
            "Lãnh đạo",
            "Đảng Cộng sản"
          ],
          [
            "Đường Kách mệnh",
            "Đảng vững, cách mạng thành công"
          ],
          [
            "1951",
            "Đại hội II"
          ]
        ],
        "sourceSlides": [
          127,
          128
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 22,
    "day": 114,
    "title": "Lực lượng và tính chủ động",
    "parts": [
      {
        "title": "Toàn dân và nền tảng công nông",
        "text": "Cách mạng giải phóng dân tộc phải dựa trên lực lượng đại đoàn kết toàn dân tộc, lấy liên minh công - nông làm nền tảng. Cách mạng là sự nghiệp của quần chúng, không phải việc riêng của một vài người.",
        "visual": [
          [
            "Lực lượng",
            "Toàn dân tộc"
          ],
          [
            "Nền tảng",
            "Liên minh công - nông"
          ],
          [
            "Chủ thể",
            "Quần chúng nhân dân"
          ]
        ],
        "sourceSlides": [
          129,
          130,
          131
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Quan hệ bình đẳng",
        "text": "Cách mạng giải phóng dân tộc cần chủ động, sáng tạo, có khả năng thắng lợi trước cách mạng vô sản ở chính quốc. Hai cuộc cách mạng có quan hệ bình đẳng, hỗ trợ nhau, không lệ thuộc vào nhau.",
        "visual": [
          [
            "Cách mạng thuộc địa",
            "Chủ động, sáng tạo"
          ],
          [
            "Cách mạng chính quốc",
            "Quan hệ bình đẳng"
          ],
          [
            "Khả năng",
            "Thuộc địa có thể thắng lợi trước"
          ]
        ],
        "sourceSlides": [
          132,
          133,
          134
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Cơ sở và minh chứng",
        "text": "Thuộc địa là nơi duy trì sức sống của chủ nghĩa đế quốc. Bài giảng lấy thắng lợi Cách mạng Tháng Tám và phong trào giải phóng dân tộc trên thế giới những năm 1960 làm minh chứng cho tính sáng tạo của quan điểm này.",
        "visual": [
          [
            "Cơ sở",
            "Vai trò của thuộc địa đối với đế quốc"
          ],
          [
            "Minh chứng",
            "Cách mạng Tháng Tám; phong trào những năm 1960"
          ]
        ],
        "sourceSlides": [
          134,
          135
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 23,
    "day": 114,
    "title": "Phương pháp cách mạng và tổng kết",
    "parts": [
      {
        "title": "Phương pháp bạo lực cách mạng",
        "text": "Theo bài giảng, cách mạng giải phóng dân tộc được tiến hành bằng phương pháp bạo lực cách mạng của quần chúng. Hồ Chí Minh vận dụng sáng tạo quan điểm của Mác và Lênin phù hợp hoàn cảnh lịch sử Việt Nam.",
        "visual": [
          [
            "Lý luận",
            "Mác - Lênin"
          ],
          [
            "Vận dụng",
            "Hoàn cảnh lịch sử cụ thể"
          ],
          [
            "Chủ thể",
            "Quần chúng"
          ]
        ],
        "sourceSlides": [
          136,
          137,
          138,
          139
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Hai lực lượng, hai hình thức",
        "text": "Bài giảng phân biệt hai lực lượng: chính trị và quân sự; hai hình thức đấu tranh: chính trị và vũ trang. Việc lựa chọn hình thức phải phù hợp với hoàn cảnh lịch sử cụ thể.",
        "visual": [
          [
            "Lực lượng",
            "Chính trị + quân sự"
          ],
          [
            "Hình thức",
            "Chính trị + vũ trang"
          ],
          [
            "Nguyên tắc",
            "Phù hợp hoàn cảnh lịch sử"
          ]
        ],
        "sourceSlides": [
          139
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Chốt bốn và năm luận điểm",
        "text": "Độc lập dân tộc gồm bốn luận điểm: quyền thiêng liêng; hạnh phúc nhân dân; độc lập thật sự; thống nhất lãnh thổ. Cách mạng giải phóng dân tộc gồm năm luận điểm: con đường, lãnh đạo, lực lượng, tính chủ động và phương pháp.",
        "visual": [
          [
            "4 luận điểm độc lập",
            "Quyền · Hạnh phúc · Thật sự · Thống nhất"
          ],
          [
            "5 luận điểm giải phóng",
            "Con đường · Lãnh đạo · Lực lượng · Chủ động · Phương pháp"
          ]
        ],
        "sourceSlides": [
          115,
          117,
          118,
          122,
          124,
          127,
          129,
          132,
          136
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 24,
    "day": 115,
    "title": "Ôn Ngày 11.4 (+1 ngày)",
    "reviewOf": 114,
    "parts": [
      {
        "title": "Độc lập và giải phóng dân tộc",
        "text": "Độc lập dân tộc: quyền thiêng liêng, hạnh phúc nhân dân, độc lập thật sự, thống nhất lãnh thổ. Giải phóng dân tộc: con đường vô sản, Đảng lãnh đạo, toàn dân, chủ động sáng tạo, phương pháp bạo lực cách mạng.",
        "visual": [
          [
            "4 luận điểm độc lập",
            "Quyền · Hạnh phúc · Thật sự · Thống nhất"
          ],
          [
            "5 luận điểm giải phóng",
            "Con đường · Lãnh đạo · Lực lượng · Chủ động · Phương pháp"
          ]
        ],
        "sourceSlides": [
          115,
          117,
          118,
          122,
          124,
          127,
          129,
          132,
          136
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 25,
    "day": 115,
    "title": "Ôn Ngày 11.2 (+3 ngày)",
    "reviewOf": 112,
    "parts": [
      {
        "title": "Ba nhóm cơ sở",
        "text": "Cơ sở thực tiễn: Việt Nam và thế giới. Cơ sở lý luận: truyền thống dân tộc, tinh hoa nhân loại, chủ nghĩa Mác - Lênin giữ vai trò quyết định. Nhân tố chủ quan: phẩm chất và tài năng hoạt động, tổng kết thực tiễn.",
        "visual": [
          [
            "Thực tiễn",
            "Việt Nam và thế giới"
          ],
          [
            "Lý luận",
            "Truyền thống · Tinh hoa · Mác - Lênin"
          ],
          [
            "Chủ quan",
            "Phẩm chất và tài năng"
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
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 26,
    "day": 115,
    "title": "Quan niệm, tính tất yếu và đặc trưng của CNXH",
    "parts": [
      {
        "title": "Bản chất và lợi ích",
        "text": "Chủ nghĩa xã hội hướng tới nhân dân lao động thoát bần cùng, có việc làm, ấm no, hạnh phúc, dân giàu, nước mạnh. Nhân dân lao động làm chủ; lợi ích cá nhân nằm trong lợi ích tập thể.",
        "visual": [
          [
            "Mục đích",
            "Ấm no, hạnh phúc; dân giàu, nước mạnh"
          ],
          [
            "Chủ thể",
            "Nhân dân lao động làm chủ"
          ],
          [
            "Lợi ích",
            "Cá nhân trong tập thể"
          ]
        ],
        "sourceSlides": [
          144,
          145
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Tính tất yếu và hai con đường",
        "text": "Tiến lên chủ nghĩa xã hội là tất yếu theo quy luật khách quan, nhưng thời gian và phương thức tùy từng nước. Có thể từ tư bản chủ nghĩa hoặc sau khi đánh đổ đế quốc và phong kiến. Chủ nghĩa xã hội là giai đoạn đầu của chủ nghĩa cộng sản.",
        "visual": [
          [
            "Quy luật chung",
            "Tất yếu khách quan"
          ],
          [
            "Phương thức",
            "Từ tư bản hoặc sau giải phóng"
          ],
          [
            "Hai giai đoạn",
            "CNXH trước, CNCS phát triển cao"
          ]
        ],
        "sourceSlides": [
          146,
          147,
          148,
          149,
          150
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Bốn đặc trưng",
        "text": "Chính trị: chế độ dân chủ. Kinh tế: phát triển cao dựa trên lực lượng sản xuất hiện đại. Văn hóa, đạo đức: trình độ phát triển cao. Chủ thể xây dựng: công trình tập thể của nhân dân dưới sự lãnh đạo của Đảng Cộng sản.",
        "visual": [
          [
            "Chính trị",
            "Chế độ dân chủ"
          ],
          [
            "Kinh tế",
            "Lực lượng sản xuất hiện đại"
          ],
          [
            "Văn hóa, đạo đức",
            "Trình độ phát triển cao"
          ],
          [
            "Chủ thể",
            "Nhân dân, Đảng lãnh đạo"
          ]
        ],
        "sourceSlides": [
          151
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 27,
    "day": 115,
    "title": "Mục tiêu và động lực xây dựng CNXH",
    "parts": [
      {
        "title": "Bốn mục tiêu",
        "text": "Mục tiêu chính trị là xã hội dân chủ; kinh tế phát triển cao gắn với mục tiêu chính trị; văn hóa dân tộc, khoa học và đại chúng; quan hệ xã hội dân chủ, công bằng, văn minh.",
        "visual": [
          [
            "Chính trị",
            "Xã hội dân chủ"
          ],
          [
            "Kinh tế",
            "Gắn với mục tiêu chính trị"
          ],
          [
            "Văn hóa",
            "Dân tộc, khoa học, đại chúng"
          ],
          [
            "Quan hệ xã hội",
            "Dân chủ, công bằng, văn minh"
          ]
        ],
        "sourceSlides": [
          152
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Động lực quyết định",
        "text": "Hệ thống động lực xây dựng chủ nghĩa xã hội rất phong phú, nhưng nội lực dân tộc, nhân dân giữ vai trò quyết định. Lợi ích của dân và dân chủ của dân không thể tách rời nhau.",
        "visual": [
          [
            "Quyết định",
            "Nội lực dân tộc, nhân dân"
          ],
          [
            "Lợi ích",
            "Việc có lợi cho dân phải làm"
          ],
          [
            "Dân chủ",
            "Gắn liền lợi ích của dân"
          ]
        ],
        "sourceSlides": [
          153,
          154
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Ba động lực còn lại",
        "text": "Phát huy sức mạnh đoàn kết toàn dân, giác ngộ nhân dân về quyền lợi và trách nhiệm. Coi trọng hoạt động của các tổ chức, Đảng là người cầm lái. Muốn xây dựng chủ nghĩa xã hội phải có con người xã hội chủ nghĩa.",
        "visual": [
          [
            "Đoàn kết",
            "Quyền lợi và trách nhiệm"
          ],
          [
            "Tổ chức",
            "Đảng là người cầm lái"
          ],
          [
            "Con người",
            "Con người xã hội chủ nghĩa"
          ]
        ],
        "sourceSlides": [
          154
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 28,
    "day": 115,
    "title": "Thời kỳ quá độ lên CNXH ở Việt Nam",
    "parts": [
      {
        "title": "Tính chất và đặc điểm",
        "text": "Thời kỳ quá độ cải biến xã hội cũ thành xã hội mới chưa từng có trong lịch sử dân tộc. Đặc điểm lớn nhất: từ nước nông nghiệp lạc hậu tiến thẳng lên chủ nghĩa xã hội, không kinh qua giai đoạn phát triển tư bản chủ nghĩa.",
        "visual": [
          [
            "Tính chất",
            "Cải biến xã hội cũ thành xã hội mới"
          ],
          [
            "Xuất phát điểm",
            "Nông nghiệp lạc hậu"
          ],
          [
            "Đặc điểm",
            "Không kinh qua phát triển tư bản chủ nghĩa"
          ]
        ],
        "sourceSlides": [
          155,
          156
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Bốn nhiệm vụ",
        "text": "Chính trị xây dựng chế độ dân chủ; kinh tế cải tạo nền kinh tế cũ, xây dựng nền kinh tế mới hiện đại; văn hóa tẩy trừ di tích thuộc địa và nô dịch; quan hệ xã hội thay đổi những quan hệ cũ đã thành thói quen.",
        "visual": [
          [
            "Chính trị",
            "Chế độ dân chủ"
          ],
          [
            "Kinh tế",
            "Cải tạo cũ, xây dựng mới hiện đại"
          ],
          [
            "Văn hóa",
            "Tẩy trừ di tích thuộc địa, nô dịch"
          ],
          [
            "Quan hệ xã hội",
            "Thay đổi quan hệ cũ"
          ]
        ],
        "sourceSlides": [
          157
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Bốn nguyên tắc",
        "text": "Xây dựng chủ nghĩa xã hội phức tạp, lâu dài, cần năng động sáng tạo. Bốn nguyên tắc: dựa trên chủ nghĩa Mác - Lênin; giữ vững độc lập dân tộc; đoàn kết, học kinh nghiệm các nước anh em; xây đi đôi với chống.",
        "visual": [
          [
            "Nền tảng",
            "Chủ nghĩa Mác - Lênin"
          ],
          [
            "Độc lập",
            "Giữ vững độc lập dân tộc"
          ],
          [
            "Đoàn kết",
            "Học kinh nghiệm các nước anh em"
          ],
          [
            "Phương châm",
            "Xây đi đôi với chống"
          ]
        ],
        "sourceSlides": [
          158,
          159
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 29,
    "day": 115,
    "title": "Mối quan hệ độc lập dân tộc – CNXH",
    "parts": [
      {
        "title": "Độc lập là tiền đề",
        "text": "Độc lập dân tộc là cơ sở, tiền đề tiến lên chủ nghĩa xã hội, bao gồm nội dung dân tộc và dân chủ. Chánh cương vắn tắt xác định tư sản dân quyền cách mạng và thổ địa cách mạng để đi tới xã hội cộng sản.",
        "visual": [
          [
            "Tiền đề",
            "Độc lập dân tộc"
          ],
          [
            "Nội dung",
            "Dân tộc và dân chủ"
          ],
          [
            "Phương hướng",
            "Đi tới xã hội cộng sản"
          ]
        ],
        "sourceSlides": [
          161,
          162,
          163
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "CNXH bảo đảm độc lập",
        "text": "Chủ nghĩa xã hội bảo đảm độc lập dân tộc vững chắc nhờ dân chủ trên mọi mặt, xóa áp bức bóc lột và tạo nền tảng phát triển đất nước. Định hướng xã hội chủ nghĩa giúp giải phóng dân tộc thắng lợi triệt để.",
        "visual": [
          [
            "Dân chủ",
            "Trên mọi mặt đời sống"
          ],
          [
            "Giải phóng",
            "Xóa áp bức bóc lột"
          ],
          [
            "Phát triển",
            "Nền tảng bảo vệ độc lập"
          ]
        ],
        "sourceSlides": [
          164,
          165,
          166,
          167
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Ba điều kiện bảo đảm",
        "text": "Muốn độc lập dân tộc gắn liền với chủ nghĩa xã hội phải bảo đảm vai trò lãnh đạo tuyệt đối của Đảng Cộng sản, củng cố khối đại đoàn kết toàn dân tộc và đoàn kết gắn bó với cách mạng thế giới.",
        "visual": [
          [
            "Lãnh đạo",
            "Đảng Cộng sản"
          ],
          [
            "Trong nước",
            "Đại đoàn kết toàn dân tộc"
          ],
          [
            "Quốc tế",
            "Gắn bó với cách mạng thế giới"
          ]
        ],
        "sourceSlides": [
          168
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 30,
    "day": 115,
    "title": "Vận dụng độc lập dân tộc gắn với CNXH",
    "parts": [
      {
        "title": "Kiên định mục tiêu",
        "text": "Kiên định mục tiêu và con đường Hồ Chí Minh xác định. Nắm vững ngọn cờ độc lập dân tộc và chủ nghĩa xã hội; xây dựng chủ nghĩa xã hội là xây dựng nền tảng phát triển đất nước.",
        "visual": [
          [
            "Mục tiêu",
            "Độc lập dân tộc và CNXH"
          ],
          [
            "Ý nghĩa",
            "Nền tảng phát triển đất nước"
          ]
        ],
        "sourceSlides": [
          169,
          170,
          171
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Dân chủ và hệ thống chính trị",
        "text": "Phát huy dân chủ xã hội chủ nghĩa: quyền lực nhà nước thuộc về nhân dân, tăng cường pháp chế, bảo vệ quyền con người và quyền, nghĩa vụ công dân. Củng cố hệ thống chính trị thống nhất, hiệu quả để nhân dân thực hiện quyền làm chủ.",
        "visual": [
          [
            "Quyền lực",
            "Thuộc về nhân dân"
          ],
          [
            "Pháp chế",
            "Quyền con người và công dân"
          ],
          [
            "Hệ thống chính trị",
            "Thống nhất, hiệu quả"
          ]
        ],
        "sourceSlides": [
          172,
          173
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Xây dựng, chỉnh đốn Đảng",
        "text": "Đấu tranh chống suy thoái tư tưởng chính trị, đạo đức, lối sống và tự diễn biến, tự chuyển hóa trong nội bộ. Tăng cường xây dựng, chỉnh đốn Đảng để Đảng xứng đáng là Đảng cầm quyền.",
        "visual": [
          [
            "Ngăn chặn",
            "Suy thoái tư tưởng, đạo đức, lối sống"
          ],
          [
            "Nội bộ",
            "Tự diễn biến, tự chuyển hóa"
          ],
          [
            "Mục đích",
            "Đảng xứng đáng cầm quyền"
          ]
        ],
        "sourceSlides": [
          174,
          175,
          176
        ],
        "visualType": "flow",
        "flow": true
      }
    ]
  },
  {
    "id": 31,
    "day": 116,
    "title": "Ôn Ngày 11.5 (+1 ngày)",
    "reviewOf": 115,
    "parts": [
      {
        "title": "CNXH và thời kỳ quá độ",
        "text": "Chủ nghĩa xã hội có bốn đặc trưng về chính trị, kinh tế, văn hóa và đạo đức, chủ thể xây dựng. Nội lực dân tộc, nhân dân giữ vai trò quyết định. Việt Nam từ nông nghiệp lạc hậu tiến lên chủ nghĩa xã hội không kinh qua giai đoạn phát triển tư bản chủ nghĩa.",
        "visual": [
          [
            "Đặc trưng",
            "Chính trị · kinh tế · văn hóa, đạo đức · chủ thể"
          ],
          [
            "Động lực quyết định",
            "Nội lực dân tộc, nhân dân"
          ],
          [
            "Quá độ",
            "Không kinh qua phát triển tư bản chủ nghĩa"
          ]
        ],
        "sourceSlides": [
          151,
          153,
          154,
          155,
          156
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Quan hệ độc lập dân tộc – CNXH",
        "text": "Độc lập dân tộc là cơ sở, tiền đề tiến lên chủ nghĩa xã hội; chủ nghĩa xã hội bảo đảm độc lập dân tộc vững chắc. Ba điều kiện bảo đảm là Đảng lãnh đạo, đại đoàn kết toàn dân tộc và gắn bó với cách mạng thế giới.",
        "visual": [
          [
            "Độc lập",
            "Cơ sở, tiền đề"
          ],
          [
            "CNXH",
            "Bảo đảm độc lập vững chắc"
          ],
          [
            "Điều kiện",
            "Đảng · toàn dân · quốc tế"
          ]
        ],
        "sourceSlides": [
          161,
          164,
          168
        ],
        "visualType": "flow",
        "flow": true
      }
    ]
  },
  {
    "id": 32,
    "day": 116,
    "title": "Ôn Ngày 11.3 (+3 ngày)",
    "reviewOf": 113,
    "parts": [
      {
        "title": "Quá trình và giá trị",
        "text": "Năm giai đoạn: hình thành chí hướng yêu nước; tìm ra con đường cứu nước; hình thành cơ bản tư tưởng cách mạng Việt Nam; vượt thử thách, giữ vững đường lối; phát triển và hoàn thiện. Tư tưởng Hồ Chí Minh soi đường cho cách mạng Việt Nam, có giá trị đối với giải phóng dân tộc và tiến bộ xã hội.",
        "visual": [
          [
            "Đến 5/6/1911",
            "Chí hướng"
          ],
          [
            "6/6/1911–30/12/1920",
            "Con đường"
          ],
          [
            "31/12/1920–3/2/1930",
            "Hình thành cơ bản"
          ],
          [
            "4/2/1930–28/1/1941",
            "Vượt thử thách"
          ],
          [
            "1941–1969",
            "Hoàn thiện"
          ],
          [
            "Giá trị",
            "Việt Nam và nhân loại"
          ]
        ],
        "sourceSlides": [
          79,
          80,
          84,
          90,
          96,
          100,
          104,
          105,
          106,
          107,
          108,
          109
        ],
        "visualType": "timeline",
        "flow": true
      }
    ]
  },
  {
    "id": 33,
    "day": 116,
    "title": "Tính tất yếu và vai trò lãnh đạo của Đảng",
    "parts": [
      {
        "title": "Yêu cầu khách quan và vai trò",
        "text": "Sự ra đời và vai trò lãnh đạo của Đảng Cộng sản Việt Nam là tất yếu, xuất phát từ yêu cầu phát triển của dân tộc Việt Nam. Bên trong, Đảng vận động, tổ chức quần chúng; bên ngoài, liên lạc với các dân tộc bị áp bức và vô sản giai cấp mọi nơi.",
        "visual": [
          [
            "Cơ sở",
            "Yêu cầu phát triển dân tộc"
          ],
          [
            "Bên trong",
            "Vận động, tổ chức quần chúng"
          ],
          [
            "Bên ngoài",
            "Liên lạc với các lực lượng cách mạng"
          ]
        ],
        "sourceSlides": [
          181,
          182
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Ba yếu tố ra đời",
        "text": "Hồ Chí Minh vận dụng sáng tạo lý luận của Lênin về Đảng kiểu mới vào xã hội thuộc địa và phong kiến Việt Nam. Đảng Cộng sản Việt Nam ra đời từ sự kết hợp chủ nghĩa Mác - Lênin với phong trào công nhân và phong trào yêu nước.",
        "visual": [
          [
            "Lý luận",
            "Chủ nghĩa Mác - Lênin"
          ],
          [
            "Phong trào",
            "Công nhân"
          ],
          [
            "Yếu tố bổ sung",
            "Phong trào yêu nước"
          ]
        ],
        "sourceSlides": [
          183,
          184
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Ba mốc và sứ mệnh",
        "text": "Năm 1925, thành lập Hội Việt Nam Cách mạng Thanh niên; năm 1928, phong trào vô sản hóa; năm 1930, Đảng Cộng sản Việt Nam ra đời. Từ đầu năm 1930, Đảng mang sứ mệnh lãnh đạo đất nước giải phóng dân tộc và đi lên chủ nghĩa xã hội.",
        "visual": [
          [
            "1925",
            "Hội Việt Nam Cách mạng Thanh niên"
          ],
          [
            "1928",
            "Phong trào vô sản hóa"
          ],
          [
            "1930",
            "Đảng Cộng sản Việt Nam ra đời"
          ],
          [
            "Sứ mệnh",
            "Giải phóng dân tộc, đi lên CNXH"
          ]
        ],
        "sourceSlides": [
          185,
          186
        ],
        "visualType": "timeline",
        "flow": true
      }
    ]
  },
  {
    "id": 34,
    "day": 116,
    "title": "Đảng là đạo đức, là văn minh",
    "parts": [
      {
        "title": "Ba nội dung đạo đức",
        "text": "Đảng là đạo đức: mục đích lãnh đạo đấu tranh giải phóng dân tộc, xã hội, giai cấp và con người. Cương lĩnh, đường lối, chủ trương, mọi hoạt động phải nhằm mục đích đó. Đảng viên thấm nhuần đạo đức cách mạng, suốt đời phấn đấu cho lợi ích của dân, của nước.",
        "visual": [
          [
            "Mục đích",
            "Bốn nội dung giải phóng"
          ],
          [
            "Hoạt động",
            "Cương lĩnh, đường lối, chủ trương"
          ],
          [
            "Đảng viên",
            "Tu dưỡng, vì dân, vì nước"
          ]
        ],
        "sourceSlides": [
          188,
          189
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Đảng văn minh – ba nội dung đầu",
        "text": "Đảng văn minh tiêu biểu cho lương tâm, trí tuệ, danh dự của dân tộc. Đảng ra đời là tất yếu, phù hợp quy luật phát triển văn minh, tiến bộ của dân tộc và nhân loại. Đảng phải luôn trong sạch, vững mạnh.",
        "visual": [
          [
            "Tiêu biểu",
            "Lương tâm, trí tuệ, danh dự"
          ],
          [
            "Ra đời",
            "Phù hợp quy luật tiến bộ"
          ],
          [
            "Yêu cầu",
            "Trong sạch, vững mạnh"
          ]
        ],
        "sourceSlides": [
          190
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Đảng văn minh – ba nội dung còn lại",
        "text": "Đảng hoạt động trong khuôn khổ Hiến pháp và pháp luật; tính văn minh thể hiện ở đội ngũ đảng viên; quan hệ quốc tế trong sáng, bảo vệ lợi ích dân tộc Việt Nam. Nếu Đảng không đạo đức, văn minh thì sẽ mất quyền lãnh đạo.",
        "visual": [
          [
            "Hoạt động",
            "Hiến pháp và pháp luật"
          ],
          [
            "Đội ngũ",
            "Văn minh ở đảng viên"
          ],
          [
            "Quốc tế",
            "Trong sáng, bảo vệ lợi ích dân tộc"
          ],
          [
            "Hệ quả",
            "Mất quyền lãnh đạo nếu không đạo đức, văn minh"
          ]
        ],
        "sourceSlides": [
          190,
          191
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 35,
    "day": 116,
    "title": "Tám nguyên tắc hoạt động của Đảng",
    "parts": [
      {
        "title": "Nền tảng, tập trung dân chủ",
        "text": "Đảng lấy chủ nghĩa Mác - Lênin làm tư tưởng, kim chỉ nam; thực hiện tập trung dân chủ. Đây là hai nội dung mở đầu trong hệ thống nguyên tắc hoạt động của Đảng theo bài giảng.",
        "visual": [
          [
            "Nền tảng",
            "Chủ nghĩa Mác - Lênin"
          ],
          [
            "Tổ chức",
            "Tập trung dân chủ"
          ]
        ],
        "sourceSlides": [
          192
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Phê bình, kỷ luật, chỉnh đốn",
        "text": "Đảng thực hiện phê bình và tự phê bình; kỷ luật nghiêm minh, tự giác; phải thường xuyên tự chỉnh đốn. Các nguyên tắc này thuộc nội dung xây dựng Đảng trong sạch, vững mạnh.",
        "visual": [
          [
            "Phê bình",
            "Phê bình và tự phê bình"
          ],
          [
            "Kỷ luật",
            "Nghiêm minh, tự giác"
          ],
          [
            "Chỉnh đốn",
            "Thường xuyên tự chỉnh đốn"
          ]
        ],
        "sourceSlides": [
          187,
          192
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Đoàn kết và liên hệ nhân dân",
        "text": "Đảng phải đoàn kết thống nhất trong Đảng, liên hệ mật thiết với nhân dân và đoàn kết quốc tế. Đây là ba nguyên tắc cuối trong hệ thống tám nguyên tắc của bài giảng.",
        "visual": [
          [
            "Trong Đảng",
            "Đoàn kết thống nhất"
          ],
          [
            "Với dân",
            "Liên hệ mật thiết"
          ],
          [
            "Quốc tế",
            "Đoàn kết quốc tế"
          ]
        ],
        "sourceSlides": [
          192
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 36,
    "day": 116,
    "title": "Cán bộ, đảng viên và công tác cán bộ",
    "parts": [
      {
        "title": "Bảy yêu cầu đối với cán bộ, đảng viên",
        "text": "Cán bộ, đảng viên phải tuyệt đối trung thành với Đảng, nghiêm chỉnh chấp hành nghị quyết và chủ trương; tu dưỡng đạo đức cách mạng, luôn học tập nâng cao trình độ; liên hệ mật thiết với nhân dân, dám chịu trách nhiệm, năng động, sáng tạo và phòng chống tiêu cực.",
        "visual": [
          [
            "Chính trị",
            "Trung thành, chấp hành"
          ],
          [
            "Tu dưỡng",
            "Đạo đức, học tập"
          ],
          [
            "Thực tiễn",
            "Gắn bó nhân dân, trách nhiệm, sáng tạo"
          ],
          [
            "Phòng ngừa",
            "Chống tiêu cực"
          ]
        ],
        "sourceSlides": [
          193
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Cán bộ là cái gốc",
        "text": "Cán bộ đem chính sách của Đảng, Chính phủ giải thích cho dân hiểu rõ và thi hành; đồng thời báo cáo tình hình của dân cho Đảng, Chính phủ hiểu rõ để đặt chính sách cho đúng. Vì vậy, cán bộ là cái gốc của mọi công việc.",
        "visual": [
          [
            "Đảng, Chính phủ → dân",
            "Giải thích chính sách"
          ],
          [
            "Dân → Đảng, Chính phủ",
            "Báo cáo tình hình"
          ],
          [
            "Kết luận",
            "Cán bộ là cái gốc"
          ]
        ],
        "sourceSlides": [
          194
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Tám yêu cầu công tác cán bộ",
        "text": "Công tác cán bộ phải hiểu và đánh giá đúng, huấn luyện thiết thực, đề bạt đúng, sắp xếp sử dụng tốt; kết hợp cán bộ cấp trên phái đến và cán bộ địa phương, chống bệnh địa phương cục bộ, phòng chống tiêu cực, thường xuyên kiểm tra và giúp đỡ cán bộ.",
        "visual": [
          [
            "Đánh giá, đào tạo",
            "Hiểu đúng, huấn luyện thiết thực"
          ],
          [
            "Sử dụng",
            "Đề bạt đúng, sắp xếp tốt"
          ],
          [
            "Phối hợp",
            "Cấp trên và địa phương, chống cục bộ"
          ],
          [
            "Kiểm soát",
            "Chống tiêu cực, kiểm tra giúp đỡ"
          ]
        ],
        "sourceSlides": [
          195
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 37,
    "day": 116,
    "title": "Giá trị và vận dụng xây dựng Đảng",
    "parts": [
      {
        "title": "Ba nhiệm vụ xây dựng Đảng",
        "text": "Vận dụng tư tưởng Hồ Chí Minh để xây dựng Đảng thật sự trong sạch, vững mạnh: đề ra đường lối, chủ trương đúng đắn; tổ chức thực hiện tốt đường lối, chủ trương; chú trọng hơn nữa công tác chỉnh đốn Đảng.",
        "visual": [
          [
            "Đề ra",
            "Đường lối, chủ trương đúng đắn"
          ],
          [
            "Thực hiện",
            "Tổ chức thực hiện tốt"
          ],
          [
            "Chỉnh đốn",
            "Chú trọng hơn nữa"
          ]
        ],
        "sourceSlides": [
          227
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Vận dụng đối với sinh viên",
        "text": "Sinh viên là đảng viên cần thực hiện tốt đường lối, quan điểm, chủ trương của Đảng. Sinh viên chưa là đảng viên cần nghiên cứu, học tập thật tốt tư tưởng Hồ Chí Minh, góp phần đưa nước nhà sánh vai với các cường quốc năm châu.",
        "visual": [
          [
            "Là đảng viên",
            "Thực hiện tốt đường lối, quan điểm, chủ trương"
          ],
          [
            "Chưa là đảng viên",
            "Nghiên cứu, học tập tư tưởng Hồ Chí Minh"
          ],
          [
            "Mục tiêu",
            "Góp phần phát triển đất nước"
          ]
        ],
        "sourceSlides": [
          228
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Chốt giá trị lý luận và thực tiễn",
        "text": "Có thể khái quát giá trị lý luận từ bài giảng: giải thích tính tất yếu, vai trò lãnh đạo, sự vận dụng sáng tạo lý luận Đảng kiểu mới và nguyên tắc xây dựng Đảng. Giá trị thực tiễn là định hướng xây dựng Đảng trong sạch, vững mạnh, xây dựng cán bộ và tổ chức thực hiện đường lối.",
        "visual": [
          [
            "Lý luận",
            "Tất yếu, lãnh đạo, sáng tạo và nguyên tắc"
          ],
          [
            "Thực tiễn",
            "Đảng trong sạch, vững mạnh; cán bộ; thực hiện đường lối"
          ]
        ],
        "sourceSlides": [
          181,
          182,
          183,
          184,
          187,
          192,
          193,
          195,
          227,
          228
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 38,
    "day": 117,
    "title": "Ôn Ngày 11.6 (+1 ngày)",
    "reviewOf": 116,
    "parts": [
      {
        "title": "Tính tất yếu và xây dựng Đảng",
        "text": "Đảng Cộng sản Việt Nam ra đời từ sự kết hợp chủ nghĩa Mác - Lênin, phong trào công nhân và phong trào yêu nước. Đảng phải là đạo đức, là văn minh; xây dựng Đảng trong sạch, vững mạnh.",
        "visual": [
          [
            "Ra đời",
            "Mác - Lênin · công nhân · yêu nước"
          ],
          [
            "Yêu cầu",
            "Đạo đức, văn minh; trong sạch, vững mạnh"
          ]
        ],
        "sourceSlides": [
          181,
          183,
          184,
          187,
          188,
          189,
          190
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Nguyên tắc và cán bộ",
        "text": "Tám nguyên tắc: Mác - Lênin làm kim chỉ nam; tập trung dân chủ; phê bình và tự phê bình; kỷ luật nghiêm minh, tự giác; tự chỉnh đốn; đoàn kết thống nhất; liên hệ mật thiết với nhân dân; đoàn kết quốc tế. Cán bộ là cái gốc của mọi công việc.",
        "visual": [
          [
            "Nền tảng, tổ chức",
            "Mác - Lênin · tập trung dân chủ"
          ],
          [
            "Tự xây dựng",
            "Phê bình · kỷ luật · chỉnh đốn"
          ],
          [
            "Đoàn kết",
            "Trong Đảng · với dân · quốc tế"
          ],
          [
            "Cán bộ",
            "Cái gốc của mọi công việc"
          ]
        ],
        "sourceSlides": [
          192,
          194
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 39,
    "day": 117,
    "title": "Ôn Ngày 11.4 (+3 ngày)",
    "reviewOf": 114,
    "parts": [
      {
        "title": "Bốn và năm luận điểm",
        "text": "Độc lập dân tộc: quyền thiêng liêng, hạnh phúc nhân dân, độc lập thật sự, thống nhất lãnh thổ. Cách mạng giải phóng dân tộc: con đường vô sản, Đảng lãnh đạo, lực lượng toàn dân, chủ động sáng tạo, phương pháp bạo lực cách mạng.",
        "visual": [
          [
            "Độc lập",
            "Quyền · Hạnh phúc · Thật sự · Thống nhất"
          ],
          [
            "Giải phóng",
            "Con đường · Lãnh đạo · Lực lượng · Chủ động · Phương pháp"
          ]
        ],
        "sourceSlides": [
          115,
          117,
          118,
          122,
          124,
          127,
          129,
          132,
          136
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 40,
    "day": 117,
    "title": "Nhà nước dân chủ – bản chất và quyền lực",
    "parts": [
      {
        "title": "Ba biểu hiện bản chất giai cấp",
        "text": "Bản chất giai cấp công nhân của Nhà nước Việt Nam thể hiện ở ba nội dung: Đảng Cộng sản Việt Nam giữ vai trò lãnh đạo; định hướng xã hội chủ nghĩa; nguyên tắc tập trung dân chủ.",
        "visual": [
          [
            "Lãnh đạo",
            "Đảng Cộng sản Việt Nam"
          ],
          [
            "Định hướng",
            "Xã hội chủ nghĩa"
          ],
          [
            "Nguyên tắc",
            "Tập trung dân chủ"
          ]
        ],
        "sourceSlides": [
          198,
          199
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Thống nhất giai cấp, nhân dân và dân tộc",
        "text": "Bản chất giai cấp công nhân thống nhất với tính nhân dân và tính dân tộc: Nhà nước ra đời từ đấu tranh lâu dài của nhiều thế hệ người Việt Nam; lấy quyền lợi của nhân dân, dân tộc làm nền tảng; tổ chức nhân dân bảo vệ độc lập, tự do và xây dựng đất nước.",
        "visual": [
          [
            "Nguồn gốc",
            "Đấu tranh lâu dài của nhiều thế hệ"
          ],
          [
            "Mục tiêu",
            "Quyền lợi nhân dân, dân tộc"
          ],
          [
            "Nhiệm vụ",
            "Bảo vệ độc lập, tự do; xây dựng đất nước"
          ]
        ],
        "sourceSlides": [
          200
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Hai hình thức dân chủ",
        "text": "Nhà nước của nhân dân có hai hình thức dân chủ. Dân chủ trực tiếp: nhân dân trực tiếp quyết định mọi vấn đề liên quan đến vận mệnh quốc gia, dân tộc. Dân chủ gián tiếp: nhân dân thực thi quyền lực thông qua các đại diện do họ lựa chọn, bầu ra.",
        "visual": [
          [
            "Trực tiếp",
            "Nhân dân trực tiếp quyết định"
          ],
          [
            "Gián tiếp",
            "Thông qua đại diện được bầu"
          ]
        ],
        "sourceSlides": [
          201
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 41,
    "day": 117,
    "title": "Của nhân dân, do nhân dân, vì nhân dân",
    "parts": [
      {
        "title": "Ba nội dung dân chủ gián tiếp",
        "text": "Quyền lực nhà nước là ủy quyền của nhân dân. Nhân dân có quyền kiểm soát, phê bình Nhà nước, bãi miễn đại biểu đã lựa chọn, bầu ra. Luật pháp dân chủ và là công cụ quyền lực của nhân dân.",
        "visual": [
          [
            "Nguồn quyền lực",
            "Ủy quyền của nhân dân"
          ],
          [
            "Kiểm soát",
            "Phê bình, bãi miễn đại biểu"
          ],
          [
            "Công cụ",
            "Luật pháp dân chủ"
          ]
        ],
        "sourceSlides": [
          202
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Phân biệt dân là chủ và dân làm chủ",
        "text": "Dân là chủ xác định vị thế của nhân dân đối với quyền lực nhà nước. Dân làm chủ xác định quyền và nghĩa vụ của người dân với tư cách người chủ. Nhà nước coi trọng giáo dục nhân dân; nhân dân tự giác phấn đấu để có năng lực thực hiện quyền dân chủ.",
        "visual": [
          [
            "Dân là chủ",
            "Vị thế đối với quyền lực"
          ],
          [
            "Dân làm chủ",
            "Quyền và nghĩa vụ"
          ],
          [
            "Điều kiện",
            "Giáo dục và tự giác phấn đấu"
          ]
        ],
        "sourceSlides": [
          203,
          204
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Nhà nước vì nhân dân",
        "text": "Nhà nước vì dân phục vụ lợi ích và nguyện vọng của nhân dân, không có đặc quyền, đặc lợi, thực sự trong sạch, cần kiệm liêm chính. Chính phủ đặt quyền lợi dân lên trên hết; việc có lợi cho dân thì làm, việc có hại cho dân thì tránh.",
        "visual": [
          [
            "Mục đích",
            "Lợi ích và nguyện vọng của dân"
          ],
          [
            "Phẩm chất",
            "Không đặc quyền, đặc lợi; trong sạch"
          ],
          [
            "Phương châm",
            "Có lợi thì làm, có hại thì tránh"
          ]
        ],
        "sourceSlides": [
          205,
          206
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Vừa là đầy tớ, vừa là người lãnh đạo",
        "text": "Là đầy tớ thì phải trung thành, tận tụy, cần kiệm liêm chính, chí công vô tư, lo trước thiên hạ, vui sau thiên hạ. Là người lãnh đạo thì phải có trí tuệ, minh mẫn, sáng suốt, gần gũi nhân dân, trọng dụng hiền tài.",
        "visual": [
          [
            "Đầy tớ",
            "Trung thành, tận tụy, chí công vô tư"
          ],
          [
            "Lãnh đạo",
            "Trí tuệ, sáng suốt, gần dân, trọng dụng hiền tài"
          ]
        ],
        "sourceSlides": [
          207
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 42,
    "day": 117,
    "title": "Nhà nước hợp hiến, hợp pháp",
    "parts": [
      {
        "title": "Yêu sách – bốn nội dung đầu",
        "text": "Nhà nước pháp quyền gồm hợp hiến, hợp pháp; thượng tôn pháp luật; pháp quyền nhân nghĩa. Trong tám yêu sách ở slide 209, bốn nội dung đầu là tổng ân xá người bản xứ bị án tù chính trị; cải cách nền pháp lý; tự do báo chí và ngôn luận; tự do lập hội và hội họp.",
        "visual": [
          [
            "1",
            "Tổng ân xá tù chính trị"
          ],
          [
            "2",
            "Cải cách nền pháp lý"
          ],
          [
            "3",
            "Tự do báo chí, ngôn luận"
          ],
          [
            "4",
            "Tự do lập hội, hội họp"
          ]
        ],
        "sourceSlides": [
          208,
          209
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Yêu sách – bốn nội dung còn lại",
        "text": "Bốn yêu sách còn lại: tự do cư trú ở nước ngoài và xuất dương; tự do học tập, thành lập trường kỹ thuật và chuyên nghiệp; thay chế độ ra sắc lệnh bằng chế độ ra đạo luật; có đoàn đại biểu thường trực do người bản xứ bầu tại Nghị viện Pháp.",
        "visual": [
          [
            "5",
            "Cư trú, xuất dương"
          ],
          [
            "6",
            "Học tập, trường kỹ thuật và chuyên nghiệp"
          ],
          [
            "7",
            "Đạo luật thay sắc lệnh"
          ],
          [
            "8",
            "Đại biểu thường trực tại Nghị viện Pháp"
          ]
        ],
        "sourceSlides": [
          209
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Ba mốc xây dựng cơ sở hợp pháp",
        "text": "Ngày 3/9/1945, Hồ Chí Minh đề nghị có hiến pháp dân chủ và tổ chức tổng tuyển cử theo phổ thông đầu phiếu. Ngày 6/1/1946, tổng tuyển cử trực tiếp, bỏ phiếu kín thành công. Ngày 2/3/1946, Quốc hội khóa I họp phiên đầu tiên, bầu Người làm Chủ tịch Chính phủ liên hiệp đầu tiên. Slide 210 minh họa Hiến pháp năm 1946.",
        "visual": [
          [
            "3/9/1945",
            "Đề nghị hiến pháp và tổng tuyển cử"
          ],
          [
            "6/1/1946",
            "Tổng tuyển cử thắng lợi"
          ],
          [
            "2/3/1946",
            "Quốc hội khóa I họp phiên đầu tiên"
          ]
        ],
        "sourceSlides": [
          210,
          211
        ],
        "visualType": "timeline",
        "flow": true
      }
    ]
  },
  {
    "id": 43,
    "day": 117,
    "title": "Thượng tôn pháp luật và pháp quyền nhân nghĩa",
    "parts": [
      {
        "title": "Thượng tôn pháp luật",
        "text": "Nhà nước quản lý bằng Hiến pháp và pháp luật, đưa pháp luật vào cuộc sống, có cơ chế giám sát việc thực thi. Cần nâng cao hiểu biết và năng lực sử dụng luật của người dân, giáo dục ý thức tôn trọng và tuân thủ pháp luật. Slide 214 minh họa chống tham nhũng qua trừng phạt, chính sách tiền lương và quản lý tài sản.",
        "visual": [
          [
            "Quản lý",
            "Hiến pháp và pháp luật"
          ],
          [
            "Thực hiện",
            "Đưa pháp luật vào cuộc sống"
          ],
          [
            "Giám sát",
            "Cơ chế giám sát thi hành"
          ],
          [
            "Nhân dân",
            "Hiểu, sử dụng và tuân thủ pháp luật"
          ]
        ],
        "sourceSlides": [
          212,
          213,
          214
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Pháp quyền nhân nghĩa",
        "text": "Pháp quyền nhân nghĩa là Nhà nước tôn trọng, bảo đảm thực hiện đầy đủ các quyền con người và chăm lo lợi ích của mọi người. Bài giảng minh họa bằng hình ảnh Hồ Chí Minh cùng vua Lào thăm chùa Quán Sứ năm 1966 và hình ảnh tù binh Pháp.",
        "visual": [
          [
            "Quyền",
            "Tôn trọng, bảo đảm quyền con người"
          ],
          [
            "Lợi ích",
            "Chăm lo mọi người"
          ],
          [
            "Minh họa",
            "Chùa Quán Sứ 1966; tù binh Pháp"
          ]
        ],
        "sourceSlides": [
          215,
          216,
          217
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 44,
    "day": 117,
    "title": "Kiểm soát quyền lực và nhận diện tiêu cực",
    "parts": [
      {
        "title": "Mục đích kiểm soát quyền lực",
        "text": "Kiểm soát quyền lực nhà nước nhằm giữ vững bản chất Nhà nước, bảo đảm Nhà nước hoạt động có hiệu quả, phòng chống thoái hóa, biến chất trong đội ngũ cán bộ Nhà nước.",
        "visual": [
          [
            "Bản chất",
            "Giữ vững"
          ],
          [
            "Hiệu quả",
            "Bảo đảm hoạt động"
          ],
          [
            "Cán bộ",
            "Phòng chống thoái hóa, biến chất"
          ]
        ],
        "sourceSlides": [
          218,
          219
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Ba hình thức, hai cách kiểm soát",
        "text": "Ba hình thức kiểm soát quyền lực: phát huy vai trò, trách nhiệm của Đảng và kiểm tra, giám sát của cấp ủy; tổ chức bộ máy, phân công, phân nhiệm giữa các cơ quan nhà nước; Đảng dựa vào nhân dân để kiểm soát. Hai cách kiểm soát là từ trên xuống và từ dưới lên.",
        "visual": [
          [
            "Đảng",
            "Vai trò, trách nhiệm, kiểm tra giám sát"
          ],
          [
            "Bộ máy",
            "Phân công, phân nhiệm"
          ],
          [
            "Nhân dân",
            "Dựa vào nhân dân"
          ],
          [
            "Hai cách",
            "Trên xuống và dưới lên"
          ]
        ],
        "sourceSlides": [
          220,
          221,
          222,
          223
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Ba nhóm tiêu cực và căn bệnh mẹ",
        "text": "Đặc quyền, đặc lợi là hách dịch, cậy quyền với dân để vơ vét tiền của, lợi lộc. Tham ô, lãng phí, quan liêu là giặc nội xâm. Tư túng, chia rẽ, kiêu ngạo gây mất đoàn kết. Chủ nghĩa cá nhân là căn bệnh mẹ.",
        "visual": [
          [
            "Nhóm 1",
            "Đặc quyền, đặc lợi"
          ],
          [
            "Nhóm 2",
            "Tham ô, lãng phí, quan liêu"
          ],
          [
            "Nhóm 3",
            "Tư túng, chia rẽ, kiêu ngạo"
          ],
          [
            "Căn bệnh mẹ",
            "Chủ nghĩa cá nhân"
          ]
        ],
        "sourceSlides": [
          224
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 45,
    "day": 117,
    "title": "Phòng chống tiêu cực và vận dụng xây dựng Nhà nước",
    "parts": [
      {
        "title": "Ba biện pháp phòng chống đầu tiên",
        "text": "Nâng cao trình độ dân chủ, phát huy quyền làm chủ của nhân dân. Pháp luật Nhà nước và kỷ luật Đảng phải nghiêm minh, kiểm tra thường xuyên. Phạt nghiêm minh, đúng người đúng tội, nhưng lấy giáo dục, cảm hóa làm chủ yếu.",
        "visual": [
          [
            "Dân chủ",
            "Phát huy quyền làm chủ"
          ],
          [
            "Kỷ luật",
            "Nghiêm minh, kiểm tra thường xuyên"
          ],
          [
            "Xử lý",
            "Đúng người đúng tội; giáo dục là chủ yếu"
          ]
        ],
        "sourceSlides": [
          225
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Nêu gương và sức mạnh yêu nước",
        "text": "Cán bộ phải đi trước làm gương; cán bộ giữ chức vụ càng cao thì trách nhiệm nêu gương càng lớn. Phải huy động sức mạnh của chủ nghĩa yêu nước vào cuộc chiến chống tiêu cực trong Nhà nước.",
        "visual": [
          [
            "Nêu gương",
            "Chức vụ càng cao, trách nhiệm càng lớn"
          ],
          [
            "Nguồn lực",
            "Sức mạnh chủ nghĩa yêu nước"
          ]
        ],
        "sourceSlides": [
          225
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Bốn nội dung xây dựng Nhà nước",
        "text": "Hoàn thiện hệ thống pháp luật gắn với tổ chức thi hành, bảo đảm và bảo vệ quyền con người, quyền công dân. Xác định cơ chế phân công, phối hợp và kiểm soát quyền lực; xây dựng đội ngũ cán bộ, công chức; đẩy mạnh phòng chống tham nhũng, lãng phí, quan liêu, hách dịch, cửa quyền.",
        "visual": [
          [
            "Pháp luật",
            "Hoàn thiện và thi hành; bảo vệ quyền"
          ],
          [
            "Quyền lực",
            "Phân công, phối hợp, kiểm soát"
          ],
          [
            "Đội ngũ",
            "Cán bộ, công chức"
          ],
          [
            "Chống tiêu cực",
            "Tham nhũng, lãng phí, quan liêu, hách dịch, cửa quyền"
          ]
        ],
        "sourceSlides": [
          229,
          230
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Vai trò lãnh đạo của Đảng trong xây dựng Nhà nước",
        "text": "Đổi mới, tăng cường sự lãnh đạo của Đảng đối với Nhà nước, nâng cao hiệu quả và đổi mới phương thức lãnh đạo. Bản chất, tính chất của Nhà nước gắn với vai trò, trách nhiệm của Đảng. Sự trong sạch, vững mạnh của Đảng là yếu tố quyết định thành công xây dựng Nhà nước theo tư tưởng Hồ Chí Minh.",
        "visual": [
          [
            "Lãnh đạo",
            "Đổi mới, tăng cường"
          ],
          [
            "Quan hệ",
            "Bản chất Nhà nước gắn trách nhiệm Đảng"
          ],
          [
            "Quyết định",
            "Đảng trong sạch, vững mạnh"
          ]
        ],
        "sourceSlides": [
          231,
          232
        ],
        "visualType": "flow",
        "flow": true
      }
    ]
  },

  {
    "id": 46,
    "day": 118,
    "title": "Ôn Ngày 11.7 (+1 ngày)",
    "reviewOf": 117,
    "parts": [
      {
        "title": "Ba nội dung về Nhà nước",
        "text": "Nhà nước dân chủ là của dân, do dân, vì dân. Nhà nước pháp quyền gồm hợp hiến, hợp pháp; thượng tôn pháp luật; pháp quyền nhân nghĩa. Nhà nước trong sạch, vững mạnh cần kiểm soát quyền lực và phòng chống tiêu cực.",
        "visual": [
          [
            "Dân chủ",
            "Của dân · do dân · vì dân"
          ],
          [
            "Pháp quyền",
            "Hợp hiến, hợp pháp · thượng tôn · nhân nghĩa"
          ],
          [
            "Trong sạch",
            "Kiểm soát quyền lực · chống tiêu cực"
          ]
        ],
        "sourceSlides": [
          201,
          203,
          205,
          208,
          218,
          224
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 47,
    "day": 118,
    "title": "Ôn Ngày 11.5 (+3 ngày)",
    "reviewOf": 115,
    "parts": [
      {
        "title": "CNXH và độc lập dân tộc",
        "text": "Độc lập dân tộc là cơ sở, tiền đề tiến lên chủ nghĩa xã hội; chủ nghĩa xã hội bảo đảm độc lập dân tộc vững chắc. Nội lực dân tộc, nhân dân là động lực quyết định. Ba điều kiện bảo đảm: Đảng lãnh đạo, đại đoàn kết toàn dân tộc, gắn bó với cách mạng thế giới.",
        "visual": [
          [
            "Quan hệ",
            "Tiền đề ↔ bảo đảm"
          ],
          [
            "Động lực",
            "Nội lực dân tộc, nhân dân"
          ],
          [
            "Điều kiện",
            "Đảng · toàn dân · quốc tế"
          ]
        ],
        "sourceSlides": [
          153,
          154,
          161,
          164,
          168
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 48,
    "day": 118,
    "title": "Ôn Ngày 11.1 (+7 ngày)",
    "reviewOf": 111,
    "parts": [
      {
        "title": "Khái niệm và phương pháp",
        "text": "Tư tưởng Hồ Chí Minh là hệ thống quan điểm toàn diện và sâu sắc về những vấn đề cơ bản của cách mạng Việt Nam. Phương pháp luận: thống nhất tính đảng và tính khoa học, lý luận và thực tiễn; quan điểm lịch sử - cụ thể, toàn diện - hệ thống, kế thừa - phát triển.",
        "visual": [
          [
            "Khái niệm",
            "Hệ thống quan điểm"
          ],
          [
            "Hai thống nhất",
            "Đảng – khoa học; lý luận – thực tiễn"
          ],
          [
            "Ba quan điểm",
            "Lịch sử – cụ thể; toàn diện – hệ thống; kế thừa – phát triển"
          ]
        ],
        "sourceSlides": [
          8,
          17,
          19,
          20,
          22
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 49,
    "day": 118,
    "title": "Vai trò chiến lược của đại đoàn kết",
    "parts": [
      {
        "title": "Vấn đề sống còn",
        "text": "Đại đoàn kết toàn dân tộc có ý nghĩa chiến lược, quyết định thành bại của cách mạng. Mỗi giai đoạn có thể điều chỉnh chính sách và phương pháp tập hợp, nhưng không thay đổi chủ trương đại đoàn kết. Đoàn kết, đoàn kết, đại đoàn kết; thành công, thành công, đại thành công.",
        "visual": [
          [
            "Vai trò",
            "Quyết định thành bại"
          ],
          [
            "Có thể đổi",
            "Chính sách, phương pháp"
          ],
          [
            "Không đổi",
            "Chủ trương đại đoàn kết"
          ]
        ],
        "sourceSlides": [
          233,
          234,
          235,
          236,
          237,
          238,
          239
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Mục tiêu và nhiệm vụ hàng đầu",
        "text": "Đại đoàn kết là mục tiêu, nhiệm vụ hàng đầu của cách mạng Việt Nam và của Đảng, phải quán triệt trong mọi đường lối, chủ trương. Đoàn kết là yêu cầu khách quan của quần chúng. Đảng tập hợp, hướng dẫn quần chúng tạo sức mạnh tổng hợp vì độc lập, tự do, hạnh phúc.",
        "visual": [
          [
            "Đảng",
            "Nhiệm vụ hàng đầu"
          ],
          [
            "Quần chúng",
            "Yêu cầu khách quan"
          ],
          [
            "Mục tiêu",
            "Độc lập, tự do, hạnh phúc"
          ]
        ],
        "sourceSlides": [
          240,
          241
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 50,
    "day": 118,
    "title": "Lực lượng và điều kiện đại đoàn kết",
    "parts": [
      {
        "title": "Chủ thể toàn dân",
        "text": "Chủ thể đại đoàn kết là toàn thể nhân dân, tất cả người Việt Nam yêu nước thuộc các giai cấp, tầng lớp, giới, đồng bào, tôn giáo. Nhân dân vừa là con người Việt Nam cụ thể, vừa là tập hợp đông đảo quần chúng. Phải đứng vững trên lập trường giai cấp công nhân, giải quyết hài hòa quan hệ giai cấp và dân tộc.",
        "visual": [
          [
            "Chủ thể",
            "Mọi người Việt Nam yêu nước"
          ],
          [
            "Nhân dân",
            "Cá nhân và quần chúng"
          ],
          [
            "Lập trường",
            "Giai cấp công nhân, hài hòa với dân tộc"
          ]
        ],
        "sourceSlides": [
          242,
          243,
          244,
          245,
          247
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Nền tảng và hạt nhân",
        "text": "Công nhân, nông dân và trí thức là nền tảng của khối đại đoàn kết toàn dân tộc. Nền tảng càng vững chắc thì khối đoàn kết càng mở rộng. Đoàn kết trong Đảng tạo sức mạnh cho khối đại đoàn kết và cách mạng Việt Nam.",
        "visual": [
          [
            "Nền tảng",
            "Công nhân – nông dân – trí thức"
          ],
          [
            "Quan hệ",
            "Nền tảng vững, đoàn kết mở rộng"
          ],
          [
            "Đảng",
            "Đoàn kết trong Đảng"
          ]
        ],
        "sourceSlides": [
          248,
          249,
          250
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Bốn điều kiện xây dựng",
        "text": "Bốn điều kiện xây dựng khối đại đoàn kết: lấy lợi ích chung làm điểm quy tụ, tôn trọng lợi ích khác biệt chính đáng; kế thừa truyền thống yêu nước, nhân nghĩa, đoàn kết; có lòng khoan dung, độ lượng; có niềm tin vào nhân dân.",
        "visual": [
          [
            "Điểm quy tụ",
            "Lợi ích chung, tôn trọng khác biệt"
          ],
          [
            "Truyền thống",
            "Yêu nước, nhân nghĩa, đoàn kết"
          ],
          [
            "Thái độ",
            "Khoan dung, độ lượng"
          ],
          [
            "Niềm tin",
            "Vào nhân dân"
          ]
        ],
        "sourceSlides": [
          251,
          252
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Minh họa chương trình Việt Minh",
        "text": "Slide 246 minh họa Chương trình Việt Minh và Mười chính sách lớn của Việt Minh. Các chính sách bao quát độc lập dân tộc, quyền tự do dân chủ và bình quyền, ruộng đất, lao động, giáo dục, kinh tế, đối ngoại. Đây là minh họa cho việc tập hợp rộng rãi nhân dân bằng lợi ích chung.",
        "visual": [
          [
            "Tài liệu",
            "Chương trình và Mười chính sách lớn"
          ],
          [
            "Phạm vi",
            "Độc lập, dân chủ, kinh tế, xã hội"
          ],
          [
            "Ý nghĩa minh họa",
            "Tập hợp rộng rãi nhân dân"
          ]
        ],
        "sourceSlides": [
          246
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 51,
    "day": 118,
    "title": "Mặt trận dân tộc thống nhất",
    "parts": [
      {
        "title": "Hình thức tổ chức",
        "text": "Khối đại đoàn kết toàn dân tộc chỉ trở thành lực lượng to lớn, có sức mạnh khi được tập hợp, tổ chức thành một khối vững chắc là Mặt trận dân tộc thống nhất.",
        "visual": [
          [
            "Đầu vào",
            "Khối đại đoàn kết toàn dân tộc"
          ],
          [
            "Tổ chức",
            "Mặt trận dân tộc thống nhất"
          ],
          [
            "Kết quả",
            "Lực lượng to lớn, có sức mạnh"
          ]
        ],
        "sourceSlides": [
          253
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Các mốc 1930–1939",
        "text": "Các hình thức Mặt trận theo slide 254: Hội phản đế đồng minh năm 1930; Phản đế liên minh năm 1935; Mặt trận Thống nhất Nhân dân Phản đế năm 1936; Mặt trận Dân chủ Đông Dương năm 1938; Mặt trận Thống nhất Dân tộc Phản đế Đông Dương năm 1939.",
        "visual": [
          [
            "1930",
            "Hội phản đế đồng minh"
          ],
          [
            "1935",
            "Phản đế liên minh"
          ],
          [
            "1936",
            "Thống nhất Nhân dân Phản đế"
          ],
          [
            "1938",
            "Dân chủ Đông Dương"
          ],
          [
            "1939",
            "Thống nhất Dân tộc Phản đế Đông Dương"
          ]
        ],
        "sourceSlides": [
          254
        ],
        "visualType": "timeline",
        "flow": true
      },
      {
        "title": "Các mốc 1941–1976",
        "text": "Các mốc còn lại theo slide 254: Việt Minh năm 1941; Mặt trận Liên Việt năm 1951; Mặt trận Tổ quốc Việt Nam năm 1955 và 1976. Tên gọi và hình thức tổ chức thay đổi qua các giai đoạn.",
        "visual": [
          [
            "1941",
            "Việt Minh"
          ],
          [
            "1951",
            "Mặt trận Liên Việt"
          ],
          [
            "1955 và 1976",
            "Mặt trận Tổ quốc Việt Nam"
          ]
        ],
        "sourceSlides": [
          254
        ],
        "visualType": "timeline",
        "flow": true
      },
      {
        "title": "Nguyên tắc nền tảng và vai trò Đảng",
        "text": "Mặt trận xây dựng trên nền tảng liên minh công nhân, nông dân, trí thức dưới sự lãnh đạo của Đảng. Đảng vừa là thành viên, vừa là lực lượng lãnh đạo Mặt trận; không có lợi ích riêng tách khỏi lợi ích toàn dân tộc. Đảng nắm bắt thực tiễn, vạch đường lối và phương pháp phù hợp.",
        "visual": [
          [
            "Nền tảng",
            "Liên minh công – nông – trí"
          ],
          [
            "Đảng",
            "Thành viên và lãnh đạo"
          ],
          [
            "Phương thức",
            "Nắm thực tiễn, vạch đường lối"
          ]
        ],
        "sourceSlides": [
          255,
          256,
          257
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Hiệp thương dân chủ",
        "text": "Mặt trận hoạt động theo nguyên tắc hiệp thương dân chủ để quy tụ các tầng lớp, giai cấp, đảng phái, dân tộc, tôn giáo. Lợi ích chung phải được tôn trọng; lợi ích riêng không phù hợp cần giải quyết trên cơ sở lợi ích chung của dân tộc.",
        "visual": [
          [
            "Nguyên tắc",
            "Hiệp thương dân chủ"
          ],
          [
            "Tập hợp",
            "Nhiều thành phần khác nhau"
          ],
          [
            "Giải quyết",
            "Lợi ích chung làm cơ sở"
          ]
        ],
        "sourceSlides": [
          258,
          259
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Đoàn kết lâu dài, chân thành",
        "text": "Đoàn kết lâu dài, chặt chẽ, chân thành, giúp đỡ nhau cùng tiến bộ. Phương châm cầu đồng tồn dị: lấy cái chung hạn chế cái riêng, cái khác biệt. Đoàn kết thực sự vừa đoàn kết vừa đấu tranh, học cái tốt, phê bình cái sai trên lập trường thân ái, vì nước, vì dân.",
        "visual": [
          [
            "Yêu cầu",
            "Lâu dài, chặt chẽ, chân thành"
          ],
          [
            "Phương châm",
            "Cầu đồng tồn dị"
          ],
          [
            "Thực chất",
            "Đoàn kết và đấu tranh thân ái"
          ]
        ],
        "sourceSlides": [
          260,
          261,
          262
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 52,
    "day": 118,
    "title": "Ba phương thức xây dựng đại đoàn kết",
    "parts": [
      {
        "title": "Vận động quần chúng",
        "text": "Làm tốt vận động quần chúng để thu hút, đoàn kết mọi người, tạo động lực phát triển kinh tế, xã hội và văn hóa. Đảng, Nhà nước giáo dục, tuyên truyền, hướng dẫn nhân dân thực hiện chủ trương, đường lối, chính sách và pháp luật.",
        "visual": [
          [
            "Phương thức",
            "Vận động quần chúng"
          ],
          [
            "Mục tiêu",
            "Động lực phát triển"
          ],
          [
            "Thực hiện",
            "Giáo dục, tuyên truyền, hướng dẫn"
          ]
        ],
        "sourceSlides": [
          263,
          264,
          265
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Đoàn thể phù hợp",
        "text": "Thành lập đoàn thể, tổ chức quần chúng phù hợp từng giai cấp, dân tộc, vùng miền. Các tổ chức tập hợp, giáo dục, rèn luyện, vận động nhân dân tham gia cách mạng và bảo vệ quyền, lợi ích của mình.",
        "visual": [
          [
            "Tổ chức",
            "Phù hợp từng đối tượng"
          ],
          [
            "Nhiệm vụ",
            "Tập hợp, giáo dục, rèn luyện"
          ],
          [
            "Quyền lợi",
            "Tham gia và bảo vệ lợi ích"
          ]
        ],
        "sourceSlides": [
          266,
          267
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Tập hợp trong Mặt trận",
        "text": "Các đoàn thể và tổ chức quần chúng được tập hợp, đoàn kết trong Mặt trận dân tộc thống nhất. Mặt trận càng rộng rãi, chặt chẽ, thống nhất thì khối đại đoàn kết càng mạnh mẽ, bền vững. Đoàn thể và Mặt trận là sợi dây gắn kết Đảng với nhân dân.",
        "visual": [
          [
            "Tập hợp",
            "Trong Mặt trận"
          ],
          [
            "Hiệu quả",
            "Rộng rãi, chặt chẽ, bền vững"
          ],
          [
            "Liên hệ",
            "Đảng với nhân dân"
          ]
        ],
        "sourceSlides": [
          268,
          269
        ],
        "visualType": "flow",
        "flow": true
      }
    ]
  },
  {
    "id": 53,
    "day": 118,
    "title": "Sự cần thiết của đoàn kết quốc tế",
    "parts": [
      {
        "title": "Kết hợp hai sức mạnh",
        "text": "Đoàn kết quốc tế nhằm kết hợp sức mạnh dân tộc với sức mạnh thời đại, tập hợp lực lượng bên ngoài, tranh thủ sự đồng tình, ủng hộ, giúp đỡ của bạn bè quốc tế. Sức mạnh dân tộc tổng hợp yếu tố vật chất và tinh thần; sức mạnh thời đại là sức mạnh phong trào cách mạng thế giới.",
        "visual": [
          [
            "Dân tộc",
            "Vật chất và tinh thần"
          ],
          [
            "Thời đại",
            "Phong trào cách mạng thế giới"
          ],
          [
            "Mục đích",
            "Tạo sức mạnh tổng hợp"
          ]
        ],
        "sourceSlides": [
          270,
          271,
          272,
          273
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Góp phần thực hiện mục tiêu thời đại",
        "text": "Đoàn kết quốc tế còn nhằm cùng nhân dân thế giới thực hiện thắng lợi các mục tiêu cách mạng thời đại: hòa bình, độc lập dân tộc và chủ nghĩa xã hội. Chủ nghĩa yêu nước chân chính gắn với chủ nghĩa quốc tế vô sản. Hồ Chí Minh kiên trì củng cố đoàn kết các lực lượng cách mạng thế giới.",
        "visual": [
          [
            "Mục tiêu",
            "Hòa bình, độc lập dân tộc, CNXH"
          ],
          [
            "Tư tưởng",
            "Yêu nước chân chính + quốc tế vô sản"
          ],
          [
            "Thực tiễn",
            "Củng cố đoàn kết quốc tế"
          ]
        ],
        "sourceSlides": [
          274,
          275,
          276,
          278,
          279
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Chống tư tưởng cản trở đoàn kết",
        "text": "Tăng cường đoàn kết quốc tế cần chống chủ nghĩa cơ hội, chủ nghĩa vị kỷ dân tộc, chủ nghĩa sôvanh; giáo dục chủ nghĩa yêu nước chân chính kết hợp với chủ nghĩa quốc tế vô sản.",
        "visual": [
          [
            "Chống",
            "Cơ hội, vị kỷ dân tộc, sôvanh"
          ],
          [
            "Giáo dục",
            "Yêu nước chân chính và quốc tế vô sản"
          ]
        ],
        "sourceSlides": [
          277
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 54,
    "day": 118,
    "title": "Lực lượng đoàn kết quốc tế",
    "parts": [
      {
        "title": "Bốn lực lượng theo slide 280",
        "text": "Bài giảng liệt kê bốn lực lượng: phong trào cộng sản và công nhân quốc tế; phong trào giải phóng dân tộc; phong trào hòa bình, dân chủ; phong trào phản chiến của nhân dân các nước.",
        "visual": [
          [
            "1",
            "Cộng sản và công nhân quốc tế"
          ],
          [
            "2",
            "Giải phóng dân tộc"
          ],
          [
            "3",
            "Hòa bình, dân chủ"
          ],
          [
            "4",
            "Phản chiến của nhân dân các nước"
          ]
        ],
        "sourceSlides": [
          280
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Công nhân và giải phóng dân tộc",
        "text": "Đoàn kết giai cấp công nhân quốc tế là bảo đảm vững chắc cho thắng lợi của chủ nghĩa cộng sản. Với phong trào giải phóng dân tộc, cần đoàn kết giữa các dân tộc thuộc địa và giữa cách mạng thuộc địa với cách mạng vô sản chính quốc.",
        "visual": [
          [
            "Công nhân quốc tế",
            "Bảo đảm thắng lợi"
          ],
          [
            "Thuộc địa",
            "Đoàn kết giữa các dân tộc"
          ],
          [
            "Chính quốc",
            "Đoàn kết với cách mạng thuộc địa"
          ]
        ],
        "sourceSlides": [
          281,
          282
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Hòa bình, dân chủ và phản chiến",
        "text": "Đối với lực lượng tiến bộ, người yêu chuộng hòa bình, dân chủ, tự do và công lý, Hồ Chí Minh gắn cuộc đấu tranh với các mục tiêu chung đó để tranh thủ sự ủng hộ, khơi gợi lương tri thế giới. Phong trào phản chiến của nhân dân các nước ủng hộ nhân dân Việt Nam.",
        "visual": [
          [
            "Điểm chung",
            "Hòa bình, dân chủ, tự do, công lý"
          ],
          [
            "Cách tập hợp",
            "Khơi gợi lương tri"
          ],
          [
            "Minh họa",
            "Phong trào phản chiến"
          ]
        ],
        "sourceSlides": [
          283,
          284
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 55,
    "day": 118,
    "title": "Bốn hình thức tổ chức đoàn kết quốc tế",
    "parts": [
      {
        "title": "Bốn mặt trận",
        "text": "Đoàn kết quốc tế là vấn đề có tính nguyên tắc, không phải thủ đoạn chính trị. Bốn hình thức: Mặt trận đại đoàn kết giữa các dân tộc; Mặt trận Việt Nam – Lào – Campuchia; Mặt trận nhân dân Á - Phi đoàn kết với Việt Nam; Mặt trận nhân dân thế giới đoàn kết với Việt Nam.",
        "visual": [
          [
            "Tính chất",
            "Nguyên tắc"
          ],
          [
            "1 và 2",
            "Các dân tộc; Việt Nam – Lào – Campuchia"
          ],
          [
            "3",
            "Nhân dân Á - Phi"
          ],
          [
            "4",
            "Nhân dân thế giới"
          ]
        ],
        "sourceSlides": [
          285,
          286
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Chính quốc – thuộc địa và Đông Dương",
        "text": "Năm 1924, Hồ Chí Minh nêu quan điểm thành lập Mặt trận thống nhất nhân dân chính quốc và thuộc địa. Từ năm 1941, thành lập Việt Minh, giúp Lào và Campuchia thành lập mặt trận yêu nước để khơi dậy sức mạnh và quyền tự quyết của mỗi dân tộc.",
        "visual": [
          [
            "1924",
            "Mặt trận chính quốc – thuộc địa"
          ],
          [
            "1941",
            "Việt Minh; mặt trận yêu nước Lào, Campuchia"
          ],
          [
            "Nguyên tắc",
            "Quyền tự quyết mỗi dân tộc"
          ]
        ],
        "sourceSlides": [
          287
        ],
        "visualType": "timeline",
        "flow": true
      },
      {
        "title": "Mặt trận Á - Phi",
        "text": "Hồ Chí Minh củng cố hữu nghị, hợp tác với Trung Quốc và đoàn kết các dân tộc châu Á, châu Phi giành độc lập. Từ những năm 20 thế kỷ XX, Người tham gia sáng lập Hội Liên hiệp thuộc địa tại Pháp và Hội Liên hiệp các dân tộc bị áp bức tại Trung Quốc, góp phần đặt cơ sở cho Mặt trận Á - Phi.",
        "visual": [
          [
            "Hữu nghị",
            "Trung Quốc; các dân tộc Á - Phi"
          ],
          [
            "Pháp",
            "Hội Liên hiệp thuộc địa"
          ],
          [
            "Trung Quốc",
            "Hội Liên hiệp các dân tộc bị áp bức"
          ]
        ],
        "sourceSlides": [
          288,
          289
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Mặt trận nhân dân thế giới",
        "text": "Trong giai đoạn giành độc lập, xây dựng quan hệ với Mặt trận dân chủ và lực lượng đồng minh chống phát xít, nâng cao vị thế Việt Nam. Trong kháng chiến chống thực dân Pháp và đế quốc Mỹ, tranh thủ sự đồng tình, ủng hộ của các nước xã hội chủ nghĩa và bạn bè quốc tế.",
        "visual": [
          [
            "Giành độc lập",
            "Mặt trận dân chủ, đồng minh chống phát xít"
          ],
          [
            "Kết quả",
            "Nâng cao vị thế"
          ],
          [
            "Kháng chiến",
            "Tranh thủ các nước XHCN, bạn bè quốc tế"
          ]
        ],
        "sourceSlides": [
          290
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 56,
    "day": 118,
    "title": "Hai nguyên tắc đoàn kết quốc tế",
    "parts": [
      {
        "title": "Thống nhất mục tiêu và lợi ích",
        "text": "Đoàn kết quốc tế trên cơ sở thống nhất mục tiêu và lợi ích, có lý, có tình; phải tìm những điểm tương đồng. Bài giảng phân biệt ba đối tượng: các dân tộc trên thế giới, phong trào cộng sản và công nhân quốc tế, các lực lượng tiến bộ trên thế giới.",
        "visual": [
          [
            "Cơ sở",
            "Thống nhất mục tiêu, lợi ích"
          ],
          [
            "Phương châm",
            "Có lý, có tình"
          ],
          [
            "Đối tượng",
            "Dân tộc; cộng sản, công nhân; tiến bộ"
          ]
        ],
        "sourceSlides": [
          291,
          292
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Độc lập, tự chủ",
        "text": "Đoàn kết quốc tế trên cơ sở độc lập, tự chủ. Tranh thủ sự đồng tình, ủng hộ, giúp đỡ của các lực lượng quốc tế nhằm tăng thêm nội lực, tạo sức mạnh thực hiện thắng lợi nhiệm vụ cách mạng đã đặt ra.",
        "visual": [
          [
            "Cơ sở",
            "Độc lập, tự chủ"
          ],
          [
            "Bên ngoài",
            "Đồng tình, ủng hộ, giúp đỡ"
          ],
          [
            "Mục đích",
            "Tăng nội lực"
          ]
        ],
        "sourceSlides": [
          293
        ],
        "visualType": "flow",
        "flow": true
      }
    ]
  },
  {
    "id": 57,
    "day": 118,
    "title": "Vận dụng đoàn kết trong giai đoạn hiện nay",
    "parts": [
      {
        "title": "Ba hướng vận dụng",
        "text": "Quán triệt tư tưởng đại đoàn kết và đoàn kết quốc tế trong hoạch định đường lối của Đảng; xây dựng đại đoàn kết trên nền tảng công - nông - trí dưới sự lãnh đạo của Đảng; kết hợp đại đoàn kết toàn dân tộc với đoàn kết quốc tế. Slide 297 minh họa chương trình 65 năm nghĩa tình Việt Nam – Cuba năm 2025.",
        "visual": [
          [
            "Đường lối",
            "Quán triệt tư tưởng đoàn kết"
          ],
          [
            "Nền tảng",
            "Công - nông - trí, Đảng lãnh đạo"
          ],
          [
            "Kết hợp",
            "Trong nước và quốc tế"
          ],
          [
            "Minh họa",
            "Việt Nam – Cuba năm 2025"
          ]
        ],
        "sourceSlides": [
          294,
          295,
          296,
          297
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Năm việc xây dựng đại đoàn kết",
        "text": "Đẩy mạnh tuyên truyền; tăng cường lãnh đạo của Đảng và quản lý của Nhà nước; giải quyết tốt quan hệ lợi ích giữa các giai cấp, tầng lớp; tăng cường quan hệ mật thiết giữa nhân dân với Đảng, Nhà nước; đấu tranh với quan điểm phá hoại, chia rẽ khối đại đoàn kết.",
        "visual": [
          [
            "1",
            "Tuyên truyền"
          ],
          [
            "2",
            "Lãnh đạo, quản lý"
          ],
          [
            "3",
            "Quan hệ lợi ích"
          ],
          [
            "4",
            "Gắn bó với dân"
          ],
          [
            "5",
            "Chống chia rẽ"
          ]
        ],
        "sourceSlides": [
          298
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Bốn việc kết hợp đoàn kết",
        "text": "Đoàn kết để thực hiện dân giàu, nước mạnh, dân chủ, công bằng, văn minh; hội nhập quốc tế, là bạn của tất cả các nước, phấn đấu vì hòa bình, độc lập, phát triển; nêu cao độc lập, tự chủ, tự lực tự cường, kết hợp sức mạnh dân tộc với thời đại; xây dựng Đảng trong sạch, vững mạnh làm hạt nhân đoàn kết.",
        "visual": [
          [
            "Mục tiêu",
            "Dân giàu, nước mạnh, dân chủ, công bằng, văn minh"
          ],
          [
            "Hội nhập",
            "Hòa bình, độc lập, phát triển"
          ],
          [
            "Nội lực",
            "Độc lập, tự chủ, tự lực tự cường"
          ],
          [
            "Hạt nhân",
            "Đảng trong sạch, vững mạnh"
          ]
        ],
        "sourceSlides": [
          299
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },

  {
    "id": 58,
    "day": 119,
    "title": "Ôn Ngày 11.8 (+1 ngày)",
    "reviewOf": 118,
    "parts": [
      {
        "title": "Đại đoàn kết dân tộc",
        "text": "Đại đoàn kết quyết định thành bại của cách mạng, là mục tiêu và nhiệm vụ hàng đầu. Chủ thể là toàn thể nhân dân yêu nước, nền tảng công nhân, nông dân, trí thức; hình thức tổ chức là Mặt trận dân tộc thống nhất.",
        "visual": [
          [
            "Vai trò",
            "Chiến lược, hàng đầu"
          ],
          [
            "Lực lượng",
            "Toàn dân; công – nông – trí"
          ],
          [
            "Tổ chức",
            "Mặt trận dân tộc thống nhất"
          ]
        ],
        "sourceSlides": [
          237,
          240,
          243,
          248,
          253
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Đoàn kết quốc tế",
        "text": "Đoàn kết quốc tế kết hợp sức mạnh dân tộc với sức mạnh thời đại, góp phần thực hiện mục tiêu hòa bình, độc lập dân tộc và chủ nghĩa xã hội. Hai nguyên tắc: thống nhất mục tiêu, lợi ích, có lý có tình; độc lập, tự chủ.",
        "visual": [
          [
            "Vai trò",
            "Kết hợp hai sức mạnh; mục tiêu thời đại"
          ],
          [
            "Nguyên tắc 1",
            "Thống nhất mục tiêu, lợi ích"
          ],
          [
            "Nguyên tắc 2",
            "Độc lập, tự chủ"
          ]
        ],
        "sourceSlides": [
          271,
          274,
          275,
          291,
          292,
          293
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 59,
    "day": 119,
    "title": "Ôn Ngày 11.6 (+3 ngày)",
    "reviewOf": 116,
    "parts": [
      {
        "title": "Đảng và nguyên tắc xây dựng",
        "text": "Đảng Cộng sản Việt Nam ra đời do kết hợp chủ nghĩa Mác - Lênin, phong trào công nhân và phong trào yêu nước. Đảng là đạo đức, là văn minh; cán bộ là cái gốc của mọi công việc. Xây dựng Đảng trong sạch, vững mạnh phải gắn đường lối đúng với tổ chức thực hiện và chỉnh đốn Đảng.",
        "visual": [
          [
            "Ra đời",
            "Ba yếu tố"
          ],
          [
            "Xây dựng",
            "Đạo đức, văn minh; cán bộ"
          ],
          [
            "Vận dụng",
            "Đường lối · thực hiện · chỉnh đốn"
          ]
        ],
        "sourceSlides": [
          183,
          184,
          189,
          190,
          194,
          227
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 60,
    "day": 119,
    "title": "Ôn Ngày 11.2 (+7 ngày)",
    "reviewOf": 112,
    "parts": [
      {
        "title": "Ba nhóm cơ sở",
        "text": "Cơ sở thực tiễn gồm Việt Nam và thế giới. Cơ sở lý luận gồm truyền thống dân tộc, tinh hoa văn hóa nhân loại và chủ nghĩa Mác - Lênin giữ vai trò quyết định. Nhân tố chủ quan gồm phẩm chất và tài năng hoạt động, tổng kết thực tiễn của Hồ Chí Minh.",
        "visual": [
          [
            "Thực tiễn",
            "Việt Nam và thế giới"
          ],
          [
            "Lý luận",
            "Dân tộc · nhân loại · Mác - Lênin"
          ],
          [
            "Chủ quan",
            "Phẩm chất · tài năng"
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
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 61,
    "day": 119,
    "title": "Khái niệm văn hóa",
    "parts": [
      {
        "title": "Bốn cách tiếp cận",
        "text": "Bài giảng nêu bốn cách tiếp cận văn hóa: theo nghĩa rộng, theo phương thức sử dụng công cụ sinh hoạt, theo nghĩa hẹp và theo nghĩa hẹp hơn.",
        "visual": [
          [
            "1",
            "Nghĩa rộng"
          ],
          [
            "2",
            "Phương thức sử dụng công cụ sinh hoạt"
          ],
          [
            "3",
            "Nghĩa hẹp"
          ],
          [
            "4",
            "Nghĩa hẹp hơn"
          ]
        ],
        "sourceSlides": [
          300,
          301,
          302
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Định nghĩa và ý nghĩa nhân văn",
        "text": "Văn hóa là sự tổng hợp của mọi phương thức sinh hoạt cùng với biểu hiện của nó mà loài người đã sản sinh ra nhằm thích ứng những nhu cầu đời sống và đòi hỏi của sự sinh tồn. Văn hóa không chỉ biểu hiện ở kết quả và mục đích sáng tạo mà còn ở phương thức sử dụng các kết quả đó.",
        "visual": [
          [
            "Khái niệm",
            "Tổng hợp phương thức sinh hoạt"
          ],
          [
            "Mục đích",
            "Nhu cầu đời sống, sinh tồn"
          ],
          [
            "Nét nhân văn",
            "Kết quả, mục đích và cách sử dụng"
          ]
        ],
        "sourceSlides": [
          303
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 62,
    "day": 119,
    "title": "Quan hệ văn hóa với chính trị, kinh tế, xã hội",
    "parts": [
      {
        "title": "Văn hóa và chính trị",
        "text": "Tiến hành cách mạng giải phóng dân tộc, giải phóng chính trị để mở đường cho văn hóa phát triển. Đồng thời, văn hóa phải phục vụ nhiệm vụ chính trị.",
        "visual": [
          [
            "Tiền đề",
            "Giải phóng dân tộc, chính trị"
          ],
          [
            "Kết quả",
            "Mở đường cho văn hóa phát triển"
          ],
          [
            "Chiều trở lại",
            "Phục vụ nhiệm vụ chính trị"
          ]
        ],
        "sourceSlides": [
          304
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Văn hóa và kinh tế",
        "text": "Văn hóa là kiến trúc thượng tầng. Văn hóa tác động tích cực trở lại kinh tế.",
        "visual": [
          [
            "Vị trí",
            "Kiến trúc thượng tầng"
          ],
          [
            "Tác động",
            "Tích cực trở lại kinh tế"
          ]
        ],
        "sourceSlides": [
          305
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Văn hóa và xã hội",
        "text": "Cách mạng giải phóng dân tộc dẫn tới giải phóng chính trị, giải phóng xã hội, tạo điều kiện để văn hóa phát triển.",
        "visual": [
          [
            "Bước 1",
            "Cách mạng giải phóng dân tộc"
          ],
          [
            "Bước 2",
            "Giải phóng chính trị và xã hội"
          ],
          [
            "Bước 3",
            "Văn hóa phát triển"
          ]
        ],
        "sourceSlides": [
          306
        ],
        "visualType": "flow",
        "flow": true
      }
    ]
  },
  {
    "id": 63,
    "day": 119,
    "title": "Bản sắc dân tộc và tiếp thu tinh hoa nhân loại",
    "parts": [
      {
        "title": "Hai mặt của bản sắc",
        "text": "Bản sắc văn hóa dân tộc về nội dung là lòng yêu nước, thương nòi, tinh thần độc lập, tự cường, tự tôn dân tộc. Về hình thức là cốt cách văn hóa, ngôn ngữ, phong tục, tập quán, lễ hội, truyền thống. Bản sắc có ý nghĩa quan trọng đối với xây dựng và bảo vệ Tổ quốc.",
        "visual": [
          [
            "Nội dung",
            "Yêu nước, thương nòi, độc lập, tự cường, tự tôn"
          ],
          [
            "Hình thức",
            "Cốt cách, ngôn ngữ, phong tục, tập quán, lễ hội, truyền thống"
          ],
          [
            "Giá trị",
            "Xây dựng và bảo vệ Tổ quốc"
          ]
        ],
        "sourceSlides": [
          307,
          308
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Ba yêu cầu giao lưu tiếp biến",
        "text": "Giao lưu tiếp biến văn hóa phải chắt lọc tinh hoa văn hóa nhân loại, xây dựng văn hóa Việt Nam hợp với tinh thần dân chủ, lấy văn hóa dân tộc làm gốc để tiếp thu văn hóa nhân loại.",
        "visual": [
          [
            "Tiếp thu",
            "Chắt lọc tinh hoa"
          ],
          [
            "Xây dựng",
            "Hợp tinh thần dân chủ"
          ],
          [
            "Gốc",
            "Văn hóa dân tộc"
          ]
        ],
        "sourceSlides": [
          309
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 64,
    "day": 119,
    "title": "Vai trò của văn hóa",
    "parts": [
      {
        "title": "Mục tiêu và động lực",
        "text": "Văn hóa là mục tiêu và động lực của sự nghiệp cách mạng, nằm trong mục tiêu chung của toàn bộ tiến trình cách mạng. Động lực phát triển đất nước gồm vật chất và tinh thần. Bài giảng nêu văn hóa văn nghệ, văn hóa chính trị, văn hóa giáo dục và văn hóa đạo đức.",
        "visual": [
          [
            "Mục tiêu",
            "Toàn bộ tiến trình cách mạng"
          ],
          [
            "Động lực",
            "Vật chất và tinh thần"
          ],
          [
            "Biểu hiện",
            "Văn nghệ, chính trị, giáo dục, đạo đức"
          ]
        ],
        "sourceSlides": [
          310,
          311,
          312,
          313
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Văn hóa là một mặt trận",
        "text": "Văn hóa là một nội dung quan trọng của sự nghiệp cách mạng. Mặt trận văn hóa rất phong phú và là cuộc đấu tranh trên lĩnh vực văn hóa.",
        "visual": [
          [
            "Vị trí",
            "Một nội dung quan trọng"
          ],
          [
            "Phạm vi",
            "Rất phong phú"
          ],
          [
            "Bản chất",
            "Đấu tranh trên lĩnh vực văn hóa"
          ]
        ],
        "sourceSlides": [
          314
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Văn hóa phục vụ nhân dân",
        "text": "Theo Hồ Chí Minh, mọi hoạt động văn hóa phải phục vụ và phản ánh tư tưởng, khát vọng của nhân dân.",
        "visual": [
          [
            "Phục vụ",
            "Quần chúng nhân dân"
          ],
          [
            "Phản ánh",
            "Tư tưởng, khát vọng của nhân dân"
          ]
        ],
        "sourceSlides": [
          315
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Ba thời kỳ xây dựng nền văn hóa mới",
        "text": "Bài giảng chia quan điểm xây dựng nền văn hóa mới thành ba thời kỳ: trước Cách mạng tháng Tám, trong kháng chiến chống thực dân Pháp và thời kỳ xây dựng chủ nghĩa xã hội.",
        "visual": [
          [
            "Trước 1945",
            "Trước Cách mạng tháng Tám"
          ],
          [
            "Kháng chiến",
            "Chống thực dân Pháp"
          ],
          [
            "Xây dựng",
            "Chủ nghĩa xã hội"
          ]
        ],
        "sourceSlides": [
          316
        ],
        "visualType": "timeline",
        "flow": true
      }
    ]
  },
  {
    "id": 65,
    "day": 119,
    "title": "Quan niệm và vai trò của con người",
    "parts": [
      {
        "title": "Ba phạm vi chữ người",
        "text": "Theo Hồ Chí Minh, chữ người nghĩa hẹp là gia đình, anh em, họ hàng, bè bạn; nghĩa rộng là đồng bào cả nước; rộng hơn nữa là cả loài người. Nét đặc sắc là nhìn nhận con người Việt Nam trong điều kiện lịch sử và cấu trúc kinh tế, xã hội cụ thể.",
        "visual": [
          [
            "Hẹp",
            "Gia đình, anh em, họ hàng, bè bạn"
          ],
          [
            "Rộng",
            "Đồng bào cả nước"
          ],
          [
            "Rộng hơn",
            "Cả loài người"
          ],
          [
            "Phương pháp",
            "Lịch sử, kinh tế, xã hội cụ thể"
          ]
        ],
        "sourceSlides": [
          350,
          351
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Con người là mục tiêu cách mạng",
        "text": "Con người vừa là mục tiêu, vừa là động lực của cách mạng. Con người là mục tiêu thể hiện qua giải phóng dân tộc, xây dựng chế độ dân chủ nhân dân, tiến dần lên chủ nghĩa xã hội.",
        "visual": [
          [
            "Hai vai trò",
            "Mục tiêu và động lực"
          ],
          [
            "Bước 1",
            "Giải phóng dân tộc"
          ],
          [
            "Bước 2",
            "Dân chủ nhân dân"
          ],
          [
            "Bước 3",
            "Tiến lên CNXH"
          ]
        ],
        "sourceSlides": [
          352,
          353
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Phân biệt giải phóng dân tộc và giai cấp",
        "text": "Giải phóng dân tộc là xóa bỏ ách thống trị của chủ nghĩa đế quốc, giành lại độc lập cho dân tộc. Giải phóng giai cấp là xóa bỏ áp bức, bóc lột của giai cấp này đối với giai cấp khác, xóa bỏ bất công và bất bình đẳng xã hội.",
        "visual": [
          [
            "Dân tộc",
            "Xóa ách đế quốc, giành độc lập"
          ],
          [
            "Giai cấp",
            "Xóa áp bức, bóc lột giữa giai cấp"
          ],
          [
            "Hệ quả",
            "Xóa bất công, bất bình đẳng"
          ]
        ],
        "sourceSlides": [
          354
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Phân biệt giải phóng xã hội và con người",
        "text": "Giải phóng xã hội hướng tới xã hội không có người bóc lột người, nền sản xuất phát triển cao, văn hóa tiên tiến, mọi người là chủ, văn minh, tiến bộ. Giải phóng con người là xóa bỏ áp bức, bóc lột, nô dịch con người và các điều kiện xã hội làm tha hóa con người.",
        "visual": [
          [
            "Xã hội",
            "Không có người bóc lột người, phát triển cao"
          ],
          [
            "Con người",
            "Xóa áp bức, nô dịch và điều kiện tha hóa"
          ]
        ],
        "sourceSlides": [
          354
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Quan hệ giữa bốn nội dung giải phóng",
        "text": "Các nội dung giải phóng kết hợp chặt chẽ với nhau. Giải phóng dân tộc đã có một phần giải phóng xã hội và giải phóng con người. Chúng đồng thời nối tiếp nhau: giải phóng dân tộc mở đường cho giải phóng xã hội, giải phóng giai cấp và giải phóng con người.",
        "visual": [
          [
            "Quan hệ 1",
            "Kết hợp chặt chẽ"
          ],
          [
            "Biểu hiện",
            "Giải phóng dân tộc chứa một phần giải phóng khác"
          ],
          [
            "Quan hệ 2",
            "Nối tiếp, mở đường"
          ]
        ],
        "sourceSlides": [
          355
        ],
        "visualType": "flow",
        "flow": true
      },
      {
        "title": "Con người là động lực cách mạng",
        "text": "Con người là vốn quý nhất, động lực quyết định thành công của sự nghiệp cách mạng. Cách mạng là sự nghiệp của quần chúng nhân dân. Hồ Chí Minh nhấn mạnh sức mạnh đoàn kết của nhân dân.",
        "visual": [
          [
            "Vị trí",
            "Vốn quý nhất"
          ],
          [
            "Vai trò",
            "Động lực quyết định thành công"
          ],
          [
            "Chủ thể",
            "Quần chúng nhân dân"
          ],
          [
            "Sức mạnh",
            "Đoàn kết nhân dân"
          ]
        ],
        "sourceSlides": [
          356,
          357
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 66,
    "day": 119,
    "title": "Xây dựng con người",
    "parts": [
      {
        "title": "Tính tất yếu và chiến lược",
        "text": "Xây dựng con người là yêu cầu khách quan của sự nghiệp cách mạng, vừa cấp bách vừa lâu dài, có ý nghĩa chiến lược. Vì lợi ích trăm năm thì phải trồng người; xây dựng con người xã hội chủ nghĩa.",
        "visual": [
          [
            "Tính chất",
            "Khách quan, cấp bách và lâu dài"
          ],
          [
            "Ý nghĩa",
            "Chiến lược"
          ],
          [
            "Mục tiêu",
            "Trồng người, xây dựng con người XHCN"
          ]
        ],
        "sourceSlides": [
          358,
          359
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Bốn nội dung xây dựng con người",
        "text": "Xây dựng con người có ý thức làm chủ, tinh thần làm chủ xã hội chủ nghĩa; cần kiệm xây dựng đất nước, hăng hái bảo vệ Tổ quốc; có lòng yêu nước, tinh thần quốc tế trong sáng; có phương pháp làm việc khoa học, phong cách quần chúng.",
        "visual": [
          [
            "1",
            "Ý thức và tinh thần làm chủ"
          ],
          [
            "2",
            "Cần kiệm, xây dựng, bảo vệ Tổ quốc"
          ],
          [
            "3",
            "Yêu nước, quốc tế trong sáng"
          ],
          [
            "4",
            "Khoa học, phong cách quần chúng"
          ]
        ],
        "sourceSlides": [
          360
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Phương pháp xây dựng con người",
        "text": "Phương pháp xây dựng con người là tự rèn luyện, tu dưỡng kết hợp chặt chẽ với xây dựng cơ chế, tính khoa học.",
        "visual": [
          [
            "Cá nhân",
            "Tự rèn luyện, tu dưỡng"
          ],
          [
            "Kết hợp",
            "Xây dựng cơ chế, tính khoa học"
          ]
        ],
        "sourceSlides": [
          361
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 67,
    "day": 119,
    "title": "Vận dụng phát triển văn hóa và con người",
    "parts": [
      {
        "title": "Văn hóa và con người hiện nay",
        "text": "Xây dựng và phát triển văn hóa, con người cần nhận thức sâu sắc, đúng đắn vai trò của văn hóa; xây dựng con người Việt Nam thời kỳ công nghiệp hóa, hiện đại hóa và hội nhập quốc tế.",
        "visual": [
          [
            "Nhận thức",
            "Vai trò văn hóa"
          ],
          [
            "Phát triển",
            "Con người Việt Nam thời kỳ mới"
          ]
        ],
        "sourceSlides": [
          362
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },

  {
    "id": 68,
    "day": 120,
    "title": "Ôn Ngày 11.9 (+1 ngày)",
    "reviewOf": 119,
    "parts": [
      {
        "title": "Văn hóa và con người",
        "text": "Văn hóa là mục tiêu, động lực, một mặt trận và phục vụ nhân dân. Con người vừa là mục tiêu, vừa là động lực cách mạng. Xây dựng con người là yêu cầu khách quan, vừa cấp bách vừa lâu dài, có ý nghĩa chiến lược.",
        "visual": [
          [
            "Văn hóa",
            "Mục tiêu · động lực · mặt trận · nhân dân"
          ],
          [
            "Con người",
            "Mục tiêu và động lực"
          ],
          [
            "Trồng người",
            "Cấp bách, lâu dài, chiến lược"
          ]
        ],
        "sourceSlides": [
          310,
          311,
          313,
          314,
          315,
          352,
          356,
          358
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 69,
    "day": 120,
    "title": "Ôn Ngày 11.7 (+3 ngày)",
    "reviewOf": 117,
    "parts": [
      {
        "title": "Nhà nước",
        "text": "Nhà nước dân chủ là của dân, do dân, vì dân. Nhà nước pháp quyền gồm hợp hiến, hợp pháp; thượng tôn pháp luật; pháp quyền nhân nghĩa. Xây dựng Nhà nước trong sạch, vững mạnh cần kiểm soát quyền lực và phòng chống tiêu cực.",
        "visual": [
          [
            "Dân chủ",
            "Của dân, do dân, vì dân"
          ],
          [
            "Pháp quyền",
            "Hợp hiến, hợp pháp · thượng tôn · nhân nghĩa"
          ],
          [
            "Trong sạch",
            "Kiểm soát quyền lực, chống tiêu cực"
          ]
        ],
        "sourceSlides": [
          201,
          203,
          205,
          208,
          218,
          224
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 70,
    "day": 120,
    "title": "Ôn Ngày 11.3 (+7 ngày)",
    "reviewOf": 113,
    "parts": [
      {
        "title": "Năm giai đoạn và giá trị",
        "text": "Năm giai đoạn: hình thành chí hướng yêu nước; tìm ra con đường cứu nước; hình thành cơ bản tư tưởng cách mạng Việt Nam; vượt thử thách, giữ vững đường lối; phát triển và hoàn thiện. Tư tưởng Hồ Chí Minh có giá trị đối với Việt Nam và nhân loại.",
        "visual": [
          [
            "Đến 5/6/1911",
            "Chí hướng"
          ],
          [
            "6/6/1911–30/12/1920",
            "Con đường"
          ],
          [
            "31/12/1920–3/2/1930",
            "Hình thành cơ bản"
          ],
          [
            "4/2/1930–28/1/1941",
            "Vượt thử thách"
          ],
          [
            "1941–1969",
            "Phát triển, hoàn thiện"
          ],
          [
            "Giá trị",
            "Việt Nam và nhân loại"
          ]
        ],
        "sourceSlides": [
          79,
          80,
          84,
          90,
          96,
          100,
          104,
          105,
          106,
          107,
          108,
          109
        ],
        "visualType": "timeline",
        "flow": true
      }
    ]
  },
  {
    "id": 71,
    "day": 120,
    "title": "Vai trò nền tảng của đạo đức",
    "parts": [
      {
        "title": "Đạo đức là gốc",
        "text": "Đạo đức là nguồn nuôi dưỡng và phát triển con người, là gốc, nền tảng, sức mạnh và tiêu chuẩn hàng đầu của người cách mạng. Đạo đức quyết định thành bại công việc, phẩm chất con người, là chỗ dựa để vững vàng trước thử thách.",
        "visual": [
          [
            "Vị trí",
            "Gốc, nền tảng, sức mạnh"
          ],
          [
            "Vai trò",
            "Quyết định thành bại"
          ],
          [
            "Thử thách",
            "Chỗ dựa vững vàng"
          ]
        ],
        "sourceSlides": [
          317,
          318,
          319
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Đạo đức trong hành động",
        "text": "Đạo đức thể hiện trong hành động, lấy hiệu quả thực tế làm thước đo. Đức gắn với tài, lời nói đi đôi với hành động. Đạo đức là tiêu chuẩn cho mục đích, hành động; tài năng là phương tiện thực hiện mục đích, hành động.",
        "visual": [
          [
            "Thước đo",
            "Hiệu quả thực tế"
          ],
          [
            "Đức",
            "Tiêu chuẩn mục đích và hành động"
          ],
          [
            "Tài",
            "Phương tiện thực hiện"
          ]
        ],
        "sourceSlides": [
          320,
          321,
          322
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Giáo dục toàn diện",
        "text": "Giáo dục học sinh, sinh viên gồm đức, trí, thể, mỹ. Khi liên hệ với quan điểm đạo đức là gốc, cần coi trọng rèn luyện đạo đức đồng thời phát triển tri thức, thể chất và thẩm mỹ. Slide 324 đặt câu hỏi thảo luận về nội dung cốt lõi.",
        "visual": [
          [
            "Đức",
            "Rèn luyện đạo đức"
          ],
          [
            "Trí",
            "Tri thức"
          ],
          [
            "Thể",
            "Thể chất"
          ],
          [
            "Mỹ",
            "Thẩm mỹ"
          ]
        ],
        "sourceSlides": [
          323,
          324,
          325
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 72,
    "day": 120,
    "title": "Trung với nước, hiếu với dân",
    "parts": [
      {
        "title": "Chuẩn mực bao trùm",
        "text": "Trung với nước, hiếu với dân là phẩm chất đạo đức bao trùm, chi phối các phẩm chất khác. Đạo đức cũ trung với vua, hiếu với cha mẹ; đạo đức mới trung với nước, hiếu với dân.",
        "visual": [
          [
            "Vị trí",
            "Bao trùm, chi phối"
          ],
          [
            "Cũ",
            "Trung với vua, hiếu với cha mẹ"
          ],
          [
            "Mới",
            "Trung với nước, hiếu với dân"
          ]
        ],
        "sourceSlides": [
          326,
          327,
          328
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Nội dung trung và hiếu",
        "text": "Trung với nước là yêu nước, trung thành với Tổ quốc, suốt đời phấn đấu cho Đảng, cho cách mạng. Hiếu với dân là thương dân, tin dân, thân dân, học hỏi dân, kính trọng dân, lấy dân làm gốc.",
        "visual": [
          [
            "Trung",
            "Yêu nước, trung thành Tổ quốc"
          ],
          [
            "Hiếu",
            "Thương, tin, thân, học, kính dân"
          ]
        ],
        "sourceSlides": [
          329,
          330
        ],
        "visualType": "compare",
        "flow": false
      }
    ]
  },
  {
    "id": 73,
    "day": 120,
    "title": "Cần, kiệm, liêm, chính, chí công vô tư",
    "parts": [
      {
        "title": "Cần và kiệm",
        "text": "Cần là siêng năng, chăm chỉ. Kiệm là tiết kiệm, không lãng phí, không xa xỉ. Hai đức tính gắn với thực hành đạo đức trong đời sống và công việc.",
        "visual": [
          [
            "Cần",
            "Siêng năng, chăm chỉ"
          ],
          [
            "Kiệm",
            "Tiết kiệm, không lãng phí, xa xỉ"
          ]
        ],
        "sourceSlides": [
          331
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Liêm và chính",
        "text": "Liêm là liêm khiết, trong sạch, không tham lam. Chính là thẳng thắn, trung thực, thật thà.",
        "visual": [
          [
            "Liêm",
            "Trong sạch, không tham lam"
          ],
          [
            "Chính",
            "Thẳng thắn, trung thực, thật thà"
          ]
        ],
        "sourceSlides": [
          331
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Chí công vô tư và quan hệ năm phẩm chất",
        "text": "Chí công vô tư là hy sinh lợi ích riêng vì lợi ích chung, công tâm, công bằng. Các đức tính cần, kiệm, liêm, chính, chí công vô tư có quan hệ chặt chẽ; ai cũng phải thực hiện, cán bộ, đảng viên phải thực hành trước để làm kiểu mẫu cho dân.",
        "visual": [
          [
            "Chí công vô tư",
            "Lợi ích chung, công tâm, công bằng"
          ],
          [
            "Quan hệ",
            "Chặt chẽ với nhau"
          ],
          [
            "Nêu gương",
            "Cán bộ, đảng viên thực hành trước"
          ]
        ],
        "sourceSlides": [
          331,
          332
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Minh chứng tiết kiệm",
        "text": "Trong Di chúc, Hồ Chí Minh dặn không tổ chức phúng điếu linh đình sau khi Người qua đời để khỏi lãng phí thời gian và tiền bạc của nhân dân. Đây là minh chứng cho thực hành tiết kiệm và nêu gương.",
        "visual": [
          [
            "Nguồn",
            "Di chúc"
          ],
          [
            "Hành động",
            "Không tổ chức phúng điếu linh đình"
          ],
          [
            "Ý nghĩa",
            "Tiết kiệm thời gian, tiền bạc của dân"
          ]
        ],
        "sourceSlides": [
          333,
          334
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 74,
    "day": 120,
    "title": "Thương yêu con người và quốc tế trong sáng",
    "parts": [
      {
        "title": "Ba nội dung tình thương",
        "text": "Thương yêu con người, sống có tình nghĩa là tình cảm nhân ái sâu sắc, rộng rãi. Tình thương được xây dựng trên lập trường giai cấp công nhân; thương người, yêu đồng loại, yêu đồng bào, yêu đất nước.",
        "visual": [
          [
            "Tình cảm",
            "Nhân ái sâu sắc, rộng rãi"
          ],
          [
            "Lập trường",
            "Giai cấp công nhân"
          ],
          [
            "Phạm vi",
            "Đồng loại, đồng bào, đất nước"
          ]
        ],
        "sourceSlides": [
          335
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Minh chứng tình nghĩa",
        "text": "Tháng 6/1947, Hồ Chí Minh chỉ thị chọn một ngày trong năm làm Ngày thương binh để nhân dân bày tỏ tình thương yêu, biết ơn, giúp đỡ thương binh, gia đình liệt sĩ và người có công với nước.",
        "visual": [
          [
            "Mốc",
            "Tháng 6/1947"
          ],
          [
            "Chủ trương",
            "Ngày thương binh"
          ],
          [
            "Mục đích",
            "Biết ơn, giúp đỡ người có công"
          ]
        ],
        "sourceSlides": [
          336
        ],
        "visualType": "timeline",
        "flow": true
      },
      {
        "title": "Bốn nội dung quốc tế trong sáng",
        "text": "Tôn trọng, đoàn kết với giai cấp vô sản, dân tộc bị áp bức và nhân dân thế giới. Chống chia rẽ, phân biệt chủng tộc, dân tộc hẹp hòi, biệt lập, bá quyền. Độc lập, tự chủ, tự cường đi cùng đoàn kết, hợp tác quốc tế. Đoàn kết theo tinh thần quốc tế trong sáng.",
        "visual": [
          [
            "Tôn trọng",
            "Vô sản, dân tộc bị áp bức, nhân dân thế giới"
          ],
          [
            "Chống",
            "Chia rẽ, phân biệt, hẹp hòi, biệt lập, bá quyền"
          ],
          [
            "Kết hợp",
            "Tự chủ và hợp tác"
          ],
          [
            "Tinh thần",
            "Quốc tế trong sáng"
          ]
        ],
        "sourceSlides": [
          337,
          338
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 75,
    "day": 120,
    "title": "Nói đi đôi với làm, nêu gương",
    "parts": [
      {
        "title": "Nguyên tắc cơ bản",
        "text": "Nói đi đôi với làm, nêu gương về đạo đức là nguyên tắc cơ bản, thể hiện sự thống nhất giữa lý luận và thực tiễn, trở thành phương pháp luận trong cuộc sống và nền tảng triết lý của Hồ Chí Minh.",
        "visual": [
          [
            "Nguyên tắc",
            "Nói đi đôi với làm, nêu gương"
          ],
          [
            "Bản chất",
            "Thống nhất lý luận và thực tiễn"
          ],
          [
            "Ý nghĩa",
            "Phương pháp luận trong cuộc sống"
          ]
        ],
        "sourceSlides": [
          339,
          340
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Đạo làm gương hằng ngày",
        "text": "Để đạo đức cách mạng thấm sâu vào đời sống xã hội, phải gương mẫu trong lời nói và việc làm, chú trọng đạo làm gương. Nền đạo đức mới chỉ được xây dựng khi chuẩn mực trở thành hành vi đạo đức hằng ngày của mỗi người và toàn xã hội.",
        "visual": [
          [
            "Cách làm",
            "Gương mẫu trong lời nói và việc làm"
          ],
          [
            "Trọng tâm",
            "Đạo làm gương"
          ],
          [
            "Kết quả",
            "Hành vi đạo đức hằng ngày"
          ]
        ],
        "sourceSlides": [
          341,
          342
        ],
        "visualType": "flow",
        "flow": true
      }
    ]
  },
  {
    "id": 76,
    "day": 120,
    "title": "Xây đi đôi với chống",
    "parts": [
      {
        "title": "Hai mặt của nguyên tắc",
        "text": "Xây là xây dựng các giá trị, chuẩn mực đạo đức mới. Chống là chống các biểu hiện, hành vi vô đạo đức và suy thoái đạo đức. Xây đi đôi với chống là đòi hỏi của nền đạo đức mới.",
        "visual": [
          [
            "Xây",
            "Giá trị, chuẩn mực mới"
          ],
          [
            "Chống",
            "Vô đạo đức, suy thoái"
          ],
          [
            "Quan hệ",
            "Đi đôi với nhau"
          ]
        ],
        "sourceSlides": [
          343
        ],
        "visualType": "compare",
        "flow": false
      },
      {
        "title": "Giáo dục tự giác và phù hợp",
        "text": "Giáo dục đạo đức phải khơi dậy ý thức đạo đức lành mạnh, để mỗi người tự giác nhận thức trách nhiệm đạo đức và thấy trau dồi đạo đức cách mạng là việc làm sung sướng, vẻ vang. Giáo dục chuẩn mực mới phù hợp từng giai đoạn, lứa tuổi, ngành nghề, giai cấp.",
        "visual": [
          [
            "Khơi dậy",
            "Ý thức đạo đức lành mạnh"
          ],
          [
            "Tự giác",
            "Nhận thức trách nhiệm"
          ],
          [
            "Phù hợp",
            "Giai đoạn, lứa tuổi, ngành nghề, giai cấp"
          ]
        ],
        "sourceSlides": [
          344,
          345
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Chống chủ nghĩa cá nhân",
        "text": "Xây dựng đạo đức cách mạng gắn với chống chủ nghĩa đế quốc, thói quen và tập tục lạc hậu, loại trừ chủ nghĩa cá nhân. Bồi dưỡng tư tưởng tập thể, tinh thần đoàn kết, tính tổ chức và tính kỷ luật.",
        "visual": [
          [
            "Chống",
            "Đế quốc, thói quen và tập tục lạc hậu"
          ],
          [
            "Loại trừ",
            "Chủ nghĩa cá nhân"
          ],
          [
            "Xây",
            "Tập thể, đoàn kết, tổ chức, kỷ luật"
          ]
        ],
        "sourceSlides": [
          345,
          346
        ],
        "visualType": "tree",
        "flow": false
      }
    ]
  },
  {
    "id": 77,
    "day": 120,
    "title": "Tu dưỡng suốt đời và vận dụng",
    "parts": [
      {
        "title": "Tự giác tu dưỡng",
        "text": "Nền đạo đức mới chỉ được xây dựng trên cơ sở tự giác tu dưỡng đạo đức của mỗi người. Đạo đức cách mạng thể hiện trong hành động vì độc lập, tự do của dân tộc và hạnh phúc nhân dân. Mọi người phải thường xuyên được giáo dục và tự giáo dục về đạo đức.",
        "visual": [
          [
            "Cơ sở",
            "Tự giác tu dưỡng"
          ],
          [
            "Hành động",
            "Độc lập, tự do, hạnh phúc nhân dân"
          ],
          [
            "Tính liên tục",
            "Giáo dục và tự giáo dục"
          ]
        ],
        "sourceSlides": [
          347,
          348
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Minh chứng khiêm tốn và tự phê bình",
        "text": "Slide 349 nêu minh chứng Hồ Chí Minh lãnh đạo đất nước vượt qua tình thế ngàn cân treo sợi tóc, nhưng vẫn khiêm tốn tự phê bình trước đồng bào cả nước. Đó là biểu hiện của tự rèn luyện và nêu gương.",
        "visual": [
          [
            "Hoàn cảnh",
            "Ngàn cân treo sợi tóc"
          ],
          [
            "Hành vi",
            "Khiêm tốn tự phê bình"
          ],
          [
            "Ý nghĩa",
            "Tự rèn luyện, nêu gương"
          ]
        ],
        "sourceSlides": [
          349
        ],
        "visualType": "tree",
        "flow": false
      },
      {
        "title": "Vận dụng tổng hợp",
        "text": "Vận dụng vào học tập: rèn đức gắn với tài, chăm chỉ và tiết kiệm, trung thực, tôn trọng lợi ích chung, giúp đỡ người khác. Nói đi đôi với làm, xây thói quen tốt đồng thời chống thói quen xấu, tự giác tu dưỡng lâu dài. Gắn xây dựng con người với công nghiệp hóa, hiện đại hóa và hội nhập quốc tế.",
        "visual": [
          [
            "Chuẩn mực",
            "Đức, tài, trung thực, lợi ích chung"
          ],
          [
            "Nguyên tắc",
            "Nói làm, xây chống, tu dưỡng"
          ],
          [
            "Liên hệ",
            "Con người thời kỳ mới"
          ]
        ],
        "sourceSlides": [
          321,
          331,
          335,
          339,
          343,
          347,
          362
        ],
        "visualType": "tree",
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

/** Exact five periods from lecture slide 79; highlight only the current passage's period. */
export const formationStages=[{id:1,date:'Đến 5/6/1911',label:'Chí hướng yêu nước'},{id:2,date:'6/6/1911–30/12/1920',label:'Con đường cứu nước'},{id:3,date:'31/12/1920–3/2/1930',label:'Hình thành cơ bản'},{id:4,date:'4/2/1930–28/1/1941',label:'Vượt thử thách'},{id:5,date:'1941–1969',label:'Phát triển, hoàn thiện'}] as const;
