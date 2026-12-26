# Spec: GymHabbit — V1

Trạng thái: **đã duyệt 2026-12-26, đã code, đã deploy lên GitHub Pages, chờ thử trên iPhone thật** · Ngày: 2026-12-26 · Bản mẫu: `prototype/index.html` · Nguồn lịch tập: `Lich_tap.pdf`, mục 5.2

## 1. Mục tiêu

App web cá nhân, thêm vào Màn hình chính iPhone và dùng như app thật (PWA), để theo dõi việc tập theo lịch **Push / Pull / Legs – Upper / Lower, ưu tiên ngực lưng** (5 buổi/tuần).

**Người dùng:** một người, dùng iPhone ngay trong phòng gym: cầm máy một tay, mạng có thể yếu.

App phải trả lời nhanh ba câu hỏi:

1. Hôm nay tập buổi gì, gồm những bài nào?
2. Lần trước bài này mình tập bao nhiêu kg, mấy rep?
3. Mình có đang tiến bộ và tập đủ buổi không?

### Giả định

| # | Giả định |
|---|---|
| A1 | "Web, app iOS" là **một PWA duy nhất**, không phải app native trên App Store |
| A2 | Một người dùng, không cần đăng nhập |
| A3 | Dữ liệu lưu trên iPhone, có sao lưu ra file; chưa đồng bộ nhiều máy |
| A4 | Giao diện tiếng Việt, giữ nguyên tên bài tập tiếng Anh như trong PDF; máy ghi theo lbs, app hiện kg |
| A5 | iOS 16.4 trở lên |
| A6 | V1 chỉ có lịch 5.2, chưa sửa được lịch trong app |

## 2. Lịch tập (dữ liệu gốc)

| T2 | T3 | T4 | T5 | T6 | T7 | CN |
|---|---|---|---|---|---|---|
| Push | Pull | Legs | Nghỉ | Upper | Lower | Nghỉ |

Cường độ của mọi bài là **1 RIR** (dừng khi còn khoảng 1 rep nữa là hết sức). Dấu "/" nghĩa là chọn một trong các biến thể.

Hai kiểu bài:
- **N (nặng):** 6–10 rep, nghỉ 3–4 phút
- **C (cô lập):** 6–12 rep, nghỉ 2 phút

### Push — 6 bài, 12 set

| # | Bài tập | Set | Kiểu |
|---|---|---|---|
| 1 | Wide grip flat press | 2 | N |
| 2 | Shoulder press (tay cầm dọc) | 2 | N |
| 3 | Incline press | 2 | N |
| 4 | Dumbbell pullover | 2 | N |
| 5 | Hip cable lateral raise | 2 | C |
| 6 | Straight bar pushdown | 2 | C |

### Pull — 6 bài, 12 set

| # | Bài tập | Set | Kiểu |
|---|---|---|---|
| 1 | Wide grip pulldown / Pull up | 2 | N |
| 2 | Close grip pulldown / Iliac pulldown / Chin up | 2 | N |
| 3 | Wide grip row | 2 | N |
| 4 | Kelso shrug | 2 | N |
| 5 | Biceps incline supinated curl | 2 | C |
| 6 | Pronated curl | 2 | C |

### Legs và Lower — cùng nội dung, 8 bài, 14 set

| # | Bài tập | Set | Kiểu |
|---|---|---|---|
| 1 | Hip adduction | 1 | N |
| 2 | Hip abduction | 1 | N |
| 3 | Calves raises | 2 | N |
| 4 | Abs crunches | 2 | N |
| 5 | Leg extension | 2 | N |
| 6 | Leg curl | 2 | N |
| 7 | Leg press / Smith squat | 2 | N |
| 8 | RDL / SLDL / 45 hip extension | 2 | N |

### Upper — 12 bài, 18 set

| # | Bài tập | Set | Kiểu |
|---|---|---|---|
| 1 | Wide grip flat press | 2 | N |
| 2 | Shoulder press (tay cầm dọc) | 2 | N |
| 3 | Incline press | 1 | N |
| 4 | Dumbbell pullover | 1 | N |
| 5 | Wide grip pulldown / Pull up | 2 | N |
| 6 | Close grip pulldown / Iliac pulldown / Chin up | 1 | N |
| 7 | Wide grip row | 1 | N |
| 8 | Kelso shrug | 2 | N |
| 9 | Hip cable lateral raise | 2 | C |
| 10 | Straight bar pushdown | 2 | C |
| 11 | Biceps incline supinated curl | 1 | C |
| 12 | Pronated curl | 1 | C |

