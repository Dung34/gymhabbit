# Kế hoạch triển khai: GymHabbit V1

Spec nguồn: `SPEC.md` (đã duyệt 2026-12-26, nấc tạ 5 lbs). Giao diện chuẩn: `prototype/index.html`.

## Tổng quan
PWA React chạy offline, dữ liệu trong IndexedDB. Làm logic và lưu trữ trước vì mọi màn hình phụ thuộc vào đó, rồi tới luồng ghi set, nhật ký, sao lưu, cuối cùng là cài đặt trên iPhone và offline.

## Quyết định kiến trúc
- **Khung app không dùng `position: fixed`:** `#root` cao `100dvh`, phần giữa cuộn, cụm nút rep nằm cuối khung. Tránh lỗi WebKit 301172 trên iOS 26.
- **Đọc toàn bộ dữ liệu vào bộ nhớ:** khoảng 3.600 set mỗi năm, đủ nhỏ. Màn hình tính từ một `Snapshot` duy nhất bằng hàm thuần.
- **ID xác định:** buổi là `tuần:loại`, set là `buổi:bài:thứ tự`. Chạm hai lần không tạo bản ghi trùng.
- **Lần trước** xếp theo thời điểm ghi set, không theo thứ, để tập bù vẫn đúng.
- **Cập nhật app:** bản mới chỉ được áp dụng khi không có set nào trong 2 giờ gần nhất.
- **TypeScript 6** vì `typescript-eslint` chưa hỗ trợ bản 7.

## Thứ tự
Nền tảng (1–3) → Ghi buổi tập (4–5) → Nhật ký và sao lưu (6–7) → iPhone và offline (8–9). Chi tiết ở `tasks/todo.md`.

## Rủi ro
| Rủi ro | Mức | Cách xử lý |
|---|---|---|
| Mất dữ liệu khi xoá icon hoặc iOS dọn bộ nhớ | Cao | Sao lưu ra file, nhắc sau 14 ngày, xin quyền lưu lâu dài |
| Bố cục sai trên iPhone thật | Trung bình | Test WebKit, sau đó thử máy thật trước khi dùng |
| File sao lưu hỏng ghi đè dữ liệu | Cao | Kiểm tra toàn bộ file trước, ghi trong một giao dịch |

## Cần người dùng
- Chọn nơi deploy (cần HTTPS để cài lên iPhone).
- Thử trên iPhone thật qua ít nhất một buổi tập.
