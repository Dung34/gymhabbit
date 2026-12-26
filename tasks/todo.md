# Việc cần làm: GymHabbit V1

## Nền tảng
- [x] **1. Khung dự án** — build, lint, typecheck, test chạy được. Kiểm tra: cả bốn lệnh.
- [x] **2. Lịch tập và logic** — khớp SPEC mục 2 (70 set); tuần, điền sẵn, hoàn thành buổi đúng. Kiểm tra: unit test, độ phủ nhánh `src/domain` ≥ 90%. Phụ thuộc: 1.
- [x] **3. Lưu trữ** — ghi, sửa, xoá, hoàn tác; đọc lại đúng. Kiểm tra: test tích hợp. Phụ thuộc: 2.

## Ghi buổi tập
- [x] **4. Màn Tập** — 1 chạm lưu set giống lần trước; + / − 5 lbs; nhớ từng set; biến thể; hoàn tác. Kiểm tra: E2E. Phụ thuộc: 3.
- [x] **5. Xong buổi và tập tiếp** — tổng kết, kết thúc sớm, mở lại đúng chỗ. Kiểm tra: E2E. Phụ thuộc: 4.

## Nhật ký và dữ liệu
- [x] **6. Nhật ký** — theo buổi, theo bài. Kiểm tra: E2E. Phụ thuộc: 3.
- [x] **7. Sao lưu, khôi phục** — xuất rồi nhập lại giống hệt; file lỗi không đụng dữ liệu cũ; nhắc sau 14 ngày. Kiểm tra: test tích hợp, E2E. Phụ thuộc: 3.

## iPhone
- [x] **8. Cài lên Màn hình chính** — icon, manifest, tai thỏ, hướng dẫn cài. Kiểm tra: build, E2E. Phụ thuộc: 4.
- [x] **9. Offline và cập nhật** — tắt mạng vẫn tập trọn buổi; không tự tải lại khi đang tập. Kiểm tra: E2E. Phụ thuộc: 8.

## Hoàn tất
- [x] Toàn bộ test, lint, typecheck, build đạt
- [x] Deploy: GitHub Pages, https://dung34.github.io/gymhabbit/
- [ ] Thử trên iPhone thật
