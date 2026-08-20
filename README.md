# 🏮 Táo Code — Báo Cáo Táo Quân Từ Git History

> **Báo cáo chuyện nghề code cuối năm theo phong cách Táo Quân chầu trời!**
> Đọc lịch sử commit trong kho mã nguồn (Git local hoặc GitHub API), phân tích các thói quen "khó đỡ" và tự động soạn sớ tâu Ngọc Hoàng bằng thơ lục bát / vè dân gian châm biếm hài hước.

[![Test](https://img.shields.io/badge/tested%20with-bun%20test-blue.svg)](https://bun.sh)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## ✨ Tính năng nổi bật

- ⚡ **Chạy siêu tốc, 100% Offline hoặc Remote**: Viết bằng Bun + TypeScript, đọc trực tiếp qua `git log` local hoặc qua GitHub public REST API không cần clone repo!
- 👥 **Đại Hội Táo Quân (Team Mode)**: Xếp hạng và phong tước cho toàn bộ team dev trong repo (`--team`):
  - 🥇 **Táo Chúa Sơn Lâm**: Gánh team cả năm với số commit áp đảo.
  - 🦉 **Táo Cú Đêm Nhất Nhóm**: Cày đêm 0h - 5h sáng nhiều nhất.
  - 🐝 **Táo Ong Vàng Chăm Chỉ**: Streak chuỗi ngày commit dài nhất nhóm.
  - 🤐 **Táo Tiết Kiệm Lời**: Vua commit cộc lốc (`fix`, `wip`, `ok`).
- 📜 **Kho Sắc Phong Danh Hiệu Đa Dạng**:
  - 👑 **Táo Liều Mạng Deploy Thứ Sáu**: Năm giờ chiều thứ 6 vẫn bấm nút deploy lên Production!
  - 👑 **Táo Huyết Áp Cao Ngất**: Commit message ngập tràn cảm xúc than thở, ức chế và cầu cứu.
  - 👑 **Táo Quăng Bom Cụm**: Mỗi lần push sửa vài chục đến hàng trăm files cùng lúc.
  - 👑 **Táo Cú Đêm Canh Ba**: Cày code khung giờ 0h – 5h sáng.
  - 👑 **Táo Chiến Binh Không Nghỉ**: Thứ Bảy, Chủ Nhật vẫn miệt mài `git push`.
  - 👑 **Táo Tiết Kiệm Lời**: Message cộc lốc kiểu `fix`, `update`, `wip`, `asdf`...
  - 👑 **Táo Mặt Tiền / Thợ Lặn Server / Thầy Bói YAML**: Tự động phân loại Frontend, Backend, DevOps dựa theo phần mở rộng file thay đổi.
- 🕒 **Biểu đồ nhịp sinh học**: Hiển thị mật độ commit theo từng khung giờ trong ngày (0h – 23h).
- 🎆 **Web Showcase tương tác**: Sinh trang web động có hiệu ứng bắn pháo hoa Tết chúc mừng năm mới (`--web`).
- 📁 **Xuất sớ đa định dạng**: Lưu ra poster vector SVG, HTML card hoặc văn bản (`--export sớ.svg`).
- 🤖 **Tích hợp Ollama AI**: Sáng tác thơ Táo Quân tự động với LLM (`--ai`).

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
  -t, --team             Chế độ "Đại Hội Táo Quân" vinh danh toàn bộ team
  -r, --remote <repo>    Đọc trực tiếp từ GitHub public repo (VD: facebook/react)
  -w, --web              Sinh Web Showcase tương tác động kèm pháo hoa
      --no-color         Tắt toàn bộ màu ANSI terminal
      --ai               Bật AI sáng tác thơ Táo Quân tự động bằng Ollama
  -e, --export <file>    Xuất báo cáo ra file (.svg, .html, .txt)
  -h, --help             Hiển thị thông tin hướng dẫn sử dụng
  -v, --version          Hiển thị phiên bản hiện tại
```

### Ví dụ lệnh:

```bash
# Đại hội Táo Quân vinh danh cả team
tao-code . --team

# Đọc trực tiếp một repo trên GitHub mà không cần clone
tao-code --remote "facebook/react" --year 2025

# Mở Web Showcase động kèm pháo hoa
tao-code . --web

# Xuất sớ Táo Quân ra file poster SVG hoàng kim
tao-code . --export so-tao-quan.svg
```

---

## 📸 Mẫu Output thực tế

### 1. Chế độ Cá nhân

```text
 ╔══════════════════════════════════════════════════════════╗
 ║  🏮 🏮 🏮         BÁO CÁO TÁO QUÂN         🏮 🏮 🏮   ║
 ║              CHUYỆN NGHỀ CODE THIÊN ĐÌNH                 ║
 ╚══════════════════════════════════════════════════════════╝

┌──────────────────────────────────────────────────────────
│ 🏮 BÁO CÁO TÁO QUÂN — NĂM 2026 🏮
│ Repo: Tao-Code | Thần quân: Đồng chí Lập trình viên
│
│ Tâu Thượng Đế tối cao ngự trị,
│ Thần Táo Code nay quỳ kính cẩn.
│ Tròn một năm 142 lần git commit,
│ Từng dòng code luận chuyện phân minh!
└──────────────────────────────────────────────────────────

📊 THỐNG KÊ HOẠT ĐỘNG CẢ NĂM:
  • Tổng số commit:        142
  • Cày đêm (0h - 5h):      48 commit (34%)
  • Cày cuối tuần:          36 commit (25%)
  • Deploy chiều thứ 6:     12 commit (8%)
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

   👑 TÁO LIỀU MẠNG DEPLOY THỨ SÁU   "Năm giờ chiều thứ 6 vẫn bấm nút deploy lên Production"

     › Chiều thứ Sáu máu chảy về tim,
     › Người ta chuẩn bị đi tìm quán bia.
     › Táo ta 12 phát push lia,
     › Deploy xong tắt máy, server đầm đìa khói bay!

     ⚡ 12 lần push code sau 16h chiều Thứ 6

╔──────────────────────────────────────────────────────────
║ Lời tâu đã cạn, sớ đã dâng xong,
║ Kính chúc sang năm bug hoá rồng!
║ Pipeline xanh ngát, deploy mượt,
║ Lương thưởng gấp năm, thỏa ước mong! 🧧
╚──────────────────────────────────────────────────────────
```

### 2. Chế độ Đại Hội Táo Quân (`--team`)

```text
 ╔══════════════════════════════════════════════════════════╗
 ║  🏮 🏮 🏮    ĐẠI HỘI TÁO QUÂN TOÀN TEAM    🏮 🏮 🏮   ║
 ║           BẢNG VÀNG SẮC PHONG THIÊN ĐÌNH                 ║
 ╚══════════════════════════════════════════════════════════╝

┌──────────────────────────────────────────────────────────
│ 🏮 ĐẠI HỘI TÁO QUÂN TOÀN TEAM — NĂM 2026 🏮
│ Repo: Tao-Code | Quân số: 4 Táo
└──────────────────────────────────────────────────────────

🏆 BẢNG VÀNG SẮC PHONG TÁO QUÂN TOÀN TEAM:

  🥇 #1 Nguyễn Văn A (80 commits — 53%)
      👑 Táo Chúa Sơn Lâm (Gánh Team Cả Năm) 
     🦉 25 cày đêm | ⚔️ 18 cuối tuần | 🐝 Streak 8 ngày

  🥈 #2 Trần Thị B (45 commits — 30%)
      🦉 Táo Cú Đêm Nhất Nhóm 
     🦉 20 cày đêm | 🐝 Streak 5 ngày

  🥉 #3 Lê Văn C (25 commits — 17%)
      🤐 Táo Tiết Kiệm Lời Nhất Nhóm 
     🤐 18 cộc lốc ("fix", "wip")

╔──────────────────────────────────────────────────────────
║ Đại hội bế mạc vinh quang,
║ Cả team đồng lòng sang năm rực rỡ!
║ Không còn bug vặt, release trơn tru,
║ Thưởng Tết đầy túi, ấm êm mọi nhà! 🧧🎉
╚──────────────────────────────────────────────────────────
```

---

## 🧪 Chạy Test & Phát triển

Dự án dùng **Bun**:

```bash
# Cài đặt thư viện
bun install

# Chạy toàn bộ 29 bài unit & integration test
bun test

# Chạy thử CLI
bun run src/cli.ts .

# Build bản phát hành
bun run build
```

---

## 📜 Giấy phép

Phát hành dưới giấy phép [MIT](LICENSE). Chúc toàn thể anh em lập trình viên năm mới code sạch bug, deploy êm xuôi! 🧧
