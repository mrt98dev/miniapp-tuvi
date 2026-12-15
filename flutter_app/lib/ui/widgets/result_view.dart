// Hiển thị kết quả JSON của công cụ thành thẻ, đoạn văn, điểm số, nhãn — dùng chung cho mọi công cụ
// chưa có màn hình riêng. Engine đã trả dữ liệu có cấu trúc (title/text/score/verdict/tone…),
// nên quy tắc dưới đây đủ để trình bày gọn mà không cần viết lại 50 màn hình.
import 'package:flutter/material.dart';

import '../theme.dart';
import 'common.dart';

typedef ItemTap = void Function(Map<String, dynamic> item)?;

/// Khóa không hiển thị (kỹ thuật, trùng lặp, hoặc màn hình tự xử lý).
const _hidden = {
  'chartLines', 'aria', 'cls', 'dot', 'id', 'idx', 'index', 'seed', 'c', 'prompt', 'toolId', 'iso', 'positionsBySize',
  'tone', 'red', 'bits', 'coins', 'on', 'empty', 'isToday', 'kind', 'prev', 'next', 'prevLabel', 'nextLabel', 'lead',
  'nav', 'zodiac', 'mode', 'ky', 'cg', 'input', 'notes', 'disclaimer', 'emoji', 'canIndex', 'menhIndex', 'thanIndex',
  'starIndex', 'goodAt', 'carefulAt', 'minAnswers', 'answerLabels', 'aiAsk', 'markPct', 'pct', 'width', 'scale',
  'positions', 'picks', 'tuoiOptions', 'purposes', 'rulers', 'presets', 'rulerId', 'cats', 'cat', 'more', 'windows',
  'questions', 'answers', 'win', 'answered', 'questionsCount', 'tuoiChi', 'rel', 'cur', 'yang', 'moving', 'value_',
  'hasPartner', 'hasHour', 'missingHour', 'allowed', 'kimLauOf', 'scope', 'profileYear', 'historyLabel', 'ask',
};

const _titleKeys = ['title', 'name', 'label', 'vi', 'head', 'word', 'th', 'dm', 'year'];
const _textKeys = [
  'text', 'meaning', 'summary', 'desc', 'detail', 'intro', 'body', 'advice', 'effect', 'explain', 'note', 'sub',
  'line1', 'line2', 'answer', 'poem', 'traits', 'personality', 'nature', 'use', 'td', 'brief', 'hint', 'when', 'theme',
];
const _verdictKeys = ['verdict', 'scoreLabel', 'levelLabel', 'verdictLabel', 'toneLabel'];

