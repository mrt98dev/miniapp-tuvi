// Port của backend/src/engine/chart.ts — engine lập lá số Tử Vi, trường phái Việt Nam.
// Các kiểu TS (Chart, Palace, Star…) là lớp Dart có toJson() cho ra đúng JSON.stringify của TS
// (cùng khóa, cùng thứ tự, bỏ khóa undefined).
import '../js.dart';
import 'birth.dart' show SolarDate;
import 'birth_input.dart';
import 'constants.dart';
import 'lunar.dart';

export 'birth_input.dart';
export 'birth.dart' show SolarDate;

/// 'chinh' | 'cat' | 'hung' | 'hoa' | 'luu'
typedef StarKind = String;

class Star {
  final String name;

  /// 'chinh' | 'cat' | 'hung' | 'hoa' | 'luu'
  final String kind;
  final String? hanh;

  /// 'M' | 'V' | 'Đ' | 'B' | 'H'
  String? brightness;

  /// Tứ hóa sinh năm gắn vào sao này ('Hóa Lộc'…).
  String? hoa;

  Star({required this.name, required this.kind, this.hanh, this.brightness, this.hoa});

  Map<String, dynamic> toJson() => {
        'name': name,
        'kind': kind,
        if (hanh != null) 'hanh': hanh,
        if (brightness != null) 'brightness': brightness,
        if (hoa != null) 'hoa': hoa,
      };
}

/// {from, to} tuổi của đại hạn.
class DaiHan {
  final int from, to;
  const DaiHan(this.from, this.to);
  Map<String, dynamic> toJson() => {'from': from, 'to': to};
}

class Palace {
  /// Chỉ số địa chi 0–11.
  final int index;
  final String chi;
  final String can;
  final int canIndex;

  /// Tên cung chức: Mệnh, Phụ Mẫu…
  final String name;
  final bool isThan;
  final List<Star> chinhTinh;
  final List<Star> catTinh;
  final List<Star> hungTinh;

  /// Sao lưu niên của năm xem.
  final List<Star> luuTinh;
  final String truongSinh;
  final DaiHan daiHan;

  /// Năm (địa chi) có tiểu hạn rơi vào cung này.
  final String tieuHanChi;
  final bool tuan;
  final bool triet;
  final bool isCurrentDaiHan;
  final bool isTieuHan;
  final bool isLuuThaiTue;

  /// Tên cung chức của đại hạn hiện hành (Đ.Mệnh…), null nếu không có.
  final String? daiHanName;

  Palace({
    required this.index,
    required this.chi,
    required this.can,
    required this.canIndex,
    required this.name,
    required this.isThan,
    required this.chinhTinh,
    required this.catTinh,
    required this.hungTinh,
    required this.luuTinh,
    required this.truongSinh,
    required this.daiHan,
    required this.tieuHanChi,
    required this.tuan,
    required this.triet,
    required this.isCurrentDaiHan,
    required this.isTieuHan,
    required this.isLuuThaiTue,
    this.daiHanName,
  });

  Map<String, dynamic> toJson() => {
        'index': index,
        'chi': chi,
        'can': can,
        'canIndex': canIndex,
        'name': name,
        'isThan': isThan,
        'chinhTinh': chinhTinh,
        'catTinh': catTinh,
        'hungTinh': hungTinh,
        'luuTinh': luuTinh,
        'truongSinh': truongSinh,
        'daiHan': daiHan,
        'tieuHanChi': tieuHanChi,
        'tuan': tuan,
        'triet': triet,
        'isCurrentDaiHan': isCurrentDaiHan,
        'isTieuHan': isTieuHan,
        'isLuuThaiTue': isLuuThaiTue,
        if (daiHanName != null) 'daiHanName': daiHanName,
      };
}

/// {star, index}: sao mang hóa và cung (chỉ số địa chi) của sao đó.
class HoaPos {
  final String star;
  final int index;
  const HoaPos(this.star, this.index);
  Map<String, dynamic> toJson() => {'star': star, 'index': index};
}

class ChartLunar {
  final int day, month, year;
  final bool leap;
  final int chartMonth;
  const ChartLunar({required this.day, required this.month, required this.year, required this.leap, required this.chartMonth});
  Map<String, dynamic> toJson() => {'day': day, 'month': month, 'year': year, 'leap': leap, 'chartMonth': chartMonth};
}

