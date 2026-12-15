// Port của backend/src/tools/vanmenh/engine.ts.
// Luận vận mệnh: nạp âm, con giáp, ba trụ (năm–tháng–ngày), thần số học và tổng hợp.
import '../../engine/birth.dart';
import '../../engine/birth_input.dart';
import '../../engine/constants.dart';
import '../../js.dart';
import 'data.dart';

const List<String> HANH_LIST = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'];

/// Hành của thiên can: Giáp Ất Mộc, Bính Đinh Hỏa, Mậu Kỷ Thổ, Canh Tân Kim, Nhâm Quý Thủy.
const List<String> CAN_HANH = ['Mộc', 'Mộc', 'Hỏa', 'Hỏa', 'Thổ', 'Thổ', 'Kim', 'Kim', 'Thủy', 'Thủy'];

// ---------- Thần số học ----------
const _master = {11, 22, 33};
int _digitSum(int n) => '$n'.split('').fold(0, (s, d) => s + int.parse(d));

/// Rút gọn về 1–9, giữ nguyên số chủ đạo 11/22/33.
int reduceNumber(int n) {
  while (n > 9 && !_master.contains(n)) {
    n = _digitSum(n);
  }
  return n;
}

/// Số chủ đạo (đường đời): cộng mọi chữ số của ngày/tháng/năm dương lịch rồi rút gọn.
int lifePath(int year, int month, int day) => reduceNumber(_digitSum(day) + _digitSum(month) + _digitSum(year));

/// Số ngày sinh: ngày dương lịch rút gọn (giữ 11, 22).
int birthdayNumber(int day) => reduceNumber(day);

// ---------- Can chi ----------
({int can, int chi}) parseCanChi(String s) {
  final parts = s.split(' ');
  final can = CAN.indexOf(parts[0]);
  final chi = parts.length > 1 ? CHI.indexOf(parts[1]) : -1;
  if (can < 0 || chi < 0) throw JsError('Can chi không hợp lệ: $s');
  return (can: can, chi: chi);
}

class Pillar {
  final String label;
  final String canChi;
  final int can, chi;
  final String canHanh, chiHanh;
  const Pillar({
    required this.label,
    required this.canChi,
    required this.can,
    required this.chi,
    required this.canHanh,
    required this.chiHanh,
  });
  Map<String, dynamic> toJson() =>
      {'label': label, 'canChi': canChi, 'can': can, 'chi': chi, 'canHanh': canHanh, 'chiHanh': chiHanh};
}

/// Record<Hanh, number> theo thứ tự Kim, Mộc, Thủy, Hỏa, Thổ.
Map<String, int> tallyHanh(List<Pillar> pillars) {
  final t = <String, int>{'Kim': 0, 'Mộc': 0, 'Thủy': 0, 'Hỏa': 0, 'Thổ': 0};
  for (final p in pillars) {
    t[p.canHanh] = t[p.canHanh]! + 1;
    t[p.chiHanh] = t[p.chiHanh]! + 1;
  }
  return t;
}

/// Hành sinh ra h (mẹ của h).
String sinhRa(String h) => HANH_LIST.firstWhere((x) => SINH[x] == h);

/// Hành khắc h.
String khacBoi(String h) => HANH_LIST.firstWhere((x) => KHAC[x] == h);

// ---------- Quan hệ địa chi ----------
class ChiRelations {
  final List<int> tamHop;
  final int lucHop;
  final int xung;
  final List<int> tuHanhXung;
  const ChiRelations({required this.tamHop, required this.lucHop, required this.xung, required this.tuHanhXung});
  Map<String, dynamic> toJson() => {'tamHop': tamHop, 'lucHop': lucHop, 'xung': xung, 'tuHanhXung': tuHanhXung};
}

ChiRelations chiRelations(int chi) => ChiRelations(
      tamHop: [mod12(chi + 4), mod12(chi + 8)],
      lucHop: mod12(1 - chi),
      xung: mod12(chi + 6),
      // Tứ hành xung: nhóm 4 chi cách nhau 3 cung.
      tuHanhXung: [mod12(chi + 3), mod12(chi + 6), mod12(chi + 9)],
    );

// ---------- Tổng hợp ----------
class HanhSinh {
  final String duocSinh, sinhCho, biKhac, khacLai;
  const HanhSinh({required this.duocSinh, required this.sinhCho, required this.biKhac, required this.khacLai});
  Map<String, dynamic> toJson() => {'duocSinh': duocSinh, 'sinhCho': sinhCho, 'biKhac': biKhac, 'khacLai': khacLai};
}

class VanMenhResult {
  final SolarDate solar; // chỉ day/month/year
  final int lunarYear;
  final int yearCan;
  final int yearChi;
  final String conGiap;
  final NapAm napAm;
  final HanhSinh hanhSinh;
  final ChiRelations relations;
  final List<Pillar> pillars;
  final Map<String, int> tally;
  final List<String> strong;
  final List<String> missing;
  final int dayCan;
  final int lifePath;
  final int birthday;
  final List<String> synthesis;
  final List<String> notes;

  VanMenhResult({
    required this.solar,
    required this.lunarYear,
    required this.yearCan,
    required this.yearChi,
    required this.conGiap,
    required this.napAm,
    required this.hanhSinh,
    required this.relations,
    required this.pillars,
    required this.tally,
    required this.strong,
    required this.missing,
    required this.dayCan,
    required this.lifePath,
    required this.birthday,
    required this.synthesis,
    required this.notes,
  });