/// Nhãn tiếng Việt cho khóa hay gặp.
const _labels = <String, String>{
  'overview': 'Tổng quan', 'patterns': 'Cách cục', 'summary': 'Tóm tắt', 'advice': 'Lời khuyên', 'synthesis': 'Tổng hợp',
  'menh': 'Mệnh', 'career': 'Sự nghiệp', 'wealth': 'Tài lộc', 'love': 'Tình duyên', 'family': 'Gia đạo', 'health': 'Sức khỏe',
  'phuc': 'Phúc đức', 'decades': 'Các đại hạn', 'phases': 'Các giai đoạn', 'rows': 'Chi tiết', 'stars': 'Sao',
  'strengths': 'Điểm mạnh', 'cautions': 'Cần lưu ý', 'weaknesses': 'Điểm yếu', 'careers': 'Nghề nghiệp hợp',
  'napAm': 'Nạp âm', 'hanh': 'Ngũ hành', 'hanhSinh': 'Sinh khắc', 'conGiap': 'Con giáp', 'relations': 'Quan hệ',
  'pillars': 'Tứ trụ', 'lifePath': 'Con số chủ đạo', 'birthday': 'Số ngày sinh', 'attitude': 'Số thái độ',
  'grid': 'Biểu đồ ngày sinh', 'arrows': 'Mũi tên', 'digits': 'Ý nghĩa các con số', 'cycles': 'Chu kỳ cá nhân',
  'pinnacles': 'Đỉnh cao cuộc đời', 'challenges': 'Thử thách cuộc đời', 'parts': 'Các phần', 'reading': 'Lời luận',
  'total': 'Tổng', 'totalText': 'Tổng lượng', 'tier': 'Mức', 'table': 'Bảng tứ trụ', 'elements': 'Ngũ hành',
  'thanSat': 'Thần sát', 'dayMaster': 'Nhật chủ', 'strength': 'Vượng suy', 'gods': 'Dụng – Hỷ – Kỵ thần',
  'daiVan': 'Đại vận', 'van': 'Vận năm', 'luuNien': 'Lưu niên', 'today': 'Hôm nay', 'week': 'Tuần này', 'month': 'Tháng này',
  'year': 'Năm', 'dung': 'Dụng thần', 'ky_': 'Kỵ thần', 'dungTip': 'Gợi ý theo dụng thần', 'sao': 'Sao chiếu mệnh',
  'han': 'Hạn', 'tamTai': 'Tam Tai', 'thaiTue': 'Thái Tuế', 'kimLau': 'Kim Lâu', 'hoangOc': 'Hoang Ốc', 'tenYear': '10 năm tới',
  'flags': 'Các năm cần lưu ý', 'pills': 'Điểm chính', 'detail': 'Chi tiết', 'problems': 'Vấn đề', 'borrow': 'Mượn tuổi',
  'months': 'Các tháng', 'years': 'Các năm', 'top': 'Gợi ý tốt nhất', 'best': 'Tốt nhất', 'worst': 'Cần cẩn trọng',
  'list': 'Danh sách', 'father': 'Bố', 'mother': 'Mẹ', 'lines': 'Các hào', 'roles': 'Vai trò', 'chips': 'Điểm chính',
  'criteria': 'Tiêu chí', 'good': 'Năm tốt', 'soul': 'Chỉ số linh hồn', 'expr': 'Chỉ số biểu đạt', 'flamesList': 'FLAMES',
  'aspect': 'Góc chiếu', 'aspectText': 'Góc chiếu', 'elementText': 'Nguyên tố', 'modalityText': 'Tính chất', 'friend': 'Tình bạn',
  'work': 'Công việc', 'overall': 'Tổng thể', 'cards': 'Các lá bài', 'card': 'Lá bài', 'keywords': 'Từ khóa',
  'caution': 'Lưu ý', 'topics': 'Chủ đề', 'lot': 'Quẻ xăm', 'focus': 'Việc bạn hỏi', 'spread': 'Trải bài',
  'main': 'Quẻ chủ', 'nuclear': 'Quẻ hỗ', 'changed': 'Quẻ biến', 'hao': 'Lời hào', 'rule': 'Cách đọc', 'steps': 'Cách lập quẻ',
  'trio': 'Ba quẻ', 'the': 'Thể', 'relation': 'Quan hệ thể – dụng', 'cung': 'Cung', 'compass': 'La bàn 8 hướng',
  'directions': 'Các hướng', 'segments': 'Các cung trên thước', 'ranges': 'Kích thước đẹp gần nhất', 'ruler': 'Thước',
  'report': 'Kết quả', 'words': 'Từng chữ', 'numbers': 'Con số', 'links': 'Liên kết', 'digitList': 'Các chữ số',
  'hanhBars': 'Ngũ hành', 'pairs': 'Cặp số', 'plate': 'Biển số', 'items': 'Kết quả', 'groups': 'Danh mục',
  'birthdays': 'Sinh nhật', 'custom': 'Sự kiện của bạn', 'holidays': 'Ngày lễ', 'tet': 'Tết', 'knowledge': 'Kiến thức',
  'shapes': 'Hình dáng bàn tay', 'mounts': 'Các gò', 'face': 'Trên mặt', 'all': 'Tất cả', 'tips': 'Gợi ý',
  'hours': 'Giờ tốt', 'nen': 'Nên làm', 'kieng': 'Kiêng', 'tranh': 'Nên tránh', 'pros': 'Điểm tốt', 'cons': 'Điểm xấu',
  'aspects': 'Các mặt', 'colors': 'Màu hợp', 'avoidColors': 'Màu nên tránh', 'direction': 'Hướng tốt', 'name': 'Tên',
  'canChi': 'Can chi', 'age': 'Tuổi', 'score': 'Điểm', 'verdict': 'Nhận định', 'offerings': 'Lễ vật', 'when': 'Khi nào',
  'text': 'Nội dung', 'meaning': 'Ý nghĩa', 'banMenh': 'Bản mệnh', 'cuc': 'Cục', 'yearLabel': 'Năm sinh',
  'dateLine': 'Ngày giờ', 'apply': 'Ứng dụng', 'info': 'Thông tin', 'truongSinh': 'Vòng Trường sinh', 'details': 'Chi tiết',
  'nextGood': 'Ngày tốt tháng sau', 'nextBad': 'Ngày cần cẩn trọng', 'insights': 'Nhận xét', 'stats': 'Thống kê',
  'tools': 'Công cụ đã dùng', 'block': 'Luận giải', 'header': 'Tổng quan', 'all_': 'Tất cả', 'yearly': 'Vận năm',
  'monthly': 'Vận tháng', 'scores': 'Điểm', 'luuLoc': 'Lưu Lộc', 'currentDaiHan': 'Đại hạn hiện tại',
  'people': 'Hai người', 'a': 'Người thứ nhất', 'b': 'Người thứ hai', 'family_': 'Gia đình', 'quai': 'Quái',
  'body_': 'Trên cơ thể', 'selected': 'Ngày đã chọn', 'bestSummary': 'Tóm tắt ngày tốt', 'subs': 'Cung phụ',
  'missing': 'Số thiếu', 'expression': 'Số biểu đạt', 'personalityNum': 'Số nhân cách', 'maturity': 'Số trưởng thành',
  'birth': 'Năm sinh', 'result': 'Kết quả', 'colorsSinh': 'Màu tương sinh', 'colorsAvoid': 'Màu nên tránh',
  'directionSinh': 'Hướng tương sinh', 'careersAvoid': 'Nghề nên tránh', 'dungApply': 'Ứng dụng dụng thần',
  'hyApply': 'Ứng dụng hỷ thần', 'kyColors': 'Màu kỵ', 'dieuHauNote': 'Điều hậu', 'sinhRa': 'Được sinh', 'sinhCho': 'Sinh cho',
  'khac': 'Khắc', 'khacMinh': 'Bị khắc', 'role': 'Vai trò', 'conflict': 'Xung đột', 'daiVanCur': 'Đại vận hiện tại',
  'overallVerdict': 'Nhận định chung', 'strengthLevel': 'Mức vượng suy', 'question': 'Câu hỏi', 'focusLabel': 'Chủ đề',
  'suggestions': 'Gợi ý câu hỏi', 'matched': 'Giấc mơ khớp', 'flames': 'FLAMES', 'loves': 'LOVES', 'cancel': 'Chữ trùng',
  'flamesText': 'Kết quả FLAMES', 'tenYearCells': 'Các năm', 'cucTen': 'Cục', 'cucSo': 'Số cục', 'viewYear': 'Năm xem',
  'hostCanChi': 'Tuổi gia chủ', 'hostNapAm': 'Nạp âm gia chủ', 'yearCanChi': 'Can chi năm', 'birthCanChi': 'Tuổi',
  'reasons': 'Lý do', 'issues': 'Vấn đề', 'partner': 'Người ấy', 'pairScore': 'Điểm hợp', 'tetNote': 'Lưu ý Tết',
  'genderLabel': 'Giới tính', 'cungPhiWarn': 'Lưu ý cung phi', 'que': 'Quẻ', 'queMeaning': 'Ý nghĩa quẻ',
  'amDuongNote': 'Âm dương', 'nutNote': 'Số nút', 'menhText': 'Mệnh', 'source': 'Cách lập', 'theSide': 'Bên thể',
  'hoRelations': 'Quan hệ quẻ hỗ', 'bien': 'Quẻ biến', 'thanCu': 'Thân cư', 'borrowed': 'Mượn sao', 'tamPhuong': 'Tam phương',
  'tuanTriet': 'Tuần – Triệt', 'hoa': 'Tứ hóa', 'notableStars': 'Sao đáng chú ý', 'ten': 'Tên', 'cm': 'Kích thước',
  'cmText': 'Kích thước', 'posText': 'Vị trí', 'cycle': 'Chu kỳ', 'lunarYear': 'Năm âm lịch', 'explain': 'Giải thích',
  'profileName': 'Hồ sơ', 'date': 'Ngày', 'drawn': 'Lá bài', 'size': 'Số lá', 'display': 'Hiển thị', 'tail4': '4 số cuối',
  'duong': 'Số dương', 'am': 'Số âm', 'nut': 'Nút', 'queLevel': 'Mức quẻ', 'value': 'Giá trị', 'range': 'Khoảng',
};

