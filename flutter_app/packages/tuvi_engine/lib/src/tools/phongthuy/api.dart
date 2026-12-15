// Port của backend/src/tools/phongthuy/api.ts.
// API nhóm Phong thủy: la bàn bát trạch, thước Lỗ Ban, giải mã tên, bói số điện thoại / biển số xe.
// Tone: 'good' | 'mid' | 'bad'.
import '../../engine/birth.dart';
import '../../js.dart';
import '../types.dart';
import '../vanmenh/data.dart' show numberInfo;
import 'battrach.dart';
import 'helpers.dart';
import 'loban.dart';
import 'names.dart';
import 'numbers.dart';

/// Màu điểm tổng (thang 10).
String _scoreTone(num s) => s >= 6.5 ? 'good' : (s >= 5 ? 'mid' : 'bad');

/// Năm sinh âm lịch từ q (nam=…), hợp lệ 1900–2100.
int? _qYear(Q q) => qInt(q, 'nam', 1900, 2100);

/* ---------------- La bàn bát trạch ---------------- */

const Map<String, String> _SHORT = {
  'Bắc': 'B', 'Đông Bắc': 'ĐB', 'Đông': 'Đ', 'Đông Nam': 'ĐN', 'Nam': 'N', 'Tây Nam': 'TN', 'Tây': 'T', 'Tây Bắc': 'TB',
};

Map<String, dynamic> _laBan(ToolReq req) {
  final input = needInput(req);
  final b = resolveBirth(input);
  final c = cungPhi(b.lunar.year, input.gender);
  final yy = jsRem(b.lunar.year, 100);
  final nam = input.gender == 'nam';
  final op = b.lunar.year < 2000 ? (nam ? '10 trừ' : '5 cộng') : (nam ? '9 trừ' : '6 cộng');
  final dirs = directions(c);
  Map<String, dynamic> star(String id) =>
      {'name': STARS[id]!['name'], 'good': STARS[id]!['good'], 'meaning': STARS[id]!['meaning']};
  return {
    'cung': {'name': c.name, 'quai': c.quai, 'group': c.group, 'hanh': c.hanh, 'dir': c.dir, 'kua': c.kua},
    'lunarYear': b.lunar.year,
    'canChiYear': b.canChi.year,
    'explain': '${nam ? 'Nam' : 'Nữ'} sinh năm âm lịch ${b.lunar.year} (${b.canChi.year}). Cách tính: cộng 2 số cuối ($yy) rồi lấy $op '
        'tổng đã rút gọn, được số ${c.kua}${c.kua == 5 ? ' (số 5 ký gửi: ${nam ? 'nam → Khôn' : 'nữ → Cấn'})' : ''}. '
        'Người ${c.group} hợp các hướng ${dirs.take(4).map((x) => x.dir).join(', ')}.',
    // 8 hướng theo thứ tự la bàn (Bắc, Đông Bắc, … — mỗi 45°), dùng cho vòng la bàn.
    'compass': [
      for (final d in DIRS)
        () {
          final id = starAt(c, d);
          return {'dir': d, 'short': _SHORT[d], 'angle': DIR_ANGLE[d], 'best': STARS[id]!['rank'] == 1, ...star(id)};
        }(),
    ],
    // 8 hướng theo thứ tự sao từ tốt nhất đến xấu nhất.
    'directions': [for (final x in dirs) {'dir': x.dir, ...star(x.star)}],
    'advice': [for (final a in advice(c)) a.toJson()],
  };
}

String _laBanContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final cung = r['cung'] as Map;
  return [
    'Cung phi: ${cung['quai']} ${cung['name']} (${cung['group']}), hành ${cung['hanh']}, hướng gốc ${cung['dir']}.',
    r['explain'],
    '8 hướng: ${(r['directions'] as List).map((d) => '${d['dir']} — ${d['name']} (${d['good'] == true ? 'tốt' : 'xấu'})').join('; ')}.',
    'Bố trí nhà theo tuổi:',
    ...(r['advice'] as List).map((a) => '- ${a['item']}: ${a['text']}'),
  ].join('\n');
}

/* ---------------- Thước Lỗ Ban ---------------- */

const List<String> _RULER_IDS = ['52.2', '42.9', '38.8'];
String _fmt(num n) => viNumberExact(n, maxFraction: 1);

