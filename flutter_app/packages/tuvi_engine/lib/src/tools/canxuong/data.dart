// Port của backend/src/tools/canxuong/data.ts (dữ liệu ở gen/tools_canxuong_data.g.dart).
import '../../gen/tools_canxuong_data.g.dart';

export '../../gen/tools_canxuong_data.g.dart';

/// CAN_XUONG_TEXT[chi]: {title, text} hoặc null.
Map<String, dynamic>? canXuongText(int chi) => CAN_XUONG_TEXT['$chi'] as Map<String, dynamic>?;

/// Nhóm tổng quát để tô màu: thấp / trung bình / cao. {label, cls: 'good' | 'mid' | 'bad'}.
Map<String, dynamic> tierOf(int chi) {
  if (chi < 35) return {'label': 'Nhẹ — cần tự lực', 'cls': 'bad'};
  if (chi < 50) return {'label': 'Trung bình — nỗ lực sẽ thành', 'cls': 'mid'};
  return {'label': 'Nặng — nền tảng thuận lợi', 'cls': 'good'};
}
