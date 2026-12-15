// Port của backend/src/tools/types.ts.
import '../engine/birth_input.dart';
import '../js.dart';
import '../lib/profile.dart';

class ToolReq {
  /// Query string của trang.
  final Q q;

  /// Ngày sinh giải từ q (d, g, t, gio, …) nếu có.
  final BirthInput? input;

  /// Hồ sơ đang dùng (nếu có).
  final Profile? profile;

  /// Mọi hồ sơ (bản thân + người thân).
  final List<Profile> profiles;

  /// Dữ liệu thêm (vd. sự kiện tự thêm của đếm ngược). Phải tự kiểm tra.
  final Map<String, dynamic> extra;

  ToolReq({required this.q, this.input, this.profile, this.profiles = const [], this.extra = const {}});
}

/// run() trả về giá trị JSON (Map<String, dynamic> / List / String / num / bool / null) có cùng
/// khóa và giá trị như JSON.stringify của kết quả TS (trường undefined thì bỏ khóa).
class ToolHandler {
  final Object? Function(ToolReq req) run;

  /// Văn bản ngữ cảnh gửi AI; null = textify(kết quả).
  final String Function(Object? result, ToolReq req)? context;
  const ToolHandler(this.run, {this.context});
}

class ToolInputError implements Exception {
  final String message;
  ToolInputError(this.message);
  @override
  String toString() => message;
}

BirthInput needInput(ToolReq req) {
  final i = req.input;
  if (i == null) throw ToolInputError('Thiếu thông tin ngày sinh.');
  return i;
}

/// qNum: số hữu hạn hoặc null (chuỗi rỗng → null).
double? qNum(Q q, String k) {
  final v = q.get(k);
  if (v == null || v.trim().isEmpty) return null;
  final n = jsNumber(v);
  return n.isFinite ? n : null;
}

/// qInt: số nguyên trong [min, max] hoặc null.
int? qInt(Q q, String k, int min, int max) {
  final n = qNum(q, k);
  return n != null && n == n.truncateToDouble() && n >= min && n <= max ? n.toInt() : null;
}