String humanize(String key) {
  final l = _labels[key];
  if (l != null) return l;
  final s = key.replaceAllMapped(RegExp(r'([a-z])([A-Z])'), (m) => '${m[1]} ${m[2]!.toLowerCase()}').replaceAll(RegExp(r'[_-]'), ' ');
  return s.isEmpty ? key : s[0].toUpperCase() + s.substring(1);
}

bool _isPrim(dynamic v) => v == null || v is String || v is num || v is bool;
bool _isEmpty(dynamic v) => v == null || (v is String && v.trim().isEmpty) || (v is List && v.isEmpty) || (v is Map && v.isEmpty);
String _fmt(dynamic v) {
  if (v is double) return v == v.roundToDouble() ? v.toInt().toString() : v.toStringAsFixed(1);
  return '$v';
}

class ResultView extends StatelessWidget {
  final dynamic data;
  final ItemTap onItemTap;

  /// Khóa cấp cao nhất màn hình đã tự hiển thị (bỏ qua ở đây).
  final Set<String> skip;
  const ResultView(this.data, {super.key, this.onItemTap, this.skip = const {}});

  @override
  Widget build(BuildContext context) {
    final d = data;
    if (d is! Map) return _Node(value: d, onItemTap: onItemTap);
    final m = Map<String, dynamic>.from(d);
    final notes = m['notes'];
    final disclaimer = m['disclaimer'];

    // Thẻ đầu: tiêu đề, điểm, nhận định, các giá trị đơn lẻ ở cấp cao nhất.
    final head = <Widget>[];
    final title = _firstString(m, _titleKeys);
    if (title != null) head.add(Text(title, style: TextStyle(fontSize: 20, fontWeight: FontWeight.w800, color: context.pal.brand)));
    final score = m['score'];
    final verdict = _firstString(m, _verdictKeys);
    if (score is num) {
      head.add(Padding(padding: const EdgeInsets.only(top: 8), child: ScoreBar(score, label: verdict)));
    } else if (verdict != null) {
      head.add(Padding(padding: const EdgeInsets.only(top: 6), child: Pill(verdict, tone: '${m['tone'] ?? ''}')));
    }

    final sections = <Widget>[];
    final kv = <Widget>[];
    for (final e in m.entries) {
      final k = e.key;
      final v = e.value;
      if (skip.contains(k) || _hidden.contains(k) || _isEmpty(v) || v is bool) continue;
      if (_titleKeys.contains(k) && v == title) continue;
      if (k == 'score' || (_verdictKeys.contains(k) && v == verdict)) continue;
      if (v is String && v.length > 70) {
        sections.add(SectionCard(title: humanize(k), children: [_Para(v)]));
      } else if (_isPrim(v)) {
        kv.add(_KV(humanize(k), _fmt(v)));
      } else {
        final body = _Node(value: v, keyName: k, depth: 1, onItemTap: onItemTap);
        sections.add(SectionCard(title: humanize(k), children: [body]));
      }
    }

    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      if (notes is List && notes.isNotEmpty) ...[
        SectionCard(color: context.pal.hl.withOpacity(.5), children: [for (final n in notes) Text('ⓘ $n', style: const TextStyle(fontSize: 13))]),
        kGap,
      ],
      if (head.isNotEmpty || kv.isNotEmpty) ...[
        SectionCard(children: [...head, if (head.isNotEmpty && kv.isNotEmpty) const SizedBox(height: 10), ...kv]),
        kGap,
      ],
      for (final s in sections) ...[s, kGap],
      if (disclaimer is String && disclaimer.isNotEmpty) MutedText(disclaimer, size: 12, align: TextAlign.center),
    ]);
  }
}

