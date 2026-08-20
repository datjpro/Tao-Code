# AGENTS.md — tao-code

## Tổng quan

CLI tool viết bằng Bun + TypeScript, đọc git log của một repo và sinh ra "báo
cáo Táo Quân" châm biếm về thói quen code trong năm. Xem `CONCEPT.md` để hiểu
đầy đủ ý tưởng và giọng văn mong muốn trước khi code.

## Tech stack

- Bun (runtime + package manager)
- TypeScript, `strict: true`
- Dependency tối giản — đây là CLI nhỏ, ưu tiên khởi động nhanh, tránh cài
  thêm thư viện nếu tự viết vài chục dòng là đủ
- Màu terminal: `picocolors`
- Git: gọi trực tiếp `git log` qua `Bun.spawn`, không dùng thư viện git nặng
  (`simple-git`...) trừ khi việc tự parse output thật sự quá phức tạp

## Cấu trúc thư mục (đề xuất)

```
tao-code/
├── src/
│   ├── cli.ts              # entry point, parse argv, điều phối các bước
│   ├── git/
│   │   └── parser.ts        # đọc & phân tích git log thành dữ liệu có cấu trúc
│   ├── engine/
│   │   ├── templates.ts     # thư viện câu vè theo từng "danh hiệu"
│   │   └── judge.ts         # map số liệu -> chọn danh hiệu -> ghép template
│   ├── render/
│   │   └── terminal.ts      # in báo cáo ra terminal (màu + ascii art)
│   └── types.ts             # type dùng chung giữa các module
├── test/
├── package.json
├── CONCEPT.md
├── TASKS.md
└── SESSION_LOG.md
```

## Quy ước code

- Tên biến/hàm tiếng Anh; comment/docstring có thể tiếng Việt khi cần giải
  thích ngữ cảnh văn hoá (vd: vì sao chọn từ "Táo", vì sao dùng thể lục bát)
- Tách biệt rõ 3 tầng: `git/parser.ts` chỉ đọc dữ liệu thô, `engine/*` chỉ xử
  lý logic/nội dung, `render/*` chỉ lo hiển thị — không để logic phán đoán
  "danh hiệu" lẫn vào code render
- Không gọi network trong phạm vi MVP (Phase 0–4) — mọi thứ chạy offline từ
  git log local. Network (Ollama, export ảnh...) chỉ ở Phase 5 stretch, luôn
  đứng sau một flag tường minh (`--ai`, `--export`)
- Test bằng `bun test`, ưu tiên test `engine/judge.ts` (input số liệu giả ->
  đúng danh hiệu mong đợi) hơn là test `render` (khó test màu ANSI một cách
  đáng tin cậy)

## Giọng văn khi viết nội dung (áp dụng cho `templates.ts`)

- Châm biếm nhẹ nhàng, vui vẻ — không công kích, không xúc phạm
- Thể thơ dân gian: vè hoặc lục bát, vần điệu tự nhiên, không gượng ép chữ cho
  vừa vần
- Không sao chép lời thoại/kịch bản của bất kỳ chương trình truyền hình cụ thể
  nào — chỉ lấy cảm hứng từ hình thức truyền thống, nội dung tự viết mới hoàn
  toàn

## Lệnh thường dùng

```bash
bun install
bun run src/cli.ts .        # chạy thử trên repo hiện tại
bun test
bun run build                # (Phase 4) build ra bản phát hành để publish npm
```

## Khi làm việc theo Autonomous Build Session

Dự án này dùng chung bộ quy tắc trong `AUTONOMOUS-BUILD-SESSION.md` (file
dùng chung, không lặp lại ở đây). Agent lấy task theo thứ tự Phase trong
`TASKS.md`, mỗi task xong phải build/test pass rồi mới commit và chuyển tiếp.
