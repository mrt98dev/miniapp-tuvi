// Trạng thái chung của app: danh mục công cụ, thông tin "hôm nay". Không có tài khoản: mọi dữ liệu ở trên máy.
import 'package:flutter/foundation.dart';

import '../services/analytics.dart';
import 'api.dart';
import 'catalog.dart';

class Today {
  final int lunarYear;
  final String text;
  final Map<String, dynamic>? greeting;
  Today.fromJson(Map<String, dynamic> j)
      : lunarYear = (j['lunarYear'] as num?)?.toInt() ?? DateTime.now().year,
        text = '${j['text'] ?? ''}',
        greeting = j['greeting'] is Map ? Map<String, dynamic>.from(j['greeting']) : null;
}

class AppState extends ChangeNotifier {
  bool ready = false;
  String? bootError;
  Today? today;
  final Catalog catalog = Catalog();

  /// Tăng mỗi khi hồ sơ thay đổi để màn hình phụ thuộc tự tải lại.
  int profilesVersion = 0;

  /// Gọi một lần khi mở app: nạp danh mục và thông tin "hôm nay" (tính trên máy).
  Future<void> boot() async {
    bootError = null;
    notifyListeners();
    try {
      await catalog.load();
      today = Today.fromJson(await Api.call<Map<String, dynamic>>('/api/today'));
    } catch (e) {
      bootError = '$e';
      notifyListeners();
      return;
    }
    ready = true;
    notifyListeners();
  }

  /// Tính lại "hôm nay" (vd. khi app quay lại sau nửa đêm).
  Future<void> refreshToday() async {
    try {
      today = Today.fromJson(await Api.call<Map<String, dynamic>>('/api/today'));
      notifyListeners();
    } catch (_) {}
  }

  void profilesChanged() {
    profilesVersion++;
    notifyListeners();
  }

  /// Xóa mọi dữ liệu trên máy.
  Future<void> resetData() async {
    await Api.reset();
    profilesChanged();
  }

  /// Ghi một lượt mở công cụ (cho gợi ý trang chủ và Tổng kết).
  void recordUsage(String toolId) {
    Analytics.log('tool_open', {'tool': toolId});
    Api.call('/api/me/usage', body: {'tool': toolId}).catchError((_) => null);
  }
}