String? _firstString(Map m, List<String> keys) {
  for (final k in keys) {
    final v = m[k];
    if (v is String && v.trim().isNotEmpty) return v;
    if (v is num && k == 'year') return '$v';
  }
  return null;
}

class _Para extends StatelessWidget {
  final String text;
  const _Para(this.text);
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 6),
        child: SelectableText(text, style: TextStyle(fontSize: 14.5, height: 1.5, color: context.pal.ink)),
      );
}

class _KV extends StatelessWidget {
  final String k, v;
  const _KV(this.k, this.v);
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 3),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          SizedBox(width: 120, child: Text(k, style: TextStyle(color: context.pal.ink2, fontSize: 13.5))),
          Expanded(child: Text(v, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600))),
        ]),
      );
}

class _Node extends StatelessWidget {
  final dynamic value;
  final String? keyName;
  final int depth;
  final ItemTap onItemTap;
  const _Node({required this.value, this.keyName, this.depth = 0, this.onItemTap});

  @override
  Widget build(BuildContext context) {
    final v = value;
    if (_isEmpty(v)) return const SizedBox.shrink();
    if (v is String) return _Para(v);
    if (_isPrim(v)) return Text(_fmt(v));
    if (v is List) return _list(context, v);
    if (v is Map) return _map(context, Map<String, dynamic>.from(v));
    return const SizedBox.shrink();
  }

