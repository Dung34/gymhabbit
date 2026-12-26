# GymHabbit

App web cá nhân ghi tạ và rep theo lịch Push / Pull / Legs – Upper / Lower, dùng như app trên iPhone và chạy offline. Yêu cầu: [SPEC.md](SPEC.md). Kế hoạch: [tasks/plan.md](tasks/plan.md).

```
npm install
npm run dev -- --host     # chạy khi phát triển
npm run build             # tạo bản web tĩnh trong dist/
npm test -- --run         # unit test
npm run e2e               # test trên WebKit cỡ iPhone (lần đầu: npx playwright install webkit chromium)
```

Bản đang chạy: https://dung34.github.io/gymhabbit/. Mỗi lần đẩy lên `main`, GitHub Actions kiểm tra, build và đăng lại. Test trên bản này: đặt biến môi trường `E2E_URL` bằng địa chỉ trên rồi chạy `npm run e2e`.

Đăng ở thư mục con khác thì build với biến môi trường `BASE_PATH=/ten-thu-muc/`.

Dữ liệu chỉ nằm trên thiết bị. Sao lưu ở Nhật ký → Sao lưu. Hình cơ thể từ `react-native-body-highlighter` (MIT, xem `public/body-map-license.txt`).
