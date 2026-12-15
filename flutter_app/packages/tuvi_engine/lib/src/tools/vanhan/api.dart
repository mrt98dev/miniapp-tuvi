// Port của backend/src/tools/vanhan/api.ts: sao chiếu mệnh, bát hạn, Tam Tai, Thái Tuế, Kim Lâu, Hoang Ốc.
import '../../engine/birth.dart';
import '../../engine/chart.dart' show currentLunarYear;
import '../../engine/constants.dart';
import '../../js.dart';
import '../types.dart';
import 'engine.dart';

// VanHanMode: 'tong-hop' | 'tam-tai' | 'thai-tue' | 'kim-lau' | 'hoang-oc'.

String _tone(Object? l) => l == 'tot' ? 'good' : (l == 'xau' ? 'bad' : 'mid');
String _cap(String s) => s[0].toUpperCase() + s.substring(1);
String _withCanChi(List<int> ys) => ys.map((y) => '$y (${canChiOfYear(y)})').join(', ');

const _groups = ['Thân – Tý – Thìn', 'Tỵ – Dậu – Sửu', 'Dần – Ngọ – Tuất', 'Hợi – Mão – Mùi'];
String _groupName(int chi) {
  if ([8, 0, 4].contains(chi)) return _groups[0];
  if ([5, 9, 1].contains(chi)) return _groups[1];
  if ([2, 6, 10].contains(chi)) return _groups[2];
  return _groups[3];
}

Map<String, dynamic> _saoCard(YearReport r) {
  final s = r.sao;
  return {
    'name': s['name'], 'tone': _tone(s['level']), 'label': s['label'], 'effect': s['effect'],
    'advice': s['advice'], 'watchNote': s['watchNote'], 'cung': s['cung'],
  };
}

Map<String, dynamic>? _hanCard(YearReport r) {
  final h = r.han;
  return h != null
      ? {'name': h['name'], 'tone': _tone(h['level']), 'label': h['label'], 'effect': h['effect'], 'advice': h['advice']}
      : null;
}

Map<String, dynamic> _tamTaiCard(YearReport r) {
  final t = r.tamTai;
  final bc = chiOfYear(r.birthYear);
  final periods = [t.currentStart ?? t.nextStart];
  if (t.currentStart != null) periods.add(t.nextStart);
  while (periods.length < 3) {
    periods.add(periods.last + 12);
  }
  return {
    'pham': t.pos != null,
    'posLabel': t.posLabel,
    'text': 'Tuổi ${CHI[bc]} thuộc nhóm tam hợp ${_groupName(bc)}, gặp Tam Tai vào ba năm liên tiếp ${t.chis.map((c) => CHI[c]).join(', ')}.' +
        (t.pos != null
            ? ' Năm ${r.viewYear} (${r.canChi}) là ${t.posLabel} của đợt ${t.currentStart}–${(t.currentStart ?? 0) + 2}.'
            : ' Năm ${r.viewYear} không nằm trong Tam Tai; đợt tới bắt đầu năm ${t.nextStart} (${canChiOfYear(t.nextStart)}).'),
    'periods': [
      for (final p in periods) '$p–${p + 2}: ${canChiOfYear(p)}, ${canChiOfYear(p + 1)}, ${canChiOfYear(p + 2)}',
    ],
  };
}

Map<String, dynamic> _thaiTueCard(YearReport r) => {
      'kinds': r.thaiTue.kinds,
      'text': 'Tuổi ${CHI[chiOfYear(r.birthYear)]} trong năm ${CHI[chiOfYear(r.viewYear)]}: ${r.thaiTue.text}',
    };

Map<String, dynamic> _kimLauCard(YearReport r) => {
      'pham': r.kimLau.pham,
      'kind': r.kimLau.kind,
      'text': r.kimLau.text,
      'free': _withCanChi(yearsWithoutKimLau(r.birthYear, r.viewYear, 6)),
    };

Map<String, dynamic> _hoangOcCard(YearReport r) {
  final ho = r.hoangOc;
  final good = goodBuildYears(r.birthYear, r.viewYear, 5);
  return {
    'name': ho?.name,
    'good': ho?.good ?? false,
    'index': ho?.index,
    'text': ho != null ? 'Tuổi mụ ${r.age} rơi vào cung ${ho.text}' : 'Phép Hoang Ốc tính từ 10 tuổi trở lên.',
    'cells': [for (final (i, n) in HOANG_OC.indexed) {'name': n, 'good': i == 0 || i == 1 || i == 3}],
    'goodYears': good.isNotEmpty ? _withCanChi(good) : 'chưa tìm thấy trong các năm tới',
  };
}