  Widget _list(BuildContext context, List v) {
    final items = v.where((x) => !_isEmpty(x)).toList();
    if (items.every(_isPrim)) {
      final strs = items.map(_fmt).toList();
      if (strs.every((s) => s.length <= 36)) {
        return Wrap(spacing: 6, runSpacing: 6, children: [for (final s in strs) Pill(s)]);
      }
      return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        for (final s in strs)
          Padding(
            padding: const EdgeInsets.only(bottom: 6),
            child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('•  ', style: TextStyle(color: context.pal.gold, fontWeight: FontWeight.w900)),
              Expanded(child: Text(s, style: const TextStyle(fontSize: 14.5, height: 1.45))),
            ]),
          ),
      ]);
    }
    final maps = items.whereType<Map>().map((x) => Map<String, dynamic>.from(x)).toList();
    // Danh sách lựa chọn {id,label} → nhãn.
    if (maps.isNotEmpty && maps.every((m) => m.keys.every((k) => const {'id', 'label', 'value', 'key', 'tone'}.contains(k)))) {
      return Wrap(spacing: 6, runSpacing: 6, children: [for (final m in maps) Pill('${m['label'] ?? m['value']}', tone: m['tone'] as String?)]);
    }
    // Hàng bảng {th, td}.
    if (maps.isNotEmpty && maps.every((m) => m.containsKey('th') && m.containsKey('td'))) {
      return Column(children: [for (final m in maps) _KV('${m['th']}', '${m['td']}')]);
    }
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      for (final m in maps) Padding(padding: const EdgeInsets.only(bottom: 8), child: _Tile(m, depth: depth, onItemTap: onItemTap)),
    ]);
  }

  Widget _map(BuildContext context, Map<String, dynamic> m) => _MapBody(m, depth: depth, onItemTap: onItemTap);
}

