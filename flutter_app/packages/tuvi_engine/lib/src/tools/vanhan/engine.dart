// Port của backend/src/tools/vanhan/engine.ts.
// Vận hạn theo quan niệm dân gian Việt Nam: sao Cửu Diệu, bát hạn, Tam Tai, Thái Tuế, Kim Lâu, Hoang Ốc.
// Mọi phép tính dùng TUỔI MỤ = năm xem (âm lịch) − năm sinh (âm lịch) + 1.
// Gender: 'nam' | 'nu'. Level: 'tot' | 'trung' | 'xau'.
import '../../engine/birth.dart';
import '../../engine/constants.dart';
import '../../gen/tools_vanhan_engine.g.dart' as g;
import '../../js.dart';

int tuoiMu(int birthLunarYear, int viewYear) => viewYear - birthLunarYear + 1;

// ---------------- Sao chiếu mệnh (Cửu Diệu) ----------------
/// Chỉ số = tuổi mụ % 9. Nam: 10 tuổi La Hầu, 11 Thổ Tú, … ; Nữ: 10 tuổi Kế Đô, 11 Vân Hán, …
final List<String> SAO_NAM = List.unmodifiable(g.SAO_NAM.cast<String>());
final List<String> SAO_NU = List.unmodifiable(g.SAO_NU.cast<String>());

/// SaoInfo: {name, level, label, effect, advice, watchMonths, watchNote, cung: {ngay, nen, huong}}.
typedef SaoInfo = Map<String, dynamic>;

/// HanInfo: {name, level, label, effect, advice}.
typedef HanInfo = Map<String, dynamic>;

/// Record<SaoName, SaoInfo> (thứ tự khóa như TS).
final Map<String, SaoInfo> SAO_INFO = Map.unmodifiable(g.SAO_INFO.cast<String, SaoInfo>());
final List<String> HAN_NAM = List.unmodifiable(g.HAN_NAM.cast<String>());
final List<String> HAN_NU = List.unmodifiable(g.HAN_NU.cast<String>());
final Map<String, HanInfo> HAN_INFO = Map.unmodifiable(g.HAN_INFO.cast<String, HanInfo>());

SaoInfo saoChieuMenh(int age, String gender) {
  final i = mod(age, 9);
  return SAO_INFO[(gender == 'nam' ? SAO_NAM : SAO_NU)[i]]!;
}

/// Bát hạn theo tuổi mụ (bảng truyền thống tính từ 11 tuổi; dưới 11 trả về null).
HanInfo? batHan(int age, String gender) {
  if (age < 11) return null;
  final i = mod((age / 10).floor() + jsRem(age, 10).toInt() - 2, 8);
  return HAN_INFO[(gender == 'nam' ? HAN_NAM : HAN_NU)[i]];
}

// ---------------- Quan hệ địa chi ----------------
const _lucHopPairs = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
const _haiPairs = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
const _phaPairs = [[0, 9], [6, 3], [8, 5], [2, 11], [4, 1], [10, 7]];
const _hinhGroups = [[2, 5, 8], [1, 10, 7], [0, 3]];
const _tuHinh = [4, 6, 9, 11];
bool _inPairs(List<List<int>> pairs, int a, int b) =>
    pairs.any((p) => (p[0] == a && p[1] == b) || (p[0] == b && p[1] == a));

class ChiRelation {
  final bool trung, tamHop, lucHop, xung, hinh, hai, pha;
  const ChiRelation({
    required this.trung,
    required this.tamHop,
    required this.lucHop,
    required this.xung,
    required this.hinh,
    required this.hai,
    required this.pha,
  });
  Map<String, dynamic> toJson() =>
      {'trung': trung, 'tamHop': tamHop, 'lucHop': lucHop, 'xung': xung, 'hinh': hinh, 'hai': hai, 'pha': pha};
}

