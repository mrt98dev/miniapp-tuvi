// Port của backend/src/data/interpret.ts — chỉ có dữ liệu (sinh sẵn ở gen/data_interpret.g.dart).
// MAIN_STARS[name] = {hanViet, element, nature, keywords, bright, dark, career, wealth, love, health}
// AUX_STARS[name] = {kind: 'cat'|'hung'|'trung', group, meaning}
// PALACE_INFO[name] = {meaning, asks?}
// SIHUA_IN_PALACE['Hóa Lộc'][palaceName] = String
import '../gen/data_interpret.g.dart';

export '../gen/data_interpret.g.dart';

Map<String, dynamic>? _m(Object? v) => v is Map ? v.cast<String, dynamic>() : null;

/// MAIN_STARS[name] (null nếu không có).
Map<String, dynamic>? mainStarInfo(String name) => _m(MAIN_STARS[name]);

/// AUX_STARS[name] (null nếu không có).
Map<String, dynamic>? auxStarInfo(String name) => _m(AUX_STARS[name]);

/// PALACE_INFO[name] (null nếu không có).
Map<String, dynamic>? palaceInfo(String name) => _m(PALACE_INFO[name]);

/// SIHUA_IN_PALACE[hoa]?.[palace] (null nếu không có).
String? sihuaInPalace(String hoa, String palace) => _m(SIHUA_IN_PALACE[hoa])?[palace] as String?;
