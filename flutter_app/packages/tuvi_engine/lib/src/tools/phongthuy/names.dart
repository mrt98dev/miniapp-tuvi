// Port của backend/src/tools/phongthuy/names.ts.
// Giải mã tên: ngũ hành từng chữ (bảng Hán-Việt phổ biến, dự phòng theo phụ âm đầu) + thần số học.
// Link: 'sinh' | 'duoc-sinh' | 'binh' | 'khac' | 'bi-khac'.
import '../../engine/constants.dart';
import '../../gen/tools_phongthuy_names.g.dart' as g;
import '../thansohoc/engine.dart';
import 'nfc.dart';
import 'numbers.dart';

String _key(String w) => nfc(w).toLowerCase();

/// NAME_TABLE[khóa NFC chữ thường] = {hanh, meaning}.
final Map<String, Map<String, dynamic>> NAME_TABLE = Map.unmodifiable(g.NAME_TABLE.cast<String, Map<String, dynamic>>());

const List<(String, String)> _INITIAL_HANH = [
  ('ngh', 'Mộc'), ('ng', 'Mộc'), ('nh', 'Hỏa'), ('ch', 'Kim'), ('gh', 'Mộc'), ('gi', 'Kim'), ('kh', 'Mộc'),
  ('ph', 'Thủy'), ('qu', 'Mộc'), ('th', 'Hỏa'), ('tr', 'Hỏa'),
  ('c', 'Mộc'), ('g', 'Mộc'), ('k', 'Mộc'), ('q', 'Mộc'),
  ('d', 'Hỏa'), ('đ', 'Hỏa'), ('l', 'Hỏa'), ('n', 'Hỏa'), ('t', 'Hỏa'),
  ('r', 'Kim'), ('s', 'Kim'), ('x', 'Kim'),
  ('b', 'Thủy'), ('m', 'Thủy'), ('p', 'Thủy'), ('v', 'Thủy'), ('h', 'Thủy'),
];

/// Ngũ hành theo phụ âm đầu (ngũ âm); bắt đầu bằng nguyên âm → Thổ.
String hanhByInitial(String word) {
  final w = _key(word);
  for (final (p, h) in _INITIAL_HANH) {
    if (w.startsWith(p)) return h;
  }
  return 'Thổ';
}

class WordInfo {
  final String word, hanh;
  final String? meaning;

  /// 'han-viet' | 'phu-am'
  final String source;
  const WordInfo(this.word, this.hanh, this.meaning, this.source);
  Map<String, dynamic> toJson() => {'word': word, 'hanh': hanh, 'meaning': meaning, 'source': source};
}

WordInfo wordInfo(String word) {
  final e = NAME_TABLE[_key(word)];
  return e != null
      ? WordInfo(word, e['hanh'] as String, e['meaning'] as String, 'han-viet')
      : WordInfo(word, hanhByInitial(word), null, 'phu-am');
}

String link(String a, String b) {
  if (a == b) return 'binh';
  if (SINH[a] == b) return 'sinh';
  if (SINH[b] == a) return 'duoc-sinh';
  if (KHAC[a] == b) return 'khac';
  return 'bi-khac';
}

final Map<String, String> LINK_LABEL = Map.unmodifiable(g.LINK_LABEL.cast<String, String>());

class NameLink {
  final String from, to, link;
  const NameLink(this.from, this.to, this.link);
  Map<String, dynamic> toJson() => {'from': from, 'to': to, 'link': link};
}

class NameMenh {
  final int year;
  final String name, hanh, rel, label;
  const NameMenh(this.year, this.name, this.hanh, this.rel, this.label);
  Map<String, dynamic> toJson() => {'year': year, 'name': name, 'hanh': hanh, 'rel': rel, 'label': label};
}

class NameReport {
  final String name;
  final List<WordInfo> words;
  final WordInfo main;
  final List<NameLink> links;
  final int expression, soul, personality;
  final NameMenh? menh;
  final num score;
  const NameReport({
    required this.name,
    required this.words,
    required this.main,
    required this.links,
    required this.expression,
    required this.soul,
    required this.personality,
    required this.menh,
    required this.score,
  });
}

final _ws = RegExp(r'\s+');
final _letter = RegExp(r'\p{L}', unicode: true);

List<String> splitName(String name) => nfc(name).trim().split(_ws).where((w) => _letter.hasMatch(w)).toList();

const Map<String, num> _REL_POINTS = {'sinh-menh': 2.5, 'binh-hoa': 1.5, 'menh-khac': 0, 'menh-sinh': -0.5, 'khac-menh': -2};

NameReport? analyzeName(String name, [int? lunarYear]) {
  final ws = splitName(name);
  if (ws.isEmpty) return null;
  final words = ws.map(wordInfo).toList();
  final main = words[words.length - 1];
  final links = [
    for (var i = 0; i < words.length - 1; i++) NameLink(words[i].word, words[i + 1].word, link(words[i].hanh, words[i + 1].hanh)),
  ];
  num score = 5;
  for (final l in links) {
    score += l.link == 'sinh' || l.link == 'duoc-sinh' ? 1.25 : (l.link == 'binh' ? 0.5 : -1.25);
  }
  NameMenh? menh;
  if (lunarYear != null && lunarYear != 0) {
    final m = menhOfYear(lunarYear);
    final rel = relation(main.hanh, m.hanh);
    menh = NameMenh(lunarYear, m.name, m.hanh, rel, REL_LABEL[rel]!);
    score += _REL_POINTS[rel]!;
  }
  final rounded = (score * 10 + 0.5).floor() / 10;
  return NameReport(
    name: ws.join(' '),
    words: words,
    main: main,
    links: links,
    expression: expressionNumber(name),
    soul: soulNumber(name),
    personality: personalityNumber(name),
    menh: menh,
    score: rounded < 1 ? 1 : (rounded > 10 ? 10 : rounded),
  );
}
