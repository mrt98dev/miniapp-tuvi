/// Engine tử vi chạy hoàn toàn trên máy (port từ backend/src TypeScript): lịch âm, lá số, bát tự, thần số học,
/// xem ngày, Tarot, gieo quẻ…, danh mục công cụ, Tổng kết tháng, onboarding và ngữ cảnh/prompt cho AI.
///
/// App dùng [LocalBackend]: cùng các "route" như backend cũ (`GET /api/today`, `POST /api/tool/<key>`, `/api/me/*`…)
/// nhưng xử lý ngay trong tiến trình, dữ liệu người dùng là một JSON ([LocalBackend.data]) do app tự lưu.
library tuvi_engine;

export 'src/js.dart' show Clock;
export 'src/local/backend.dart';