ChiRelation chiRelation(int a, int b) {
  a = mod12(a);
  b = mod12(b);
  return ChiRelation(
    trung: a == b,
    tamHop: a != b && tamHopGroup(a) == tamHopGroup(b),
    lucHop: _inPairs(_lucHopPairs, a, b),
    xung: mod12(a - b) == 6,
    hinh: a == b ? _tuHinh.contains(a) : _hinhGroups.any((g) => g.contains(a) && g.contains(b)),
    hai: _inPairs(_haiPairs, a, b),
    pha: _inPairs(_phaPairs, a, b),
  );
}

// ---------------- Thái Tuế ----------------
/// kinds: 'trực' | 'xung' | 'hình' | 'hại' | 'phá'; level: 'tot' | 'trung' | 'xau'.
class ThaiTue {
  final List<String> kinds;
  final String text;
  final String level;
  const ThaiTue(this.kinds, this.text, this.level);
  Map<String, dynamic> toJson() => {'kinds': kinds, 'text': text, 'level': level};
}

const _thaiTueText = {
  'trực': 'Trực Thái Tuế (năm tuổi, cùng chi với năm): dễ có thay đổi lớn, áp lực trách nhiệm tăng.',
  'xung': 'Xung Thái Tuế (chi đối xung): biến động mạnh nhất trong các loại phạm — chuyển việc, chuyển chỗ, va chạm.',
  'hình': 'Hình Thái Tuế: dễ vướng chuyện thị phi, kiện cáo, hoặc tự gây áp lực cho bản thân.',
  'hại': 'Hại Thái Tuế: dễ bị tiểu nhân ngáng đường, hiểu lầm trong quan hệ.',
  'phá': 'Phá Thái Tuế: kế hoạch dễ bị xáo trộn, hao tài nhỏ, quan hệ lỏng lẻo.',
};

ThaiTue thaiTue(int birthChi, int yearChi) {
  final r = chiRelation(birthChi, yearChi);
  final kinds = <String>[];
  if (r.trung) kinds.add('trực');
  if (r.xung) kinds.add('xung');
  if (r.hinh && !r.trung) kinds.add('hình');
  if (r.hai) kinds.add('hại');
  if (r.pha) kinds.add('phá');
  if (r.trung && r.hinh) kinds.add('hình'); // tự hình (Thìn, Ngọ, Dậu, Hợi)
  final text = kinds.isNotEmpty ? kinds.map((k) => _thaiTueText[k]).join(' ') : 'Không phạm Thái Tuế trong năm này.';
  final level = kinds.contains('xung') || kinds.contains('trực') ? 'xau' : (kinds.isNotEmpty ? 'trung' : 'tot');
  return ThaiTue(kinds, text, level);
}

// ---------------- Tam Tai ----------------
/// Chi đầu tiên của 3 năm Tam Tai theo nhóm tam hợp: Thân Tý Thìn → Dần; Tỵ Dậu Sửu → Hợi; Dần Ngọ Tuất → Thân; Hợi Mão Mùi → Tỵ.
const List<int> TAM_TAI_START = [2, 11, 8, 5];
const _tamTaiPos = ['năm đầu', 'năm giữa', 'năm cuối'];

class TamTai {
  /// 3 chi của Tam Tai.
  final List<int> chis;

  /// 0/1/2 nếu năm xem rơi vào Tam Tai, ngược lại null.
  final int? pos;
  final String? posLabel;

  /// Năm bắt đầu của đợt Tam Tai đang diễn ra (nếu có).
  final int? currentStart;

  /// Năm bắt đầu đợt Tam Tai kế tiếp (sau năm xem).
  final int nextStart;
  const TamTai({required this.chis, required this.pos, required this.posLabel, required this.currentStart, required this.nextStart});
  Map<String, dynamic> toJson() =>
      {'chis': chis, 'pos': pos, 'posLabel': posLabel, 'currentStart': currentStart, 'nextStart': nextStart};
}

