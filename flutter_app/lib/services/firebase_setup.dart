// Khởi tạo Firebase: Core, App Check, Crashlytics, Remote Config, Messaging (thông báo đẩy). AI dùng Firebase AI Logic.
// Nếu chưa cấu hình (chưa chạy `flutterfire configure`), app vẫn chạy bình thường, chỉ tắt các tính năng Firebase.
import 'dart:async';
import 'dart:ui' show PlatformDispatcher;

import 'package:firebase_app_check/firebase_app_check.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_crashlytics/firebase_crashlytics.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:firebase_remote_config/firebase_remote_config.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

import '../firebase_options.dart';

/// Xử lý thông báo khi app ở nền (phải là hàm top-level).
@pragma('vm:entry-point')
Future<void> firebaseMessagingBackgroundHandler(RemoteMessage message) async {
  await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
}

class FirebaseSetup {
  FirebaseSetup._();
  static bool enabled = false;

  static Future<void> init() async {
    try {
      await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
      enabled = true;
    } catch (e) {
      debugPrint('Firebase chưa được cấu hình, bỏ qua: $e');
      return;
    }

    // App Check: chỉ app thật mới gọi được Gemini qua Firebase AI Logic (bật "Enforce" ở Console khi đã sẵn sàng).
    try {
      await FirebaseAppCheck.instance.activate(
        androidProvider: kDebugMode ? AndroidProvider.debug : AndroidProvider.playIntegrity,
        appleProvider: kDebugMode ? AppleProvider.debug : AppleProvider.appAttestWithDeviceCheckFallback,
      );
    } catch (e) {
      debugPrint('App Check lỗi: $e');
    }

    // Crashlytics: ghi lỗi Flutter và lỗi bất đồng bộ (tắt khi debug để không gửi lỗi lúc phát triển).
    await FirebaseCrashlytics.instance.setCrashlyticsCollectionEnabled(!kDebugMode);
    FlutterError.onError = FirebaseCrashlytics.instance.recordFlutterFatalError;
    PlatformDispatcher.instance.onError = (error, stack) {
      FirebaseCrashlytics.instance.recordError(error, stack, fatal: true);
      return true;
    };

    await RemoteFlags.init();
    FirebaseMessaging.onBackgroundMessage(firebaseMessagingBackgroundHandler);
  }
}

/// Cấu hình từ xa (Firebase Remote Config): bật/tắt quảng cáo và tần suất mà không cần phát hành bản mới.
class RemoteFlags {
  RemoteFlags._();
  static const _defaults = <String, dynamic>{
    'ads_enabled': true,
    'ads_banner_enabled': true,
    'ads_app_open_enabled': true,
    // Hiện quảng cáo toàn màn hình sau mỗi N lần xem kết quả công cụ.
    'ads_interstitial_every': 3,
    // Khoảng cách tối thiểu giữa hai quảng cáo toàn màn hình (giây).
    'ads_interstitial_min_seconds': 90,
    // Số câu hỏi AI miễn phí mỗi ngày trước khi phải xem quảng cáo có thưởng (0 = không giới hạn).
    'ai_free_per_day': 3,
    // Model Gemini (rỗng = mặc định trong config.dart), nhiệt độ và độ dài tối đa câu trả lời.
    'ai_model': '',
    'ai_temperature': 0.7,
    'ai_max_tokens': 2048,
  };

  static FirebaseRemoteConfig? get _rc => FirebaseSetup.enabled ? FirebaseRemoteConfig.instance : null;

  static Future<void> init() async {
    final rc = _rc;
    if (rc == null) return;
    try {
      await rc.setConfigSettings(RemoteConfigSettings(
        fetchTimeout: const Duration(seconds: 10),
        minimumFetchInterval: kDebugMode ? const Duration(minutes: 1) : const Duration(hours: 1),
      ));
      await rc.setDefaults(_defaults);
      unawaited(rc.fetchAndActivate().catchError((_) => false));
    } catch (_) {}
  }

  static bool _bool(String k) => _rc?.getBool(k) ?? _defaults[k] as bool;
  static int _int(String k) => _rc?.getInt(k) ?? _defaults[k] as int;
  static double _double(String k) => _rc?.getDouble(k) ?? (_defaults[k] as num).toDouble();
  static String _string(String k) => _rc?.getString(k) ?? _defaults[k] as String;

  static bool get adsEnabled => _bool('ads_enabled');
  static bool get bannerEnabled => adsEnabled && _bool('ads_banner_enabled');
  static bool get appOpenEnabled => adsEnabled && _bool('ads_app_open_enabled');
  static int get interstitialEvery => _int('ads_interstitial_every');
  static int get interstitialMinSeconds => _int('ads_interstitial_min_seconds');
  static int get aiFreePerDay => _int('ai_free_per_day');
  static String get aiModel => _string('ai_model').trim();
  static double get aiTemperature => _double('ai_temperature');
  static int get aiMaxTokens => _int('ai_max_tokens');
}
