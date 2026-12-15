// Quảng cáo AdMob: banner neo dưới màn hình, toàn màn hình (interstitial) sau một số lần xem kết quả,
// quảng cáo có thưởng để mở thêm lượt hỏi AI, và quảng cáo khi mở app (app open).
// Trước khi tải quảng cáo: xin đồng ý theo GDPR bằng Google UMP (bắt buộc với người dùng EEA/UK).
import 'dart:async';

import 'package:flutter/material.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';

import '../config.dart';
import '../core/api.dart';
import 'analytics.dart';
import 'firebase_setup.dart';

class Ads {
  Ads._();
  static bool _ready = false;
  static bool get ready => _ready;

  static InterstitialAd? _inter;
  static bool _interLoading = false;
  static int _resultsSinceAd = 0;
  static DateTime _lastFullScreen = DateTime.fromMillisecondsSinceEpoch(0);

  static AppOpenAd? _appOpen;
  static DateTime? _appOpenLoadedAt;
  static bool _showingFullScreen = false;

  /// Xin đồng ý (UMP) rồi khởi tạo SDK. Gọi một lần sau khi app hiển thị.
  static Future<void> init() async {
    if (!RemoteFlags.adsEnabled) return;
    await _gatherConsent();
    if (!await ConsentInformation.instance.canRequestAds()) return;
    await MobileAds.instance.initialize();
    _ready = true;
    _loadInterstitial();
    if (RemoteFlags.appOpenEnabled) _loadAppOpen();
  }

  static Future<void> _gatherConsent() {
    final done = Completer<void>();
    ConsentInformation.instance.requestConsentInfoUpdate(
      ConsentRequestParameters(),
      () async {
        await ConsentForm.loadAndShowConsentFormIfRequired((FormError? e) {
          if (!done.isCompleted) done.complete();
        });
        if (!done.isCompleted) done.complete();
      },
      (FormError e) {
        if (!done.isCompleted) done.complete();
      },
    );
    return done.future.timeout(const Duration(seconds: 15), onTimeout: () {});
  }

  /// Người dùng ở EEA/UK cần nút "Tùy chọn quyền riêng tư" để đổi lựa chọn.
  static Future<bool> privacyOptionsRequired() async =>
      await ConsentInformation.instance.getPrivacyOptionsRequirementStatus() == PrivacyOptionsRequirementStatus.required;

  static void showPrivacyOptions() => ConsentForm.showPrivacyOptionsForm((_) {});

  // ---------------- Interstitial ----------------

  static void _loadInterstitial() {
    if (!_ready || _inter != null || _interLoading) return;
    _interLoading = true;
    InterstitialAd.load(
      adUnitId: AppConfig.interstitialId,
      request: const AdRequest(),
      adLoadCallback: InterstitialAdLoadCallback(
        onAdLoaded: (ad) {
          _interLoading = false;
          _inter = ad;
        },
        onAdFailedToLoad: (e) {
          _interLoading = false;
          debugPrint('Interstitial lỗi: $e');
        },
      ),
    );
  }

  /// Gọi mỗi khi người dùng xem xong một kết quả công cụ. Sau N lần (Remote Config) thì hiện quảng cáo toàn màn hình.
  static void onToolResult() {
    if (!_ready || !RemoteFlags.adsEnabled) return;
    _resultsSinceAd++;
    final every = RemoteFlags.interstitialEvery;
    if (every <= 0 || _resultsSinceAd < every) return;
    if (DateTime.now().difference(_lastFullScreen).inSeconds < RemoteFlags.interstitialMinSeconds) return;
    final ad = _inter;
    if (ad == null) return _loadInterstitial();
    _inter = null;
    _showingFullScreen = true;
    ad.fullScreenContentCallback = FullScreenContentCallback(
      onAdShowedFullScreenContent: (_) => Analytics.log('ad_interstitial_show'),
      onAdDismissedFullScreenContent: (ad) {
        ad.dispose();
        _afterFullScreen();
        _loadInterstitial();
      },
      onAdFailedToShowFullScreenContent: (ad, e) {
        ad.dispose();
        _showingFullScreen = false;
        _loadInterstitial();
      },
    );
    ad.show();
  }

  static void _afterFullScreen() {
    _showingFullScreen = false;
    _resultsSinceAd = 0;
    _lastFullScreen = DateTime.now();
  }

  // ---------------- Rewarded (mở thêm lượt hỏi AI) ----------------

  static const _aiCountKey = 'tuvi_ai_count';

  static String _todayKey() {
    final n = DateTime.now();
    return '${n.year}-${n.month}-${n.day}';
  }

  /// Số lượt hỏi AI còn lại hôm nay trước khi cần xem quảng cáo (null = không giới hạn).
  static int? aiFreeLeft() {
    final limit = RemoteFlags.aiFreePerDay;
    if (!_ready || limit <= 0) return null;
    final j = Store.getJson(_aiCountKey);
    final used = j is Map && j['d'] == _todayKey() ? (j['n'] as num).toInt() : 0;
    final left = limit - used;
    return left < 0 ? 0 : left;
  }