class ChartCanChi {
  final String year, month, day, hour;
  const ChartCanChi({required this.year, required this.month, required this.day, required this.hour});
  Map<String, dynamic> toJson() => {'year': year, 'month': month, 'day': day, 'hour': hour};
}

class Cuc {
  final int so;
  final String ten;
  final String hanh;
  const Cuc({required this.so, required this.ten, required this.hanh});
  Map<String, dynamic> toJson() => {'so': so, 'ten': ten, 'hanh': hanh};
}

class ChartView {
  final int year;
  final String canChi;
  final int age;
  final int? daiHanIndex;
  final int tieuHanIndex;
  final int luuThaiTueIndex;

  /// Tứ hóa đại hạn (khóa 'Hóa Lộc'…); null nếu tuổi chưa vào đại hạn.
  final Map<String, HoaPos>? daiHanHoa;
  final Map<String, HoaPos> luuHoa;

  /// Cung của tháng 1..12 (âm) trong năm xem.
  final List<int> nguyetHan;

  const ChartView({
    required this.year,
    required this.canChi,
    required this.age,
    required this.daiHanIndex,
    required this.tieuHanIndex,
    required this.luuThaiTueIndex,
    required this.daiHanHoa,
    required this.luuHoa,
    required this.nguyetHan,
  });

  Map<String, dynamic> toJson() => {
        'year': year,
        'canChi': canChi,
        'age': age,
        'daiHanIndex': daiHanIndex,
        'tieuHanIndex': tieuHanIndex,
        'luuThaiTueIndex': luuThaiTueIndex,
        'daiHanHoa': daiHanHoa,
        'luuHoa': luuHoa,
        'nguyetHan': nguyetHan,
      };
}

class Chart {
  final BirthInput input;
  final String name;

  /// 'nam' | 'nu'
  final String gender;
  final SolarDate solar;
  final ChartLunar lunar;
  final ChartCanChi canChi;
  final int yearCan, yearChi, hourChi;

  /// 'Dương Nam' | 'Âm Nữ' ...
  final String amDuong;

  /// Dương nam / âm nữ → thuận.
  final bool isThuan;
  final NapAm banMenh;
  final Cuc cuc;
  final int menhIndex, thanIndex;
  final String thanCu, menhChu, thanChu;

  /// 'cuc_sinh_menh' | 'menh_sinh_cuc' | 'cuc_khac_menh' | 'menh_khac_cuc' | 'binh_hoa'
  final String menhCucRelation;

  /// 'thuan' | 'nghich'
  final String amDuongMenh;

  /// Index theo địa chi 0..11.
  final List<Palace> palaces;
  final Map<String, int> starIndex;
  final Map<String, HoaPos> tuHoa;
  final ChartView view;
  final List<String> notes;

  Chart({
    required this.input,
    required this.name,
    required this.gender,
    required this.solar,
    required this.lunar,
    required this.canChi,
    required this.yearCan,
    required this.yearChi,
    required this.hourChi,
    required this.amDuong,
    required this.isThuan,
    required this.banMenh,
    required this.cuc,
    required this.menhIndex,
    required this.thanIndex,
    required this.thanCu,
    required this.menhChu,
    required this.thanChu,
    required this.menhCucRelation,
    required this.amDuongMenh,
    required this.palaces,
    required this.starIndex,
    required this.tuHoa,
    required this.view,
    required this.notes,
  });

  Map<String, dynamic> toJson() => {
        'input': input,
        'name': name,
        'gender': gender,
        'solar': solar,
        'lunar': lunar,
        'canChi': canChi,
        'yearCan': yearCan,
        'yearChi': yearChi,
        'hourChi': hourChi,
        'amDuong': amDuong,
        'isThuan': isThuan,
        'banMenh': banMenh,
        'cuc': cuc,
        'menhIndex': menhIndex,
        'thanIndex': thanIndex,
        'thanCu': thanCu,
        'menhChu': menhChu,
        'thanChu': thanChu,
        'menhCucRelation': menhCucRelation,
        'amDuongMenh': amDuongMenh,
        'palaces': palaces,
        'starIndex': starIndex,
        'tuHoa': tuHoa,
        'view': view,
        'notes': notes,
      };
}

