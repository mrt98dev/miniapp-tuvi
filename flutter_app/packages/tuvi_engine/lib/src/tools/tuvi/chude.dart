// Port của backend/src/tools/tuvi/chude.ts — xem tử vi theo chủ đề (cung Mệnh, Phu Thê, đại vận, tình duyên…).
import '../../data/interpret.dart';
import '../../engine/analysis.dart';
import '../../engine/birth.dart';
import '../../engine/chart.dart';
import '../../engine/constants.dart';
import '../../gen/tools_tuvi_chude.g.dart' as g;
import '../../js.dart';
import 'common.dart';

/// Các chủ đề (cùng thứ tự như TS).
final List<String> CHU_DE_TOPICS = List.unmodifiable(g.CHU_DE_TOPICS.cast<String>());

const Map<String, String> _PALACE_TOPIC = {
  'cung-menh': 'Mệnh', 'cung-phu-the': 'Phu Thê', 'cung-tai-bach': 'Tài Bạch', 'cung-quan-loc': 'Quan Lộc',
  'cung-dien-trach': 'Điền Trạch', 'cung-tu-tuc': 'Tử Tức', 'cung-phuc-duc': 'Phúc Đức',
};

List<int> _tp4(int i) => [i, mod12(i + 4), mod12(i + 8), mod12(i + 6)];
String _rangeText(List<DecadeScore> d) => d.map((x) => '${x.decade.daiHan.from}–${x.decade.daiHan.to} tuổi').join(', ');

List<DecadeScore> _top3(List<DecadeScore> decades) => stableSort(
      stableSort(decades, (DecadeScore a, DecadeScore b) => b.score - a.score).take(3),
      (DecadeScore a, DecadeScore b) => a.decade.daiHan.from - b.decade.daiHan.from,
    );

Map<String, dynamic> _palaceTopic(Chart chart, String name) {
  final r = readByName(chart, name);
  final decades = decadesFor(chart, name);
  final best = stableSort(decades, (DecadeScore a, DecadeScore b) => b.score - a.score)[0];
  final worst = stableSort(decades, (DecadeScore a, DecadeScore b) => a.score - b.score)[0];
  final p = r.palace;
  final dh = decadeHoa(chart, p);
  final menh = palaceByName(chart, 'Mệnh');
  return {
    'kind': 'palace',
    'name': name,
    'block': palaceBlock(r),
    'menhExtra': name == 'Mệnh'
        ? {
            'keywords': [
              for (final s in mainOf(chart, menh)) ...((mainStarInfo(s.name)?['keywords'] as List?)?.cast<String>() ?? const <String>[]),
            ],
            'banMenh': chart.banMenh.name,
            'cuc': chart.cuc.ten,
            'menhChu': chart.menhChu,
            'thanChu': chart.thanChu,
            'thanCu': chart.thanCu,
          }
        : null,
    'from': p.daiHan.from,
    'to': p.daiHan.to,
    'ask': palaceAsk(name),
    'can': p.can,
    'loc': {'star': dh['Hóa Lộc']!.star, 'palace': dh['Hóa Lộc']!.palace.name},
    'ky': {'star': dh['Hóa Kỵ']!.star, 'palace': dh['Hóa Kỵ']!.palace.name},
    'best': {'from': best.decade.daiHan.from, 'to': best.decade.daiHan.to},
    'worst': {'from': worst.decade.daiHan.from, 'to': worst.decade.daiHan.to},
    'decades': decadeRows(chart, name),
  };
}

Map<String, dynamic> _thanTopic(Chart chart) {
  final p = chart.palaces[chart.thanIndex];
  final r = readPalace(chart, p);
  final tc = chart.thanChu;
  final ms = mainStarInfo(tc);
  return {
    'kind': 'than',
    'name': p.name,
    'chi': p.chi,
    'thanMeaning': palaceInfo('Thân')?['meaning'] ?? '',
    'palaceMeaning': palaceInfo(p.name)?['meaning'] ?? '',
    'thanChu': tc,
    'thanChuText': ms != null ? ' — ${ms['nature']}' : (auxMeaning(tc).isNotEmpty ? ' — ${auxMeaning(tc)}' : ''),
    'block': palaceBlock(r, 'Cung ${p.name} (nơi Thân cư)'),
  };
}

