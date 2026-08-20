# Táo Code — CLI báo cáo Táo Quân từ Git History

## Ý tưởng

Mỗi cuối năm âm lịch, ông Táo về trời báo cáo Ngọc Hoàng chuyện bếp núc nhà mình.
`tao-code` làm điều tương tự với git history của bạn: đọc log commit trong repo,
"chấm" cách bạn code cả năm, rồi tự soạn một bản "báo cáo Táo Quân" châm biếm nhẹ
nhàng, có vần có điệu, in thẳng ra terminal với màu ANSI — kiểu Gặp Nhau Cuối Năm
nhưng cho dev.

## Vì sao độc lạ

- Không phải "GitHub Wrapped" thông thường — gắn với một hình thức văn hoá Việt cụ
  thể (báo cáo Táo Quân dịp cuối năm), vừa hài hước vừa rất "chất Việt", khó nhầm
  với bất kỳ tool commit-message-generator nào khác đang có ngoài kia
- Kết quả tự nhiên có tính chia sẻ được (như Spotify Wrapped) — hợp để đăng
  portfolio hoặc cắt clip TikTok
- Chạy hoàn toàn local, không cần backend, không cần tài khoản — chỉ cần git log
  có sẵn trong máy

## MVP (Phase 0–2 trong TASKS.md)

- **Input**: đường dẫn repo (mặc định thư mục hiện tại), tuỳ chọn lọc theo năm
- **Phân tích**: tổng số commit trong năm, giờ commit (đêm khuya/cuối tuần),
  commit message ngắn nhất/lười nhất ("fix", "wip", "asdf"...), message dài nhất,
  file bị sửa nhiều nhất, chuỗi ngày commit liên tục dài nhất
- **Engine "phán"**: thư viện template có vần (thể vè/lục bát) ghép với số liệu
  thật, chia theo "danh hiệu" — vd: "Táo Code Đêm Khuya", "Táo Vá Lỗi Không
  Ngừng", "Táo Message Cộc Lốc"
- **Output**: in màu ANSI ra terminal, kèm ASCII art tiêu đề nhỏ

## Stretch goals (Phase 5, optional)

- Tích hợp Ollama local (theo đúng mô hình đã dùng ở `ai-terminal`) để câu văn tự
  nhiên/đa dạng hơn thay vì chỉ điền template cứng
- Export báo cáo ra ảnh PNG dạng "poster" để chia sẻ mạng xã hội
- "Multi-Táo": chia theo domain code chạm vào trong năm (Táo Frontend, Táo
  Backend, Táo DevOps...) dựa theo tỉ lệ loại file thay đổi
- Đọc qua GitHub API, không chỉ git local — chấm được cả repo chưa clone về máy

## Tech stack đề xuất

- Runtime: Bun + TypeScript (đồng bộ với stack `ai-terminal`)
- Git parsing: gọi trực tiếp `git log` qua `Bun.spawn`, parse output theo format
  tuỳ chỉnh — tránh phụ thuộc nặng như `simple-git` ở giai đoạn MVP
- Màu terminal: `picocolors`
- Đóng gói: npm package, cài global hoặc chạy qua `npx tao-code`, giống mô hình
  đã làm với `ai-terminal`

## Phác thảo giọng văn (ví dụ, không phải bản final)

```
🏮 BÁO CÁO TÁO QUÂN — REPO "vidtranslate-desktop" — NĂM 2026 🏮

Tâu Ngọc Hoàng, con Táo Code đây,
Một năm nhìn lại, log dài hơn mây.
842 lần commit cả năm,
Khuya nhất là lúc ba giờ rưỡi sáng canh năm...
```

## Nguyên tắc nội dung

- Châm biếm nhẹ, vui là chính — không công kích cá nhân, không xúc phạm
- Không tái tạo lời thoại/kịch bản gốc của bất kỳ chương trình truyền hình cụ thể
  nào — chỉ lấy cảm hứng từ hình thức "báo cáo Táo Quân" dân gian, nội dung viết
  hoàn toàn mới