/// Một mục trong danh sách: khung viền, tiêu đề + điểm, nội dung.
class _Tile extends StatelessWidget {
  final Map<String, dynamic> m;
  final int depth;
  final ItemTap onItemTap;
  const _Tile(this.m, {required this.depth, this.onItemTap});
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final tone = toneColor(context, '${m['tone'] ?? m['level'] ?? m['cls'] ?? ''}');
    final current = m['isCurrent'] == true || m['isNow'] == true || m['current'] == true || m['cur'] == true;
    final tap = onItemTap;
    final child = Container(
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(
        color: current ? p.hl.withOpacity(.6) : p.surface2.withOpacity(.45),
        borderRadius: BorderRadius.circular(10),
        border: Border(left: BorderSide(color: tone ?? p.line, width: 3)),
      ),
      child: _MapBody(m, depth: depth + 1, onItemTap: onItemTap),
    );
    if (tap == null) return child;
    return InkWell(borderRadius: BorderRadius.circular(10), onTap: () => tap(m), child: child);
  }
}

class _MapBody extends StatelessWidget {
  final Map<String, dynamic> m;
  final int depth;
  final ItemTap onItemTap;
  const _MapBody(this.m, {required this.depth, this.onItemTap});

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final emoji = m['emoji'] ?? m['symbol'];
    final title = _firstString(m, _titleKeys);
    final score = m['score'];
    final verdict = _firstString(m, _verdictKeys);
    final used = <String>{'score', 'symbol'};
    final children = <Widget>[];

    if (title != null || score is num) {
      for (final k in _titleKeys) {
        if (m[k] == title || (k == 'year' && '${m[k]}' == title)) {
          used.add(k);
          break;
        }
      }
      children.add(Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Expanded(
          child: Text(
            '${emoji is String ? '$emoji ' : ''}${title ?? ''}',
            style: TextStyle(fontWeight: FontWeight.w800, fontSize: depth <= 1 ? 15.5 : 14.5, color: p.ink),
          ),
        ),
        if (score is num) ...[const SizedBox(width: 8), ScoreBadge(score, label: verdict != null && verdict.length <= 24 ? verdict : null)],
      ]));
      if (score is num && verdict != null && verdict.length <= 24) used.add(_verdictKeys.firstWhere((k) => m[k] == verdict));
    }

    for (final k in _textKeys) {
      final v = m[k];
      if (v is String && v.trim().isNotEmpty) {
        used.add(k);
        children.add(Padding(padding: const EdgeInsets.only(top: 4), child: _Para(v)));
      }
    }

    final kvs = <Widget>[];
    final nested = <Widget>[];
    for (final e in m.entries) {
      final k = e.key;
      final v = e.value;
      if (used.contains(k) || _hidden.contains(k) || _isEmpty(v) || v is bool) continue;
      if (_verdictKeys.contains(k) && v is String) {
        children.add(Padding(padding: const EdgeInsets.only(top: 4), child: Pill(v, tone: '${m['tone'] ?? ''}')));
        continue;
      }
      if (_isPrim(v)) {
        final s = _fmt(v);
        if (s.length > 70) {
          nested.add(_Para(s));
        } else {
          kvs.add(_KV(humanize(k), s));
        }
      } else if (depth > 5) {
        continue;
      } else {
        nested.add(Padding(
          padding: const EdgeInsets.only(top: 8),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text(humanize(k), style: TextStyle(fontWeight: FontWeight.w700, color: p.gold, fontSize: 13.5)),
            const SizedBox(height: 4),
            _Node(value: v, keyName: k, depth: depth + 1, onItemTap: onItemTap),
          ]),
        ));
      }
    }
    if (kvs.isNotEmpty) children.add(Padding(padding: const EdgeInsets.only(top: 4), child: Column(children: kvs)));
    children.addAll(nested);
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: children);
  }
}