const Map<String, int> _BRIGHT_ORDER = {'M': 5, 'V': 4, 'Đ': 3, 'B': 2, 'H': 1};
int brightnessScore(String? b) => b != null && b.isNotEmpty ? (_BRIGHT_ORDER[b] ?? 0) : 0;
String brightnessLabel(String? b) => b != null && b.isNotEmpty ? (BRIGHTNESS_LABEL[b] ?? '') : '';

/// Vị trí sao Tử Vi theo Cục và ngày sinh âm lịch.
int tuViPosition(int cuc, int day) {
  final q = (day / cuc).ceil();
  final x = q * cuc - day;
  return mod12(2 + q - 1 + (x % 2 == 0 ? x : -x));
}

/// Can của cung theo can năm (khởi Dần theo ngũ hổ độn).
int palaceCan(int yearCan, int chi) {
  final canDan = ((yearCan % 5) * 2 + 2) % 10;
  return (canDan + mod12(chi - 2)) % 10;
}

String _hanhRelation(String menh, String cuc) {
  if (menh == cuc) return 'binh_hoa';
  if (SINH[cuc] == menh) return 'cuc_sinh_menh';
  if (SINH[menh] == cuc) return 'menh_sinh_cuc';
  if (KHAC[cuc] == menh) return 'cuc_khac_menh';
  return 'menh_khac_cuc';
}

int _hourToChi(int hour) => jsRem(((hour + 1) / 2).floor(), 12).toInt();

/// Năm âm lịch hiện tại (giờ Việt Nam, theo Clock).
int currentLunarYear() {
  final now = Clock.nowVN();
  return solarToLunar(now.day, now.month, now.year).year;
}

class _Normalized {
  final SolarDate solar;
  final LunarDate lunar;
  final int chartMonth, hourChi, jd;
  final List<String> notes;
  _Normalized(this.solar, this.lunar, this.chartMonth, this.hourChi, this.jd, this.notes);
}

/// Chuẩn hóa đầu vào → ngày âm, giờ chi, thông tin dương lịch.
_Normalized _normalize(BirthInput input) {
  final notes = <String>[];
  final lateZi = input.lateZiRule ?? 'next_day';
  int hourChi;
  var isLateZi = false;
  if (input.hour != null) {
    hourChi = _hourToChi(input.hour!);
    isLateZi = input.hour == 23;
  } else if (input.hourChi != null) {
    hourChi = input.hourChi!;
  } else {
    throw JsError('Thiếu giờ sinh');
  }

  int sd, sm, sy;
  if (input.calendar == 'solar') {
    sd = input.day;
    sm = input.month;
    sy = input.year;
  } else {
    final s = lunarToSolar(input.day, input.month, input.year, input.leapMonth == true);
    if (s == null) throw JsError('Năm ${input.year} không có tháng ${input.month} nhuận');
    sd = s[0];
    sm = s[1];
    sy = s[2];
  }
  final solar = SolarDate(day: sd, month: sm, year: sy, hour: input.hour, minute: input.minute);

  // Giờ Tý muộn (23:00–23:59): mặc định tính sang ngày hôm sau.
  var jd = jdFromDate(sd, sm, sy);
  if (isLateZi && lateZi == 'next_day') {
    jd += 1;
    notes.add('Sinh sau 23:00 (giờ Tý muộn): ngày âm được tính sang ngày hôm sau.');
  } else if (isLateZi) {
    notes.add('Sinh sau 23:00: giữ nguyên ngày, chỉ lấy giờ Tý.');
  }
  final d2 = jdToDate(jd);
  final lunar = solarToLunar(d2[0], d2[1], d2[2]);

  var chartMonth = lunar.month;
  if (lunar.leap) {
    final rule = input.leapMonthRule ?? 'split_15';
    if (rule == 'next' || (rule == 'split_15' && lunar.day > 15)) chartMonth = (lunar.month % 12) + 1;
    notes.add('Sinh tháng ${lunar.month} nhuận — an sao theo tháng $chartMonth (' +
        (rule == 'split_15'
            ? 'nửa đầu tính tháng trước, nửa sau tính tháng sau'
            : rule == 'next'
                ? 'tính sang tháng sau'
                : 'tính theo tháng hiện tại') +
        ').');
  }
  if (input.hour != null && input.minute != null) {
    // Ranh giới canh giờ rơi vào các giờ lẻ (23:00, 01:00, 03:00…).
    final off = jsRem(input.hour! * 60 + input.minute! + 60, 120);
    if (off < 10 || off > 110) notes.add('Giờ sinh sát ranh giới hai canh giờ — nên đối chiếu thêm lá số giờ kề bên.');
  }
  return _Normalized(solar, lunar, chartMonth, hourChi, jd, notes);
}

