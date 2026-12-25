# Dạy AI nghe nhạc

Chạy từ thư mục gốc, thay `C:/duong/dan` bằng đường dẫn tới dự án:

```powershell
node tools/listener/list.js C:/duong/dan
npx electron tools/listener/embed.js C:/duong/dan 0 1
node tools/listener/train.js 2e-3 assets/ai/head.json
```

1. `list.js` gom danh sách bài mẫu theo ca sĩ. Sửa bảng `A` để thêm ca sĩ hoặc thể loại.
2. `embed.js` nghe từng đoạn nghe thử 30 giây và chỉ giữ lại con số, không lưu tiếng. Hai số cuối là phần việc và số phần, để chạy nhiều cửa sổ cùng lúc.
3. `train.js` dạy và chấm điểm trên những ca sĩ bị để riêng ra, rồi ghi `head.json`.
