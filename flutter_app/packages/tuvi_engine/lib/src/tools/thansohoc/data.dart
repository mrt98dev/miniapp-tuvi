// Port của backend/src/tools/thansohoc/data.ts (chỉ có dữ liệu; sinh sẵn ở gen/tools_thansohoc_data.g.dart).
// Các bảng Record<number, …> của TS là Map khóa chuỗi ('1'…'33'): dùng các hàm đọc bên dưới.
import '../../gen/tools_thansohoc_data.g.dart';

export '../../gen/tools_thansohoc_data.g.dart';

/// DIGIT_INFO[d]: {theme, missing, one, two, many}.
Map<String, dynamic> digitInfo(int d) => DIGIT_INFO['$d'] as Map<String, dynamic>;

/// CYCLE_INFO[n]: {title, theme, do, avoid} hoặc null.
Map<String, dynamic>? cycleInfo(int n) => CYCLE_INFO['$n'] as Map<String, dynamic>?;

/// ARROW_INFO[id]: {full, empty} hoặc null.
Map<String, dynamic>? arrowInfo(String id) => ARROW_INFO[id] as Map<String, dynamic>?;

String? pinnacleInfo(int n) => PINNACLE_INFO['$n'] as String?;
String? challengeInfo(int n) => CHALLENGE_INFO['$n'] as String?;
String? soulInfo(int n) => SOUL_INFO['$n'] as String?;
String? personaInfo(int n) => PERSONA_INFO['$n'] as String?;
String? attitudeInfo(int n) => ATTITUDE_INFO['$n'] as String?;