List<Map<String, dynamic>> _summaryPills(YearReport r) {
  final out = <Map<String, dynamic>>[
    {'label': 'Sao ${r.sao['name']}', 'tone': _tone(r.sao['level'])},
  ];
  if (r.han != null) out.add({'label': 'Hạn ${r.han!['name']}', 'tone': _tone(r.han!['level'])});
  out.add({
    'label': r.tamTai.pos != null ? 'Tam Tai (${r.tamTai.posLabel})' : 'Không Tam Tai',
    'tone': r.tamTai.pos != null ? 'bad' : 'good',
  });
  out.add({
    'label': r.thaiTue.kinds.isNotEmpty ? '${r.thaiTue.kinds.map(_cap).join(', ')} Thái Tuế' : 'Không phạm Thái Tuế',
    'tone': _tone(r.thaiTue.level),
  });
  out.add({'label': r.kimLau.pham ? r.kimLau.kind : 'Không Kim Lâu', 'tone': r.kimLau.pham ? 'bad' : 'good'});
  if (r.hoangOc != null) out.add({'label': r.hoangOc!.name, 'tone': r.hoangOc!.good ? 'good' : 'bad'});
  return out;
}

/// Bảng 10 năm: mỗi ô đã có chữ và lớp CSS.
List<Map<String, dynamic>> _tenYear(YearReport r) => [
      for (final x in multiYear(r.birthYear, r.gender, r.viewYear, 10))
        {
          'year': x.viewYear,
          'canChi': x.canChi,
          'age': x.age,
          'cur': x.viewYear == r.viewYear,
          'cells': [
            {'text': x.sao['name'], 'cls': 'lv-${x.sao['level']}'},
            {'text': x.han?['name'] ?? '—', 'cls': x.han != null ? 'lv-${x.han!['level']}' : ''},
            {'text': x.tamTai.pos != null ? x.tamTai.posLabel : '—', 'cls': x.tamTai.pos != null ? 'lv-xau' : ''},
            {'text': x.thaiTue.kinds.isNotEmpty ? x.thaiTue.kinds.join(', ') : '—', 'cls': x.thaiTue.kinds.isNotEmpty ? 'lv-xau' : ''},
            {
              'text': x.kimLau.pham ? (x.kimLau.kind ?? '').replaceFirst('Kim Lâu ', '') : '—',
              'cls': x.kimLau.pham ? 'lv-xau' : '',
            },
            {'text': x.hoangOc?.name ?? '—', 'cls': x.hoangOc != null ? (x.hoangOc!.good ? 'lv-tot' : 'lv-xau') : ''},
          ],
        },
    ];

/// Các năm tới theo một loại hạn.
List<Map<String, dynamic>> _yearFlags(YearReport r, String kind) {
  final n = kind == 'thai-tue' || kind == 'tam-tai' ? 12 : 10;
  final bc = chiOfYear(r.birthYear);
  return [
    for (var i = 0; i < n; i++)
      () {
        final y = r.viewYear + i;
        var bad = false;
        var text = '—';
        if (kind == 'tam-tai') {
          final t = tamTai(bc, y);
          bad = t.pos != null;
          text = t.posLabel ?? 'Không';
        } else if (kind == 'thai-tue') {
          final t = thaiTue(bc, chiOfYear(y));
          bad = t.kinds.isNotEmpty;
          text = t.kinds.isNotEmpty ? t.kinds.join(', ') : 'Không';
        } else {
          final x = yearReport(r.birthYear, r.gender, y);
          if (kind == 'kim-lau') {
            bad = x.kimLau.pham;
            text = x.kimLau.kind ?? 'Không';
          } else {
            bad = x.hoangOc != null && !x.hoangOc!.good;
            text = x.hoangOc?.name ?? 'Chưa xét';
          }
        }
        return {'year': y, 'canChi': canChiOfYear(y), 'age': y - r.birthYear + 1, 'bad': bad, 'text': text, 'cur': y == r.viewYear};
      }(),
  ];
}

