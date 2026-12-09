# Tiếng Nhật N2 v1 — vận hành

Ba môn độc lập: vocab, kanji, grammar. Mỗi môn có 7 ngày, nhập gói riêng. Vocab đúng 20 mục/ngày, 321–460. Kanji từ ghép bài 60–75, ngữ pháp tuần 3 ngày 3 đến tuần 4 ngày 2. Chưa có ba giáo trình nguồn, không coi demo là học liệu sách.

## Nhập học liệu
JSON UTF-8, schema n2-day-1, course, day, source, groups[]. Mỗi group: title, items[]. Mỗi item: id (chữ ASCII, số, gạch ngang/gạch dưới), jp, furigana, romaji, meaning, hanviet, source, steps[] (từng bước mô phỏng), styles[4][] (các đoạn có text gõ thô, jp và furigana tùy chọn để hiển thị trên text), aliases[] (nghĩa tiếng Việt được chấp nhận thêm ở ngữ pháp). Các phần text nối bởi một khoảng trắng. ID không trùng trong ngày. Một gói tối đa 200 KB, 160 mục, mỗi nhóm tối đa 30. Nhập một lần/môn/ngày; gói đầu tiên đồng bộ thành công lên tài khoản là bản chính. Không đưa học liệu riêng lên GitHub.

## Học và tiến độ
Mỗi cụm có mô phỏng, chọn 4 phong cách gõ, game ngang hữu hạn/vô hạn. Mặc định 3 lượt mỗi chiều; 2+2 tùy chọn. Ngữ pháp xuôi nhập nghĩa, ngược nhập romaji; mở 30% ký tự rồi một ký tự mỗi 300ms mặc định. Ctrl+Space bỏ qua, Space để nhập dấu cách. Esc tạm dừng. Va chạm/bỏ qua không tăng lượt đúng. Game vô hạn vẫn ghi tối đa 3 lượt mastery mỗi chiều, không tự kết thúc. Không ghi Gacha. Tiến độ theo ID gói và tài khoản; IndexedDB lưu offline; RLS chỉ cho đọc và thêm bản ghi của mình. Khi mở ngày trên thiết bị khác, đồng bộ lấy gói cùng tiến độ; cài đặt phiên chơi và đoạn đang gõ dở chưa đồng bộ. Demo có namespace độc lập.

## Kiểm thử
CI typecheck, các test hiện có, N2 domain tests được chạy qua target-game.test.ts, build cloud, shell test. Chưa có test E2E trình duyệt và chưa có học liệu chính thức. Giao diện game dùng lại hình học và CSS ngang của MovingTargetGame, không thay thế các màn hình MCQ hiện có.
