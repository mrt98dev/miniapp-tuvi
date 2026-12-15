// Thông báo đẩy (Firebase Cloud Messaging): xin quyền, đăng ký chủ đề "vận hằng ngày".
// Gửi thông báo từ Firebase Console → Messaging, chọn chủ đề `daily` (hoặc `all`).
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';

import '../core/api.dart';
import 'analytics.dart';
import 'firebase_setup.dart';

class Push {
  Push._();
  static const _prefKey = 'tuvi_push_daily';

  static bool get dailyOn => Store.getString(_prefKey) != '0';

  /// Gọi sau khi app hiển thị (để hộp xin quyền không chen vào màn chờ).
  static Future<void> init({required void Function(String title, String body) onForeground}) async {
    if (!FirebaseSetup.enabled) return;
    final fm = FirebaseMessaging.instance;
    try {
      final s = await fm.requestPermission(alert: true, badge: true, sound: true);
      if (s.authorizationStatus == AuthorizationStatus.denied) return;
      await fm.subscribeToTopic('all');
      if (dailyOn) await fm.subscribeToTopic('daily');
      FirebaseMessaging.onMessage.listen((m) {
        final n = m.notification;
        if (n != null) onForeground(n.title ?? 'Tử Vi Mini', n.body ?? '');
      });
      FirebaseMessaging.onMessageOpenedApp.listen((m) => Analytics.log('push_open', {'id': m.messageId ?? ''}));
    } catch (e) {
      debugPrint('Không bật được thông báo: $e');
    }
  }

  static Future<void> setDaily(bool on) async {
    await Store.setString(_prefKey, on ? '1' : '0');
    if (!FirebaseSetup.enabled) return;
    try {
      if (on) {
        await FirebaseMessaging.instance.subscribeToTopic('daily');
      } else {
        await FirebaseMessaging.instance.unsubscribeFromTopic('daily');
      }
    } catch (_) {}
  }
}
