# Thêm một xe vào garage

Mỗi xe là một file `garage/<id>.json`. Chỉ có dữ liệu, không có code. **Chỉ cần đọc trang này, không cần đọc `src/`.**

1. Viết `garage/<id>.json` (`id`: chữ thường không dấu, số, gạch ngang; không trùng xe đã có).
2. Chạy `npm run garage <id>`. Lệnh báo lỗi bằng lời, hết lỗi thì vẽ `garage/preview/<id>.png`: xe trống, đang chạy, điệp khúc, tông cột.
3. Xem ảnh, sửa rồi chạy lại tới khi đẹp. Không đẩy ảnh lên git.

## Cách nhanh: xe mui trần, đổi màu và đồ trang trí

```json
{
  "name": "Xe kẹo ngọt",
  "by": "tên bạn (không bắt buộc)",
  "for": ["pop"],
  "paint": { "body": "#ff6fa3", "lower": "#e04c86", "trim": "#ffffff", "rim": "#ffe14d", "seat": "#fff0f6" },
  "boot": "gifts",
  "side": "hearts",
  "glow": ["#00e5ff", "#ff3cac"]
}
```

- `for`: hợp với thể loại nào: `pop rock edm hiphop chill sad ballad jazz classical tropical viet xmas`. Xe được xếp lên đầu khi chọn thể loại đó, người dùng vẫn tự bấm chọn trong Garage.
- `paint`: thân trên, thân dưới, viền, mâm xe, ghế.
- `boot` (đồ trên cốp): `gifts amp lightbox boombox plant flowers suitcase cello surfboard lantern tree rose`, hoặc danh sách hình của bạn.
- `side` (hình trên sườn): `hearts flames equalizer stars cloud love note gilding blossoms lotus garland brokenheart`, hoặc danh sách hình của bạn.
- `glow`: đèn gầm nháy theo nhịp, bỏ được. `boot`, `side` cũng bỏ được.

## Danh sách hình

Mỗi hình là một dòng, vẽ theo thứ tự, hình sau đè hình trước. Màu là `"#rrggbb"`, `"ink"` (nét viền) hoặc tên trong `paint` (`"body"`, `"trim"`...).

```json
["rect", "body", x, y, rộng, cao]
["line", "#ffffff", x1, y1, x2, y2, dày]
["disc", "#ffe14d", x, y, bán_kính_ngang, bán_kính_dọc]
["art", x, y, ["..aa..", ".abba.", "..aa.."], { "a": "#ff5d8f", "b": "#ffffff" }]
```

Muốn chuyển động thì thêm một mục cuối: `["disc", "#ff5d8f", 5, 20, 4, { "bob": 2 }]`

| Mục | Tác dụng |
| --- | --- |
| `sway`, `bob` | lắc ngang, nhún dọc bấy nhiêu điểm ảnh theo nhịp |
| `kick` | phồng lên theo tiếng trống (`rect`, `disc`) |
| `blink` | `1` hoặc `-1`: nháy so le theo nhịp |
| `scroll` | trôi về sau khi xe chạy, `50` là bằng tốc độ mặt đường |
| `alpha` | độ mờ 0-1 |
| `when` | `"chorus"` chỉ hiện ở điệp khúc, `"calm"` chỉ hiện ngoài điệp khúc |

## Toạ độ

Đơn vị là điểm ảnh, x tăng sang phải, y tăng xuống dưới. **Xe quay đầu sang phải.** Khung nhìn thấy: x từ -11 tới 166, y từ -12 tới 83. Mỗi lớp tự được viền nét đậm 1 điểm ảnh, đừng tự vẽ viền ngoài.

- Mặt đường: y = 80. Mép trên thân xe: y = 50. Vùng trống trên sườn: x 48-105, y 54-66.
- Đồ trên cốp: đặt đáy ở y = 45, x từ 0 tới 17, cao tới khoảng y = 15.
- Sáu bạn thú ngồi cố định, không đổi được: hàng sau x 49, 76, 103 (đầu ở y 17-34, thân tới y 43); hàng trước x 34, 61, 88 (đầu ở y 30-47, thân tới y 56). Mỗi đầu rộng 22. Mũ và tay giơ cao tới khoảng y = 5.

## Xe hình dáng riêng

Thêm `shape` để thay cả thân xe. Chỉ `front` là bắt buộc.

```json
"shape": {
  "under": [],
  "back": [],
  "front": [["rect", "body", -4, 50, 150, 22], ["disc", "lower", 146, 61, 12, 11]],
  "glass": [],
  "wheels": [28, 123],
  "bench": true,
  "road": true
}
```

Thứ tự vẽ: `under` (nền phía sau, không viền) → `back` (thành xe phía xa) → `boot` → hàng thú sau → ghế → hàng thú trước → `front` (thành xe phía gần, che chân các bạn, cần phủ x 22-122 từ y 50) → `side` → `glass` → bánh xe.

- `wheels`: vị trí x của các bánh, để `[]` nếu không có bánh.
- `bench`: `false` để bỏ ghế. `road`: `false` để bỏ mặt đường; khi đó dùng `under` với `scroll` để vẽ sóng, mây...
- Hết xăng, tông cột, vịt cứu hộ và hậu credit tự chạy với mọi xe, không phải làm gì.
- Giữ ít hình (tối đa 400), dùng mảng màu to, 3-5 màu, một mảng sáng ở mép trên và một mảng tối ở dưới cho có khối.