  Map<String, dynamic> toJson() => {
        'solar': solar.toJson(),
        'lunarYear': lunarYear,
        'yearCan': yearCan,
        'yearChi': yearChi,
        'conGiap': conGiap,
        'napAm': napAm.toJson(),
        'hanhSinh': hanhSinh.toJson(),
        'relations': relations.toJson(),
        'pillars': [for (final p in pillars) p.toJson()],
        'tally': tally,
        'strong': strong,
        'missing': missing,
        'dayCan': dayCan,
        'lifePath': lifePath,
        'birthday': birthday,
        'synthesis': synthesis,
        'notes': notes,
      };
}

String _lowerFirst(String s) => s.isEmpty ? s : s[0].toLowerCase() + s.substring(1);

VanMenhResult luanVanMenh(BirthInput input) {
  final b = resolveBirth(input);
  final na = napAm(b.yearCan, b.yearChi);
  final labels = [
    ('Năm', b.canChi.year),
    ('Tháng', b.canChi.month),
    ('Ngày', b.canChi.day),
  ];
  final pillars = [
    for (final (label, cc) in labels)
      () {
        final p = parseCanChi(cc);
        return Pillar(label: label, canChi: cc, can: p.can, chi: p.chi, canHanh: CAN_HANH[p.can], chiHanh: CHI_HANH[p.chi]);
      }(),
  ];
  final tally = tallyHanh(pillars);
  final maxCount = HANH_LIST.map((h) => tally[h]!).reduce((a, b) => a > b ? a : b);
  final strong = HANH_LIST.where((h) => tally[h] == maxCount && maxCount >= 2).toList();
  final missing = HANH_LIST.where((h) => tally[h] == 0).toList();
  final lp = lifePath(b.solar.year, b.solar.month, b.solar.day);
  final bd = birthdayNumber(b.solar.day);
  final dayCan = pillars[2].can;

  final hanhSinh = HanhSinh(
    duocSinh: sinhRa(na.hanh),
    sinhCho: SINH[na.hanh]!,
    biKhac: khacBoi(na.hanh),
    khacLai: KHAC[na.hanh]!,
  );
  final relations = chiRelations(b.yearChi);

  // --- Tổng hợp ---
  final H = hanhInfo(na.hanh);
  final G = conGiapInfo(b.yearChi);
  final N = numberInfo(lp)!;
  final synthesis = <String>[];
  synthesis.add(
    'Điểm mạnh: mệnh ${na.name} (hành ${na.hanh}) kết hợp nét “${((G['strengths'] as List)[0] as String).toLowerCase()}” của tuổi ${CHI[b.yearChi]} và tinh thần “${(N['title'] as String).toLowerCase()}” của số chủ đạo $lp.',
  );
  synthesis.add(
    'Cần lưu ý: xu hướng ${((G['weaknesses'] as List)[0] as String).toLowerCase()}; với số $lp, thử thách chính là — ${_lowerFirst(N['challenge'] as String)}',
  );
  if (missing.isNotEmpty) {
    final fills = missing.map((h) {
      final hi = hanhInfo(h);
      return '$h (${((hi['colors'] as List)[0] as String).toLowerCase()}, hướng ${(hi['directions'] as List)[0]})';
    }).join(', ');
    synthesis.add(
      'Ba trụ năm–tháng–ngày thiếu hành ${missing.join(', ')}: có thể bổ sung tượng trưng qua màu sắc, không gian sống hoặc thói quen gắn với $fills.',
    );
  } else {
    synthesis.add('Ba trụ năm–tháng–ngày có đủ cả năm hành — nền tảng tương đối cân bằng, nên phát huy đều các mặt.');
  }
  if (strong.isNotEmpty) {
    synthesis.add(
      'Hành ${strong.join(', ')} nổi trội trong ba trụ: hãy tận dụng thế mạnh này nhưng tránh thái quá; hành ${strong.map((h) => KHAC[h]).join(', ')} là nơi dễ bị lấn át, nên chú ý cân bằng.',
    );
  }
  synthesis.add(
    'Hướng nghề nghiệp gợi ý: ${(H['careers'] as List).take(3).join(', ').toLowerCase()}; theo thần số học: ${_lowerFirst(N['career'] as String)}',
  );
  synthesis.add(
    'Quan hệ: tuổi ${CHI[b.yearChi]} dễ hòa hợp với ${relations.tamHop.map((c) => CHI[c]).join(', ')} (tam hợp) và ${CHI[relations.lucHop]} (lục hợp); với tuổi ${CHI[relations.xung]} nên nhẫn nại, tôn trọng khác biệt. ${N['love']}',
  );

  return VanMenhResult(
    solar: SolarDate(day: b.solar.day, month: b.solar.month, year: b.solar.year),
    lunarYear: b.lunar.year,
    yearCan: b.yearCan,
    yearChi: b.yearChi,
    conGiap: CON_GIAP[b.yearChi],
    napAm: na,
    hanhSinh: hanhSinh,
    relations: relations,
    pillars: pillars,
    tally: tally,
    strong: strong,
    missing: missing,
    dayCan: dayCan,
    lifePath: lp,
    birthday: bd,
    synthesis: synthesis,
    notes: b.notes,
  );
}
