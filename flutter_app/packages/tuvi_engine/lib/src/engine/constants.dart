// Port của backend/src/engine/constants.ts.
// Hằng số Tử Vi Đẩu Số — trường phái Việt Nam (Thái Thứ Lang / Vân Đằng).
// Quy ước chỉ số địa chi: 0=Tý, 1=Sửu, 2=Dần, ... 11=Hợi.
//
// Dữ liệu lấy từ gen/engine_constants.g.dart (sinh tự động), ở đây chỉ ép sang kiểu Dart rõ ràng,
// cùng tên như TS: CAN[i] là String, LOC_TON[i] là int, TU_HOA[can][k] là String…
// Kiểu "Hanh", "Brightness", "HoaName" của TS là String trong Dart.
// ignore_for_file: constant_identifier_names, non_constant_identifier_names
import '../gen/engine_constants.g.dart' as g;
import '../js.dart';

List<String> _s(List<dynamic> l) => List<String>.unmodifiable(l.cast<String>());
List<int> _i(List<dynamic> l) => List<int>.unmodifiable(l.cast<int>());
Map<String, String> _ms(Map<String, dynamic> m) => Map<String, String>.unmodifiable(m.cast<String, String>());

final List<String> CAN = _s(g.CAN);
final List<String> CHI = _s(g.CHI);
final List<String> CON_GIAP = _s(g.CON_GIAP);
final List<String> GIO_RANGES = _s(g.GIO_RANGES);

/// Ngũ hành của địa chi (dùng xét cung).
final List<String> CHI_HANH = _s(g.CHI_HANH);

/// Tên 12 cung chức, theo thứ tự nghịch từ Mệnh.
final List<String> CUNG_CHUC = _s(g.CUNG_CHUC);
final List<String> CHINH_TINH = _s(g.CHINH_TINH);

// ---- Nạp âm 60 hoa giáp ----
const List<String> _NAP_AM_NAMES = [
  'Hải Trung Kim', 'Lư Trung Hỏa', 'Đại Lâm Mộc', 'Lộ Bàng Thổ', 'Kiếm Phong Kim', 'Sơn Đầu Hỏa',
  'Giản Hạ Thủy', 'Thành Đầu Thổ', 'Bạch Lạp Kim', 'Dương Liễu Mộc', 'Tuyền Trung Thủy', 'Ốc Thượng Thổ',
  'Tích Lịch Hỏa', 'Tùng Bách Mộc', 'Trường Lưu Thủy', 'Sa Trung Kim', 'Sơn Hạ Hỏa', 'Bình Địa Mộc',
  'Bích Thượng Thổ', 'Kim Bạch Kim', 'Phú Đăng Hỏa', 'Thiên Hà Thủy', 'Đại Trạch Thổ', 'Thoa Xuyến Kim',
  'Tang Đố Mộc', 'Đại Khê Thủy', 'Sa Trung Thổ', 'Thiên Thượng Hỏa', 'Thạch Lựu Mộc', 'Đại Hải Thủy',
];

/// Thứ tự trong 60 hoa giáp (0 = Giáp Tý).
int giapTyIndex(int can, int chi) {
  for (var i = 0; i < 60; i++) {
    if (i % 10 == can && i % 12 == chi) return i;
  }
  throw JsError('Can chi không hợp lệ: $can/$chi');
}

/// Nạp âm {name, hanh} (JSON: {"name": …, "hanh": …}).
class NapAm {
  final String name;
  final String hanh;
  const NapAm(this.name, this.hanh);
  Map<String, dynamic> toJson() => {'name': name, 'hanh': hanh};
}

NapAm napAm(int can, int chi) {
  final name = _NAP_AM_NAMES[giapTyIndex(can, chi) ~/ 2];
  return NapAm(name, name.split(' ').last);
}

/// Cục theo hành nạp âm của can chi cung Mệnh: {so, ten}.
final Map<String, ({int so, String ten})> CUC_BY_HANH = {
  for (final e in g.CUC_BY_HANH.entries) e.key: (so: (e.value as Map)['so'] as int, ten: (e.value as Map)['ten'] as String),
};

/// Ngũ hành tương sinh: SINH[a] = hành mà a sinh ra.
final Map<String, String> SINH = _ms(g.SINH);

/// Ngũ hành tương khắc: KHAC[a] = hành mà a khắc.
final Map<String, String> KHAC = _ms(g.KHAC);

// ---- Bảng an sao theo Can năm ----
final List<int> LOC_TON = _i(g.LOC_TON);
final List<int> THIEN_KHOI = _i(g.THIEN_KHOI);
final List<int> THIEN_VIET = _i(g.THIEN_VIET);
final List<int> THIEN_QUAN = _i(g.THIEN_QUAN);
final List<int> THIEN_PHUC = _i(g.THIEN_PHUC);
final List<int> LUU_HA = _i(g.LUU_HA);
final List<int> THIEN_TRU = _i(g.THIEN_TRU);
final List<int> VAN_TINH = _i(g.VAN_TINH);

