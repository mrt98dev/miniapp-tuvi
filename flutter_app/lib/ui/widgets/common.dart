import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show rootBundle;
import 'package:flutter_svg/flutter_svg.dart';

import '../theme.dart';

/// Icon màu của danh mục (Fluent Emoji Flat), đóng gói trong assets/icons.json ({tên: svg}).
class ToolIcon extends StatelessWidget {
  final String name;
  final double size;
  const ToolIcon(this.name, {super.key, this.size = 28});

  static Map<String, String>? _icons;

  /// Nạp bộ icon một lần (gọi trong main() trước runApp).
  static Future<void> preload() async {
    if (_icons != null) return;
    try {
      final raw = jsonDecode(await rootBundle.loadString('assets/icons.json')) as Map;
      _icons = {for (final e in raw.entries) '${e.key}': '${e.value}'};
    } catch (_) {
      _icons = {};
    }
  }

  @override
  Widget build(BuildContext context) {
    final svg = _icons?[name];
    if (svg == null) return SizedBox(width: size, height: size);
    return SvgPicture.string(svg, width: size, height: size);
  }
}

/// Thẻ nội dung có tiêu đề.
class SectionCard extends StatelessWidget {
  final String? title;
  final Widget? trailing;
  final List<Widget> children;
  final EdgeInsets padding;
  final Color? color;
  const SectionCard({super.key, this.title, this.trailing, required this.children, this.padding = const EdgeInsets.all(14), this.color});
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    return Container(
      width: double.infinity,
      padding: padding,
      decoration: BoxDecoration(
        color: color ?? p.surface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: p.line.withOpacity(.6)),
        boxShadow: [BoxShadow(color: Colors.black.withOpacity(.04), blurRadius: 12, offset: const Offset(0, 4))],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (title != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Row(children: [
                Expanded(child: Text(title!, style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: p.brand))),
                if (trailing != null) trailing!,
              ]),
            ),
          ...children,
        ],
      ),
    );
  }
}

/// Chuẩn hóa điểm về 0..100 (engine dùng thang 100 hoặc thang 10).
double normScore(num v) => v <= 10 ? v * 10.0 : v.toDouble();

class ScoreBadge extends StatelessWidget {
  final num value;
  final String? label;
  const ScoreBadge(this.value, {super.key, this.label});
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final c = p.score(normScore(value));
    final v = value is double ? (value as double).toStringAsFixed(value % 1 == 0 ? 0 : 1) : '$value';
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(color: c.withOpacity(.12), borderRadius: BorderRadius.circular(20), border: Border.all(color: c.withOpacity(.4))),
      child: Text(label == null || label!.isEmpty ? v : '$v · $label', style: TextStyle(color: c, fontWeight: FontWeight.w700, fontSize: 12)),
    );
  }
}

class ScoreBar extends StatelessWidget {
  final num value;
  final String? label;
  const ScoreBar(this.value, {super.key, this.label});
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final pct = normScore(value).clamp(0, 100) / 100;
    final c = p.score(pct * 100);
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Row(children: [
        Expanded(
          child: ClipRRect(
            borderRadius: BorderRadius.circular(6),
            child: LinearProgressIndicator(value: pct.toDouble(), minHeight: 10, color: c, backgroundColor: p.surface2),
          ),
        ),
        const SizedBox(width: 10),
        Text(value is double ? (value as double).toStringAsFixed(0) : '$value', style: TextStyle(fontWeight: FontWeight.w800, color: c)),
      ]),
      if (label != null && label!.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 4), child: Text(label!, style: TextStyle(color: c, fontWeight: FontWeight.w600))),
    ]);
  }
}

/// Nhãn nhỏ có màu theo tone: good | mid | bad | xung.
class Pill extends StatelessWidget {
  final String text;
  final String? tone;
  const Pill(this.text, {super.key, this.tone});
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final c = toneColor(context, tone) ?? p.ink2;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(color: c.withOpacity(.10), borderRadius: BorderRadius.circular(20), border: Border.all(color: c.withOpacity(.35))),
      child: Text(text, style: TextStyle(color: c, fontSize: 12.5, fontWeight: FontWeight.w600)),
    );
  }
}

Color? toneColor(BuildContext context, String? tone) {
  final p = context.pal;
  return switch (tone) {
    'good' || 'g' || 'tot' || 'cat' => p.good,
    'mid' || 'y' || 'warn' || 'binh' => p.mid,
    'bad' || 'r' || 'xung' || 'hung' || 'xau' => p.bad,
    _ => null,
  };
}

/// Đang tải / lỗi (có nút thử lại).
class StatusView extends StatelessWidget {
  final bool loading;
  final String? error;
  final VoidCallback? onRetry;
  const StatusView({super.key, this.loading = false, this.error, this.onRetry});
  @override
  Widget build(BuildContext context) {
    if (loading) {
      return const Padding(padding: EdgeInsets.all(32), child: Center(child: CircularProgressIndicator()));
    }
    return SectionCard(children: [
      Text(error ?? 'Đã có lỗi xảy ra.', style: TextStyle(color: context.pal.bad)),
      if (onRetry != null) ...[
        const SizedBox(height: 8),
        OutlinedButton(onPressed: onRetry, child: const Text('Thử lại')),
      ],
    ]);
  }
}

class MutedText extends StatelessWidget {
  final String text;
  final double size;
  final TextAlign? align;
  const MutedText(this.text, {super.key, this.size = 13, this.align});
  @override
  Widget build(BuildContext context) => Text(text, textAlign: align, style: TextStyle(color: context.pal.ink2, fontSize: size, height: 1.4));
}

void toast(BuildContext context, String msg) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(content: Text(msg), behavior: SnackBarBehavior.floating));
}

const kGap = SizedBox(height: 12);
