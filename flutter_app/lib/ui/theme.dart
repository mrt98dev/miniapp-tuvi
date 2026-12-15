import 'package:flutter/material.dart';

/// Bảng màu theo mini-app (giấy dó, đỏ son, vàng kim), có chế độ tối.
class Palette extends ThemeExtension<Palette> {
  final Color bg, surface, surface2, ink, ink2, line, brand, brandInk, gold, good, bad, mid, hl;
  final Color kim, moc, thuy, hoa, tho;
  const Palette({
    required this.bg,
    required this.surface,
    required this.surface2,
    required this.ink,
    required this.ink2,
    required this.line,
    required this.brand,
    required this.brandInk,
    required this.gold,
    required this.good,
    required this.bad,
    required this.mid,
    required this.hl,
    required this.kim,
    required this.moc,
    required this.thuy,
    required this.hoa,
    required this.tho,
  });

  static const light = Palette(
    bg: Color(0xFFF6EFE2),
    surface: Color(0xFFFFFAF1),
    surface2: Color(0xFFF1E6D2),
    ink: Color(0xFF2B1D14),
    ink2: Color(0xFF6B5646),
    line: Color(0xFFD9C6A5),
    brand: Color(0xFF7A1F1F),
    brandInk: Color(0xFFFFF6E6),
    gold: Color(0xFFB8862B),
    good: Color(0xFF2F7A3E),
    bad: Color(0xFFB3261E),
    mid: Color(0xFF8A6D1D),
    hl: Color(0xFFFBE7B5),
    kim: Color(0xFF6F7580),
    moc: Color(0xFF2F7A3E),
    thuy: Color(0xFF1F4F8A),
    hoa: Color(0xFFC0392B),
    tho: Color(0xFFA2661B),
  );

  static const dark = Palette(
    bg: Color(0xFF17110D),
    surface: Color(0xFF211812),
    surface2: Color(0xFF2B2018),
    ink: Color(0xFFF3E7D6),
    ink2: Color(0xFFB9A58F),
    line: Color(0xFF4A3A2C),
    brand: Color(0xFFC0503F),
    brandInk: Color(0xFFFFF6E6),
    gold: Color(0xFFE2B553),
    good: Color(0xFF6CC27D),
    bad: Color(0xFFFF7B6E),
    mid: Color(0xFFE0C15A),
    hl: Color(0xFF4A3417),
    kim: Color(0xFFB9C0CC),
    moc: Color(0xFF6CC27D),
    thuy: Color(0xFF79A9E6),
    hoa: Color(0xFFFF8B7A),
    tho: Color(0xFFE0A95A),
  );

  /// Màu theo ngũ hành (Kim, Mộc, Thủy, Hỏa, Thổ).
  Color? hanh(String? h) => switch (h) {
        'Kim' => kim,
        'Mộc' => moc,
        'Thủy' => thuy,
        'Hỏa' => hoa,
        'Thổ' => tho,
        _ => null,
      };

  /// Màu theo điểm 0..100 (hoặc thang khác đã chuẩn hóa).
  Color score(num pct) => pct >= 65 ? good : (pct >= 45 ? mid : bad);

  @override
  Palette copyWith() => this;
  @override
  Palette lerp(ThemeExtension<Palette>? other, double t) => t < .5 ? this : (other as Palette? ?? this);
}

extension PaletteX on BuildContext {
  Palette get pal => Theme.of(this).extension<Palette>()!;
}

ThemeData buildTheme(Brightness b) {
  final p = b == Brightness.dark ? Palette.dark : Palette.light;
  final scheme = ColorScheme.fromSeed(seedColor: p.brand, brightness: b).copyWith(
    primary: p.brand,
    onPrimary: p.brandInk,
    secondary: p.gold,
    surface: p.surface,
    onSurface: p.ink,
    error: p.bad,
  );
  return ThemeData(
    useMaterial3: true,
    brightness: b,
    colorScheme: scheme,
    scaffoldBackgroundColor: p.bg,
    extensions: [p],
    appBarTheme: AppBarTheme(
      backgroundColor: p.bg,
      foregroundColor: p.ink,
      elevation: 0,
      scrolledUnderElevation: 0.5,
      centerTitle: true,
      titleTextStyle: TextStyle(color: p.ink, fontSize: 18, fontWeight: FontWeight.w700),
    ),
    cardTheme: CardThemeData(
      color: p.surface,
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14), side: BorderSide(color: p.line.withOpacity(.6))),
    ),
    dividerColor: p.line,
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: p.surface,
      isDense: true,
      contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: BorderSide(color: p.line)),
      enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(10), borderSide: BorderSide(color: p.line)),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: p.brand,
        foregroundColor: p.brandInk,
        minimumSize: const Size(48, 46),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        textStyle: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: p.brand,
        side: BorderSide(color: p.line),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    ),
    chipTheme: ChipThemeData(
      backgroundColor: p.surface2,
      side: BorderSide(color: p.line),
      labelStyle: TextStyle(color: p.ink, fontSize: 13),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: p.surface,
      indicatorColor: p.brand.withOpacity(.12),
      labelTextStyle: WidgetStatePropertyAll(TextStyle(fontSize: 11, color: p.ink2)),
    ),
  );
}
