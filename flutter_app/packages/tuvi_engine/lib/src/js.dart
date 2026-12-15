// Tiện ích giữ đúng ngữ nghĩa JavaScript khi port từ backend/src (TypeScript) sang Dart.
// Đọc PORTING.md trước khi port. Khác biệt hay gây sai:
//   - JS `a % b` giữ dấu của a; Dart `%` luôn không âm → dùng jsRem() khi a có thể âm, mod() khi muốn số dương.
//   - JS Math.round làm tròn .5 lên (+∞); Dart round() làm tròn xa 0 → dùng jsRound().
//   - JS Array.sort ổn định; Dart List.sort KHÔNG ổn định → dùng stableSort().
//   - JS `${x}` với số nguyên kiểu double in "5", Dart in "5.0" → dùng fmtNum() trong chuỗi khi số có thể là double.
//   - Không gọi DateTime.now() / Random() trực tiếp: dùng Clock.now… và Rng.random().
import 'dart:math' as math;

// ------------------------------------------------------------------ số

/// JS `a % b` (kết quả cùng dấu với a).
num jsRem(num a, num b) => a.remainder(b);

/// Phần dư luôn không âm (như ((a % n) + n) % n trong JS).
int mod(int a, int n) => ((a % n) + n) % n;

/// JS Math.round: .5 làm tròn lên phía +∞.
int jsRound(num x) => (x + 0.5).floor();

/// JS Math.trunc.
int jsTrunc(num x) => x.truncate();

/// JS Number(x) cho chuỗi: '' / khoảng trắng → 0, sai định dạng → NaN.
double jsNumber(Object? v) {
  if (v == null) return 0;
  if (v is num) return v.toDouble();
  if (v is bool) return v ? 1 : 0;
  final s = '$v'.trim();
  if (s.isEmpty) return 0;
  if (RegExp(r'^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$').hasMatch(s)) return double.parse(s);
  if (RegExp(r'^0[xX][0-9a-fA-F]+$').hasMatch(s)) return int.parse(s.substring(2), radix: 16).toDouble();
  if (s == 'Infinity' || s == '+Infinity') return double.infinity;
  if (s == '-Infinity') return double.negativeInfinity;
  return double.nan;
}

/// Number.isInteger(Number(v)) → int, ngược lại null.
int? jsInt(Object? v) {
  final n = jsNumber(v);
  return n.isFinite && n == n.truncateToDouble() ? n.toInt() : null;
}

/// String(n) của JS: số nguyên không có ".0".
String fmtNum(num n) {
  if (n is int) return '$n';
  if (n.isNaN) return 'NaN';
  if (n.isInfinite) return n > 0 ? 'Infinity' : '-Infinity';
  if (n == n.truncateToDouble() && n.abs() < 1e21) {
    // Dưới 2^53 in số nguyên chính xác; từ 2^53 trở lên JS in chữ số ngắn nhất (vd. 18014398509481990) như Dart double.
    if (n.abs() < 9007199254740992) return '${n.toInt()}';
    final t = n.toString();
    return t.endsWith('.0') ? t.substring(0, t.length - 2) : t;
  }
  return '$n';
}

/// JS n.toFixed(d).
String toFixed(num n, int d) => n.toStringAsFixed(d);

/// JS `x.toLocaleString('vi-VN', {maximumFractionDigits: d})`: ngăn cách nghìn bằng '.', thập phân bằng ','.
String viNumber(num n, {int maxFraction = 0}) {
  final neg = n < 0;
  var s = n.abs().toStringAsFixed(maxFraction);
  if (s.contains('.')) s = s.replaceFirst(RegExp(r'\.?0+$'), '');
  final parts = s.split('.');
  final intPart = parts[0].replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => '.');
  return '${neg ? '-' : ''}$intPart${parts.length > 1 ? ',${parts[1]}' : ''}';
}

/// String(x).padStart(2, '0').
String pad2(num n) => fmtNum(n).padLeft(2, '0');

// ------------------------------------------------------------------ mảng

/// Sắp xếp ổn định (như Array.prototype.sort của JS), trả về list mới.
List<T> stableSort<T>(Iterable<T> items, int Function(T a, T b) compare) {
  final indexed = [for (final (i, x) in items.indexed) (i, x)];
  indexed.sort((a, b) {
    final c = compare(a.$2, b.$2);
    return c != 0 ? c : a.$1 - b.$1;
  });
  return [for (final e in indexed) e.$2];
}

/// So sánh kiểu JS comparator trả số (có thể là double): chuyển về int.
int cmpNum(num d) => d < 0 ? -1 : (d > 0 ? 1 : 0);

// ------------------------------------------------------------------ thời gian & ngẫu nhiên

