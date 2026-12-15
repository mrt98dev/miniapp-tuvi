// "API" của app: cùng các route như backend cũ (`/api/today`, `/api/tool/<key>`, `/api/me/*`…) nhưng xử lý ngay
// trên máy bằng gói tuvi_engine. Dữ liệu người dùng (hồ sơ, lượt dùng, phản hồi, cuộc hỏi AI…) lưu trong
// SharedPreferences. Không có tài khoản, không gọi mạng (trừ AI qua Firebase).
import 'dart:async';
import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';
import 'package:tuvi_engine/tuvi_engine.dart';

class ApiError implements Exception {
  final int status;
  final String message;
  ApiError(this.status, this.message);
  @override
  String toString() => message;
}

/// Bộ nhớ máy (SharedPreferences), khởi tạo một lần trong main().
class Store {
  Store._();
  static late SharedPreferences prefs;
  static Future<void> init() async => prefs = await SharedPreferences.getInstance();

  static String? getString(String k) => prefs.getString(k);
  static Future<void> setString(String k, String? v) => v == null ? prefs.remove(k) : prefs.setString(k, v);

  static dynamic getJson(String k) {
    final s = prefs.getString(k);
    if (s == null) return null;
    try {
      return jsonDecode(s);
    } catch (_) {
      return null;
    }
  }

  static Future<void> setJson(String k, Object? v) => v == null ? prefs.remove(k) : prefs.setString(k, jsonEncode(v));
}

class Api {
  Api._();
  static const _dataKey = 'tuvi_user_data';
  static LocalBackend? _backend;

  /// Backend cục bộ (dữ liệu người dùng nạp từ máy ở lần gọi đầu).
  static LocalBackend get local => _backend ??= _load();

  static LocalBackend _load() {
    final raw = Store.getJson(_dataKey);
    final data = raw is Map ? Map<String, dynamic>.from(raw) : LocalBackend.newUserData();
    // Chuyển hồ sơ từ bản app cũ (lưu riêng từng khóa) sang dữ liệu chung.
    final oldProfiles = Store.getJson('tuvi_profiles');
    if (raw == null && oldProfiles is List) {
      data['profiles'] = oldProfiles;
      data['activeProfileId'] = Store.getString('tuvi_active_profile');
      Store.setString('tuvi_profiles', null);
      Store.setString('tuvi_active_profile', null);
      Store.setString('tuvi_token', null);
    }
    final b = LocalBackend(data);
    if (raw == null) save();
    return b;
  }

  /// Ghi dữ liệu người dùng xuống máy.
  static void save() {
    final d = local.data;
    d['updatedAt'] = DateTime.now().toUtc().toIso8601String();
    Store.setJson(_dataKey, d);
  }

  /// Xóa toàn bộ dữ liệu trên máy (hồ sơ, lịch sử, phản hồi…).
  static Future<void> reset() async {
    _backend = LocalBackend();
    await Store.setJson(_dataKey, _backend!.data);
  }

  /// GET khi không có body, POST khi có (giống fetch ở mini-app). `method` để PUT/PATCH/DELETE.
  /// Lỗi trả về dạng [ApiError] như trước để màn hình không phải đổi.
  static Future<T> call<T>(String path, {String? method, Object? body}) async {
    final m = method ?? (body == null ? 'GET' : 'POST');
    // Nhường một nhịp cho UI vẽ trạng thái "đang tải" trước khi tính (phép tính chạy đồng bộ).
    await Future<void>.delayed(Duration.zero);
    try {
      final r = local.handle(m, path, body == null ? null : Map<String, dynamic>.from(body as Map));
      if (LocalBackend.isWrite(m) && !path.startsWith('/api/tool/') && path != '/api/birth/check' && path != '/api/onboard/preview') {
        save();
      }
      // Bản sao sâu: màn hình không sửa nhầm dữ liệu gốc.
      return jsonDecode(jsonEncode(r)) as T;
    } on LocalApiError catch (e) {
      throw ApiError(e.status, e.message);
    } on ApiError {
      rethrow;
    } catch (e) {
      throw ApiError(500, 'Không tính được với dữ liệu này.');
    }
  }
}
