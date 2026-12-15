// Port của backend/src/tools/gieoque/rng.ts: RNG có seed — cùng seed trong URL → cùng kết quả.
import '../../js.dart';

double Function() mulberry32(int seed) {
  var a = u32(seed);
  return () {
    a = u32(a + 0x6d2b79f5);
    var t = a;
    t = imul(t ^ (u32(t) >> 15), t | 1);
    t ^= t + imul(t ^ (u32(t) >> 7), t | 61);
    return u32(t ^ (u32(t) >> 14)) / 4294967296;
  };
}

/// String(x) của JS cho phần tử chuỗi/số.
String _str(Object p) => p is num ? fmtNum(p) : '$p';

/// Băm chuỗi (seed + câu hỏi) thành số nguyên 32-bit (duyệt theo code point như for…of).
int hashSeed(List<Object> parts) {
  var h = 2166136261;
  for (final cp in parts.map(_str).join('|').runes) {
    h ^= cp;
    h = imul(h, 16777619);
  }
  return u32(h);
}

int newSeed() => (Rng.random() * 2147483648).floor();

List<T> shuffle<T>(List<T> arr, double Function() rand) {
  final a = [...arr];
  for (var i = a.length - 1; i > 0; i--) {
    final j = (rand() * (i + 1)).floor();
    final t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

int pick(int n, double Function() rand) => (rand() * n).floor();

/// Seed hợp lệ trong URL (?s=), null nếu chưa có.
int? seedOf(Q q) {
  final s = q.get('s');
  if (s == null || s.isEmpty) return null;
  final n = jsInt(s);
  return n != null && n >= 0 ? n : null;
}
