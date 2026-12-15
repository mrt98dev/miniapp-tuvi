# Tử Vi Mini — ứng dụng Flutter (Android / iOS)

App di động **độc lập** có **AdMob** và **Firebase**, cùng tính năng với mini-app `../app` nhưng **không dùng
chung backend hay frontend**: mọi phép tính (lịch âm, lá số, bát tự, thần số học, xem ngày, Tarot, gieo quẻ…),
danh mục 55 công cụ, Tổng kết tháng, onboarding và cả ngữ cảnh/prompt cho AI chạy **ngay trên máy** bằng gói Dart
[`packages/tuvi_engine`](packages/tuvi_engine/PORTING.md) — bản port sát từng hàm của `../backend/src` (chỉ dùng làm
tham khảo). Không có tài khoản: hồ sơ, lịch sử hỏi AI, lượt dùng, phản hồi lưu trên máy. AI luận giải gọi Gemini qua
**Firebase AI Logic** (không cần máy chủ riêng, không có API key trong app). Chạy được không cần mạng, trừ AI và quảng cáo.

## Tính năng

| Mini-app (React) | Flutter |
|---|---|
| Trang chủ: lời chào, vận 7 ngày, Sắp tới, hỏi AI, công cụ gợi ý sửa được, lá số đã xem, câu hỏi buổi tối | `ui/screens/home_screen.dart` |
| Danh mục 10 nhóm / 55 công cụ, tìm kiếm | `catalog_screen.dart` |
| Lá số tử vi 12 cung: đọc nhanh cung, luận giải, vận hạn, đổi năm xem, chia sẻ | `chart_view.dart` |
| Xem ngày (lịch tháng, chọn việc, tuổi, chi tiết ngày), Đoán giờ sinh | `custom_views.dart` |
| Các công cụ còn lại: form nhập theo từng công cụ → kết quả dạng thẻ | `tool_screen.dart` + `core/tool_specs.dart` + `widgets/result_view.dart` |
| AI luận giải dưới mỗi kết quả (stream Gemini), gửi ảnh cho chỉ tay / nhân tướng / nốt ruồi / chữ ký | `widgets/ai_chat.dart`, `core/ai.dart` |
| Hỏi AI (lưu cuộc hỏi trên máy, kèm hồ sơ người thân) | `ask_ai_screen.dart` |
| Tổng kết tháng (lịch điểm, trả lời "vận có đúng", thống kê, nhận xét) | `tong_ket_screen.dart` |
| Hồ sơ bản thân + người thân (lưu trên máy), xóa dữ liệu, chào mừng lần đầu | `profile_screen.dart`, `onboarding_screen.dart` |

Không có trong app: tài khoản / đăng nhập, trang **Quản trị**, đăng nhập bằng token app chủ. Prompt AI dùng bộ mặc định
của backend (`prompts.ts`), model/nhiệt độ/độ dài chỉnh bằng Remote Config.

### Cách hiển thị kết quả

Mỗi công cụ khai báo **cách nhập** trong `core/tool_specs.dart` (ngày sinh một người, hai người, ô nhập tự do, chạy ngay,
bước chuẩn bị như lấy seed / rút bài / gieo đồng xu). `core/api.dart` giữ dạng "route" như backend cũ
(`Api.call('/api/tool/<key>')`, `/api/today`, `/api/me/home`…) nhưng chuyển thẳng cho `LocalBackend` của tuvi_engine.
Kết quả JSON được `ResultView` trình bày tự động (tiêu đề, điểm, nhận định, đoạn văn, danh sách, nhãn màu theo `tone`).
Muốn màn riêng cho công cụ nào thì thêm nhánh trong `_body()` của `tool_screen.dart` (như lá số, xem ngày).

## Quảng cáo (AdMob) — `lib/services/ads.dart`

- **Đồng ý GDPR (Google UMP)** trước khi tải quảng cáo; tab Hồ sơ có nút "Tùy chọn quyền riêng tư" cho người dùng EEA/UK.
- **Banner thích ứng** dưới mỗi màn hình (trừ ô chat Hỏi AI).
- **Toàn màn hình (interstitial)** sau mỗi N lần xem kết quả công cụ, cách nhau tối thiểu M giây.
- **Có thưởng (rewarded)**: hết lượt hỏi AI miễn phí trong ngày thì xem quảng cáo để mở thêm 3 lượt.
- **App open** khi quay lại app từ nền.

ID mặc định là **ID thử nghiệm của Google**. Bản phát hành truyền ID thật:

```bash
flutter build appbundle \
  --dart-define=ADMOB_BANNER_ANDROID=ca-app-pub-XXX/YYY \
  --dart-define=ADMOB_INTERSTITIAL_ANDROID=ca-app-pub-XXX/YYY \
  --dart-define=ADMOB_REWARDED_ANDROID=ca-app-pub-XXX/YYY \
  --dart-define=ADMOB_APP_OPEN_ANDROID=ca-app-pub-XXX/YYY
```

(iOS: các biến `..._IOS` tương ứng.) App ID (`~`) đặt trong manifest/Info.plist bởi `tool/setup.sh`.

## Firebase — `lib/services/firebase_setup.dart`, `analytics.dart`, `push.dart`, `lib/core/ai.dart`

- **AI Logic (Gemini)**: system prompt + ngữ cảnh (kết quả công cụ tính lại từ key + query, hồ sơ, hôm nay) dựng trên máy
  bởi `LocalBackend.aiPrompt`, gửi qua `firebase_ai` (Gemini Developer API), trả lời dạng stream; ảnh gửi kèm dạng inline.
