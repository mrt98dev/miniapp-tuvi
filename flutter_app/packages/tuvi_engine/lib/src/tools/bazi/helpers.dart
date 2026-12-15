// Port của backend/src/tools/bazi/helpers.ts.
import 'engine.dart';

String verdictLabel(num score) {
  if (score >= 70) return 'Thuận lợi';
  if (score >= 56) return 'Khá';
  if (score >= 45) return 'Bình hòa';
  if (score >= 32) return 'Cần thận trọng';
  return 'Nhiều thử thách';
}

/// Hành ứng với vai trò r ('dụng' | 'hỷ' | 'kỵ' | 'cừu' | 'nhàn').
String roleHanh(BaziChart chart, String r) {
  final g = chart.gods;
  return r == 'dụng'
      ? g.dung
      : r == 'hỷ'
          ? g.hy
          : r == 'kỵ'
              ? g.ky
              : r == 'cừu'
                  ? g.cuu
                  : g.nhan;
}

/// Nhóm thập thần (GodGroup) của hành h.
String groupNameOf(BaziChart chart, String h) {
  final g = groupHanh(chart.dayMaster.hanh);
  return g.keys.firstWhere((k) => g[k] == h);
}
