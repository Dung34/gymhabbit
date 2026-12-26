# GymHabbit

App web cá nhân ghi tạ và rep theo lịch Push / Pull / Legs – Upper / Lower, dùng như app trên iPhone và chạy offline. Yêu cầu: [SPEC.md](SPEC.md). Kế hoạch: [tasks/plan.md](tasks/plan.md).

```
npm install
npm run dev -- --host     # chạy khi phát triển
npm run build             # tạo bản web tĩnh trong dist/
npm test -- --run         # unit test
npm run e2e               # test trên WebKit cỡ iPhone (lần đầu: npx playwright install webkit chromium)
```

Đăng ở thư mục con thì build với biến môi trường `BASE_PATH=/ten-thu-muc/`.

Dữ liệu chỉ nằm trên thiết bị. Sao lưu ở Nhật ký → Sao lưu. Hình cơ thể từ `react-native-body-highlighter` (MIT, xem `public/body-map-license.txt`).
