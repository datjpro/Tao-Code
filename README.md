# 🏮 Táo Code — Báo Cáo Táo Quân Từ Git History

> **Báo cáo chuyện nghề code cuối năm theo phong cách Táo Quân chầu trời!**
> Đọc lịch sử commit trong kho mã nguồn (Git), phân tích các thói quen "khó đỡ" và tự động soạn sớ tâu Ngọc Hoàng bằng thơ lục bát / vè dân gian châm biếm hài hước.

[![Test](https://img.shields.io/badge/tested%20with-bun%20test-blue.svg)](https://bun.sh)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## ✨ Tính năng nổi bật

- ⚡ **Chạy siêu tốc, 100% Offline**: Viết bằng Bun + TypeScript, đọc trực tiếp qua `git log`, không cần internet hay token tài khoản.
- 📜 **Sắc phong danh hiệu Táo Quân**:
  - 👑 **Táo Cú Đêm Canh Ba**: Chuyên cày code khung giờ 0h – 5h sáng.
  - 👑 **Táo Chiến Binh Không Nghỉ**: Thứ Bảy, Chủ Nhật vẫn miệt mài `git push`.
  - 👑 **Táo Tiết Kiệm Lời**: Message cộc lốc kiểu `fix`, `update`, `wip`, `asdf`...
  - 👑 **Táo Ong Vàng Chăm Chỉ**: Chuỗi ngày commit (streak) dài bền bỉ.
  - 👑 **Táo Xả Đập Đột Biến**: Cả tháng im ắng, một ngày push cả trăm commit.
  - 👑 **Táo Vá Lỗi Không Ngừng**: Vừa deploy 5 phút đã đắp thêm hàng tá commit hotfix.
  - 👑 **Táo Mặt Tiền / Thợ Lặn Server / Thầy Bói YAML**: Tự động phân loại Frontend, Backend, DevOps dựa theo phần mở rộng file thay đổi.
- 🕒 **Biểu đồ nhịp sinh học**: Hiển thị mật độ commit theo từng khung giờ trong ngày (0h – 23h).
- 🎨 **Màu sắc rực rỡ**: Banner nghệ thuật ASCII art, màu ANSI sống động hoặc tuỳ chọn thuần văn bản (`--no-color`).
- 📁 **Xuất sớ báo cáo**: Lưu ra file văn bản/sớ để chia sẻ (`--export sớ.txt`).

---

## 🚀 Cài đặt & Sử dụng

### 1. Chạy trực tiếp không cần cài đặt (npx / bunx)

```bash
# Chạy ngay trên repo hiện tại
npx tao-code .

# Hoặc dùng bunx
bunx tao-code .
```

### 2. Cài đặt toàn cục (Global)

```bash
npm install -g tao-code
# Hoặc
bun add -g tao-code

# Sau đó chạy ở bất kỳ thư mục dự án nào:
tao-code .
```

---

## 🛠️ Tuỳ chọn dòng lệnh (CLI Flags)

```text
SỬ DỤNG:
  tao-code [đường_dẫn_repo] [tuỳ chọn]

TUỲ CHỌN:
  -y, --year <năm>       Chỉ định năm phân tích (mặc định: năm hiện tại)
  -a, --author <tên>     Lọc commit theo tên hoặc email tác giả
      --no-color         Tắt toàn bộ màu ANSI terminal
  -e, --export <file>    Xuất báo cáo ra file văn bản
  -h, --help             Hiển thị thông tin hướng dẫn sử dụng
  -v, --version          Hiển thị phiên bản hiện tại
```

### Ví dụ lệnh:

```bash
# Phân tích năm 2025 của một repo cụ thể
tao-code /path/to/my-repo --year 2025

# Phân tích riêng commit của lập trình viên "Nguyen Van A"
tao-code . --author "Nguyen Van A"

# Xuất sớ Táo Quân ra file
tao-code . --export so-tao-quan.txt
```

---

## 📸 Mẫu Output thực tế

```text
 ╔══════════════════════════════════════════════════════════╗
 ║  🏮 🏮 🏮         BÁO CÁO TÁO QUÂN         🏮 🏮 🏮   ║
 ║              CHUYỆN NGHỀ CODE THIÊN ĐÌNH                 ║
 ╚══════════════════════════════════════════════════════════╝

┌──────────────────────────────────────────────────────────┐
│ 🏮 BÁO CÁO TÁO QUÂN — NĂM 2026 🏮                        │
│ Repo: Tao-Code | Thần quân: Đồng chí Lập trình viên      │
│                                                          │
│ Tâu Thượng Đế tối cao ngự trị,                           │
│ Thần Táo Code nay quỳ kính cẩn.                          │
│ Tròn một năm 142 lần git commit,                         │
│ Từng dòng code luận chuyện phân minh!                    │
└──────────────────────────────────────────────────────────┘

📊 THỐNG KÊ HOẠT ĐỘNG CẢ NĂM:
  • Tổng số commit:        142
  • Cày đêm (0h - 5h):      48 commit (34%)
  • Cày cuối tuần:          36 commit (25%)
  • Commit siêu ngắn (<10c): 52 commit (37%)
  • Chuỗi streak dài nhất:  8 ngày liên tục
  • Số ngày có commit:      42 ngày
  • Ngày xả kho đỉnh nhất:  2026-06-15 (18 commits)
  • Message ngắn nhất:      "fix"
  • Message dài nhất:       "refactor auth system and add jwt validation..."

  🕒 Biểu đồ nhịp sinh học (0h -> 23h):
  0h ███·····▂▃▄▅▆▇████▆▄·· 23h

  📁 Top file bị "hành" nhiều nhất:
     - src/auth/jwt.ts: 24 lần sửa
     - package.json: 19 lần sửa
     - src/engine/judge.ts: 15 lần sửa

📜 SẮC PHONG DANH HIỆU TÁO QUÂN:

   👑 TÁO CÚ ĐÊM CANH BA   "Mặt trời lặn là lúc não thăng hoa"

     › Gà chưa kịp gáy canh năm,
     › Táo ngồi cặm cụi 48 lần thâu đêm.
     › Bọ (bug) thì ẩn nấp quanh thềm,
     › Chiếm 34% log, mắt thâm đen xì!
     › Ngọc Hoàng phán bảo: "Kỳ ghê,
     › Ngủ nghê chẳng chịu, đam mê gõ hoài!"

     ⚡ 48 commit vào khung giờ 0h - 5h sáng (34% tổng số)

   👑 TÁO TIẾT KIỆM LỜI   "Commit message ngắn như một hơi thở"

     › Message ngắn tựa ngón tay,
     › "fix" với lại "update" cả ngày triền miên.
     › Tận 52 phát đảo điên,
     › Thiên đình tra soát hóa phiền lòng nhau!
     › Ngọc Hoàng chau mặt gắt gao:
     › "Sửa chi không nói, ai nào hiểu cho?!"

     ⚡ 52 commit siêu ngắn (<10 ký tự, chiếm 37%)
     ⚡ Message tiêu biểu: "fix"

╔──────────────────────────────────────────────────────────╗
║ Lời tâu đã cạn, sớ đã dâng xong,                         ║
║ Kính chúc sang năm bug hoá rồng!                         ║
║ Pipeline xanh ngát, deploy mượt,                         ║
║ Lương thưởng gấp năm, thỏa ước mong! 🧧                  ║
╚──────────────────────────────────────────────────────────╝
```

---

## 🧪 Chạy Test & Phát triển

Dự án dùng **Bun**:

```bash
# Cài đặt thư viện
bun install

# Chạy toàn bộ test
bun test

# Chạy thử CLI
bun run src/cli.ts .

# Build bản phát hành
bun run build
```

---

## 📜 Giấy phép

Phát hành dưới giấy phép [MIT](LICENSE). Chúc các lập trình viên năm mới code sạch bug, deploy êm xuôi! 🧧