Map<String, dynamic> _daiVanBlock(Chart chart, Palace p, String label) {
  final sc = palaceScore(chart, p.index);
  final dh = decadeHoa(chart, p);
  return {
    'label': label,
    'from': p.daiHan.from,
    'to': p.daiHan.to,
    'score': sc,
    'verdict': verdictOf(sc),
    'name': p.name,
    'can': p.can,
    'chi': p.chi,
    'starLine': starLine(p),
    'ask': palaceAsk(p.name),
    'stars': mainOf(chart, p).map((s) => {'name': s.name, 'label': brightnessLabel(s.brightness), 'text': natureOf(s.name)}).toList(),
    'hoa': const ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ']
        .map((h) => {
              'h': h,
              'star': dh[h]!.star,
              'palace': dh[h]!.palace.name,
              'text': sihuaInPalace(h, dh[h]!.palace.name) ?? '',
            })
        .toList(),
  };
}

Map<String, dynamic> _daiVanTopic(TuViData data) {
  final chart = data.chart, reading = data.reading;
  final v = chart.view;
  final cur = v.daiHanIndex != null ? chart.palaces[v.daiHanIndex!] : null;
  final sorted = stableSort<Palace>(chart.palaces, (a, b) => a.daiHan.from - b.daiHan.from);
  Palace? next;
  if (cur != null) {
    final i = sorted.indexWhere((p) => p.index == cur.index) + 1;
    next = i < sorted.length ? sorted[i] : null;
  } else {
    next = sorted.isNotEmpty ? sorted[0] : null;
  }
  return {
    'kind': 'dai-van',
    'viewYear': v.year,
    'cucSo': chart.cuc.so,
    'cur': cur != null ? _daiVanBlock(chart, cur, 'Đại vận hiện tại') : null,
    'next': next != null ? _daiVanBlock(chart, next, cur != null ? 'Đại vận kế tiếp' : 'Đại vận đầu tiên') : null,
    'all': reading.daiHan
        .map((d) => {
              'index': d.palace.index,
              'from': d.palace.daiHan.from,
              'to': d.palace.daiHan.to,
              'name': d.palace.name,
              'starLine': starLine(d.palace),
              'isCurrent': d.isCurrent,
              'score': d.score,
              'verdict': d.verdict,
            })
        .toList(),
  };
}

Map<String, dynamic> _tieuVanTopic(TuViData data) {
  final chart = data.chart, reading = data.reading;
  final th = chart.palaces[chart.view.tieuHanIndex];
  return {
    'kind': 'tieu-van',
    'year': chart.view.year,
    'canChi': chart.view.canChi,
    'age': chart.view.age,
    'yearly': reading.yearly,
    'block': palaceBlock(readPalace(chart, th), 'Cung tiểu hạn: ${th.name}'),
    'monthly': reading.monthly,
  };
}

Map<String, dynamic> _taiVanTopic(Chart chart) {
  final tai = readByName(chart, 'Tài Bạch');
  final phuc = readByName(chart, 'Phúc Đức');
  final dien = readByName(chart, 'Điền Trạch');
  final avg = jsRound((tai.score * 2 + phuc.score + dien.score) / 4);
  final top = _top3(decadesFor(chart, 'Tài Bạch'));
  final v = chart.view;
  return {
    'kind': 'tai-van',
    'avg': avg,
    'verdict': verdictOf(avg),
    'scores': {'tai': tai.score, 'phuc': phuc.score, 'dien': dien.score},
    'stars': starTexts(tai.palace.chinhTinh, 'Tài Bạch'),
    'borrowed': tai.borrowed ? tai.mainStars.join(', ') : null,
    'top': _rangeText(top),
    'viewYear': v.year,
    'luuLoc': chart.palaces[v.luuHoa['Hóa Lộc']!.index].name,
    'where': starsWhere(chart, const ['Lộc Tồn', 'Hóa Lộc', 'Vũ Khúc', 'Thiên Phủ', 'Thiên Mã', 'Địa Không', 'Địa Kiếp', 'Đại Hao', 'Tiểu Hao'],
        'Các sao tài lộc trên lá số'),
    'block': palaceBlock(tai),
    'decades': decadeRows(chart, 'Tài Bạch'),
  };
}

String _orCungDoi(List<String> xs) {
  final s = xs.join(', ');
  return s.isNotEmpty ? s : 'cung đối';
}

Map<String, dynamic> _tinhDuyenTopic(Chart chart) {
  final pt = readByName(chart, 'Phu Thê');
  final years = loveYears(chart);
  final upcoming = years.where((y) => y.year >= chart.view.year).take(6).toList();
  final menhTP = _tp4(chart.menhIndex);
  final daoNearMenh =
      const ['Đào Hoa', 'Hồng Loan', 'Thiên Hỷ', 'Thiên Riêu'].where((n) => menhTP.contains(chart.starIndex[n])).toList();
  final p = pt.palace;
  return {
    'kind': 'tinh-duyen',
    'stars': starTexts(p.chinhTinh, 'Phu Thê'),
    'borrowed': pt.borrowed ? _orCungDoi(pt.mainStars) : null,
    'daoText': daoNearMenh.isNotEmpty
        ? 'Các sao đào hoa ${daoNearMenh.join(', ')} chiếu về Mệnh: bạn có duyên, dễ được để ý; nên chọn lọc mối quan hệ để tránh rối ren.'
        : 'Sao đào hoa không tụ quanh Mệnh: tình cảm thường đến từ sự quen biết lâu dài hơn là tiếng sét ái tình.',
    'tuanTriet': p.tuan || p.triet ? (p.tuan && p.triet ? 'Tuần và Triệt' : (p.tuan ? 'Tuần' : 'Triệt')) : null,
    'noUpcoming': upcoming.isEmpty,
    'years': upcoming.isNotEmpty ? upcoming : years.sublist(years.length > 4 ? years.length - 4 : 0),
    'block': palaceBlock(pt),
    'where': starsWhere(chart, const ['Đào Hoa', 'Hồng Loan', 'Thiên Hỷ', 'Thiên Riêu', 'Cô Thần', 'Quả Tú'], 'Sao tình cảm trên lá số'),
  };
}

Map<String, dynamic> _congDanhTopic(Chart chart) {
  final ql = readByName(chart, 'Quan Lộc');
  final top = _top3(decadesFor(chart, 'Quan Lộc'));
  final menhTP = _tp4(chart.menhIndex);
  final study = const ['Văn Xương', 'Văn Khúc', 'Hóa Khoa', 'Thiên Khôi', 'Thiên Việt', 'Tam Thai', 'Bát Tọa', 'Quốc Ấn']
      .where((n) => menhTP.contains(chart.starIndex[n]))
      .toList();
  return {
    'kind': 'cong-danh',
    'stars': starTexts(ql.palace.chinhTinh, 'Quan Lộc'),
    'borrowed': ql.borrowed ? _orCungDoi(ql.mainStars) : null,
    'studyText': study.isNotEmpty
        ? 'Tam phương Mệnh có ${study.join(', ')} — thuận lợi cho học hành, thi cử, bằng cấp và được cấp trên trọng dụng.'
        : 'Tam phương Mệnh ít văn tinh, quý tinh: thành công nhờ kinh nghiệm thực tế và sự bền bỉ nhiều hơn là bằng cấp.',
    'top': _rangeText(top),
    'block': palaceBlock(ql),
    'decades': decadeRows(chart, 'Quan Lộc'),
    'where': starsWhere(
        chart,
        const ['Văn Xương', 'Văn Khúc', 'Hóa Khoa', 'Hóa Quyền', 'Thiên Khôi', 'Thiên Việt', 'Tả Phù', 'Hữu Bật', 'Quốc Ấn'],
        'Văn tinh, quý tinh trên lá số'),
  };
}

Map<String, dynamic> _giaDaoTopic(Chart chart) {
  final rs = const ['Phụ Mẫu', 'Huynh Đệ', 'Phu Thê', 'Tử Tức', 'Điền Trạch'].map((n) => readByName(chart, n)).toList();
  return {
    'kind': 'gia-dao',
    'rows': rs.map((r) => {'name': r.palace.name, 'starLine': starLine(r.palace), 'score': r.score, 'verdict': r.verdict}).toList(),
    'blocks': rs.map((r) => palaceBlock(r)).toList(),
  };
}

Map<String, dynamic> _sucKhoeTopic(Chart chart) {
  final ta = readByName(chart, 'Tật Ách');
  final menh = palaceByName(chart, 'Mệnh');
  final sat = [
    for (final p in [menh, ta.palace])
      for (final s in p.hungTinh)
        if (LUC_SAT.contains(s.name)) '${s.name} (cung ${p.name})',
  ];
  final years = <Map<String, dynamic>>[];
  for (var age = chart.view.age > 1 ? chart.view.age : 1; age < chart.view.age + 10; age++) {
    final y = chart.lunar.year + age - 1;
    final th = tieuHanPalaceOf(chart, y);
    final bad = const ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Bệnh Phù', 'Thiên Hình'].where((n) => hasStar(th, n)).toList();
    if (th.name == 'Tật Ách' || bad.length >= 2) {
      years.add({
        'year': y,
        'canChi': canChiOfYear(y),
        'age': age,
        'why': th.name == 'Tật Ách' ? 'tiểu hạn vào cung Tật Ách' : 'tiểu hạn gặp ${bad.join(', ')}',
      });
    }
  }
  return {
    'kind': 'suc-khoe',
    'stars': starTexts(mainOf(chart, ta.palace), 'Tật Ách'),
    'satText': sat.isNotEmpty
        ? 'Sát tinh ở Mệnh/Tật Ách: ${sat.join(', ')} — nên chú ý an toàn khi lao động, đi lại và tránh làm việc quá sức.'
        : 'Mệnh và Tật Ách không có lục sát tinh: thể trạng nền tương đối ổn, giữ thói quen sinh hoạt điều độ là đủ.',
    'years': years,
    'block': palaceBlock(ta),
  };
}

Map<String, dynamic> _body(String topic, TuViData data) {
  final chart = data.chart;
  final palace = _PALACE_TOPIC[topic];
  if (palace != null) return _palaceTopic(chart, palace);
  switch (topic) {
    case 'cung-than':
      return _thanTopic(chart);
    case 'dai-van':
      return _daiVanTopic(data);
    case 'tieu-van':
      return _tieuVanTopic(data);
    case 'tai-van':
      return _taiVanTopic(chart);
    case 'tinh-duyen':
      return _tinhDuyenTopic(chart);
    case 'cong-danh':
      return _congDanhTopic(chart);
    case 'gia-dao-con-cai':
      return _giaDaoTopic(chart);
    default:
      return _sucKhoeTopic(chart);
  }
}

/// Kết quả: {topic, notes, header, body, disclaimer, chartLines}.
Map<String, dynamic> chuDe(String topic, BirthInput input) {
  final data = computeTuVi(input);
  final chart = data.chart;
  return {
    'topic': topic,
    'notes': chart.notes,
    'header': '${chart.name} · ${chart.canChi.year} · ${chart.amDuong} · Mệnh tại ${CHI[chart.menhIndex]} · ${chart.cuc.ten}',
    'body': _body(topic, data),
    'disclaimer': DISCLAIMER,
    // Chỉ dùng cho ngữ cảnh AI.
    'chartLines': chartContextLines(chart),
  };
}

String _blockText(Map<String, dynamic> b) {
  final notable = (b['notableStars'] as List).cast<NotableStar>();
  return [
    '${b['title']}: ${b['score']}/100 (${b['verdict']}). ${b['intro']}',
    ...(b['hoa'] as List).cast<String>(),
    (b['tuanTriet'] as String?) ?? '',
    notable.isNotEmpty ? 'Phụ tinh: ${notable.map((s) => s.name).join(', ')}.' : '',
  ].where((s) => s.isNotEmpty).join('\n');
}

/// Ngữ cảnh AI cho xem theo chủ đề.
String chuDeContext(Map<String, dynamic> r) {
  final b = r['body'] as Map<String, dynamic>;
  final lines = <String>[...(r['chartLines'] as List).cast<String>()];
  Map<String, dynamic> blk(Object? x) => x as Map<String, dynamic>;
  List<Map<String, dynamic>> rows(Object? x) => (x as List).cast<Map<String, dynamic>>();
  switch (b['kind']) {
    case 'palace':
      lines.add(_blockText(blk(b['block'])));
      final best = blk(b['best']), worst = blk(b['worst']);
      lines.add(
          'Đại hạn tại cung ${b['name']}: ${b['from']}–${b['to']} tuổi. Giai đoạn thuận nhất ${best['from']}–${best['to']}, cần thận trọng ${worst['from']}–${worst['to']}.');
      lines.add('Cung ${b['name']} qua từng đại hạn: ${rows(b['decades']).map((d) => '${d['from']}–${d['to']}: ${d['score']} ${d['verdict']}').join('; ')}');
      break;
    case 'than':
      lines.addAll(['Thân cư ${b['name']} (${b['chi']}). Thân chủ ${b['thanChu']}${b['thanChuText']}.', _blockText(blk(b['block']))]);
      break;
    case 'dai-van':
      for (final x in [b['cur'], b['next']]) {
        if (x == null) continue;
        final d = blk(x);
        lines.add(
            '${d['label']}: ${d['from']}–${d['to']} tuổi, cung ${d['name']} (${d['starLine']}), ${d['score']}/100 ${d['verdict']}. Tứ hóa: ${rows(d['hoa']).map((h) => '${h['h']} ${h['star']} → ${h['palace']}').join('; ')}.');
      }
      lines.add('12 đại vận: ${rows(b['all']).map((d) => '${d['from']}–${d['to']} ${d['name']} ${d['score']}').join('; ')}');
      break;
    case 'tieu-van':
      lines.addAll(['Năm ${b['year']} (${b['canChi']}), ${b['age']} tuổi.', ...(b['yearly'] as List).cast<String>(), _blockText(blk(b['block']))]);
      lines.add('Nguyệt hạn: ${(b['monthly'] as List).cast<MonthReading>().map((m) => 'tháng ${m.month} ${m.palace} ${m.score}').join('; ')}');
      break;
    case 'tai-van':
      final s = blk(b['scores']);
      lines.add(
          'Tài vận: ${b['avg']}/100 (${b['verdict']}); Tài Bạch ${s['tai']}, Phúc Đức ${s['phuc']}, Điền Trạch ${s['dien']}. Giai đoạn thuận: ${b['top']}. Năm ${b['viewYear']} Lưu Hóa Lộc vào cung ${b['luuLoc']}.');
      lines.add(_blockText(blk(b['block'])));
      break;
    case 'tinh-duyen':
      lines.addAll(['${b['daoText']}', _blockText(blk(b['block']))]);
      lines.add(
          'Năm có tín hiệu tình duyên: ${(b['years'] as List).cast<YearMark>().map((y) => '${y.year} (${y.age} tuổi: ${y.reasons.join(', ')})').join('; ')}');
      break;
    case 'cong-danh':
      lines.addAll(['${b['studyText']}', 'Giai đoạn công danh thuận: ${b['top']}.', _blockText(blk(b['block']))]);
      break;
    case 'gia-dao':
      lines.addAll(rows(b['blocks']).map(_blockText));
      break;
    case 'suc-khoe':
      lines.addAll(['${b['satText']}', _blockText(blk(b['block']))]);
      final ys = rows(b['years']);
      if (ys.isNotEmpty) lines.add('Năm cần chú ý sức khỏe: ${ys.map((y) => '${y['year']} (${y['why']})').join('; ')}');
      break;
  }
  return lines.join('\n');
}
