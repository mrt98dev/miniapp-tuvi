// Tương đương `s.normalize('NFC')` của JS (phân rã chính tắc → sắp dấu theo lớp kết hợp → ghép chính tắc).
// Bảng sinh từ Unicode (nfc.g.dart); Hangul tính bằng thuật toán.
import 'nfc.g.dart';

final Map<int, List<int>> _decomp = () {
  final m = <int, List<int>>{};
  for (var i = 0; i < NFD_TABLE.length;) {
    final cp = NFD_TABLE[i], n = NFD_TABLE[i + 1];
    m[cp] = NFD_TABLE.sublist(i + 2, i + 2 + n);
    i += 2 + n;
  }
  return m;
}();

final Map<int, int> _ccc = {for (var i = 0; i < CCC_TABLE.length; i += 2) CCC_TABLE[i]: CCC_TABLE[i + 1]};

final Map<int, int> _comp = {
  for (var i = 0; i < COMP_TABLE.length; i += 3) COMP_TABLE[i] * 0x110000 + COMP_TABLE[i + 1]: COMP_TABLE[i + 2],
};

const _sBase = 0xAC00, _lBase = 0x1100, _vBase = 0x1161, _tBase = 0x11A7;
const _lCount = 19, _vCount = 21, _tCount = 28, _nCount = _vCount * _tCount, _sCount = _lCount * _nCount;

int _cccOf(int cp) => _ccc[cp] ?? 0;

/// JS `s.normalize('NFC')`.
String nfc(String s) {
  // Nhanh: chuỗi ASCII.
  if (s.codeUnits.every((c) => c < 0x80)) return s;
  // 1) Phân rã chính tắc.
  final d = <int>[];
  for (final cp in s.runes) {
    if (cp >= _sBase && cp < _sBase + _sCount) {
      final si = cp - _sBase;
      d.add(_lBase + si ~/ _nCount);
      d.add(_vBase + (si % _nCount) ~/ _tCount);
      final t = si % _tCount;
      if (t != 0) d.add(_tBase + t);
    } else {
      final x = _decomp[cp];
      if (x != null) {
        d.addAll(x);
      } else {
        d.add(cp);
      }
    }
  }
  // 2) Sắp xếp chính tắc (ổn định) các dấu liên tiếp có lớp kết hợp ≠ 0.
  for (var i = 1; i < d.length; i++) {
    final c = _cccOf(d[i]);
    if (c == 0) continue;
    var j = i;
    while (j > 0) {
      final p = _cccOf(d[j - 1]);
      if (p == 0 || p <= c) break;
      final t = d[j - 1];
      d[j - 1] = d[j];
      d[j] = t;
      j--;
    }
  }
  // 3) Ghép chính tắc.
  final out = <int>[];
  var starter = -1; // chỉ số trong out
  var lastCcc = -1;
  for (final cp in d) {
    final c = _cccOf(cp);
    if (starter >= 0) {
      final st = out[starter];
      final blocked = out.length - 1 != starter && (lastCcc == 0 || lastCcc >= c);
      if (!blocked) {
        int? comp;
        if (st >= _lBase && st < _lBase + _lCount && cp >= _vBase && cp < _vBase + _vCount && out.length - 1 == starter) {
          comp = _sBase + ((st - _lBase) * _vCount + (cp - _vBase)) * _tCount;
        } else if (st >= _sBase && st < _sBase + _sCount && (st - _sBase) % _tCount == 0 &&
            cp > _tBase && cp < _tBase + _tCount && out.length - 1 == starter) {
          comp = st + (cp - _tBase);
        } else {
          comp = _comp[st * 0x110000 + cp];
        }
        if (comp != null) {
          out[starter] = comp;
          continue;
        }
      }
    }
    if (c == 0) {
      starter = out.length;
      lastCcc = -1;
    } else {
      lastCcc = c;
    }
    out.add(cp);
    if (c == 0) lastCcc = 0;
  }
  return String.fromCharCodes(out);
}
