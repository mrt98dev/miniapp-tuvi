// Firebase Analytics: ghi sự kiện (mở công cụ, xem kết quả, hỏi AI…) và màn hình.
import 'package:firebase_analytics/firebase_analytics.dart';
import 'package:flutter/widgets.dart';

import 'firebase_setup.dart';

class Analytics {
  Analytics._();

  static FirebaseAnalytics? get _fa => FirebaseSetup.enabled ? FirebaseAnalytics.instance : null;

  /// Gắn vào MaterialApp.navigatorObservers để tự ghi màn hình (dùng RouteSettings.name).
  static List<NavigatorObserver> get observers => _fa == null ? const [] : [FirebaseAnalyticsObserver(analytics: _fa!)];

  static void log(String name, [Map<String, Object>? params]) {
    _fa?.logEvent(name: name, parameters: params).catchError((_) {});
  }

  static void screen(String name) {
    _fa?.logScreenView(screenName: name).catchError((_) {});
  }

  static void setUser(String? id) {
    _fa?.setUserId(id: id).catchError((_) {});
  }
}