/// Lập lá số. Ném JsError khi thiếu giờ / tháng nhuận không tồn tại / tự kiểm thất bại.
Chart buildChart(BirthInput input) {
  final n = _normalize(input);
  final lunar = n.lunar;
  final h = n.hourChi;
  final jd = n.jd;
  final notes = n.notes;
  final yCan = (((lunar.year + 6) % 10) + 10) % 10;
  final yChi = mod12(lunar.year + 8);
  final m = n.chartMonth;
  final d = lunar.day;
  final isDuong = yCan % 2 == 0;
  final isNam = input.gender == 'nam';
  final isThuan = isDuong == isNam; // Dương Nam, Âm Nữ: thuận
  final dir = isThuan ? 1 : -1;

  // --- Mệnh, Thân, 12 cung ---
  final menh = mod12(2 + (m - 1) - h);
  final than = mod12(2 + (m - 1) + h);
  String palaceName(int i) => CUNG_CHUC[mod12(menh - i)];

  final menhCan = palaceCan(yCan, menh);
  final menhNapAm = napAm(menhCan, menh);
  final cucInfo = CUC_BY_HANH[menhNapAm.hanh]!;
  final cuc = Cuc(so: cucInfo.so, ten: cucInfo.ten, hanh: menhNapAm.hanh);
  final banMenh = napAm(yCan, yChi);

  final stars = List<List<Star>?>.filled(12, null);
  final starIndex = <String, int>{};
  void put(String name, int pos, [String? kind]) {
    final i = mod12(pos);
    final k = kind ?? (HUNG_TINH.contains(name) ? 'hung' : 'cat');
    final star = Star(name: name, kind: k, hanh: STAR_HANH[name]);
    if (k == 'chinh') {
      star.brightness = CHINH_TINH_BRIGHTNESS[name]![i];
    } else if (PHU_TINH_BRIGHTNESS[name] != null) {
      star.brightness = PHU_TINH_BRIGHTNESS[name]![i];
    }
    (stars[i] ??= []).add(star);
    if (k != 'luu') starIndex[name] = i;
  }

  // --- 14 chính tinh ---
  final tv = tuViPosition(cuc.so, d);
  put('Tử Vi', tv, 'chinh');
  put('Thiên Cơ', tv - 1, 'chinh');
  put('Thái Dương', tv - 3, 'chinh');
  put('Vũ Khúc', tv - 4, 'chinh');
  put('Thiên Đồng', tv - 5, 'chinh');
  put('Liêm Trinh', tv - 8, 'chinh');
  final tp = mod12(4 - tv);
  put('Thiên Phủ', tp, 'chinh');
  put('Thái Âm', tp + 1, 'chinh');
  put('Tham Lang', tp + 2, 'chinh');
  put('Cự Môn', tp + 3, 'chinh');
  put('Thiên Tướng', tp + 4, 'chinh');
  put('Thiên Lương', tp + 5, 'chinh');
  put('Thất Sát', tp + 6, 'chinh');
  put('Phá Quân', tp + 10, 'chinh');

  // --- Sao theo Can năm ---
  final lt = LOC_TON[yCan];
  put('Lộc Tồn', lt);
  put('Kình Dương', lt + 1);
  put('Đà La', lt - 1);
  put('Quốc Ấn', lt + 8);
  put('Đường Phù', lt - 7);
  for (var k = 0; k < VONG_BAC_SI.length; k++) {
    put(VONG_BAC_SI[k], lt + dir * k);
  }
  put('Thiên Khôi', THIEN_KHOI[yCan]);
  put('Thiên Việt', THIEN_VIET[yCan]);
  put('Thiên Quan', THIEN_QUAN[yCan]);
  put('Thiên Phúc', THIEN_PHUC[yCan]);
  put('Lưu Hà', LUU_HA[yCan]);
  put('Thiên Trù', THIEN_TRU[yCan]);
  put('Văn Tinh', VAN_TINH[yCan]);

  // --- Sao theo Chi năm ---
  final g = tamHopGroup(yChi);
  for (var k = 0; k < VONG_THAI_TUE.length; k++) {
    put(VONG_THAI_TUE[k], yChi + k);
  }
  put('Thiên Mã', THIEN_MA_BY_GROUP[g]);
  put('Đào Hoa', DAO_HOA_BY_GROUP[g]);
  put('Hoa Cái', HOA_CAI_BY_GROUP[g]);
  put('Kiếp Sát', KIEP_SAT_BY_GROUP[g]);
  put('Long Trì', 4 + yChi);
  put('Phượng Các', 10 - yChi);
  put('Giải Thần', 10 - yChi);
  put('Hồng Loan', 3 - yChi);
  put('Thiên Hỷ', 9 - yChi);
  put('Thiên Khốc', 6 - yChi);
  put('Thiên Hư', 6 + yChi);
  put('Thiên Đức', 9 + yChi);
  put('Nguyệt Đức', 5 + yChi);
  put('Thiên Không', yChi + 1);
  final coQua = const [2, 3, 4].contains(yChi)
      ? const [5, 1]
      : const [5, 6, 7].contains(yChi)
          ? const [8, 4]
          : const [8, 9, 10].contains(yChi)
              ? const [11, 7]
              : const [2, 10];
  put('Cô Thần', coQua[0]);
  put('Quả Tú', coQua[1]);
  put('Phá Toái', const [0, 6, 3, 9].contains(yChi) ? 5 : (const [2, 8, 5, 11].contains(yChi) ? 9 : 1));
  put('Thiên Tài', menh + yChi);
  put('Thiên Thọ', than + yChi);

  // Hỏa Tinh, Linh Tinh: lối Việt — Dương Nam/Âm Nữ Hỏa thuận Linh nghịch, ngược lại thì đảo.
  put('Hỏa Tinh', HOA_TINH_START[g] + dir * h);
  put('Linh Tinh', LINH_TINH_START[g] - dir * h);

  // --- Sao theo tháng ---
  final taPhu = 4 + (m - 1);
  final huuBat = 10 - (m - 1);
  put('Tả Phù', taPhu);
  put('Hữu Bật', huuBat);
  put('Thiên Hình', 9 + (m - 1));
  put('Thiên Riêu', 1 + (m - 1));
  put('Thiên Y', 1 + (m - 1));
  put('Thiên Giải', 8 + (m - 1));
  put('Địa Giải', 7 + (m - 1));

  // --- Sao theo giờ ---
  final vanXuong = 10 - h;
  final vanKhuc = 4 + h;
  put('Văn Xương', vanXuong);
  put('Văn Khúc', vanKhuc);
  put('Địa Không', 11 - h);
  put('Địa Kiếp', 11 + h);
  put('Thai Phụ', 6 + h);
  put('Phong Cáo', 2 + h);

  // --- Sao theo ngày ---
  put('Tam Thai', taPhu + (d - 1));
  put('Bát Tọa', huuBat - (d - 1));
  put('Ân Quang', vanXuong + (d - 1) - 1);
  put('Thiên Quý', vanKhuc - (d - 1) + 1);

  // --- Cố định / theo cung ---
  put('Thiên La', 4);
  put('Địa Võng', 10);
  put('Thiên Thương', menh - 7 + 12); // Nô Bộc
  put('Thiên Sứ', menh - 5 + 12); // Tật Ách
  put('Đẩu Quân', yChi - (m - 1) + h);

  // --- Tứ hóa sinh năm ---
  Map<String, HoaPos> attachHoa(int can) {
    final res = <String, HoaPos>{};
    final row = TU_HOA[can];
    for (var k = 0; k < row.length; k++) {
      res[HOA_NAMES[k]] = HoaPos(row[k], starIndex[row[k]]!);
    }
    return res;
  }

  final tuHoa = attachHoa(yCan);
  for (final hoa in HOA_NAMES) {
    final t = tuHoa[hoa]!;
    for (final s in stars[t.index]!) {
      if (s.name == t.star) {
        s.hoa = hoa;
        break;
      }
    }
    put(hoa, t.index, 'hoa');
  }

  // --- Tràng Sinh ---
  final tsStart = TRUONG_SINH_START[cuc.hanh]!;
  final truongSinh = List<String>.filled(12, '');
  for (var k = 0; k < VONG_TRUONG_SINH.length; k++) {
    truongSinh[mod12(tsStart + dir * k)] = VONG_TRUONG_SINH[k];
  }

  // --- Tuần, Triệt ---
  final tuanHead = mod12(yChi - yCan);
  final tuan = [mod12(tuanHead - 2), mod12(tuanHead - 1)];
  final trietStart = mod12(8 - 2 * (yCan % 5));
  final triet = [trietStart, mod12(trietStart + 1)];

  // --- Đại hạn, tiểu hạn ---
  final daiHan = List<DaiHan?>.filled(12, null);
  for (var k = 0; k < 12; k++) {
    final from = cuc.so + 10 * k;
    daiHan[mod12(menh + dir * k)] = DaiHan(from, from + 9);
  }
  final thStart = TIEU_HAN_START[g];
  final thDir = isNam ? 1 : -1;
  final tieuHanChi = List<String>.filled(12, '');
  for (var k = 0; k < 12; k++) {
    tieuHanChi[mod12(thStart + thDir * k)] = CHI[mod12(yChi + k)];
  }

  // --- Năm xem (lưu niên) ---
  final viewYear = input.viewYear ?? currentLunarYear();
  final vCan = (((viewYear + 6) % 10) + 10) % 10;
  final vChi = mod12(viewYear + 8);
  final age = viewYear - lunar.year + 1;
  int? daiHanIndex;
  for (var i = 0; i < 12; i++) {
    if (age >= daiHan[i]!.from && age <= daiHan[i]!.to) daiHanIndex = i;
  }
  final tieuHanIndex = mod12(thStart + thDir * mod12(vChi - yChi));
  final luuThaiTueIndex = vChi;

  final luu = List<List<Star>?>.filled(12, null);
  void putLuu(String name, int pos) =>
      (luu[mod12(pos)] ??= []).add(Star(name: name, kind: 'luu', hanh: STAR_HANH[name.replaceFirst('L. ', '')]));
  final vLt = LOC_TON[vCan];
  putLuu('L. Thái Tuế', vChi);
  putLuu('L. Tang Môn', vChi + 2);
  putLuu('L. Bạch Hổ', vChi + 8);
  putLuu('L. Thiên Khốc', 6 - vChi);
  putLuu('L. Thiên Hư', 6 + vChi);
  putLuu('L. Lộc Tồn', vLt);
  putLuu('L. Kình Dương', vLt + 1);
  putLuu('L. Đà La', vLt - 1);
  putLuu('L. Thiên Mã', THIEN_MA_BY_GROUP[tamHopGroup(vChi)]);
  final luuHoa = attachHoa(vCan);
  for (final hoa in HOA_NAMES) {
    putLuu('L. $hoa', luuHoa[hoa]!.index);
  }

  Map<String, HoaPos>? daiHanHoa;
  if (daiHanIndex != null) daiHanHoa = attachHoa(palaceCan(yCan, daiHanIndex));

  // Nguyệt hạn: Đẩu Quân lưu niên = cung tháng Giêng, rồi thuận.
  final dqLuu = mod12(vChi - (m - 1) + h);
  final nguyetHan = List<int>.generate(12, (k) => mod12(dqLuu + k));

  // --- Gom 12 cung ---
  final palaces = <Palace>[];
  for (var i = 0; i < 12; i++) {
    final all = stars[i] ?? const <Star>[];
    final canIdx = palaceCan(yCan, i);
    palaces.add(Palace(
      index: i,
      chi: CHI[i],
      can: CAN[canIdx],
      canIndex: canIdx,
      name: palaceName(i),
      isThan: i == than,
      chinhTinh: all.where((s) => s.kind == 'chinh').toList(),
      catTinh: all.where((s) => s.kind == 'cat' || (s.kind == 'hoa' && s.name != 'Hóa Kỵ')).toList(),
      hungTinh: all.where((s) => s.kind == 'hung' || s.name == 'Hóa Kỵ').toList(),
      luuTinh: luu[i] ?? <Star>[],
      truongSinh: truongSinh[i],
      daiHan: daiHan[i]!,
      tieuHanChi: tieuHanChi[i],
      tuan: tuan.contains(i),
      triet: triet.contains(i),
      isCurrentDaiHan: i == daiHanIndex,
      isTieuHan: i == tieuHanIndex,
      isLuuThaiTue: i == luuThaiTueIndex,
      daiHanName: daiHanIndex != null ? 'Đ.${CUNG_CHUC[mod12(daiHanIndex - i)]}' : null,
    ));
  }

  // --- Can chi tháng / ngày / giờ ---
  final mCan = (yCan * 2 + 2 + (lunar.month - 1)) % 10;
  final mChi = mod12(lunar.month + 1);
  final dCan = jsRem(jd + 9, 10).toInt();
  final dChi = jsRem(jd + 1, 12).toInt();
  final hCan = ((dCan % 5) * 2 + h) % 10;

  final self = _selfCheck(stars);
  if (self != null) throw JsError('Tự kiểm lá số thất bại: $self');

  final menhChiDuong = menh % 2 == 0;
  final trimmed = input.name?.trim() ?? '';
  return Chart(
    input: input,
    name: trimmed.isNotEmpty ? trimmed : 'Đương số',
    gender: input.gender,
    solar: n.solar,
    lunar: ChartLunar(day: lunar.day, month: lunar.month, year: lunar.year, leap: lunar.leap, chartMonth: n.chartMonth),
    canChi: ChartCanChi(
      year: '${CAN[yCan]} ${CHI[yChi]}',
      month: '${CAN[mCan]} ${CHI[mChi]}',
      day: '${CAN[dCan]} ${CHI[dChi]}',
      hour: '${CAN[hCan]} ${CHI[h]}',
    ),
    yearCan: yCan,
    yearChi: yChi,
    hourChi: h,
    amDuong: '${isDuong ? 'Dương' : 'Âm'} ${isNam ? 'Nam' : 'Nữ'}',
    isThuan: isThuan,
    banMenh: banMenh,
    cuc: cuc,
    menhIndex: menh,
    thanIndex: than,
    thanCu: palaceName(than),
    menhChu: MENH_CHU[yChi],
    thanChu: THAN_CHU[yChi],
    menhCucRelation: _hanhRelation(banMenh.hanh, cuc.hanh),
    amDuongMenh: menhChiDuong == isDuong ? 'thuan' : 'nghich',
    palaces: palaces,
    starIndex: starIndex,
    tuHoa: tuHoa,
    view: ChartView(
      year: viewYear,
      canChi: '${CAN[vCan]} ${CHI[vChi]}',
      age: age,
      daiHanIndex: daiHanIndex,
      tieuHanIndex: tieuHanIndex,
      luuThaiTueIndex: luuThaiTueIndex,
      daiHanHoa: daiHanHoa,
      luuHoa: luuHoa,
      nguyetHan: nguyetHan,
    ),
    notes: notes,
  );
}

