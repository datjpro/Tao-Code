# SESSION_LOG.md — tao-code

> File này chỉ được **thêm vào cuối** (append-only), không sửa lại entry cũ.
> Mỗi entry = 1 task đã xử lý. Agent phải ghi entry mới ngay sau khi commit
> xong task đó.

## Session metadata (cập nhật khi bắt đầu mỗi phiên mới)

- Phiên hiện tại: #1
- Bắt đầu lúc: <chạy `date` và điền vào đây>
- Mục tiêu thời lượng: 2h30
- Mốc dự kiến kết thúc: <bắt đầu + 2h30>

---

### [2026-08-20 17:18] T-001, T-002, T-003 — Setup project Bun + TypeScript, cấu trúc thư mục và test mẫu
- Trạng thái: done
- Kết quả: Dự án khởi tạo với Bun + TypeScript (strict mode), cấu trúc 3 tầng (git parser, engine judge/templates, terminal render) và test đầu tiên pass.
- File thay đổi: package.json, tsconfig.json, src/*, test/init.test.ts, TASKS.md
- Commit: 783fee2 "feat(init): complete Phase 0 setup (T-001, T-002, T-003)"
- Thời gian trôi qua từ lúc bắt đầu phiên: 0h05m
- Ghi chú: Đã kiểm tra `bun test` và `bun run src/cli.ts .` chạy mượt mà.

---

## Tổng kết phiên (agent điền khi dừng)

- Lý do dừng: hết task | hết giờ | bị block liên tục | khác
- Số task hoàn thành:
- Vấn đề còn tồn đọng:
- Đề xuất ưu tiên cho phiên tiếp theo:
