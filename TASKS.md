# TASKS.md — tao-code

> Quy tắc: mỗi task nên làm xong trong 15–45 phút. Trạng thái: `todo` |
> `in_progress` | `blocked` | `done`. Agent luôn chọn task `todo` có ưu tiên
> cao nhất, không phụ thuộc task chưa `done`. Xem `AUTONOMOUS-BUILD-SESSION.md`
> cho quy tắc vòng lặp đầy đủ, và `AGENTS.md` cho quy ước code của dự án này.

## Phase 0 — Khởi tạo

| ID | Task | Ưu tiên | Ước lượng | Phụ thuộc | Trạng thái | Definition of Done |
|----|------|---------|-----------|-----------|------------|---------------------|
| T-001 | Khởi tạo Bun + TypeScript project (`bun init`), cấu hình `tsconfig.json` strict | P0 | 15p | — | done | `bun run src/cli.ts` chạy không lỗi, in ra dòng chào tạm thời |
| T-002 | Tạo cấu trúc thư mục đúng theo `AGENTS.md` (`src/git`, `src/engine`, `src/render`, `test`), mỗi file có export placeholder | P0 | 15p | T-001 | done | Tất cả thư mục/file tồn tại, `bun run src/cli.ts` vẫn chạy được |
| T-003 | Setup `bun test` với 1 test mẫu | P0 | 10p | T-002 | done | `bun test` chạy pass 1 test |

## Phase 1 — Git log parser

| ID | Task | Ưu tiên | Ước lượng | Phụ thuộc | Trạng thái | Definition of Done |
|----|------|---------|-----------|-----------|------------|---------------------|
| T-010 | Viết hàm chạy `git log` lấy danh sách commit (hash, date, message, author) trong khoảng thời gian truyền vào | P0 | 30p | T-003 | done | Parser trả về đúng số lượng/nội dung commit khi test trên repo mẫu tự tạo bằng script trong test setup |
| T-011 | Tính thống kê cơ bản: tổng số commit, phân bố theo giờ trong ngày, commit cuối tuần vs ngày thường | P0 | 25p | T-010 | done | Unit test với data giả cho ra số đúng |
| T-012 | Phát hiện các "chỉ số danh hiệu": tỉ lệ commit đêm khuya (0h–5h), tỉ lệ message lười (<10 ký tự), message dài nhất, chuỗi ngày commit liên tục dài nhất, file bị sửa nhiều nhất | P1 | 35p | T-011 | done | Hàm trả về object thống kê đầy đủ, có test riêng cho từng chỉ số |

## Phase 2 — Judge + Template engine

| ID | Task | Ưu tiên | Ước lượng | Phụ thuộc | Trạng thái | Definition of Done |
|----|------|---------|-----------|-----------|------------|---------------------|
| T-020 | Viết tối thiểu 5 template "danh hiệu" (mỗi cái 4–8 câu vè, có placeholder cho số liệu), tuân theo giọng văn trong `AGENTS.md` | P0 | 40p | T-012 | done | `templates.ts` export danh sách, mỗi template compile được với dữ liệu mẫu, không lỗi placeholder |
| T-021 | Viết `judge.ts`: nhận thống kê từ Phase 1, chọn 1–3 danh hiệu phù hợp nhất, ghép vào template tương ứng | P0 | 30p | T-020 | done | Với input thống kê mẫu cụ thể, output đúng danh hiệu mong đợi (có test case rõ ràng) |
| T-022 | Xử lý trường hợp thiếu dữ liệu (repo mới, dưới 5 commit trong năm được lọc) | P1 | 15p | T-021 | done | Không crash, trả về thông báo phù hợp thay vì báo cáo rỗng hoặc lỗi |

## Phase 3 — Terminal render

| ID | Task | Ưu tiên | Ước lượng | Phụ thuộc | Trạng thái | Definition of Done |
|----|------|---------|-----------|-----------|------------|---------------------|
| T-030 | Render báo cáo ra terminal: tiêu đề ASCII art nhỏ + màu ANSI cho từng phần | P0 | 30p | T-022 | done | Chạy `bun run src/cli.ts .` trên repo thật ra output có màu, đọc được, không lỗi encoding tiếng Việt (dấu, ký tự đặc biệt) |
| T-031 | Thêm flag `--year <n>` để lọc theo năm cụ thể | P1 | 15p | T-030 | done | `--year 2025` chỉ tính commit trong năm 2025, mặc định không truyền = năm hiện tại |
| T-032 | Thêm flag `--no-color` cho terminal không hỗ trợ ANSI | P2 | 10p | T-030 | done | Output plain text đầy đủ nội dung khi bật flag, không còn escape code |

## Phase 4 — Đóng gói & polish

| ID | Task | Ưu tiên | Ước lượng | Phụ thuộc | Trạng thái | Definition of Done |
|----|------|---------|-----------|-----------|------------|---------------------|
| T-040 | Viết `README.md` (mô tả, cài đặt, ví dụ output thật, hướng dẫn dùng) | P1 | 25p | T-032 | done | README có ví dụ output copy từ lần chạy thật, không phải văn mẫu |
| T-041 | Cấu hình `package.json` để publish npm (`bin` trỏ đúng CLI, `files` whitelist đúng) | P1 | 20p | T-040 | done | `npm pack` tạo tarball hợp lệ; `npm link` rồi chạy lệnh `tao-code` hoạt động đúng |
| T-042 | Xử lý lỗi đầu vào: không phải git repo, git chưa cài, repo rỗng | P1 | 20p | T-030 | done | Mỗi trường hợp có thông báo lỗi rõ ràng bằng tiếng Việt, exit code khác 0 |

## Phase 5 — Nâng cao (stretch, optional — chỉ làm nếu còn thời gian/quota)

| ID | Task | Ưu tiên | Ước lượng | Phụ thuộc | Trạng thái | Definition of Done |
|----|------|---------|-----------|-----------|------------|---------------------|
| T-050 | Tích hợp Ollama local để viết câu văn tự nhiên hơn (theo mô hình đã dùng ở `ai-terminal`) | P2 | 45p | T-042 | done | Flag `--ai` bật tính năng; nếu Ollama không chạy thì tự fallback về template thuần, không crash |
| T-051 | Export báo cáo ra ảnh SVG / HTML / Poster để chia sẻ mạng xã hội | P2 | 45p | T-042 | done | Flag `--export report.svg` tạo file ảnh/poster đọc được, nội dung khớp với bản terminal |
| T-052 | Phân loại "Táo domain" theo loại file thay đổi nhiều nhất (Táo Frontend/Backend/DevOps...) | P2 | 30p | T-042 | done | Thống kê đúng % loại file theo extension, chọn đúng domain chiếm ưu thế |

## Phase 6 — Đại Hội Táo Quân / Multi-Author Leaderboard (Team Mode)

| ID | Task | Ưu tiên | Ước lượng | Phụ thuộc | Trạng thái | Definition of Done |
|----|------|---------|-----------|-----------|------------|---------------------|
| T-060 | Phân tích số liệu và phân nhóm thống kê theo từng tác giả trong repo | P1 | 30p | T-052 | done | Tách stats độc lập cho từng author, sắp xếp theo số lượng commit |
| T-061 | Bầu chọn và trao danh hiệu đặc thù theo vai trò trong nhóm (Táo Chúa, Cú Đêm Nhóm, Vua Fix Bug, Chăm Chỉ Nhất) | P1 | 30p | T-060 | done | Map đúng từng cá nhân xuất sắc vào danh hiệu tương ứng |
| T-062 | Render bảng vàng vinh danh Đại Hội Táo Quân trên terminal & export | P1 | 30p | T-061 | done | Flag `--team` in ra bảng xếp hạng nhóm đẹp mắt, có màu, có phân hạng |

## Phase 7 — Thước đo hài hước nâng cao (Humor Metrics)

| ID | Task | Ưu tiên | Ước lượng | Phụ thuộc | Trạng thái | Definition of Done |
|----|------|---------|-----------|-----------|------------|---------------------|
| T-070 | Thêm danh hiệu "Táo Liều Mạng Deploy Thứ Sáu" (`TAO_THU_SAU_MAU_CHAY`) | P1 | 20p | T-062 | done | Nhận diện commit chiều/tối thứ 6 và trao thơ vè tương ứng |
| T-071 | Thêm danh hiệu "Táo Huyết Áp Cao" (`TAO_HUYET_AP_CAO`) qua rage/panic commit messages | P1 | 25p | T-070 | done | Phát hiện từ khoá ức chế/than thở trong commit message |
| T-072 | Thêm danh hiệu "Táo Quăng Bom Cụm" (`TAO_BOM_CUM`) cho commit thay đổi hàng loạt file | P1 | 20p | T-071 | done | Nhận diện commit sửa số lượng file khổng lồ (>20 files/commit) |

## Phase 8 — Remote GitHub API & Web Showcase

| ID | Task | Ưu tiên | Ước lượng | Phụ thuộc | Trạng thái | Definition of Done |
|----|------|---------|-----------|-----------|------------|---------------------|
| T-080 | Chế độ `--remote <owner/repo>` đọc commit từ GitHub REST API không cần clone | P1 | 35p | T-072 | done | Chạy được trên bất kỳ public GitHub repo nào qua URL/tên repo |
| T-081 | Chế độ `--web` sinh web app sớ Táo Quân với pháo hoa Tết & chia sẻ ảnh poster | P1 | 35p | T-080 | done | Flag `--web` tạo file HTML tương tác động, mở trình duyệt hoặc lưu file |

## Phase 10 — Multi-Repo Scanner & GitHub Action Integration

| ID | Task | Ưu tiên | Ước lượng | Phụ thuộc | Trạng thái | Definition of Done |
|----|------|---------|-----------|-----------|------------|---------------------|
| T-100 | Xây dựng Multi-Repo scanner (`scanWorkspaceRepositories`, `findGitRepositories`) quét toàn bộ workspace cha | P1 | 35p | T-081 | done | Tự động phát hiện mọi `.git` repo con, tổng hợp commit, tính toán số liệu và vinh danh repo nổi bật |
| T-101 | Render Đại Báo Cáo Workspace và hỗ trợ xuất file (.svg, .html, .txt, .md) | P1 | 30p | T-100 | done | Banner đẹp mắt, sớ tấu toàn hệ sinh thái, bảng vàng sắc phong, hỗ trợ cờ `-s, --scan` |
| T-102 | Xây dựng GitHub Action chính thức (`action.yml`) và template workflow (`.github/workflows/tao-code-report.yml`) | P1 | 30p | T-101 | done | Tự động chạy ngày 23 tháng Chạp hoặc dispatch, tạo Issue tổng kết hoặc SVG report |
| T-103 | Viết unit tests cho Multi-Repo và GitHub Action (`test/multi_repo_and_action.test.ts`) | P1 | 25p | T-102 | done | 100% tests pass mượt mà với `bun test` |

## Ghi chú

- Ưu tiên: P0 = phải có cho MVP; P1 = quan trọng; P2 = mở rộng
- Mỗi task hoàn thành phải đi kèm test case, commit git riêng biệt và cập nhật `SESSION_LOG.md`.