/// Tứ hóa theo Can: [Lộc, Quyền, Khoa, Kỵ].
final List<List<String>> TU_HOA = List.unmodifiable([for (final r in g.TU_HOA) _s(r as List)]);
final List<String> HOA_NAMES = _s(g.HOA_NAMES);

// ---- Các vòng sao ----
final List<String> VONG_BAC_SI = _s(g.VONG_BAC_SI);
final List<String> VONG_THAI_TUE = _s(g.VONG_THAI_TUE);
final List<String> VONG_TRUONG_SINH = _s(g.VONG_TRUONG_SINH);

/// Cung khởi Trường Sinh theo hành của Cục.
final Map<String, int> TRUONG_SINH_START = Map.unmodifiable(g.TRUONG_SINH_START.cast<String, int>());

/// Nhóm tam hợp: 0=Thân Tý Thìn, 1=Tỵ Dậu Sửu, 2=Dần Ngọ Tuất, 3=Hợi Mão Mùi.
int tamHopGroup(int chi) {
  if (const [8, 0, 4].contains(chi)) return 0;
  if (const [5, 9, 1].contains(chi)) return 1;
  if (const [2, 6, 10].contains(chi)) return 2;
  return 3;
}

final List<int> THIEN_MA_BY_GROUP = _i(g.THIEN_MA_BY_GROUP);
final List<int> DAO_HOA_BY_GROUP = _i(g.DAO_HOA_BY_GROUP);
final List<int> HOA_CAI_BY_GROUP = _i(g.HOA_CAI_BY_GROUP);
final List<int> KIEP_SAT_BY_GROUP = _i(g.KIEP_SAT_BY_GROUP);
final List<int> HOA_TINH_START = _i(g.HOA_TINH_START);
final List<int> LINH_TINH_START = _i(g.LINH_TINH_START);

/// Tiểu hạn khởi cung theo nhóm tam hợp năm sinh.
final List<int> TIEU_HAN_START = _i(g.TIEU_HAN_START);

// ---- Mệnh chủ / Thân chủ ----
final List<String> MENH_CHU = _s(g.MENH_CHU);
final List<String> THAN_CHU = _s(g.THAN_CHU);

// ---- Miếu / Vượng / Đắc / Bình / Hãm ----
final Map<String, String> BRIGHTNESS_LABEL = _ms(g.BRIGHTNESS_LABEL);

/// Độ sáng 14 chính tinh, theo thứ tự Tý → Hợi ('M' | 'V' | 'Đ' | 'B' | 'H').
final Map<String, List<String>> CHINH_TINH_BRIGHTNESS = Map.unmodifiable({
  for (final e in g.CHINH_TINH_BRIGHTNESS.entries) e.key: _s(e.value as List),
});

/// Độ sáng một số sát tinh (chỉ phân Đắc / Hãm).
final Map<String, List<String>> PHU_TINH_BRIGHTNESS = Map.unmodifiable({
  for (final e in g.PHU_TINH_BRIGHTNESS.entries) e.key: _s(e.value as List),
});

/// Phân loại phụ tinh hung (TS là Set nên không sinh tự động được — chép từ constants.ts).
const Set<String> HUNG_TINH = {
  'Kình Dương', 'Đà La', 'Địa Không', 'Địa Kiếp', 'Hỏa Tinh', 'Linh Tinh',
  'Thiên Hình', 'Thiên Riêu', 'Thiên Khốc', 'Thiên Hư', 'Cô Thần', 'Quả Tú', 'Kiếp Sát',
  'Phá Toái', 'Thiên Không', 'Thiên Thương', 'Thiên Sứ', 'Thiên La', 'Địa Võng', 'Lưu Hà',
  'Tiểu Hao', 'Đại Hao', 'Phi Liêm', 'Bệnh Phù', 'Phục Binh', 'Quan Phủ',
  'Tang Môn', 'Bạch Hổ', 'Điếu Khách', 'Tuế Phá', 'Quan Phù', 'Tử Phù', 'Trực Phù', 'Hóa Kỵ',
};

/// Các sát tinh nặng (Lục sát).
final List<String> LUC_SAT = _s(g.LUC_SAT);

/// Các cát tinh chính (Lục cát + Lộc Tồn).
final List<String> LUC_CAT = _s(g.LUC_CAT);

/// Ngũ hành của sao.
final Map<String, String> STAR_HANH = _ms(g.STAR_HANH);

int mod12(int n) => ((n % 12) + 12) % 12;