/// `toLocaleString('vi-VN', {maximumFractionDigits})` đúng như ICU: làm tròn nửa lên (xa 0) trên biểu diễn thập phân
/// NGẮN NHẤT của số (vd. 21.45 → "21,5", 12.35 → "12,4"); viNumber() của js.dart làm tròn theo giá trị nhị phân
/// đúng (toStringAsFixed) nên lệch ở các ca .x5.
String viNumberExact(num n, {int maxFraction = 0}) {
  if (!n.isFinite) return viNumber(n, maxFraction: maxFraction);
  final neg = n < 0;
  final s = n.abs().toDouble().toString();
  if (s.contains('e')) return viNumber(n, maxFraction: maxFraction);
  final dot = s.indexOf('.');
  var intDigits = dot < 0 ? s : s.substring(0, dot);
  var frac = dot < 0 ? '' : s.substring(dot + 1);
  if (frac.length > maxFraction) {
    final roundUp = frac.codeUnitAt(maxFraction) >= 0x35; // '5'
    final digits = (intDigits + frac.substring(0, maxFraction)).split('').map(int.parse).toList();
    if (roundUp) {
      var i = digits.length - 1;
      while (i >= 0) {
        if (digits[i] == 9) {
          digits[i] = 0;
          i--;
        } else {
          digits[i]++;
          break;
        }
      }
      if (i < 0) digits.insert(0, 1);
    }
    final all = digits.join();
    intDigits = all.substring(0, all.length - maxFraction);
    frac = all.substring(all.length - maxFraction);
  }
  frac = frac.replaceFirst(RegExp(r'0+$'), '');
  final grouped = intDigits.replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => '.');
  final zero = grouped == '0' && frac.isEmpty;
  return '${neg && !zero ? '-' : ''}$grouped${frac.isNotEmpty ? ',$frac' : ''}';
}

Map<String, dynamic> _thuocLoBan(ToolReq req) {
  final t = req.q.get('t');
  final rulerId = _RULER_IDS.contains(t ?? '') ? t! : '52.2';
  final cmStr = req.q.get('cm');
  final raw = jsNumber(cmStr);
  final num v = cmStr != null && cmStr.isNotEmpty && raw.isFinite ? raw : 127;
  final num cm = v > 1000 ? 1000 : (v < 0 ? 0 : v);
  final r = measure(cm, rulerId);
  final ruler = RULERS[rulerId]!;
  final ranges = goodRanges(cm, rulerId, 15);
  final start = r.cycle * ruler.length;
  return {
    'cm': cm,
    'cmText': _fmt(cm),
    'rulerId': rulerId,
    'rulers': [for (final id in _RULER_IDS) {'id': id, 'label': '${id.replaceFirst('.', ',')} cm'}],
    'ruler': {'title': ruler.title, 'use': ruler.use, 'lengthText': fmtNum(ruler.length).replaceFirst('.', ',')},
    'cung': {'name': r.cung.name, 'good': r.cung.good, 'meaning': r.cung.meaning},
    'sub': r.sub,
    'subs': [for (final (i, s) in r.cung.subs.indexed) {'name': s, 'on': i == r.subIndex}],
    'segments': [for (final (i, k) in ruler.cung.indexed) {'name': k.name, 'good': k.good, 'on': i == r.cungIndex}],
    // Vị trí kim trên thước, 0–100.
    'markPct': (r.pos / ruler.length) * 100,
    'scale': [_fmt(start), _fmt(start + ruler.length / 2), _fmt(start + ruler.length)],
    'posText': _fmt(r.pos),
    'cycle': r.cycle + 1,
    'ranges': [
      for (final x in ranges)
        {
          'key': x.from,
          'label': '${_fmt(x.from)}–${_fmt(x.to)} · ${x.cung}',
          'text': '${_fmt(x.from)}–${_fmt(x.to)} cm (${x.cung})',
          'mid': jsRound(((x.from + x.to) / 2) * 10) / 10,
        },
    ],
    'presets': PRESETS,
  };
}

String _thuocLoBanContext(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final ruler = r['ruler'] as Map, cung = r['cung'] as Map;
  return [
    'Kích thước đo: ${r['cmText']} cm, dùng ${ruler['title']} (${ruler['use']}).',
    'Rơi vào cung ${cung['name']} (${cung['good'] == true ? 'tốt' : 'xấu'}), cung nhỏ ${r['sub']}. Ý nghĩa: ${cung['meaning']}',
    'Các khoảng tốt gần đó: ${(r['ranges'] as List).map((x) => x['text']).join('; ')}.',
  ].join('\n');
}

/* ---------------- Giải mã tên ---------------- */

String _linkTone(String l) => l == 'binh' ? 'mid' : (l == 'khac' || l == 'bi-khac' ? 'bad' : 'good');

