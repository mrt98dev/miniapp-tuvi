// Port của backend/src/lib/aiContext.ts: tóm tắt dữ liệu đã tính sẵn để AI trả lời theo hồ sơ người dùng.
import '../engine/birth.dart';
import '../engine/birth_input.dart';
import '../engine/chart.dart' show buildChart;
import '../engine/constants.dart';
import '../engine/lunar.dart';
import '../js.dart';
import '../tools/vanmenh/engine.dart' show lifePath;
import 'profile.dart';

String todayContext([int? nowMs]) {
  final t = DateTime.fromMillisecondsSinceEpoch((nowMs ?? Clock.nowMs()) + 7 * 3600000, isUtc: true);
  final d = t.day, m = t.month, y = t.year;
  final l = solarToLunar(d, m, y);
  final dc = dayCanChi(jdFromDate(d, m, y));
  return 'Hôm nay: $d/$m/$y dương lịch, ${l.day}/${l.month}${l.leap ? ' nhuận' : ''} âm lịch, ngày ${CAN[dc.can]} ${CHI[dc.chi]}, '
      'năm ${CAN[(l.year + 6) % 10]} ${CHI[(l.year + 8) % 12]}.';
}

String birthContext(BirthInput input, [String label = 'Người hỏi']) {
  final b = resolveBirth(input);
  final na = napAm(b.yearCan, b.yearChi);
  final name = input.name;
  final lines = [
    '$label: ${name != null && name.isNotEmpty ? name : 'không tên'}, ${input.gender == 'nam' ? 'nam' : 'nữ'}.',
    'Sinh ${b.solar.day}/${b.solar.month}/${b.solar.year} dương lịch (${b.lunar.day}/${b.lunar.month}${b.lunar.leap ? ' nhuận' : ''}/${b.lunar.year} âm lịch).',
    'Tứ trụ: năm ${b.canChi.year}, tháng ${b.canChi.month}, ngày ${b.canChi.day}'
        '${b.canChi.hour != null && b.canChi.hour!.isNotEmpty ? ', giờ ${b.canChi.hour}' : ' (không rõ giờ)'}.',
    'Tuổi ${CON_GIAP[b.yearChi]}, mệnh ${na.name} (hành ${na.hanh}). Số chủ đạo: ${lifePath(b.solar.year, b.solar.month, b.solar.day)}.',
  ];
  if (hasHour(input)) {
    try {
      final c = buildChart(input);
      lines.add('Lá số tử vi: ${c.amDuong}, ${c.cuc.ten}, Mệnh tại ${c.palaces[c.menhIndex].chi}, Thân cư ${c.thanCu}.');
      final palaces = c.palaces.map((p) {
        final stars = p.chinhTinh.map((s) => s.name + (s.hoa != null && s.hoa!.isNotEmpty ? ' ${s.hoa}' : '')).join(', ');
        return '${p.name}(${p.chi}): ${stars.isNotEmpty ? stars : 'vô chính diệu'}';
      }).join('; ');
      lines.add('Chính tinh 12 cung: $palaces.');
    } catch (_) {/* lá số lỗi thì bỏ qua phần này */}
  }
  return lines.join('\n');
}

String profileContext(Profile? p, [List<Profile> others = const []]) {
  final parts = [todayContext()];
  if (p != null) parts.add(birthContext(profileToBirthInput(p)));
  for (final o in others) {
    try {
      parts.add(birthContext(profileToBirthInput(o), 'Người thân (${o.relation ?? 'khác'})'));
    } catch (_) {/* hồ sơ lỗi */}
  }
  return parts.join('\n\n');
}
