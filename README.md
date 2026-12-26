# Buddy Ride

Sáu bạn thú pixel ngồi xe mui trần, nằm ở khay hệ thống Windows và quẩy theo nhạc bạn đang mở.

![Các kiểu xe theo thể loại nhạc](docs/preview.png)

- **Tự xuất hiện khi có nhạc.** Mở nhạc trên trình duyệt là xe lái vào góc màn hình, tắt nhạc thì xe chạy đi.
- **Theo beat thật.** App nghe tiếng máy phát ra để bắt nhịp, giọng hát và độ sung của bài.
- **Biết khóc.** Gặp bài buồn, cả nhóm đổi sang xe đen, trời đổ mưa, rưng rưng ở đoạn êm và há miệng khóc ở đoạn cao trào.
- **Tắt nhạc là có chuyện.** Dừng ở đoạn thường thì xe hết xăng. Dừng ngay điệp khúc thì xe tông cột điện kiểu hoạt hình, cả nhóm choáng váng, nắp capô bật tung.
- **Nghe ra điệp khúc.** Tới đoạn cao trào mỗi xe bung một kiểu: rock đứng dậy quất tóc phun lửa, EDM bắn laser, Latin lắc hông giữa hoàng hôn.
- **Có vịt cứu hộ.** Bật nhạc lại, một chú vịt tới sửa xe hoặc đổ xăng, đi xe và mặc đồ theo đúng thể loại, quẩy ké một đoạn rồi chào về.
- **Có hậu credit.** Hết bài, mỗi xe có một cảnh kết riêng, kể cả khi danh sách phát chuyển thẳng sang bài sau.
- **AI nghe nhạc.** Bài nào không tra ra thể loại thì app tự nghe rồi đoán, nhớ luôn cho lần sau. Đoán sai thì sửa trong menu, nó học theo gu của bạn. Tất cả chạy trên máy.
- **12 phong cách.** Pop, Rock, EDM, Hip-hop, Lo-fi, Nhạc buồn, Ballad, Jazz/R&B, Cổ điển, Latin, Bolero/Dân ca và Giáng sinh, mỗi kiểu có xe, đồ mặc và điệu nhảy riêng.
- **Không cản việc.** Bấm chuột quanh xe vẫn trúng cửa sổ bên dưới. Kéo xe để đổi chỗ, giữ Ctrl và lăn chuột trên xe để chỉnh độ trong suốt, bấm vào một bạn để bạn ấy thả tim.

Vịt cứu hộ theo thể loại:

![Vịt cứu hộ của sáu thể loại](docs/rescue.png)

Cảnh hậu credit của 12 xe:

![Hậu credit của 12 xe](docs/endings.png)

Chuột phải vào xe hoặc icon ở khay để đổi phong cách, kích cỡ, độ trong suốt, cho xe chạy dọc màn hình hoặc sửa thể loại của bài đang nghe.

## Chạy từ mã nguồn

Cần Windows 10/11 và Node.js 22.12 trở lên.

```powershell
npm install
npm start
```

Đóng gói thành `.exe` trong thư mục `dist`:

```powershell
npm run build
```

## Quyền riêng tư

- Âm thanh chỉ được phân tích trong bộ nhớ, không ghi lại và không gửi đi. App không quay màn hình.
- AI nghe nhạc chạy ngay trên máy. App chỉ lưu con số mô tả bài và thể loại, không lưu tiếng.
- Số đo của 40 bài gần nhất và thể loại các bài đã nghe nằm trong `%APPDATA%\Buddy Ride`, xóa lúc nào cũng được.
- Tên bài và ca sĩ được gửi tới iTunes Search API của Apple để tra thể loại, và tới LRCLIB để tìm lời bài hát. Lời chỉ dùng để chấm điểm buồn vui rồi bỏ đi, không lưu lại. Tắt trong menu: **Tra thể loại và lời bài hát trên mạng**.

## Cấu trúc

| File | Việc |
| --- | --- |
| `src/main.js` | Khay hệ thống, cửa sổ, cài đặt |
| `src/media.ps1` | Đọc bài đang phát từ Windows |
| `src/genre.js` | Đoán thể loại từ tên bài và iTunes |
| `src/lyrics.js` | Chấm điểm buồn vui từ lời bài hát (LRCLIB) |
| `src/ear.js`, `src/mel.js` | AI nghe nhạc (LAION CLAP), chạy ở tiến trình riêng |
| `src/taste.js` | Từ kết quả AI ra thể loại, học theo gu người dùng |
| `src/chorus.js`, `src/align.js` | Nghe ra điệp khúc |
| `src/acts.js`, `src/show.js` | Điệp khúc và hậu credit của từng xe |
| `src/analyzer.js` | Bắt beat, BPM, giọng hát, độ sung |
| `src/overlay.js` | Nối âm thanh, chuột và hình vẽ |
| `src/band.js` | Điệu nhảy, biểu cảm, hiệu ứng |
| `src/car.js` | Các kiểu xe |
| `src/rescue.js` | Xe và vịt cứu hộ |
| `src/sprites.js` | Hình pixel của nhân vật, mũ, nhạc cụ |

`npm test` kiểm tra bộ bắt nhịp và đoán thể loại. Mở `test/sheet.html` để xem mọi kiểu xe cùng lúc, `test/soak.html` để chạy dài mọi cảnh và bắt lỗi vẽ hình.