**Tổng cả tuần: 70 set** (12 + 12 + 14 + 18 + 14).

**Lưu ý của PDF mà app phải tôn trọng:** không tự đổi sang bài ngoài lịch; không bỏ buổi nào; khi cần thì giảm số set hoặc số bài thay vì bỏ cả buổi.

### Video hướng dẫn

Trích từ link trong PDF. Địa chỉ đầy đủ: `https://drive.google.com/file/d/<ID>/view`. Chưa kiểm tra quyền xem của từng link.

| Bài tập | ID |
|---|---|
| Wide grip flat press | `1miy_PpR_6uCvLKEY0sXkN2r_7qCe8R9Y` |
| Shoulder press (tay cầm dọc) | `1UZvsZHgk_Crv8aXQY0OuWsnLHfJIa3Vq` |
| Incline press | `1IG1eZIG8hwTf0Wd12KOA3Lg_eeUmFopm` |
| Dumbbell pullover | `1ru0T18XJ_LuBYFGHrWapLCxT6f8XVAiR` |
| Hip cable lateral raise | `17LfDvsQ1ojPRp9bY6zOb8j7dYchNsmOR` |
| Straight bar pushdown | `1nLIV_uh3_3NRHABpxXYeX9o3IERdSZmw` |
| Wide grip pulldown, Pull up (chung video) | `15YjKCY4-MLBZNyeWy-ddUc6EXz3VQ0Wy` |
| Close grip pulldown, Iliac pulldown, Chin up (chung video) | `1oti3gJL6ZL0BI3-CrpakrROLxwf2aiQN` |
| Wide grip row | `1uHrFKCA8sA77eIAUtgbkrAbKmwl_35qE` |
| Kelso shrug | `1zofZRmQDxBgmCCvg7CK8Hpz5WXFKIm1F` |
| Biceps incline supinated curl | `1tHMu6ItaZxdwb5Jyijm8bNhTc6acFe3l` |
| Pronated curl | `1Pt7dBqR6H9cPhbFddyXFCiOIq5BgGg3o` |
| Hip adduction | `13nKHlX-2zPACnEzaLfwKL84DO-GWLTH3` |
| Hip abduction | `1q9lOpfcTvxlRpZmsE0mPVFtCTfKzSwMJ` |
| Calves raises | Không có link trong mục 5.2 |
| Abs crunches | `1Sw85O91IKZLfvBEPmWVVcv31_PDgprSt` |
| Leg extension | `1U1ZC0mxWEUsztQiEH6RFwPVcuIjzUPx1` |
| Leg curl | `1GUxKQWRevxe83xrr62PBb4Mo77jxb4Q1` |
| Leg press | `1wlCAFc9UFDqbHZEcMpnIrlS1Y0zsZMS7` |
| Smith squat | `1sLFO3T3brka8jBclvg1SDpLn9v5kez-f` |
| RDL, SLDL, 45 hip extension (chung video) | `1CGwuJ_QlIdR2kQcut9IJNpLluZoUVQwa` |

## 3. Trải nghiệm và yêu cầu chức năng

### Hành vi thực tế và cách app đáp ứng

| Lúc | Người tập cần | App làm |
|---|---|---|
| Trước set | **Nhìn** mức tạ để lắp máy, hiếm khi đổi | Mức tạ lần trước hiện sẵn cỡ lớn, không phải làm gì |
| Muốn đổi tạ | Chỉnh nhanh theo sức khoẻ hôm đó | Nút − / + 5 lbs, hoặc chạm vào số để gõ lbs |
| Sau set | Vừa mới biết số rep, tay mỏi | **Chạm số rep là lưu luôn set**, không có nút Lưu |
| Kết quả y như lần trước | Không muốn nhập gì | Một nút lớn "Xong 9 rep, như lần trước" |
| Bấm nhầm | Sửa ngay | "Hoàn tác" 6 giây, hoặc chạm vào set để sửa |
| Máy có người dùng | Làm bài khác trước | Chạm bài bất kỳ trong danh sách |

**Mục tiêu đo được:** tập giống lần trước thì mỗi set tốn đúng 1 lần chạm; đổi tạ một nấc 5 lbs thì set đó tốn 2 lần chạm.