Map<String, dynamic> _giaiMaTen(ToolReq req) {
  final profileYear = profileLunarYear(req.profile);
  final ten = (req.q.get('ten') ?? '').trim();
  if (ten.isEmpty) return {'profileYear': profileYear, 'report': null};
  if (splitName(ten).isEmpty) throw ToolInputError('Vui lòng nhập họ tên.');
  final r = analyzeName(ten, _qYear(req.q))!;
  Map<String, dynamic> num_(String label, int v) => {'label': label, 'value': v, 'title': numberInfo(v)?['title'] ?? ''};
  final menh = r.menh;
  return {
    'profileYear': profileYear,
    'report': {
      'name': r.name,
      'score': r.score,
      'verdict': verdict(r.score),
      'tone': _scoreTone(r.score),
      'main': {'word': r.main.word, 'hanh': r.main.hanh},
      'menh': menh != null
          ? {
              'year': menh.year,
              'name': menh.name,
              'hanh': menh.hanh,
              'label': menh.label,
              'tone': menh.rel == 'sinh-menh' || menh.rel == 'binh-hoa' ? 'good' : (menh.rel == 'khac-menh' ? 'bad' : ''),
            }
          : null,
      'words': [
        for (final (i, w) in r.words.indexed)
          {
            'word': w.word,
            'hanh': w.hanh,
            'meaning': w.meaning,
            // Quan hệ với chữ đứng trước (chữ đầu: null).
            'link': i > 0 ? {'label': LINK_LABEL[r.links[i - 1].link], 'tone': _linkTone(r.links[i - 1].link)} : null,
          },
      ],
      'links': [for (final l in r.links) {'from': l.from, 'to': l.to, 'label': LINK_LABEL[l.link]}],
      'numbers': [
        num_('Chỉ số biểu đạt', r.expression),
        num_('Chỉ số linh hồn', r.soul),
        num_('Chỉ số nhân cách', r.personality),
      ],
      'expressionSummary': numberInfo(r.expression)?['summary'],
    },
  };
}

String _giaiMaTenContext(Object? res, ToolReq _) {
  final r = (res as Map<String, dynamic>)['report'] as Map<String, dynamic>?;
  if (r == null) return 'Người dùng chưa nhập họ tên.';
  final words = r['words'] as List, links = r['links'] as List, numbers = r['numbers'] as List;
  final menh = r['menh'] as Map?, main = r['main'] as Map;
  final linkText = links.map((l) => '${l['from']} → ${l['to']}: ${l['label']}').join('; ');
  return [
    'Họ tên: ${r['name']}.',
    'Ngũ hành từng chữ: ${words.map((w) => '${w['word']} — ${w['hanh']}${w['meaning'] != null && w['meaning'] != '' ? ' (${w['meaning']})' : ' (theo phụ âm đầu)'}').join('; ')}.',
    'Quan hệ giữa các chữ: ${linkText.isNotEmpty ? linkText : 'tên một chữ'}.',
    'Thần số học của tên: chỉ số biểu đạt ${numbers[0]['value']}, linh hồn ${numbers[1]['value']}, nhân cách ${numbers[2]['value']}.',
    menh != null
        ? 'Năm sinh ${menh['year']}, mệnh ${menh['name']}: tên chính "${main['word']}" hành ${main['hanh']} ${menh['label']}.'
        : 'Chưa có năm sinh.',
    'Điểm tổng hợp: ${fmtNum(r['score'] as num)}/10 (${r['verdict']}).',
  ].join('\n');
}

/* ---------------- Bói số ---------------- */

const List<String> _HANH_ORDER = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'];
String _levelTone(String l) => l == 'hung' ? 'bad' : (l == 'ban' ? 'mid' : 'good');

Map<String, dynamic> _numberView(NumberReport r) {
  final n = r.digits.isEmpty ? 1 : r.digits.length;
  return {
    'digits': r.digits,
    'tail4': r.digits.length > 4 ? r.digits.substring(r.digits.length - 4) : r.digits,
    'score': r.score,
    'verdict': verdict(r.score),
    'tone': _scoreTone(r.score),
    'parts': [for (final p in r.parts) {...p.toJson(), 'pct': (p.value / p.max) * 100}],
    'que': r.que,
    'queLevel': LEVEL_LABEL[r.queInfo.level],
    'queTone': _levelTone(r.queInfo.level),
    'queMeaning': r.queInfo.meaning,
    'digitList': [for (final d in r.digits.split('')) {'d': d, 'hanh': DIGIT_HANH[int.parse(d)]}],
    'hanhBars': [for (final h in _HANH_ORDER) {'hanh': h, 'count': r.hanhCount[h], 'pct': (r.hanhCount[h]! / n) * 100}],
    'duong': r.duong,
    'am': r.am,
    'amDuongNote': (r.duong - r.am).abs() <= 2
        ? 'Âm dương cân bằng — tốt.'
        : (r.duong > r.am ? 'Thiên về dương: năng động nhưng dễ nóng vội.' : 'Thiên về âm: ổn định nhưng thiếu bứt phá.'),
    'nut': r.nut,
    'nutNote': r.nut >= 9 ? ' — nút cao, được ưa chuộng.' : (r.nut <= 3 ? ' — nút thấp.' : '.'),
    'patterns': r.patterns,
    'pairs': [for (final p in r.pairs) p.toJson()],
    'menh': r.menh != null ? {'year': r.menh!.year, 'name': r.menh!.name, 'hanh': r.menh!.hanh} : null,
  };
}