Map<String, dynamic> _run(String mode, ToolReq req) {
  final input = needInput(req);
  ResolvedBirth rb;
  try {
    rb = resolveBirth(input);
  } on JsError catch (e) {
    throw ToolInputError(e.message);
  }
  final birthYear = rb.lunar.year;
  final viewYear = input.viewYear ?? currentLunarYear();
  if (viewYear - birthYear + 1 < 1) throw ToolInputError('Năm xem phải từ năm sinh trở đi.');
  final r = yearReport(birthYear, input.gender, viewYear);
  return {
    'mode': mode,
    'viewYear': viewYear,
    'birthYear': birthYear,
    'age': r.age,
    'canChi': r.canChi,
    'birthCanChi': r.birthCanChi,
    'genderLabel': input.gender == 'nam' ? 'Nam' : 'Nữ',
    'conGiap': CON_GIAP[chiOfYear(birthYear)],
    // Ghi chú khi sinh trước Tết (năm dương khác năm âm).
    'tetNote': rb.solar.year != birthYear
        ? 'Bạn sinh trước Tết Nguyên Đán năm ${rb.solar.year} nên tính theo năm âm lịch $birthYear.'
        : null,
    'score': r.score,
    'verdict': r.verdict,
    'pills': _summaryPills(r),
    'sao': _saoCard(r),
    'han': _hanCard(r),
    'tamTai': _tamTaiCard(r),
    'thaiTue': _thaiTueCard(r),
    'kimLau': _kimLauCard(r),
    'hoangOc': _hoangOcCard(r),
    'tenYear': mode == 'tong-hop' ? _tenYear(r) : null,
    'flags': mode == 'tong-hop' ? null : _yearFlags(r, mode),
  };
}

String _context(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final sao = r['sao'] as Map, han = r['han'] as Map?, ho = r['hoangOc'] as Map, kl = r['kimLau'] as Map;
  final tenYear = r['tenYear'] as List?, flags = r['flags'] as List?;
  final lines = [
    'Tuổi ${r['birthCanChi']} (năm sinh âm lịch ${r['birthYear']}, tuổi ${r['conGiap']}), ${r['genderLabel']} mạng. Năm xem ${r['canChi']} (${r['viewYear']}), tuổi mụ ${r['age']}.',
    (r['tetNote'] as String?) ?? '',
    'Điểm năm: ${r['score']}/100. ${r['verdict']}',
    'Tóm tắt: ${(r['pills'] as List).map((p) => p['label']).join(', ')}.',
    'Sao chiếu mệnh ${sao['name']} (${sao['label']}): ${sao['effect']} Lời khuyên: ${sao['advice']} Lưu ý ${sao['watchNote']}.',
    han != null
        ? 'Hạn ${han['name']} (${han['label']}): ${han['effect']} Lời khuyên: ${han['advice']}'
        : 'Chưa xét bát hạn (dưới 11 tuổi mụ).',
    'Tam Tai: ${(r['tamTai'] as Map)['text']}',
    'Thái Tuế: ${(r['thaiTue'] as Map)['text']}',
    'Kim Lâu: ${kl['text']} Các năm không phạm: ${kl['free']}.',
    'Hoang Ốc: ${ho['text']}. Năm tốt làm nhà: ${ho['goodYears']}.',
    tenYear != null
        ? 'Vận hạn 10 năm:\n${tenYear.map((x) => '- ${x['year']} (${x['canChi']}, ${x['age']} tuổi): ${(x['cells'] as List).map((c) => c['text']).join(' | ')}').join('\n')}'
        : '',
    flags != null
        ? 'Các năm tới:\n${flags.map((x) => '- ${x['year']} (${x['canChi']}, ${x['age']} tuổi): ${x['text']}').join('\n')}'
        : '',
  ];
  return lines.where((l) => l.isNotEmpty).join('\n');
}

ToolHandler _make(String mode) => ToolHandler((req) => _run(mode, req), context: _context);

final Map<String, ToolHandler> handlers = {
  'xem-van-han-nam': _make('tong-hop'),
  'han-tam-tai': _make('tam-tai'),
  'han-thai-tue': _make('thai-tue'),
  'han-kim-lau': _make('kim-lau'),
  'han-hoang-oc': _make('hoang-oc'),
};
