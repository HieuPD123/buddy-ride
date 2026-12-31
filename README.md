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
- **Garage.** Chọn xe cho từng thể loại, xem thử mọi hoạt ảnh mà không cần mở nhạc: điệp khúc, hết xăng, tông cột, vịt cứu hộ, hậu credit.
- **Tự thêm xe được.** Mỗi xe là một file dữ liệu nhỏ, tự viết hoặc nhờ AI viết giúp.
- **Tự biết thể loại.** App đoán từ tên bài và iTunes. Đoán sai thì sửa trong menu, nó nhớ luôn cho bài đó.
- **12 phong cách.** Pop, Rock, EDM, Hip-hop, Lo-fi, Nhạc buồn, Ballad, Jazz/R&B, Cổ điển, Latin, Bolero/Dân ca và Giáng sinh, mỗi kiểu có xe, đồ mặc và điệu nhảy riêng.
- **Không cản việc.** Bấm chuột quanh xe vẫn trúng cửa sổ bên dưới. Kéo xe để đổi chỗ, giữ Ctrl và lăn chuột trên xe để chỉnh độ trong suốt, bấm vào một bạn để bạn ấy thả tim.

Vịt cứu hộ theo thể loại:

![Vịt cứu hộ của sáu thể loại](docs/rescue.png)

Cảnh hậu credit của 12 xe:

![Hậu credit của 12 xe](docs/endings.png)

Cửa sổ Garage (chuột phải vào xe, chọn **Garage**):

![Garage](docs/garage.png)

Chuột phải vào xe hoặc icon ở khay để đổi phong cách, kích cỡ, độ trong suốt, cho xe chạy dọc màn hình hoặc sửa thể loại của bài đang nghe.

## Thêm xe mới

- **Nhờ AI:** mở repo này bằng Claude Code hoặc công cụ tương tự rồi nhắn, ví dụ: "thêm một chiếc tàu ngầm cho lo-fi". AI chỉ phải đọc [garage/README.md](garage/README.md), không cần đọc code. Nếu chỉ có khung chat thì dán nội dung trang đó vào, rồi lưu kết quả thành file `.json`.
- **Không cần build lại app:** trong Garage bấm **Mở thư mục xe** rồi chép file `.json` vào, xe hiện ra ngay. File sai chỗ nào, Garage chỉ ra chỗ đó.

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
- Số đo của 40 bài gần nhất và thể loại bạn đã tự sửa nằm trong `%APPDATA%\Buddy Ride`, xóa lúc nào cũng được.
- Tên bài và ca sĩ được gửi tới iTunes Search API của Apple để tra thể loại, và tới LRCLIB để tìm lời bài hát. Lời chỉ dùng để chấm điểm buồn vui rồi bỏ đi, không lưu lại. Tắt trong menu: **Tra thể loại và lời bài hát trên mạng**.

## Cấu trúc

| File | Việc |
| --- | --- |
| `src/main.js` | Khay hệ thống, cửa sổ, cài đặt |
| `src/media.ps1` | Đọc bài đang phát từ Windows |
| `src/genre.js` | Đoán thể loại từ tên bài và iTunes |
| `src/lyrics.js` | Chấm điểm buồn vui từ lời bài hát (LRCLIB) |
| `garage/` | Mỗi xe một file, kèm hướng dẫn thêm xe |
| `src/garage.js` | Kiểm tra và vẽ file xe |
| `src/garage-window.*`, `src/showcase.js` | Cửa sổ Garage và phần xem thử hoạt ảnh |
| `src/chorus.js`, `src/align.js` | Nghe ra điệp khúc |
| `src/acts.js`, `src/show.js` | Điệp khúc và hậu credit của từng xe |
| `src/analyzer.js` | Bắt beat, BPM, giọng hát, độ sung |
| `src/overlay.js` | Nối âm thanh, chuột và hình vẽ |
| `src/band.js` | Điệu nhảy, biểu cảm, hiệu ứng |
| `src/car.js` | Khung xe mui trần và đồ trang trí |
| `src/rescue.js` | Xe và vịt cứu hộ |
| `src/sprites.js` | Hình pixel của nhân vật, mũ, nhạc cụ |

`npm test` kiểm tra bộ bắt nhịp và đoán thể loại. `npm run garage` kiểm tra mọi file xe và vẽ ảnh xem trước vào `garage/preview`.