final _phoneDisplay = RegExp(r'(\d{4})(\d{3})(\d+)');

Map<String, dynamic> _boiSo(String mode, ToolReq req) {
  final profileYear = profileLunarYear(req.profile);
  final value = (req.q.get(mode == 'phone' ? 'so' : 'bien') ?? '').trim();
  if (value.isEmpty) return {'profileYear': profileYear, 'value': value, 'report': null};
  final nam = _qYear(req.q);
  if (mode == 'phone') {
    final digits = normalizePhone(value);
    if (digits == null) throw ToolInputError('Số điện thoại không hợp lệ (cần 9–11 chữ số).');
    final v = _numberView(analyzeNumber(digits, nam));
    return {
      'profileYear': profileYear,
      'value': value,
      'report': {
        ...v,
        'display': (v['digits'] as String).replaceFirstMapped(_phoneDisplay, (m) => '${m[1]} ${m[2]} ${m[3]}'),
        'plate': null,
      },
    };
  }
  final plate = parsePlate(value);
  if (plate == null) throw ToolInputError('Không đọc được biển số. Ví dụ đúng: 30A-123.45 hoặc 29B1-234.56.');
  final v = _numberView(analyzeNumber(plate.number, nam));
  return {
    'profileYear': profileYear,
    'value': value,
    'report': {
      ...v,
      'display': value.toUpperCase(),
      'plate': plate.province != null && plate.province!.isNotEmpty
          ? {'province': plate.province, 'code': plate.code ?? '', 'series': plate.series ?? ''}
          : null,
    },
  };
}

String _boiSoContext(String mode, Object? res) {
  final r = res as Map<String, dynamic>;
  final x = r['report'] as Map<String, dynamic>?;
  if (x == null) return 'Người dùng chưa nhập số.';
  final plate = x['plate'] as Map?, menh = x['menh'] as Map?;
  final pairs = x['pairs'] as List, patterns = x['patterns'] as List;
  return [
    '${mode == 'phone' ? 'Số điện thoại' : 'Biển số xe'}: ${r['value']}${plate != null ? ' (đăng ký tại ${plate['province']}, sê-ri ${plate['series']})' : ''}.',
    'Dãy số xét: ${x['digits']}. Quẻ 80 số (4 số cuối chia 80 lấy dư): số ${x['que']} — ${x['queLevel']}: ${x['queMeaning']}',
    'Nút: ${x['nut']} nút. Âm dương: ${x['duong']} số lẻ, ${x['am']} số chẵn.',
    'Ngũ hành các số: ${(x['hanhBars'] as List).map((h) => '${h['hanh']} ${h['count']}').join(', ')}.',
    pairs.isNotEmpty ? 'Cặp số dân gian: ${pairs.map((p) => '${p['text']} (${p['meaning']})').join(', ')}.' : '',
    patterns.isNotEmpty ? 'Kiểu số: ${patterns.join(', ')}.' : '',
    menh != null
        ? 'Chủ sở hữu sinh năm âm lịch ${menh['year']}, mệnh ${menh['name']} (${menh['hanh']}).'
        : 'Chưa có năm sinh chủ sở hữu.',
    'Điểm thành phần: ${(x['parts'] as List).map((p) => '${p['label']} ${fmtNum(p['value'] as num)}/${p['max']} (${p['note']})').join('; ')}.',
    'Tổng điểm ${fmtNum(x['score'] as num)}/10 — ${x['verdict']}.',
  ].where((s) => s.isNotEmpty).join('\n');
}

final Map<String, ToolHandler> handlers = {
  'la-ban': ToolHandler(_laBan, context: _laBanContext),
  'thuoc-lo-ban': ToolHandler(_thuocLoBan, context: _thuocLoBanContext),
  'giai-ma-ten': ToolHandler(_giaiMaTen, context: _giaiMaTenContext),
  'boi-so-dien-thoai': ToolHandler((req) => _boiSo('phone', req), context: (r, _) => _boiSoContext('phone', r)),
  'boi-bien-so-xe': ToolHandler((req) => _boiSo('plate', req), context: (r, _) => _boiSoContext('plate', r)),
};