### R1. Chọn buổi
- R1.1 Mở app là vào thẳng buổi của hôm nay, bài đầu tiên đã mở. Không có nút "Bắt đầu".
- R1.2 Dải 7 ngày hiện buổi của từng ngày, tiến độ và dấu đã xong. Chạm để đổi buổi hoặc tập bù.
- R1.3 Ngày nghỉ: báo là ngày nghỉ và hiện sẵn buổi tới; vẫn tập được nếu muốn.
- R1.4 Mỗi loại buổi có tối đa một lần mỗi tuần (thứ 2 đến Chủ nhật).

### R2. Ghi tạ và rep
- R2.0 **Đơn vị:** nhập và lưu theo lbs vì máy chia nấc theo lbs; hiện kg cỡ lớn (làm tròn 1 số lẻ, 1 lb = 0,45359237 kg), lbs ngay bên dưới để cài máy.
- R2.1 **Nhớ riêng từng set.** Mức tạ và rep của set lấy theo set tương ứng ở lần gần nhất tập bài đó, dù ở buổi khác (ví dụ Push lấy từ Upper).
- R2.2 Đổi tạ có hiệu lực cho set hiện tại và các set sau của bài; set đã lưu không đổi.
- R2.3 Nút rep hiện khoảng của lịch (6–10 hoặc 6–12), số lần trước được đánh dấu. "Khác" mở 1–20.
- R2.4 Bài chưa có lịch sử: nhập tạ một lần, chưa nhập thì không lưu được set. Ô lbs nhận cả "82,5" và "82.5" và hiện ngay số kg.
- R2.5 Xong set cuối thì tự mở bài chưa xong kế tiếp.
- R2.6 Bài có biến thể: nhớ biến thể đã chọn, lịch sử tính riêng. Đổi biến thể được khi chưa ghi set nào của bài.
- R2.7 Pull up, Chin up: số tạ là tạ đeo thêm, mặc định 0. 45 hip extension cũng vậy.
- R2.8 Lưu ngay sau mỗi lần chạm. Tắt app rồi mở lại vẫn đúng chỗ đang tập.
- R2.9 Đủ set thì buổi tự xong. "Kết thúc sớm" dùng khi giảm set hoặc giảm bài, vẫn tính là đã tập; mở lại được.
- R2.10 Xem video của từng bài ngay trong app (trình phát Google Drive); đóng lại vẫn ở bài đang tập. Có nút mở bằng Google Drive để dự phòng. Mất mạng thì báo rõ. Bài không có video thì ẩn nút.
- R2.11 **Không** ghi RIR, không ghi thời gian nghỉ, không có đồng hồ.
- R2.12 App không tự đổi và không khuyên mức tạ. Người tập tự quyết theo sức khoẻ; app chỉ hiện 3 lần gần nhất để tham khảo.

### R3. Nhật ký
- R3.1 Theo buổi: danh sách buổi đã tập, mở ra xem từng bài.
- R3.2 Theo bài: mức tạ nặng nhất của các lần gần đây.
- R3.3 Số buổi đã xong trong tuần, trên 5.

### R4. Dữ liệu
- R4.1 Xuất toàn bộ dữ liệu ra file JSON qua bảng chia sẻ của iOS (lưu được vào Tệp/iCloud).
- R4.2 Nhập lại từ file: kiểm tra hợp lệ và hỏi xác nhận trước khi ghi đè. File lỗi thì dữ liệu cũ giữ nguyên.
- R4.3 Nhắc sao lưu nếu quá 14 ngày chưa xuất và có dữ liệu mới. Không nhắc giữa buổi tập.
- R4.4 Hướng dẫn "Thêm vào Màn hình chính" khi mở bằng Safari, làm trước khi ghi dữ liệu, vì hai nơi lưu dữ liệu riêng.

> **Rủi ro mất dữ liệu:** xoá icon app trên iPhone là xoá luôn dữ liệu, nên V1 phải có sao lưu.

## 4. Yêu cầu phi chức năng

- **Offline:** sau lần mở đầu tiên, mọi chức năng chạy không cần mạng, trừ video.
- **Dùng một tay:** vùng chạm tối thiểu 44×44 px; nút lưu set cao ít nhất 56 px; cụm nút rep cố định ở đáy và không được che số kg, kể cả màn hình cao 640 px.
- **iPhone:** không bị tai thỏ hay thanh home che; ô nhập từ 16 px để không tự zoom; vẫn cho phép phóng to trang.
- **Giao diện:** chỉ một giao diện nền tối; độ tương phản đạt WCAG AA.
- **Tốc độ:** mở lại khi đã lưu offline, thấy màn Hôm nay trong dưới 2 giây trên iPhone thật.
- **Cập nhật app:** không tự tải lại khi đang tập; dữ liệu cũ phải được chuyển đổi khi cấu trúc thay đổi.
- **Riêng tư:** không gửi dữ liệu tập đi đâu.