TamTai tamTai(int birthChi, int viewYear) {
  final start = TAM_TAI_START[tamHopGroup(mod12(birthChi))];
  final chis = [start, mod12(start + 1), mod12(start + 2)];
  final off = mod12(chiOfYear(viewYear) - start);
  final pos = off < 3 ? off : null;
  var nextStart = viewYear + 1;
  while (chiOfYear(nextStart) != start) {
    nextStart++;
  }
  return TamTai(
    chis: chis,
    pos: pos,
    posLabel: pos == null ? null : _tamTaiPos[pos],
    currentStart: pos == null ? null : viewYear - pos,
    nextStart: nextStart,
  );
}

// ---------------- Kim Lâu ----------------
class KimLau {
  final bool pham;
  final String? kind;
  final String text;
  const KimLau(this.pham, this.kind, this.text);
  Map<String, dynamic> toJson() => {'pham': pham, 'kind': kind, 'text': text};
}

const _kimLau = {
  1: ['Kim Lâu Thân', 'ảnh hưởng tới chính bản thân'],
  3: ['Kim Lâu Thê', 'ảnh hưởng tới vợ/chồng'],
  6: ['Kim Lâu Tử', 'ảnh hưởng tới con cái'],
  8: ['Kim Lâu Lục Súc', 'ảnh hưởng tới vật nuôi, kinh tế gia đình'],
};

KimLau kimLau(int age) {
  final r = mod(age, 9);
  final k = _kimLau[r];
  if (k == null) return KimLau(false, null, 'Tuổi mụ $age chia 9 dư ${r == 0 ? '0 (tính là 9)' : r} — không phạm Kim Lâu.');
  return KimLau(true, k[0], 'Tuổi mụ $age chia 9 dư $r — phạm ${k[0]}, theo quan niệm ${k[1]}.');
}

// ---------------- Hoang Ốc ----------------
final List<String> HOANG_OC = List.unmodifiable(g.HOANG_OC.cast<String>());
const _hoangOcText = [
  'an lành, làm nhà thuận lợi.',
  'thuận lợi, gia đạo hanh thông.',
  'không tốt, dân gian kiêng khởi công.',
  'tốt, chủ tiền tài vào nhà.',
  'xấu, dân gian kiêng làm nhà.',
  'xấu, dân gian cho rằng nhà dễ quạnh hiu.',
];

class HoangOc {
  final int index;
  final String name;
  final bool good;
  final String text;
  const HoangOc(this.index, this.name, this.good, this.text);
  Map<String, dynamic> toJson() => {'index': index, 'name': name, 'good': good, 'text': text};
}

/// Đếm trên 6 cung: 10 tuổi ở Nhất Cát, 20 Nhì Nghi, … rồi mỗi tuổi lẻ tiến thêm một cung →
/// cung thứ (chục + đơn vị) mod 6 (dư 0 là cung 6). Dưới 10 tuổi không xét (trả về null).
HoangOc? hoangOc(int age) {
  if (age < 10) return null;
  final n = ((age / 10).floor() + (age % 10)) % 6;
  final index = n == 0 ? 5 : n - 1;
  final good = index == 0 || index == 1 || index == 3;
  return HoangOc(index, HOANG_OC[index], good, '${HOANG_OC[index]} — ${_hoangOcText[index]}');
}

