import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:provider/provider.dart';

import 'core/api.dart';
import 'core/app_state.dart';
import 'core/profiles.dart';
import 'services/ads.dart';
import 'services/analytics.dart';
import 'services/firebase_setup.dart';
import 'services/push.dart';
import 'ui/screens/ask_ai_screen.dart';
import 'ui/screens/catalog_screen.dart';
import 'ui/screens/home_screen.dart';
import 'ui/screens/onboarding_screen.dart';
import 'ui/screens/profile_screen.dart';
import 'ui/screens/tong_ket_screen.dart';
import 'ui/theme.dart';
import 'ui/widgets/common.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Store.init();
  await ToolIcon.preload();
  await FirebaseSetup.init();
  final app = AppState();
  runApp(ChangeNotifierProvider.value(value: app, child: const TuViApp()));
  unawaited(app.boot());
}

final navigatorKey = GlobalKey<NavigatorState>();
final messengerKey = GlobalKey<ScaffoldMessengerState>();

class TuViApp extends StatelessWidget {
  const TuViApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'Tử Vi Mini',
        debugShowCheckedModeBanner: false,
        navigatorKey: navigatorKey,
        scaffoldMessengerKey: messengerKey,
        theme: buildTheme(Brightness.light),
        darkTheme: buildTheme(Brightness.dark),
        locale: const Locale('vi'),
        supportedLocales: const [Locale('vi'), Locale('en')],
        localizationsDelegates: GlobalMaterialLocalizations.delegates,
        navigatorObservers: Analytics.observers,
        home: const _Boot(),
      );
}

/// Màn chờ tải danh mục (bắt buộc trước khi hiển thị), rồi vào khung chính.
class _Boot extends StatelessWidget {
  const _Boot();
  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    if (app.catalog.loaded) return const AppShell();
    final p = context.pal;
    return Scaffold(
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            Text('☯', style: TextStyle(fontSize: 64, color: p.brand)),
            const SizedBox(height: 8),
            Text('Tử Vi Mini', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900, color: p.brand)),
            const SizedBox(height: 20),
            if (app.bootError == null)
              const CircularProgressIndicator()
            else ...[
              Text(app.bootError!, textAlign: TextAlign.center, style: TextStyle(color: p.bad)),
              const SizedBox(height: 12),
              FilledButton(onPressed: app.boot, child: const Text('Thử lại')),
            ],
          ]),
        ),
      ),
    );
  }
}

/// Khung chính: 5 tab như mini-app (Trang chủ, Công cụ, Hỏi AI, Tổng kết, Hồ sơ) + banner quảng cáo.
class AppShell extends StatefulWidget {
  const AppShell({super.key});
  @override
  State<AppShell> createState() => _AppShellState();
}

class _AppShellState extends State<AppShell> with WidgetsBindingObserver {
  int _tab = 0;
  final _pendingQuestion = ValueNotifier<String?>(null);
  bool _onboardShown = false;
  static const _titles = ['Tử Vi Mini', 'Tất cả công cụ', 'Hỏi AI', 'Tổng kết', 'Hồ sơ'];
  static const _screenNames = ['home', 'catalog', 'ask_ai', 'tong_ket', 'profile'];

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    // Quảng cáo và thông báo khởi tạo sau khi giao diện đã hiện.
    WidgetsBinding.instance.addPostFrameCallback((_) async {
      await Ads.init();
      if (mounted) setState(() {}); // để banner tải sau khi SDK sẵn sàng
      await Push.init(onForeground: (title, body) => messengerKey.currentState?.showSnackBar(SnackBar(content: Text('$title\n$body'))));
    });
    Analytics.screen(_screenNames[0]);
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _pendingQuestion.dispose();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) Ads.showAppOpenIfAvailable();
  }

  void _go(int i) {
    setState(() => _tab = i);
    Analytics.screen(_screenNames[i]);
  }

  void _checkOnboard(AppState app) {
    // Lần đầu mở app (chưa qua chào mừng, chưa có hồ sơ) → luồng chào mừng.
    if (_onboardShown || !app.ready || Api.local.data['onboarded'] == true || Profiles.list().isNotEmpty) return;
    _onboardShown = true;
    WidgetsBinding.instance.addPostFrameCallback((_) => Navigator.push(context, OnboardingScreen.route()));
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppState>();
    _checkOnboard(app);
    final pages = [
      HomeScreen(onAsk: (q) {
        _pendingQuestion.value = q;
        _go(2);
      }),
      const CatalogScreen(),
      AskAiScreen(pending: _pendingQuestion),
      const TongKetScreen(),
      const ProfileScreen(),
    ];
    return Scaffold(
      appBar: _tab == 0 ? null : AppBar(title: Text(_titles[_tab])),
      body: SafeArea(bottom: false, child: IndexedStack(index: _tab, children: pages)),
      bottomNavigationBar: Column(mainAxisSize: MainAxisSize.min, children: [
        // Không đặt banner ở tab Hỏi AI để không đè lên ô nhập.
        if (_tab != 2) BannerAdBox(key: ValueKey('banner-${Ads.ready}')),
        NavigationBar(
          selectedIndex: _tab,
          onDestinationSelected: _go,
          destinations: const [
            NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'Trang chủ'),
            NavigationDestination(icon: Icon(Icons.grid_view_outlined), selectedIcon: Icon(Icons.grid_view_rounded), label: 'Công cụ'),
            NavigationDestination(icon: Icon(Icons.auto_awesome_outlined), selectedIcon: Icon(Icons.auto_awesome), label: 'Hỏi AI'),
            NavigationDestination(icon: Icon(Icons.event_available_outlined), selectedIcon: Icon(Icons.event_available), label: 'Tổng kết'),
            NavigationDestination(icon: Icon(Icons.person_outline), selectedIcon: Icon(Icons.person), label: 'Hồ sơ'),
          ],
        ),
      ]),
    );
  }
}