## 5. Màn hình và giao diện

Không có màn hình trung gian nào giữa lúc mở app và lúc ghi set. Bản mẫu là chuẩn tham chiếu khi code.

| Màn hình | Nội dung chính | Yêu cầu |
|---|---|---|
| Tập | Dải tuần, dải bài, **một bài đang tập**, cụm nút rep cố định ở đáy | R1, R2 |
| Xong buổi | Hình cơ thể sáng các nhóm cơ đã tập, số set, tổng kg, số bài nặng hơn lần trước | R2.9 |
| Nhật ký | Mở từ nút góc phải; theo buổi, theo bài; sao lưu và khôi phục | R3, R4 |

- **Màu:** nền than chì; mỗi buổi một màu nhấn: Push san hô, Pull xanh dương, Legs vàng, Upper hồng, Lower xanh ngọc.
- **Chữ:** Archivo, số cỡ lớn. Font đóng gói trong app để chạy offline.
- **Hình cơ thể:** `react-native-body-highlighter` (MIT), giữ thông báo bản quyền. Nhóm cơ của từng bài do spec bổ sung, PDF không có.
- **Trạng thái set:** đã xong tô kín màu; chưa xong chỉ có viền và ghi rõ "lần trước", để không nhầm số cũ với kết quả hôm nay.
- **Tham khảo:** ảnh App Store của Ladder, Liftin', Alpha Progression, Hevy, Strong, Gentler Streak. Chỉ học cách tổ chức, không dùng hình ảnh hay thương hiệu của họ.

## 6. Kỹ thuật

**Công nghệ:** TypeScript, React, Vite, `vite-plugin-pwa` (offline), Dexie (IndexedDB), Vitest, Playwright. Dùng bản ổn định mới nhất lúc khởi tạo và khoá trong `package-lock.json`. Biểu đồ vẽ bằng SVG, không thêm thư viện. Không có backend; deploy dạng web tĩnh qua HTTPS.

### Mô hình dữ liệu

Lịch tập là dữ liệu tĩnh trong code. Chỉ dữ liệu người dùng nằm trong IndexedDB.

```ts
type SessionType = 'push' | 'pull' | 'legs' | 'upper' | 'lower';

interface WorkoutSession {
  id: string;               // tuần + loại buổi, ví dụ "2026-12-28:push"
  planId: 'ppl-ul-chest-back';
  type: SessionType;
  weekStart: string;        // thứ 2 của tuần, "2026-12-28"
  localDate: string;        // ngày ghi set đầu tiên, theo giờ máy
  endedEarly: boolean;
}

interface SetLog {
  id: string;
  sessionId: string;
  slotId: string;           // vị trí bài trong lịch, ví dụ "pull-1"
  exerciseId: string;       // biến thể thực tế, ví dụ "pull-up"
  setIndex: number;         // bắt đầu từ 0
  weightLb: number;         // >= 0; bài tự trọng: tạ đeo thêm. Hiện ra kg khi vẽ
  reps: number;             // số nguyên 1–20
  completedAt: number;      // epoch ms
}
```

Buổi được tạo khi ghi set đầu tiên. Bảng `settings` lưu biến thể dùng gần nhất, mức tạ đã chỉnh nhưng chưa tập, và lần sao lưu cuối. File sao lưu có `schemaVersion`.

### Lệnh

```
Cài đặt:    npm install
Chạy dev:   npm run dev -- --host
Build:      npm run build
Xem build:  npm run preview -- --host
Unit test:  npm test -- --run
E2E:        npm run e2e
Lint:       npm run lint
Kiểu:       npm run typecheck
```

### Cấu trúc thư mục

```
src/data/        Lịch tập và danh mục bài
src/domain/      Logic thuần: lịch tuần, điền sẵn tạ/rep, hoàn thành buổi
src/db/          Dexie, xuất/nhập dữ liệu
src/features/    workout, journal, backup
src/components/  Thành phần giao diện dùng chung
e2e/             Test Playwright
public/          Icon và tài nguyên tĩnh
```

Unit test nằm cạnh file nguồn (`prefill.test.ts`).

### Phong cách code

Logic nằm trong hàm thuần, không đọc đồng hồ hay database trực tiếp. Tên trong code dùng tiếng Anh, chữ hiển thị dùng tiếng Việt. TypeScript `strict`, không dùng `any`.