// ---------------- Tổng hợp ----------------
class YearReport {
  final int birthYear;
  final int viewYear;
  final String gender;
  final int age;
  final String canChi;
  final String birthCanChi;
  final SaoInfo sao;
  final HanInfo? han;
  final TamTai tamTai;
  final ThaiTue thaiTue;
  final KimLau kimLau;
  final HoangOc? hoangOc;
  final int score;
  final String verdict;
  const YearReport({
    required this.birthYear,
    required this.viewYear,
    required this.gender,
    required this.age,
    required this.canChi,
    required this.birthCanChi,
    required this.sao,
    required this.han,
    required this.tamTai,
    required this.thaiTue,
    required this.kimLau,
    required this.hoangOc,
    required this.score,
    required this.verdict,
  });
  Map<String, dynamic> toJson() => {
        'birthYear': birthYear,
        'viewYear': viewYear,
        'gender': gender,
        'age': age,
        'canChi': canChi,
        'birthCanChi': birthCanChi,
        'sao': sao,
        'han': han,
        'tamTai': tamTai.toJson(),
        'thaiTue': thaiTue.toJson(),
        'kimLau': kimLau.toJson(),
        'hoangOc': hoangOc?.toJson(),
        'score': score,
        'verdict': verdict,
      };
}

YearReport yearReport(int birthYear, String gender, int viewYear) {
  final age = tuoiMu(birthYear, viewYear);
  if (age < 1) throw JsError('Năm xem phải từ năm sinh trở đi');
  final birthChi = chiOfYear(birthYear);
  final sao = saoChieuMenh(age, gender);
  final han = batHan(age, gender);
  final tt = tamTai(birthChi, viewYear);
  final th = thaiTue(birthChi, chiOfYear(viewYear));
  final kl = kimLau(age);
  final ho = hoangOc(age);
  var score = 70;
  score += sao['level'] == 'tot' ? 12 : (sao['level'] == 'xau' ? -14 : -4);
  if (han != null) score += han['level'] == 'xau' ? -8 : -3;
  if (tt.pos != null) score += tt.pos == 1 ? -9 : -7;
  for (final k in th.kinds) {
    score += k == 'xung' ? -9 : (k == 'trực' ? -6 : -3);
  }
  score = score < 10 ? 10 : (score > 95 ? 95 : score);
  final verdict = score >= 70
      ? 'Năm khá thuận — nên tận dụng để phát triển, giữ nhịp đều đặn.'
      : (score >= 52
          ? 'Năm trung bình — có việc thuận, việc vướng; chuẩn bị kỹ thì vượt qua nhẹ nhàng.'
          : 'Năm cần thận trọng — ưu tiên giữ gìn sức khỏe, tài chính, hạn chế mạo hiểm.');
  return YearReport(
    birthYear: birthYear,
    viewYear: viewYear,
    gender: gender,
    age: age,
    canChi: canChiOfYear(viewYear),
    birthCanChi: canChiOfYear(birthYear),
    sao: sao,
    han: han,
    tamTai: tt,
    thaiTue: th,
    kimLau: kl,
    hoangOc: ho,
    score: score,
    verdict: verdict,
  );
}

List<YearReport> multiYear(int birthYear, String gender, int fromYear, [int count = 10]) => [
      for (var y = fromYear; y < fromYear + count; y++)
        if (tuoiMu(birthYear, y) >= 1) yearReport(birthYear, gender, y),
    ];

/// Các năm sắp tới không phạm Kim Lâu.
List<int> yearsWithoutKimLau(int birthYear, int fromYear, [int count = 5]) {
  final out = <int>[];
  for (var y = fromYear; out.length < count && y < fromYear + 60; y++) {
    final a = tuoiMu(birthYear, y);
    if (a >= 1 && !kimLau(a).pham) out.add(y);
  }
  return out;
}

/// Các năm sắp tới tốt cho làm nhà: Hoang Ốc cung tốt, không Kim Lâu, không Tam Tai.
List<int> goodBuildYears(int birthYear, int fromYear, [int count = 5]) {
  final out = <int>[];
  final chi = chiOfYear(birthYear);
  for (var y = fromYear; out.length < count && y < fromYear + 80; y++) {
    final a = tuoiMu(birthYear, y);
    final ho = hoangOc(a);
    if ((ho?.good ?? false) && !kimLau(a).pham && tamTai(chi, y).pos == null) out.add(y);
  }
  return out;
}

String chiName(int c) => CHI[mod12(c)];
