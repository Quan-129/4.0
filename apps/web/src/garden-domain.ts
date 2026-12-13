import {clusters,type Cluster,type Part} from './sp1037-shadowing-domain.ts';
export type LeafKind='key'|'trap'|'note'|'application';
export type Leaf={id:string,cluster:Cluster,index:number,chapter:number,part:Part,kind:LeafKind,typing:string};
const trapTitles=/phân biệt|hai lực lượng|quan hệ bình đẳng|vai trò quyết định|hai nguyên tắc|ba quan điểm/i;
export const chapterOf=(day:number)=>day===111?1:day<=113?2:day<=115?3:day<=117?4:day===118?5:6;
export const leaves:Leaf[]=clusters.filter(c=>c.day>=111&&c.day<=120&&c.reviewOf===undefined).flatMap(cluster=>cluster.parts.map((part,index)=>({id:'SP1037:'+cluster.id+':'+index,cluster,index,chapter:chapterOf(cluster.day),part,kind:trapTitles.test(part.title)?'trap':/ý nghĩa|giá trị|minh chứng|vận dụng/.test(part.title.toLowerCase())?'application':part.visualType==='timeline'?'note':'key',typing:part.visual.map(([a,b])=>a+': '+b).join('; ')})));
export const intervals=[1,3,7,14,30] as const;
export type Kind='grow'|'water'|'correct'|'wrong'|'summary';
export type Event={user_id:string,event_id:string,leaf_id:string,kind:Kind,day:string,created_at?:string};
export type Health={grown:boolean,level:number,due:string|null,lastWater:string|null,weak:boolean,fill:string,label:string};
export const dayKey=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
export const plusDays=(day:string,n:number)=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
export function health(events:Event[],id:string,today:string,legacy=false):Health{
 const rows=events.filter(e=>e.leaf_id===id).sort((a,b)=>a.day.localeCompare(b.day)||(a.created_at??'').localeCompare(b.created_at??'')||a.event_id.localeCompare(b.event_id));
 const grown=legacy||rows.some(e=>e.kind==='grow');let level=0,weak=false,due:string|null=null,lastWater:string|null=null,lastCorrect='';
 for(const e of rows){if(e.kind==='grow'&&!due)due=plusDays(e.day,1);if(e.kind==='water'){lastWater=e.day;if(!due)due=plusDays(e.day,1);}if(e.kind==='wrong'){weak=true;level=Math.max(0,level-1);due=plusDays(e.day,1);}if(e.kind==='correct'){const wasWeak=weak;weak=false;if(lastCorrect!==e.day){lastCorrect=e.day;due=plusDays(e.day,intervals[Math.min(level,4)]);level=Math.min(5,level+1);}else if(wasWeak){due=plusDays(e.day,1);}}}
 if(!grown)return {grown,level,due,lastWater,weak,fill:'#536158',label:'Chưa học'};
 const overdue=due!==null&&due<=today;const dry=due!==null&&plusDays(due,3)<=today;
 const watered=lastWater===today;const fill=dry&&!watered?'#b58a61':overdue&&!watered?'#e9ba53':weak?'#b8bd56':level>=2?'#249b58':'#94dca2';
 return {grown,level,due,lastWater,weak,fill,label:dry&&!watered?'Cần củng cố':overdue&&!watered?'Cần tưới':weak?'Cần phân biệt':level>=2?'Đã củng cố':'Đã tiếp cận'};
}
export type Task={kind:'grow'|'water'|'game'|'summary',id:string,leafId:string,variant?:number,phase?:'review'|'new',attempt?:number};
export const gameKinds=['match','sort','order','spot','choice'] as const;
export type GameKind=typeof gameKinds[number];
export type Game={kind:GameKind,prompt:string,items:string[],answers:number[],options:string[],explanation:string};
const authored:Record<string,[string,string[]]>={"SP1037:1:0":["Phạm vi của tư tưởng Hồ Chí Minh được xác định như thế nào?",["Những vấn đề cơ bản của cách mạng Việt Nam","Chỉ các vấn đề tổ chức và phương pháp hoạt động","Chỉ những vấn đề giải phóng dân tộc","Toàn bộ các học thuyết chính trị trên thế giới"]],"SP1037:1:1":["Cách tiếp thu chủ nghĩa Mác - Lênin trong khái niệm tư tưởng Hồ Chí Minh là gì?",["Vận dụng và phát triển sáng tạo vào điều kiện cụ thể Việt Nam","Kế thừa nguyên vẹn và áp dụng không thay đổi","Chỉ tham khảo như tinh hoa văn hóa nhân loại","Thay thế bằng truyền thống dân tộc"]],"SP1037:2:0":["Mốc nào là năm UNESCO ra nghị quyết, phân biệt với năm kỷ niệm?",["1987","1990","1991","1920"]],"SP1037:2:1":["Đại hội VII xác định nền tảng tư tưởng và kim chỉ nam là gì?",["Chủ nghĩa Mác - Lênin và tư tưởng Hồ Chí Minh","Chỉ tư tưởng Hồ Chí Minh","Chỉ chủ nghĩa Mác - Lênin","Truyền thống dân tộc và tinh hoa nhân loại"]],"SP1037:3:0":["Hai đối tượng nghiên cứu của môn học là gì?",["Hệ thống quan điểm và quá trình vận động trong thực tiễn","Hệ thống quan điểm và phương pháp lôgíc","Di sản văn bản và phương pháp nghiên cứu liên ngành","Tiểu sử và các mốc lịch sử"]],"SP1037:3:1":["Cơ sở phương pháp luận của môn học là gì?",["Duy vật biện chứng và duy vật lịch sử","Lôgíc và lịch sử","Phân tích văn bản và hoạt động thực tiễn","Tính đảng và tính khoa học"]],"SP1037:3:2":["Vừa giữ lập trường giai cấp công nhân vừa bảo đảm khách quan thuộc nguyên tắc nào?",["Thống nhất tính đảng và tính khoa học","Thống nhất lý luận và thực tiễn","Lịch sử - cụ thể","Kế thừa và phát triển"]],"SP1037:3:3":["Đặt quan điểm trong hoàn cảnh ra đời cụ thể thuộc quan điểm nào?",["Lịch sử - cụ thể","Toàn diện và hệ thống","Kế thừa và phát triển","Thống nhất lý luận và thực tiễn"]],"SP1037:4:0":["Nội dung nào là phương pháp nghiên cứu, không phải ý nghĩa học tập?",["Phân tích văn bản kết hợp nghiên cứu hoạt động thực tiễn","Nâng cao năng lực tư duy lý luận","Rèn luyện phong cách công tác","Giáo dục và thực hành đạo đức cách mạng"]],"SP1037:9:2":["Phân biệt động lực ban đầu và cơ sở lý luận quyết định.",["Yêu nước là động lực ban đầu; Mác - Lênin là cơ sở lý luận quyết định","Mác - Lênin là động lực ban đầu; yêu nước là cơ sở lý luận quyết định","Cả hai chỉ là nhân tố chủ quan","Tinh hoa nhân loại là động lực ban đầu và cơ sở quyết định"]],"SP1037:22:0":["Đâu là lực lượng, đâu là nền tảng của cách mạng giải phóng dân tộc?",["Toàn dân tộc; liên minh công - nông","Liên minh công - nông; toàn dân tộc","Đảng Cộng sản; toàn dân tộc","Giai cấp công nhân; Đảng Cộng sản"]],"SP1037:22:1":["Quan hệ giữa cách mạng thuộc địa và chính quốc được hiểu thế nào?",["Bình đẳng, hỗ trợ nhau; thuộc địa có thể thắng lợi trước","Thuộc địa phải chờ chính quốc thắng lợi","Hai cuộc cách mạng hoàn toàn không liên quan","Chính quốc phải chờ thuộc địa thắng lợi trước"]],"SP1037:26:0":["Theo bài giảng, lợi ích cá nhân trong chế độ xã hội chủ nghĩa có quan hệ thế nào với tập thể?",["Nằm trong lợi ích tập thể, là một bộ phận của lợi ích tập thể","Độc lập với lợi ích tập thể, không cần gắn kết","Chỉ lợi ích tập thể được bảo đảm, cá nhân bị phủ nhận","Lợi ích cá nhân của giai cấp thống trị quyết định lợi ích tập thể"]],"SP1037:26:1":["Điểm nào thể hiện sự thống nhất giữa tính tất yếu và tính đặc thù của con đường lên CNXH?",["Tuân theo quy luật khách quan, nhưng thời gian và phương thức khác nhau tùy điều kiện từng nước","Mọi nước phải trải qua cùng thời gian và phương thức","Mỗi nước có thể không tuân theo quy luật khách quan","Chỉ các nước tư bản phát triển mới có thể tiến lên CNXH"]],"SP1037:26:2":["Theo bài giảng, chủ thể xây dựng chủ nghĩa xã hội là gì?",["Công trình tập thể của nhân dân dưới sự lãnh đạo của Đảng Cộng sản","Công trình riêng của bộ máy nhà nước dưới sự quản lý hành chính","Công trình của riêng giai cấp công nhân không cần các lực lượng khác","Công trình của các tổ chức kinh tế độc lập với sự lãnh đạo chính trị"]],"SP1037:27:0":["Mục tiêu văn hóa trong xây dựng CNXH ở Việt Nam được xác định thế nào?",["Dân tộc, khoa học và đại chúng","Dân chủ, công bằng và văn minh","Hiện đại, năng suất và hiệu quả","Dân tộc, dân chủ và phát triển cao"]],"SP1037:27:1":["Trong hệ thống động lực xây dựng CNXH, yếu tố nào giữ vai trò quyết định?",["Nội lực dân tộc, nhân dân","Nguồn lực kinh tế từ nước ngoài","Riêng hoạt động của bộ máy nhà nước","Riêng sự phát triển khoa học và công nghệ"]],"SP1037:27:2":["Nhận định 'Đảng như người cầm lái' thuộc nội dung động lực nào?",["Hoạt động của các tổ chức","Lợi ích của dân","Con người xã hội chủ nghĩa","Dân chủ của dân"]],"SP1037:28:0":["Đặc điểm lớn nhất của thời kỳ quá độ ở Việt Nam theo Hồ Chí Minh là gì?",["Từ nước nông nghiệp lạc hậu lên CNXH không kinh qua giai đoạn phát triển tư bản chủ nghĩa","Từ nước tư bản phát triển cao đi thẳng lên CNXH","Từ nước nông nghiệp lạc hậu bắt buộc phát triển đầy đủ tư bản chủ nghĩa","Từ chế độ xã hội chủ nghĩa chuyển sang giai đoạn phát triển tư bản chủ nghĩa"]],"SP1037:28:1":["Nhiệm vụ kinh tế trong thời kỳ quá độ được xác định thế nào?",["Cải tạo nền kinh tế cũ, xây dựng nền kinh tế mới hiện đại","Chỉ cải tạo nền kinh tế cũ, chưa xây dựng nền kinh tế mới","Chỉ phát triển kinh tế mới, không cải tạo nền kinh tế cũ","Tẩy trừ di tích thuộc địa và nô dịch trong văn hóa"]],"SP1037:28:2":["Nguyên tắc nào trực tiếp thể hiện sự kết hợp giữa xây dựng và đấu tranh loại bỏ cái cũ?",["Xây phải đi đôi với chống","Giữ vững độc lập dân tộc","Đoàn kết và học tập kinh nghiệm các nước anh em","Dựa trên nền tảng chủ nghĩa Mác - Lênin"]],"SP1037:29:0":["Trong quan hệ độc lập dân tộc và CNXH, độc lập dân tộc giữ vai trò nào?",["Cơ sở, tiền đề để tiến lên CNXH","Kết quả chỉ có sau khi xây dựng xong CNXH","Mục tiêu tách biệt với con đường lên CNXH","Điều kiện chỉ về kinh tế để xây dựng CNXH"]],"SP1037:29:1":["Vì sao CNXH là điều kiện bảo đảm độc lập dân tộc vững chắc theo bài giảng?",["Dân chủ, xóa áp bức bóc lột, tạo nền tảng phát triển và bảo vệ độc lập","Chỉ vì có khả năng tăng trưởng kinh tế","Vì độc lập dân tộc không còn cần được bảo vệ","Vì giải phóng dân tộc không cần định hướng xã hội chủ nghĩa"]],"SP1037:29:2":["Ba điều kiện bảo đảm độc lập dân tộc gắn liền với CNXH là gì?",["Đảng lãnh đạo, đại đoàn kết toàn dân, gắn bó với cách mạng thế giới","Đảng lãnh đạo, phát triển kinh tế, chỉ đoàn kết trong nước","Đại đoàn kết toàn dân, kinh tế hiện đại, văn hóa đại chúng","Đảng lãnh đạo, dân chủ, không cần đoàn kết quốc tế"]],"SP1037:30:0":["Vận dụng quan hệ độc lập dân tộc – CNXH trước hết đòi hỏi điều gì?",["Kiên định mục tiêu và con đường Hồ Chí Minh xác định","Tách mục tiêu độc lập dân tộc khỏi mục tiêu CNXH","Chỉ tập trung phát triển kinh tế mà bỏ qua mục tiêu chính trị","Chỉ củng cố hệ thống chính trị mà không cần kiên định mục tiêu"]],"SP1037:30:1":["Phát huy dân chủ xã hội chủ nghĩa theo bài giảng đòi hỏi gì?",["Bảo đảm quyền lực nhà nước thuộc về nhân dân, tăng cường pháp chế và bảo vệ quyền con người, quyền và nghĩa vụ công dân","Chỉ tăng cường pháp chế mà không đề cập quyền làm chủ","Chỉ bảo đảm quyền công dân, không gắn với nghĩa vụ","Chỉ kiện toàn tổ chức bộ máy, không cần bảo đảm quyền lực thuộc về nhân dân"]],"SP1037:30:2":["Tăng cường xây dựng, chỉnh đốn Đảng trong vận dụng tư tưởng Hồ Chí Minh nhằm mục đích gì?",["Ngăn chặn suy thoái, tự diễn biến, tự chuyển hóa để Đảng xứng đáng là Đảng cầm quyền","Chỉ thay đổi cơ cấu tổ chức mà không xử lý suy thoái","Chỉ phát triển kinh tế để thay thế nhiệm vụ xây dựng Đảng","Chỉ nâng cao hiệu quả quản lý nhà nước mà không quan tâm đạo đức, lối sống"]],"SP1037:33:0":["Vì sao sự ra đời và vai trò lãnh đạo của Đảng là tất yếu?",["Xuất phát từ yêu cầu phát triển của dân tộc Việt Nam","Chỉ xuất phát từ yêu cầu liên lạc quốc tế","Chỉ xuất phát từ yêu cầu của phong trào công nhân ở nước ngoài","Do ý muốn chủ quan, không phụ thuộc yêu cầu phát triển dân tộc"]],"SP1037:33:1":["Yếu tố nào thể hiện sự vận dụng sáng tạo lý luận về Đảng kiểu mới vào Việt Nam?",["Kết hợp thêm phong trào yêu nước với chủ nghĩa Mác - Lênin và phong trào công nhân","Thay thế phong trào công nhân bằng phong trào yêu nước","Chỉ kết hợp chủ nghĩa Mác - Lênin và phong trào yêu nước","Loại bỏ chủ nghĩa Mác - Lênin khỏi quá trình thành lập Đảng"]],"SP1037:33:2":["Phong trào vô sản hóa trong sơ đồ bài giảng gắn với năm nào?",["1928","1925","1930","1920"]],"SP1037:34:0":["Nội dung nào thuộc quan điểm Đảng là đạo đức?",["Cương lĩnh, đường lối và mọi hoạt động hướng tới mục đích giải phóng; đảng viên phấn đấu vì dân, vì nước","Chỉ yêu cầu đảng viên có trình độ chuyên môn","Chỉ yêu cầu quan hệ quốc tế trong sáng","Chỉ yêu cầu hoạt động trong khuôn khổ pháp luật, không cần mục đích giải phóng"]],"SP1037:34:1":["Đảng văn minh tiêu biểu cho những giá trị nào của dân tộc?",["Lương tâm, trí tuệ, danh dự","Dân chủ, công bằng, văn minh","Dân tộc, khoa học, đại chúng","Cần, kiệm, liêm, chính"]],"SP1037:34:2":["Theo bài giảng, nếu Đảng không đạo đức, văn minh thì hệ quả là gì?",["Đảng sẽ mất quyền lãnh đạo","Đảng chỉ cần đổi phương thức liên lạc quốc tế","Đảng chỉ cần tăng huấn luyện cán bộ","Đảng vẫn giữ nguyên quyền lãnh đạo không phụ thuộc đạo đức"]],"SP1037:35:0":["Hai nội dung mở đầu hệ thống nguyên tắc hoạt động của Đảng trong slide 192 là gì?",["Chủ nghĩa Mác - Lênin làm tư tưởng, kim chỉ nam và tập trung dân chủ","Đoàn kết quốc tế và đoàn kết thống nhất","Phê bình, tự phê bình và tự chỉnh đốn","Kỷ luật nghiêm minh và liên hệ mật thiết với nhân dân"]],"SP1037:35:1":["Kỷ luật của Đảng theo nội dung nguyên tắc được xác định như thế nào?",["Nghiêm minh, tự giác","Nghiêm minh, chỉ dựa vào cưỡng chế","Tự giác, không cần nghiêm minh","Chỉ thực hiện khi có kiểm tra"]],"SP1037:35:2":["Ba nguyên tắc cuối trong slide 192 là gì?",["Đoàn kết thống nhất trong Đảng, liên hệ mật thiết với nhân dân, đoàn kết quốc tế","Tập trung dân chủ, phê bình và tự phê bình, kỷ luật","Tự chỉnh đốn, huấn luyện cán bộ, đề bạt cán bộ","Quan hệ quốc tế trong sáng, hoạt động trong khuôn khổ pháp luật, tu dưỡng đạo đức"]],"SP1037:36:0":["Yêu cầu nào thuộc xây dựng đội ngũ cán bộ, đảng viên?",["Dám chịu trách nhiệm, năng động, sáng tạo, liên hệ mật thiết với nhân dân","Chỉ chấp hành nghị quyết, không cần học tập","Chỉ giữ mối liên hệ với cấp trên","Chỉ tu dưỡng đạo đức, không cần trách nhiệm trong công việc"]],"SP1037:36:1":["Vì sao Hồ Chí Minh coi cán bộ là cái gốc của mọi công việc?",["Cán bộ truyền đạt chính sách cho dân và phản ánh tình hình của dân để đặt chính sách đúng","Cán bộ chỉ truyền đạt chính sách từ trên xuống","Cán bộ chỉ báo cáo tình hình lên trên","Cán bộ chỉ thực hiện công việc hành chính nội bộ"]],"SP1037:36:2":["Nội dung nào trực tiếp thuộc yêu cầu công tác cán bộ theo slide 195?",["Hiểu và đánh giá đúng cán bộ, huấn luyện thiết thực, đề bạt đúng, sử dụng tốt","Chỉ yêu cầu cán bộ tuyệt đối trung thành với Đảng","Chỉ yêu cầu đảng viên tu dưỡng đạo đức","Chỉ quy định tập trung dân chủ trong hoạt động của Đảng"]],"SP1037:37:0":["Ba nhiệm vụ vận dụng để xây dựng Đảng trong sạch, vững mạnh là gì?",["Đề ra đường lối đúng, tổ chức thực hiện tốt, chú trọng chỉnh đốn Đảng","Đề ra đường lối đúng, chỉ tập trung học lý luận, không cần chỉnh đốn","Chỉ chỉnh đốn và tổ chức thực hiện, không cần đường lối đúng","Chỉ huấn luyện cán bộ, đoàn kết quốc tế và phát triển kinh tế"]],"SP1037:37:1":["Theo slide 228, sinh viên chưa là đảng viên cần làm gì?",["Nghiên cứu, học tập thật tốt tư tưởng Hồ Chí Minh, góp phần phát triển đất nước","Chỉ nghiên cứu công tác tổ chức cán bộ","Không cần học tập tư tưởng Hồ Chí Minh","Chỉ học tập sau khi trở thành đảng viên"]],"SP1037:37:2":["Đâu là cách khái quát phù hợp giá trị thực tiễn của tư tưởng về Đảng từ các slide đã học?",["Định hướng xây dựng Đảng trong sạch, vững mạnh, xây dựng cán bộ và thực hiện đường lối","Chỉ giải thích ba yếu tố dẫn đến sự ra đời của Đảng","Chỉ ghi nhớ các mốc lịch sử thành lập Đảng","Chỉ trình bày tên các nguyên tắc, không gắn với vận dụng"]]};
export function gameFor(leaf:Leaf,variant:number):Game{
 const pairs=leaf.part.visual.filter(p=>p[0]&&p[1]).filter((p,i,a)=>a.findIndex(q=>q[0]===p[0]||q[1]===p[1])===i);const [a,b]=pairs[0];const kind=gameKinds[variant%5];const n=pairs.length;
 const explanation=leaf.part.text;
 if(kind==='order'&&leaf.part.visualType==='timeline'&&n>=2&&pairs.every(p=>/^\d|^Sau bình định/.test(p[0])))return {kind,prompt:'Sắp xếp các mốc theo thứ tự trong bài học',items:pairs.map(p=>p[1]),answers:pairs.map((_,i)=>i),options:[],explanation};
 if(kind==='spot'&&n>=2)return {kind,prompt:'Chọn cặp bị ghép sai',items:pairs.map(([x,y],i)=>x+' — '+(i===0?pairs[1][1]:y)),answers:[0],options:[],explanation};
 if(kind==='choice'||n<2){const q=authored[leaf.id];if(q)return {kind:'choice',prompt:q[0],items:[],answers:[0],options:q[1],explanation};const other=leaves.filter(l=>l.id!==leaf.id&&l.cluster.id!==leaf.cluster.id).flatMap(l=>l.part.visual.map(p=>p[1])).filter(x=>x&&x!==b);const options=[b,...new Set(other)].slice(0,4);return {kind:'choice',prompt:'Trong mục '+leaf.part.title+', '+a+' gắn với nội dung nào?',items:[],answers:[0],options,explanation};}
 return {kind:kind==='sort'?'sort':'match',prompt:kind==='sort'?'Đưa các đặc điểm về đúng nhóm':'Ghép các luận điểm với ý nghĩa tương ứng',items:pairs.map(p=>kind==='sort'?p[1]:p[0]),options:pairs.map(p=>kind==='sort'?p[0]:p[1]),answers:pairs.map((_,i)=>i),explanation};
}
export function shuffle<T>(xs:T[],random:()=>number){const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function reviewRank(l:Leaf,get:(l:Leaf)=>Health,star:(l:Leaf)=>boolean,today:string){
 const h=get(l),overdue=h.due===null||h.due<=today,days=h.due&&overdue?Math.min(30,Math.max(0,Math.floor((Date.parse(today)-Date.parse(h.due))/86400000))):0;
 return (h.weak?1000:0)+(overdue?100:0)+(5-h.level)*12+days+(star(l)?24:0)-(h.lastWater===today?2:0);
}
function ranked(all:Leaf[],get:(l:Leaf)=>Health,star:(l:Leaf)=>boolean,today:string){
 return all.filter(l=>get(l).grown).sort((a,b)=>reviewRank(b,get,star,today)-reviewRank(a,get,star,today)||a.cluster.day-b.cluster.day||a.cluster.id-b.cluster.id||a.index-b.index);
}
function recallVariant(l:Leaf,round:number){
 const first=l.part.visualType==='timeline'&&gameFor(l,2).kind==='order'?2:4;
 return round===0?first:(first+round)%5;
}
function recallTask(l:Leaf,prefix:string,variant:number):Task{return {kind:'game',id:prefix+':game:'+l.id,leafId:l.id,variant,phase:'review',attempt:0}}
export function planSession(all:Leaf[],get:(l:Leaf)=>Health,star:(l:Leaf)=>boolean,today:string,random=Math.random,recent:(l:Leaf)=>boolean=()=>false):Task[]{
 const learned=ranked(all,get,star,today),available=learned.filter(l=>!recent(l)||get(l).weak),fresh=all.filter(l=>!get(l).grown).slice(0,6),old=available.length||fresh.length?available:learned;
 const out:Task[]=old.slice(0,fresh.length?4:8).map(l=>recallTask(l,'daily',Math.floor(random()*5)));
 for(let i=0;i<fresh.length;i++){const l=fresh[i];out.push({kind:'grow',id:'grow:'+l.id,leafId:l.id,phase:'new'},{kind:'game',id:'game:'+l.id,leafId:l.id,variant:i%5,phase:'new'});
  if(!all.some(x=>x.cluster.id===l.cluster.id&&!get(x).grown&&!fresh.slice(0,i+1).includes(x)))out.push({kind:'summary',id:'summary:'+l.id,leafId:l.id,phase:'new'});
 }
 return out;
}
/** First test recall, only use typing when a result indicates a gap. */
export function planReviewRound(all:Leaf[],get:(l:Leaf)=>Health,star:(l:Leaf)=>boolean,today:string,round=0):Task[]{
 return ranked(all,get,star,today).map(l=>recallTask(l,'r'+round,recallVariant(l,round)));
}
/** Preserve an in-flight activity from the old scheduler and change the remaining
 * queue to recall-first. New-learning games remain attached to their growth. */
export function upgradeQueue(tasks:Task[],cursor:number):Task[]{
 const growth=new Set(tasks.filter(t=>t.kind==='grow').map(t=>t.leafId));
 const tagged=tasks.map(t=>({...t,phase:t.phase??(growth.has(t.leafId)||t.kind==='summary'?'new':'review') as Task['phase']}));
 const prefix=tagged.slice(0,cursor+1),rest=tagged.slice(cursor+1);
 return [...prefix,...rest.filter(t=>t.phase==='review'&&t.kind!=='water'),...rest.filter(t=>t.phase==='new')];
}
/** Correct weak recall is verified once more; wrong recall receives repair and
 * a different game after up to three intervening review activities.
 * Bound repeated failures per round so a single leaf cannot trap the learner.
 * Retry tasks never cross into the new-learning block. */
export function adaptRecall(tasks:Task[],cursor:number,leaf:Leaf,ok:boolean,wasWeak:boolean):Task[]{
 const current=tasks[cursor];if(!current||current.kind!=='game'||current.phase!=='review')return tasks;
 const attempt=current.attempt??0;
 if(ok&&(!wasWeak||attempt>0)||!ok&&attempt>=3)return tasks;
 const previous=current.variant??0,kind=gameFor(leaf,previous).kind;
 const variant=Array.from({length:4},(_,i)=>(previous+i+1)%5).find(v=>gameFor(leaf,v).kind!==kind)??(previous+1)%5;
 const retry:Task={kind:'game',id:current.id+':retry',leafId:leaf.id,phase:'review',attempt:attempt+1,variant};
 const tail=tasks.slice(cursor+1);
 // Put repair first, then postpone the retest until after distinct recall tasks.
 const boundary=tail.findIndex(t=>t.phase==='new'),end=boundary<0?tail.length:boundary;
 let offset=0,distinct=new Set<string>();while(offset<end&&distinct.size<3){const t=tail[offset++];if(t.leafId!==leaf.id)distinct.add(t.leafId)}
 const repair:Task[]=ok?[]:[{kind:'water',id:current.id+':repair',leafId:leaf.id,phase:'review',attempt:attempt+1}];
 return [...tasks.slice(0,cursor+1),...repair,...tail.slice(0,offset),retry,...tail.slice(offset)];
}

/** One daily target is 20 verified activities (typing or correct game); 
 * repeated identical work within five minutes is not counted twice.
 * Day is Vietnam local time; counts include both modes, never skips or wrong answers. */
export const DAILY_TARGET=20;
export function dailyEffort(events:Event[],today:string){
 const last=new Map<string,number>();let units=0;
 for(const e of [...events].filter(e=>e.day===today&&['grow','water','correct'].includes(e.kind)).sort((a,b)=>(a.created_at??'').localeCompare(b.created_at??''))){
  const key=e.leaf_id+':'+(e.kind==='correct'?'game':'type'),time=Date.parse(e.created_at??e.day+'T12:00:00Z');
  const before=last.get(key);if(before===undefined||time-before>=300000){units++;last.set(key,time)}
 }
 const percent=Math.floor(units*100/DAILY_TARGET),cycle=Math.max(1,Math.ceil(percent/100)),fill=percent===0?0:percent%100||100;
 return {units,percent,cycle,fill};
}
export function recentlyConsolidated(events:Event[],id:string,now:number){
 const last=events.filter(e=>e.leaf_id===id&&(e.kind==='correct'||e.kind==='wrong')).sort((a,b)=>(b.created_at??'').localeCompare(a.created_at??''))[0];
 return !!last&&last.kind==='correct'&&now-Date.parse(last.created_at??'')<30*60000;
}
/** Remove only remaining work made redundant while the other mode was active. */
export function reconcileQueue(tasks:Task[],cursor:number,events:Event[],since:number,known:(id:string)=>boolean,feedback?:boolean){
 const newer=events.filter(e=>Date.parse(e.created_at??'')>since);
 return [...tasks.slice(0,cursor),...tasks.slice(cursor).filter((t,i)=>{
  if(i===0&&feedback!==undefined)return true;
  if(t.kind==='grow')return !known(t.leafId);
  if(t.kind==='summary')return true;
  const rows=newer.filter(e=>e.leaf_id===t.leafId);
  const last=rows.filter(e=>e.kind==='correct'||e.kind==='wrong').sort((a,b)=>(b.created_at??'').localeCompare(a.created_at??''))[0];
  if(last?.kind==='wrong')return true;
  return !rows.some(e=>t.kind==='water'?(e.kind==='water'||e.kind==='grow'):e.kind==='correct');
 })];
}