- **App Check** (Play Integrity / App Attest): bật *Enforce* cho Firebase AI Logic để chỉ app thật gọi được Gemini.

- **Analytics**: màn hình, `tool_open`, `tool_result`, `ai_ask`, `onboard_done`, sự kiện quảng cáo.
- **Crashlytics**: lỗi Flutter và lỗi bất đồng bộ (tắt khi debug).
- **Cloud Messaging**: xin quyền thông báo, đăng ký chủ đề `all` và `daily` (bật/tắt ở tab Hồ sơ). Gửi từ Firebase Console → Messaging → chủ đề.
- **Remote Config** (đổi không cần phát hành lại):

| Khóa | Mặc định | Ý nghĩa |
|---|---|---|
| `ads_enabled` | `true` | Tắt toàn bộ quảng cáo |
| `ads_banner_enabled` | `true` | Banner |
| `ads_app_open_enabled` | `true` | Quảng cáo khi mở app |
| `ads_interstitial_every` | `3` | Hiện interstitial sau mỗi N kết quả (0 = tắt) |
| `ads_interstitial_min_seconds` | `90` | Khoảng cách tối thiểu giữa hai quảng cáo toàn màn hình |
| `ai_free_per_day` | `3` | Lượt hỏi AI miễn phí mỗi ngày trước khi cần xem quảng cáo có thưởng (0 = không giới hạn) |
| `ai_model` | rỗng | Model Gemini (rỗng = `gemini-2.5-flash`, hoặc `--dart-define=AI_MODEL=...`) |
| `ai_temperature` | `0.7` | Nhiệt độ |
| `ai_max_tokens` | `2048` | Độ dài tối đa câu trả lời |

Chưa cấu hình Firebase thì app vẫn chạy đủ mọi công cụ, chỉ tắt AI và các tính năng trên.

## Cài đặt

Cần Flutter ≥ 3.27, Xcode (iOS 15+), Android SDK (minSdk 23).

```bash
cd flutter_app
./tool/setup.sh                      # tạo android/ + ios/, cấu hình AdMob, quyền, minSdk 23, iOS 15
dart pub global activate flutterfire_cli
flutterfire configure --project=<firebase-project-id> --platforms=android,ios
flutter analyze
flutter run
```

Firebase Console: bật **AI Logic** (Gemini Developer API) và **App Check** (Play Integrity, App Attest); bản debug cần
đăng ký debug token App Check in ra trong log. Nếu `flutter pub get` báo xung đột phiên bản Firebase, chạy
`flutter pub upgrade --major-versions`.

## Engine (`packages/tuvi_engine`)

Dart thuần, không phụ thuộc Flutter. Port từ `../backend/src` theo [PORTING.md](packages/tuvi_engine/PORTING.md);
dữ liệu (sao, quẻ, bài Tarot, văn khấn…) sinh tự động bằng `tool/gen_data.mts`. Bộ so khớp chạy cùng các ca thử qua
bản TypeScript và bản Dart (đồng hồ, số ngẫu nhiên cố định) rồi so từng trường kết quả và ngữ cảnh AI:

```bash
# sinh kết quả mẫu từ bản TS (chạy trong backend/)
TZ=Asia/Ho_Chi_Minh npx tsx ../flutter_app/packages/tuvi_engine/tool/parity/gen_fixtures.mts   # 101 công cụ
TZ=Asia/Ho_Chi_Minh npx tsx ../flutter_app/packages/tuvi_engine/tool/core_check.mts           # lịch âm, lá số
TZ=Asia/Ho_Chi_Minh npx tsx ../flutter_app/packages/tuvi_engine/tool/ai_check.mts             # prompt AI
TZ=Asia/Ho_Chi_Minh npx tsx ../flutter_app/packages/tuvi_engine/tool/tongket_check.mts        # Tổng kết, gợi ý, phản hồi
# so với bản Dart (chạy trong flutter_app/packages/tuvi_engine/)
dart run tool/parity.dart && dart run tool/core_check.dart && dart run tool/ai_check.dart && dart run tool/tongket_check.dart
```

Hiện tại: 4172/4172 ca công cụ, ~59.000 mẫu lịch âm/lá số, 11/11 prompt AI, 120/120 ca Tổng kết khớp bản TypeScript.

## Cấu trúc

```
lib/
  main.dart                 khởi tạo Store, icon, Firebase; khung 5 tab; app open ad; FCM
  config.dart               ID quảng cáo, model AI (--dart-define)
  firebase_options.dart     tạm — flutterfire configure sẽ ghi đè
  core/                     Api → LocalBackend trên máy, hồ sơ, danh mục, mã hóa ngày sinh, AI (Gemini), cách nhập từng công cụ
  services/                 ads, analytics, firebase_setup (Crashlytics + Remote Config), push
  ui/theme.dart             bảng màu giấy dó / đỏ son / vàng kim, sáng + tối
  ui/widgets/               thẻ, điểm, form, hiển thị kết quả, khung AI
  ui/screens/               các màn hình
assets/icons.json           icon danh mục (SVG)
packages/tuvi_engine/       engine Dart: lịch âm, lá số, công cụ, danh mục, tổng kết, prompt AI
tool/setup.sh               sinh và cấu hình thư mục nền tảng
```