/// Tự kiểm: đủ 14 chính tinh, không trùng; tổ hợp Tử Vi đồng cung hợp lệ.
String? _selfCheck(List<List<Star>?> stars) {
  final seen = <String, int>{};
  for (var i = 0; i < 12; i++) {
    for (final s in stars[i] ?? const <Star>[]) {
      if (s.kind == 'chinh') {
        if (seen.containsKey(s.name)) return '${s.name} xuất hiện hai lần';
        seen[s.name] = i;
      }
    }
  }
  if (seen.length != 14) return 'thiếu chính tinh';
  final tv = seen['Tử Vi'];
  const pairs = [
    ('Thiên Phủ', [2, 8]),
    ('Tham Lang', [3, 9]),
    ('Thiên Tướng', [4, 10]),
    ('Thất Sát', [5, 11]),
    ('Phá Quân', [1, 7]),
  ];
  for (final (n, pos) in pairs) {
    if (seen[n] == tv && !pos.contains(tv)) return 'Tử Vi đồng cung $n sai vị trí';
  }
  return null;
}

/// Tam phương tứ chính của một cung: [bản cung, xung chiếu, tam hợp 1, tam hợp 2].
List<int> tamPhuongTuChinh(int i) => [i, mod12(i + 6), mod12(i + 4), mod12(i + 8)];

Palace findPalace(Chart chart, String name) => chart.palaces.firstWhere((p) => p.name == name);