```ts
export function prefillSet(previous: SetLog[], setIndex: number): SetValue | null {
  const match = previous.find((s) => s.setIndex === setIndex) ?? previous.at(-1);
  return match ? { weightLb: match.weightLb, reps: match.reps } : null;
}
```

### Kiểm thử

| Mức | Phạm vi |
|---|---|
| Unit | Toàn bộ `src/domain`; lịch tập khớp mục 2 (số bài, số set từng buổi, tổng 70 set) |
| Tích hợp | Lưu/đọc database, xuất rồi nhập lại, file nhập bị lỗi |
| E2E (WebKit, cỡ iPhone) | Tập trọn một buổi; tắt giữa chừng rồi mở lại; offline |
| iPhone thật | Thêm vào Màn hình chính, tai thỏ, bàn phím, thao tác một tay, xuất file |

`src/domain` đạt ít nhất 90% độ phủ nhánh. WebKit trên máy tính không thay được iPhone thật.

## 7. Ranh giới

- **Luôn làm:** viết test cho logic trước khi code; chạy test, lint và typecheck trước khi báo xong; giữ tương thích dữ liệu đã lưu.
- **Hỏi trước:** thêm thư viện ngoài danh sách; đổi cấu trúc dữ liệu; thay nội dung lịch tập; deploy hoặc đưa code lên mạng.
- **Không bao giờ:** xoá hay ghi đè dữ liệu tập mà không xác nhận; gửi dữ liệu ra ngoài; bỏ test đang lỗi để cho qua; chặn phóng to trang.

## 8. Tiêu chí hoàn thành V1

- [ ] Lịch trong app khớp hoàn toàn mục 2.
- [ ] Mở app vào thứ 2 thấy Push, thứ 5 thấy ngày nghỉ.
- [ ] Bài đã có lịch sử: lưu một set giống lần trước bằng đúng 1 lần chạm.
- [ ] Mở app tới lúc lưu được set đầu tiên không phải qua màn hình nào khác.
- [ ] Lần trước set 1 là 130 lbs × 9, set 2 là 120 lbs × 8: hiện sẵn 59 kg × 9 rồi 54,4 kg × 8.
- [ ] Bấm + sau set 1 (130 lbs): set 1 vẫn 59 kg, set 2 là 135 lbs / 61,2 kg, lần tập sau giữ đúng như vậy.
- [ ] Tắt hẳn app giữa buổi rồi mở lại: không mất set nào.
- [ ] Bật chế độ máy bay: tập trọn một buổi và xem nhật ký bình thường.
- [ ] Tập bù buổi Push vào thứ 5 vẫn tính vào tiến độ tuần.
- [ ] Xuất dữ liệu, xoá sạch, nhập lại: dữ liệu giống hệt ban đầu.
- [ ] Dùng thử trên iPhone thật từ Màn hình chính qua ít nhất một buổi tập.

## 9. Ngoài phạm vi V1

- **Đồng bộ nhiều máy, tài khoản:** cần backend.
- **Gợi ý tăng tạ:** làm sau, khi việc ghi tạ/rep đã tốt; nếu có cũng chỉ là gợi ý.
- **Đồng hồ nghỉ, RIR:** người dùng không cần.
- **Lịch tháng, chuỗi tuần, kỷ lục:** để sau khi phần ghi đã dùng ổn.
- **Nhắc giờ tập:** cần máy chủ gửi thông báo đẩy.
- **Lịch 5.1, 5.3, 5.4 và tự sửa lịch:** V1 tập trung một lịch; `planId` đã chừa chỗ.
- **Cân nặng, số đo, ảnh cơ thể, dinh dưỡng:** khác mục tiêu theo dõi buổi tập.
- **App native, Apple Watch, Apple Health:** PWA không truy cập được.

## 10. Quyết định đã chốt

| Vấn đề | Quyết định |
|---|---|
| Thiết bị | Một iPhone, sao lưu bằng file |
| Đơn vị | Nấc và lưu trữ theo lbs, hiển thị kg |
| Mức tạ | Nhớ riêng từng set |
| Đồng hồ nghỉ, RIR | Bỏ |
| Gợi ý tăng tạ | Để sau, ưu tiên ghi tạ/rep |
| Riêng tư của lịch và link video | Chỉ dùng cá nhân, không cần xử lý thêm |

**Đã deploy:** https://dung34.github.io/gymhabbit/ (GitHub Pages).

**Còn chờ:** thử trên iPhone thật.