/// Đồng hồ thay được (kiểm thử đặt cố định). Giờ "địa phương" của engine luôn là giờ Việt Nam (UTC+7),
/// giống backend chạy ở Việt Nam.
class Clock {
  Clock._();
  static int? _fixedMs;

  /// Cố định thời điểm (epoch ms) — null để dùng giờ thật.
  static void fix(int? epochMs) => _fixedMs = epochMs;

  static int nowMs() => _fixedMs ?? DateTime.now().millisecondsSinceEpoch;

  /// "new Date()" ở múi giờ Việt Nam, trả về DateTime UTC đã cộng 7 giờ: đọc .year/.month/.day/.hour/.weekday
  /// như getFullYear()/getMonth()+1/getDate()/getHours(). Chú ý Dart weekday 1=Thứ hai…7=CN; JS getDay() 0=CN:
  /// dùng jsDay().
  static DateTime nowVN() => DateTime.fromMillisecondsSinceEpoch(nowMs() + 7 * 3600000, isUtc: true);
}

/// JS getDay(): 0 = Chủ nhật … 6 = Thứ bảy.
int jsDay(DateTime d) => d.weekday % 7;

/// Math.imul của JS (nhân số nguyên 32-bit có dấu).
int imul(int a, int b) => ((a & 0xffffffff) * (b & 0xffffffff)).toSigned(32);

/// `x >>> 0` của JS: về số nguyên không dấu 32-bit.
int u32(int x) => x & 0xffffffff;

/// Math.random thay được. Mặc định ngẫu nhiên thật; kiểm thử đặt seed → dùng cùng thuật toán mulberry32
/// như tool/parity/gen_fixtures.mts để kết quả trùng với TS.
class Rng {
  Rng._();
  static math.Random _r = math.Random();
  static int? _s;
  static void seed(int? s) {
    _s = s;
    _r = math.Random();
  }

  static double random() {
    final s = _s;
    if (s == null) return _r.nextDouble();
    _s = u32(s + 0x6d2b79f5);
    var t = _s!;
    t = imul(t ^ (u32(t) >> 15), t | 1);
    t ^= t + imul(t ^ (u32(t) >> 7), t | 61);
    return u32(t ^ (u32(t) >> 14)) / 4294967296;
  }
}

/// `throw new Error(msg)` của TS (lỗi lập trình / dữ liệu, không phải ToolInputError).
class JsError implements Exception {
  final String message;
  JsError(this.message);
  @override
  String toString() => message;
}

// ------------------------------------------------------------------ query (URLSearchParams)

/// Bản sao URLSearchParams: get() trả giá trị ĐẦU TIÊN, '+' là dấu cách, giữ thứ tự.
class Q {
  final List<MapEntry<String, String>> _e;
  Q([List<MapEntry<String, String>>? e]) : _e = e ?? [];

  factory Q.parse(String qs) {
    final s = qs.startsWith('?') ? qs.substring(1) : qs;
    final out = <MapEntry<String, String>>[];
    if (s.isEmpty) return Q(out);
    for (final part in s.split('&')) {
      if (part.isEmpty) continue;
      final i = part.indexOf('=');
      final k = i < 0 ? part : part.substring(0, i);
      final v = i < 0 ? '' : part.substring(i + 1);
      out.add(MapEntry(_dec(k), _dec(v)));
    }
    return Q(out);
  }

  factory Q.of(Map<String, String> m) => Q([for (final e in m.entries) MapEntry(e.key, e.value)]);

  static String _dec(String s) {
    final t = s.replaceAll('+', ' ');
    try {
      return Uri.decodeComponent(t);
    } catch (_) {
      return t;
    }
  }

  static String _enc(String s) => Uri.encodeQueryComponent(s).replaceAll('%20', '+');

  String? get(String k) {
    for (final e in _e) {
      if (e.key == k) return e.value;
    }
    return null;
  }

  List<String> getAll(String k) => [for (final e in _e) if (e.key == k) e.value];
  bool has(String k) => _e.any((e) => e.key == k);

  void set(String k, String v) {
    final i = _e.indexWhere((e) => e.key == k);
    if (i < 0) {
      _e.add(MapEntry(k, v));
      return;
    }
    _e[i] = MapEntry(k, v);
    for (var j = _e.length - 1; j > i; j--) {
      if (_e[j].key == k) _e.removeAt(j);
    }
  }

  void delete(String k) => _e.removeWhere((e) => e.key == k);
  Q copy() => Q([..._e]);
  Iterable<MapEntry<String, String>> get entries => _e;

  @override
  String toString() => _e.map((e) => '${_enc(e.key)}=${_enc(e.value)}').join('&');
}
