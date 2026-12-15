// Port của backend/src/lib/greeting.ts.
// Dòng chào đầu trang chủ: thứ, ngày dương; "Chào buổi …"; ngày âm lịch và can chi ngày.
// Tính theo giờ Việt Nam.
import '../engine/birth.dart';
import '../engine/constants.dart';
import '../engine/lunar.dart';
import '../js.dart';

const _WEEKDAY = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const _LUNAR_MONTH = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Một', 'Chạp'];

/// Giờ hiện tại ở Việt Nam (UTC+7). nowMs: epoch ms (mặc định Clock.nowMs()).
({int d, int m, int y, int hour, int wd}) vnNow([int? nowMs]) {
  final t = DateTime.fromMillisecondsSinceEpoch((nowMs ?? Clock.nowMs()) + 7 * 3600000, isUtc: true);
  return (d: t.day, m: t.month, y: t.year, hour: t.hour, wd: jsDay(t));
}

String partOfDay(int hour) => hour < 4 ? 'tối' : (hour < 11 ? 'sáng' : (hour < 13 ? 'trưa' : (hour < 18 ? 'chiều' : 'tối')));

/// {date, hello, lunar}.
Map<String, String> greeting([int? nowMs]) {
  final n = vnNow(nowMs);
  final l = solarToLunar(n.d, n.m, n.y);
  final dc = dayCanChi(jdFromDate(n.d, n.m, n.y));
  return {
    'date': '${_WEEKDAY[n.wd]}, ${pad2(n.d)}/${pad2(n.m)}/${n.y}',
    'hello': 'Chào buổi ${partOfDay(n.hour)}',
    'lunar':
        'Âm lịch ${l.day} tháng ${_LUNAR_MONTH[l.month - 1]}${l.leap ? ' nhuận' : ''} năm ${CAN[(l.year + 6) % 10]} ${CHI[(l.year + 8) % 12]} · ngày ${CAN[dc.can]} ${CHI[dc.chi]}',
  };
}