  static void countAiQuestion() {
    final j = Store.getJson(_aiCountKey);
    final used = j is Map && j['d'] == _todayKey() ? (j['n'] as num).toInt() : 0;
    Store.setJson(_aiCountKey, {'d': _todayKey(), 'n': used + 1});
  }

  static void _grantAi(int n) {
    final j = Store.getJson(_aiCountKey);
    final used = j is Map && j['d'] == _todayKey() ? (j['n'] as num).toInt() : 0;
    Store.setJson(_aiCountKey, {'d': _todayKey(), 'n': used - n < -50 ? -50 : used - n});
  }

  /// Hiện quảng cáo có thưởng; xem hết thì được thêm [reward] lượt hỏi AI. Trả về true nếu đã nhận thưởng.
  static Future<bool> showRewardedForAi({int reward = 3}) async {
    if (!_ready) return true; // không có quảng cáo thì không chặn người dùng
    final done = Completer<bool>();
    var earned = false;
    RewardedAd.load(
      adUnitId: AppConfig.rewardedId,
      request: const AdRequest(),
      rewardedAdLoadCallback: RewardedAdLoadCallback(
        onAdLoaded: (ad) {
          _showingFullScreen = true;
          ad.fullScreenContentCallback = FullScreenContentCallback(
            onAdDismissedFullScreenContent: (ad) {
              ad.dispose();
              _afterFullScreen();
              if (!done.isCompleted) done.complete(earned);
            },
            onAdFailedToShowFullScreenContent: (ad, e) {
              ad.dispose();
              _showingFullScreen = false;
              if (!done.isCompleted) done.complete(true);
            },
          );
          ad.show(onUserEarnedReward: (_, __) {
            earned = true;
            _grantAi(reward);
            Analytics.log('ad_rewarded_earned', {'reward': reward});
          });
        },
        // Không tải được quảng cáo: không phạt người dùng, cho hỏi tiếp.
        onAdFailedToLoad: (e) {
          if (!done.isCompleted) done.complete(true);
        },
      ),
    );
    return done.future;
  }

  // ---------------- App open ----------------

  static void _loadAppOpen() {
    AppOpenAd.load(
      adUnitId: AppConfig.appOpenId,
      request: const AdRequest(),
      adLoadCallback: AppOpenAdLoadCallback(
        onAdLoaded: (ad) {
          _appOpen = ad;
          _appOpenLoadedAt = DateTime.now();
        },
        onAdFailedToLoad: (e) => debugPrint('App open lỗi: $e'),
      ),
    );
  }

  /// Gọi khi app quay lại từ nền.
  static void showAppOpenIfAvailable() {
    if (!_ready || !RemoteFlags.appOpenEnabled || _showingFullScreen) return;
    final ad = _appOpen;
    // Quảng cáo app open hết hạn sau 4 giờ.
    if (ad == null || _appOpenLoadedAt == null || DateTime.now().difference(_appOpenLoadedAt!).inHours >= 4) {
      _appOpen?.dispose();
      _appOpen = null;
      return _loadAppOpen();
    }
    if (DateTime.now().difference(_lastFullScreen).inSeconds < 30) return;
    _appOpen = null;
    _showingFullScreen = true;
    ad.fullScreenContentCallback = FullScreenContentCallback(
      onAdDismissedFullScreenContent: (ad) {
        ad.dispose();
        _showingFullScreen = false;
        _lastFullScreen = DateTime.now();
        _loadAppOpen();
      },
      onAdFailedToShowFullScreenContent: (ad, e) {
        ad.dispose();
        _showingFullScreen = false;
        _loadAppOpen();
      },
    );
    ad.show();
  }
}

/// Banner thích ứng (adaptive anchored) đặt dưới nội dung. Không hiện gì khi quảng cáo tắt hoặc chưa tải được.
class BannerAdBox extends StatefulWidget {
  const BannerAdBox({super.key});
  @override
  State<BannerAdBox> createState() => _BannerAdBoxState();
}

class _BannerAdBoxState extends State<BannerAdBox> {
  BannerAd? _ad;
  bool _loaded = false;
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_started) {
      _started = true;
      _load();
    }
  }

  Future<void> _load() async {
    if (!Ads.ready || !RemoteFlags.bannerEnabled) return;
    final width = MediaQuery.of(context).size.width.truncate();
    final size = await AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(width);
    if (!mounted || size == null) return;
    final ad = BannerAd(
      adUnitId: AppConfig.bannerId,
      size: size,
      request: const AdRequest(),
      listener: BannerAdListener(
        onAdLoaded: (_) {
          if (mounted) setState(() => _loaded = true);
        },
        onAdFailedToLoad: (ad, e) => ad.dispose(),
      ),
    );
    _ad = ad;
    await ad.load();
  }

  @override
  void dispose() {
    _ad?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final ad = _ad;
    if (!_loaded || ad == null) return const SizedBox.shrink();
    return SafeArea(
      top: false,
      child: SizedBox(width: ad.size.width.toDouble(), height: ad.size.height.toDouble(), child: AdWidget(ad: ad)),
    );
  }
}
