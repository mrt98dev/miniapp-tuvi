// Port của backend/src/tools/vanmenh/api.ts: nạp âm, con giáp, ba trụ, thần số học và tổng hợp.
import '../../engine/constants.dart';
import '../types.dart';
import 'data.dart';
import 'engine.dart';

String _chiNames(List<int> xs) => xs.map((c) => CHI[c]).join(', ');

Map<String, dynamic> _run(ToolReq req) {
  final r = luanVanMenh(needInput(req));
  final na = napAmInfo(r.napAm.name);
  final hi = hanhInfo(r.napAm.hanh);
  final gi = conGiapInfo(r.yearChi);
  final lp = numberInfo(r.lifePath)!;
  final bd = numberInfo(r.birthday)!;
  final max = HANH_LIST.map((h) => r.tally[h]!).fold(1, (a, b) => a > b ? a : b);
  return {
    'solar': r.solar.toJson(),
    'yearLabel': 'Năm ${CAN[r.yearCan]} ${CHI[r.yearChi]} (${r.lunarYear} âm lịch)',
    'napAm': {
      'name': r.napAm.name,
      'hanh': r.napAm.hanh,
      'image': na?['image'] ?? '',
      'meaning': na?['meaning'] ?? '',
    },
    'hanh': {
      'traits': hi['traits'],
      'colors': (hi['colors'] as List).join(', '),
      'numbers': (hi['numbers'] as List).join(', '),
      'directions': (hi['directions'] as List).join(', '),
      'careers': hi['careers'],
    },
    'hanhSinh': r.hanhSinh.toJson(),
    'conGiap': {
      'chiName': CHI[r.yearChi],
      'animal': r.conGiap,
      'personality': gi['personality'],
      'strengths': gi['strengths'],
      'weaknesses': gi['weaknesses'],
    },
    'relations': {
      'tamHop': _chiNames(r.relations.tamHop),
      'lucHop': CHI[r.relations.lucHop],
      'xung': CHI[r.relations.xung],
      'tuHanhXung': _chiNames(r.relations.tuHanhXung),
    },
    'pillars': [
      for (final p in r.pillars)
        {'label': p.label, 'canName': CAN[p.can], 'chiName': CHI[p.chi], 'canHanh': p.canHanh, 'chiHanh': p.chiHanh},
    ],
    'bars': [for (final h in HANH_LIST) {'h': h, 'count': r.tally[h], 'width': (r.tally[h]! / max) * 100}],
    'strong': r.strong,
    'missing': r.missing,
    'dayCan': {'name': CAN[r.dayCan], 'info': CAN_INFO[r.dayCan]},
    'lifePath': {'value': r.lifePath, ...lp},
    'birthday': {'value': r.birthday, 'title': bd['title'], 'summary': bd['summary']},
    'synthesis': r.synthesis,
    'notes': r.notes,
  };
}

String _context(Object? res, ToolReq _) {
  final r = res as Map<String, dynamic>;
  final na = r['napAm'] as Map, h = r['hanh'] as Map, hs = r['hanhSinh'] as Map, cg = r['conGiap'] as Map;
  final rel = r['relations'] as Map, dc = r['dayCan'] as Map, lp = r['lifePath'] as Map, bd = r['birthday'] as Map;
  return [
    'Mệnh nạp âm: ${na['name']} (${na['image']}, hành ${na['hanh']}), ${r['yearLabel']}. ${na['meaning']}',
    'Đặc tính hành ${na['hanh']}: ${h['traits']}',
    'Được sinh bởi ${hs['duocSinh']}, sinh ra ${hs['sinhCho']}, bị khắc bởi ${hs['biKhac']}, khắc chế ${hs['khacLai']}. Màu hợp: ${h['colors']}; số hợp: ${h['numbers']}; hướng hợp: ${h['directions']}; nghề: ${(h['careers'] as List).join(', ')}.',
    'Tuổi ${cg['chiName']} (con ${cg['animal']}): ${cg['personality']} Điểm mạnh: ${(cg['strengths'] as List).join(', ')}. Cần lưu ý: ${(cg['weaknesses'] as List).join(', ')}.',
    'Tam hợp ${rel['tamHop']}; lục hợp ${rel['lucHop']}; xung ${rel['xung']}; tứ hành xung ${rel['tuHanhXung']}.',
    'Ba trụ: ${(r['pillars'] as List).map((p) => '${p['label']} ${p['canName']} ${p['chiName']}').join(', ')}. Ngũ hành: ${(r['bars'] as List).map((b) => '${b['h']} ${b['count']}/6').join(', ')}.',
    'Can ngày ${dc['name']}: ${dc['info']}',
    'Số chủ đạo ${lp['value']} (${lp['title']}): ${lp['summary']} Sự nghiệp: ${lp['career']} Tình cảm: ${lp['love']} Thử thách: ${lp['challenge']}',
    'Số ngày sinh ${bd['value']} (${bd['title']}): ${bd['summary']}',
    'Tổng hợp:',
    ...(r['synthesis'] as List).map((s) => '- $s'),
  ].join('\n');
}

final Map<String, ToolHandler> handlers = {
  'luan-van-menh': ToolHandler(_run, context: _context),
};
