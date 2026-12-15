import 'dart:io' show Platform;

import 'package:flutter/foundation.dart';

/// Cấu hình build. Đổi bằng `--dart-define` (xem README):
///
///   flutter build appbundle --dart-define=ADMOB_BANNER_ANDROID=ca-app-pub-xxx/yyy ...
///
/// App chạy độc lập: mọi phép tính nằm trong gói `packages/tuvi_engine`, AI gọi Gemini qua Firebase AI Logic.
class AppConfig {
  AppConfig._();

  /// Model Gemini mặc định (đổi được bằng Remote Config `ai_model`).
  static const aiModel = String.fromEnvironment('AI_MODEL', defaultValue: 'gemini-2.5-flash');

  // ---- AdMob ----
  // Mặc định là ID THỬ NGHIỆM chính thức của Google. Bản phát hành phải truyền ID thật qua --dart-define,
  // nếu không sẽ chỉ hiện quảng cáo thử nghiệm (không có doanh thu).
  static const _bannerAndroid = String.fromEnvironment('ADMOB_BANNER_ANDROID', defaultValue: 'ca-app-pub-3940256099942544/6300978111');
  static const _bannerIos = String.fromEnvironment('ADMOB_BANNER_IOS', defaultValue: 'ca-app-pub-3940256099942544/2934735716');
  static const _interAndroid = String.fromEnvironment('ADMOB_INTERSTITIAL_ANDROID', defaultValue: 'ca-app-pub-3940256099942544/1033173712');
  static const _interIos = String.fromEnvironment('ADMOB_INTERSTITIAL_IOS', defaultValue: 'ca-app-pub-3940256099942544/4411468910');
  static const _rewardedAndroid = String.fromEnvironment('ADMOB_REWARDED_ANDROID', defaultValue: 'ca-app-pub-3940256099942544/5224354917');
  static const _rewardedIos = String.fromEnvironment('ADMOB_REWARDED_IOS', defaultValue: 'ca-app-pub-3940256099942544/1712485313');
  static const _appOpenAndroid = String.fromEnvironment('ADMOB_APP_OPEN_ANDROID', defaultValue: 'ca-app-pub-3940256099942544/9257395921');
  static const _appOpenIos = String.fromEnvironment('ADMOB_APP_OPEN_IOS', defaultValue: 'ca-app-pub-3940256099942544/5575463023');

  static bool get _android => !kIsWeb && Platform.isAndroid;
  static String get bannerId => _android ? _bannerAndroid : _bannerIos;
  static String get interstitialId => _android ? _interAndroid : _interIos;
  static String get rewardedId => _android ? _rewardedAndroid : _rewardedIos;
  static String get appOpenId => _android ? _appOpenAndroid : _appOpenIos;
}
