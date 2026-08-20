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

## Log

<!-- Agent thêm entry mới bên dưới dòng này, theo format:

### [YYYY-MM-DD HH:MM] TASK-ID — Tên task
- Trạng thái: done | blocked
- Kết quả: ...
- File thay đổi: ...
- Commit: <hash> "<message>"
- Thời gian trôi qua từ lúc bắt đầu phiên: XhYYm
- Cần xác nhận (nếu blocked): ...
- Ghi chú: ...

-->

---

## Tổng kết phiên (agent điền khi dừng)

- Lý do dừng: hết task | hết giờ | bị block liên tục | khác
- Số task hoàn thành:
- Vấn đề còn tồn đọng:
- Đề xuất ưu tiên cho phiên tiếp theo:
