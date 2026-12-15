// Lá số Tử Vi: 3 tab Lá số / Luận giải / Vận hạn (giống ChartPage.tsx). Dữ liệu từ key `la-so-tu-vi`.
import 'package:flutter/material.dart';
import 'package:share_plus/share_plus.dart';

import '../../core/birth_input.dart';
import '../theme.dart';
import '../widgets/common.dart';

List<Map<String, dynamic>> _maps(dynamic v) => v is List ? [for (final x in v.whereType<Map>()) Map<String, dynamic>.from(x)] : [];
List<String> _strs(dynamic v) => v is List ? [for (final x in v) '$x'] : [];

/// Vị trí (hàng, cột) của 12 địa chi trên lá số vuông 4x4.
const _grid = <int, (int, int)>{
  5: (0, 0), 6: (0, 1), 7: (0, 2), 8: (0, 3),
  4: (1, 0), 9: (1, 3),
  3: (2, 0), 10: (2, 3),
  2: (3, 0), 1: (3, 1), 0: (3, 2), 11: (3, 3),
};

class ChartView extends StatefulWidget {
  final Map<String, dynamic> data;
  final void Function(Map<String, String> patch) onPatch;
  final Widget? footer;
  const ChartView({super.key, required this.data, required this.onPatch, this.footer});
  @override
  State<ChartView> createState() => _ChartViewState();
}

class _ChartViewState extends State<ChartView> {
  int _tab = 0;
  late int _sel;

  Map<String, dynamic> get chart => Map<String, dynamic>.from(widget.data['chart']);
  Map<String, dynamic> get reading => Map<String, dynamic>.from(widget.data['reading']);

  @override
  void initState() {
    super.initState();
    _sel = (chart['menhIndex'] as num?)?.toInt() ?? 0;
  }

  @override
  Widget build(BuildContext context) {
    final notes = _strs(chart['notes']);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      SegmentedButton<int>(
        showSelectedIcon: false,
        segments: const [ButtonSegment(value: 0, label: Text('Lá số')), ButtonSegment(value: 1, label: Text('Luận giải')), ButtonSegment(value: 2, label: Text('Vận hạn'))],
        selected: {_tab},
        onSelectionChanged: (s) => setState(() => _tab = s.first),
      ),
      kGap,
      if (notes.isNotEmpty) ...[
        SectionCard(color: context.pal.hl.withOpacity(.5), children: [for (final n in notes) Text('ⓘ $n', style: const TextStyle(fontSize: 13))]),
        kGap,
      ],
      if (_tab == 0) ..._laso(context),
      if (_tab == 1) ..._luan(context),
      if (_tab == 2) ..._van(context),
      if (widget.footer != null) widget.footer!,
    ]);
  }

  // ---------------- Tab Lá số ----------------
  List<Widget> _laso(BuildContext context) {
    final palaces = _maps(chart['palaces']);
    final info = _maps(widget.data['palaces']);
    final tp = info.length > _sel ? [for (final x in (info[_sel]['tp'] as List? ?? [])) (x as num).toInt()] : <int>[];
    final rp = _maps(reading['palaces']);
    final found = rp.indexWhere((r) => (r['palace'] as Map)['index'] == _sel);
    final pos = found < 0 ? 0 : found;
    void step(int d) => setState(() => _sel = ((rp[(pos + d + 12) % 12]['palace'] as Map)['index'] as num).toInt());

    return [
      LayoutBuilder(builder: (context, box) {
        final w = box.maxWidth / 4;
        final h = w * 1.45;
        return SizedBox(
          height: h * 4,
          child: Stack(children: [
            for (final p in palaces)
              Positioned(
                left: _grid[p['index']]!.$2 * w,
                top: _grid[p['index']]!.$1 * h,
                width: w,
                height: h,
                child: _Cell(
                  p: p,
                  keys: info.length > (p['index'] as num) ? _maps(info[(p['index'] as num).toInt()]['key']) : const [],
                  selected: p['index'] == _sel,
                  inTp: tp.contains(p['index']) && p['index'] != _sel,
                  onTap: () => setState(() => _sel = (p['index'] as num).toInt()),
                ),
              ),
            Positioned(left: w, top: h, width: w * 2, height: h * 2, child: _Center(chart)),
          ]),
        );
      }),
      const SizedBox(height: 6),
      const MutedText('Chạm vào cung để đọc nhanh. Ô vàng: cung đang xem · viền vàng: tam phương tứ chính.', size: 12),
      kGap,
      if (rp.isNotEmpty && info.length > _sel) _PalaceRead(r: rp[pos], info: info[_sel], onPrev: () => step(-1), onNext: () => step(1)),
      kGap,
      OutlinedButton.icon(
        icon: const Icon(Icons.share_outlined),
        label: const Text('Chia sẻ lá số'),
        onPressed: () => Share.share(_shareText()),
      ),
      kGap,
    ];
  }

  String _shareText() {
    final c = chart;
    final s = Map<String, dynamic>.from(c['solar']);
    final b = StringBuffer('Lá số Tử Vi — ${c['name'] ?? ''}\n')
      ..writeln('Dương lịch ${s['day']}/${s['month']}/${s['year']} · ${c['amDuong']} · ${(c['canChi'] as Map)['year']}')
      ..writeln('Bản mệnh: ${(c['banMenh'] as Map)['name']} · Cục: ${(c['cuc'] as Map)['ten']}');
    for (final t in _strs(reading['overview']).take(3)) {
      b.writeln('\n$t');
    }
    b.writeln('\n— Xem trên ứng dụng Tử Vi Mini');
    return b.toString();
  }

  // ---------------- Tab Luận giải ----------------
  List<Widget> _luan(BuildContext context) {
    final p = context.pal;
    return [
      SectionCard(title: 'Tổng quan', children: [for (final t in _strs(reading['overview'])) _P(t)]),
      kGap,
      SectionCard(title: 'Cách cục nổi bật', children: [
        if (_maps(reading['patterns']).isEmpty) const MutedText('Lá số không rơi vào cách cục điển hình nào — nên đọc kỹ từng cung.'),
        for (final x in _maps(reading['patterns']))
          Container(
            margin: const EdgeInsets.only(bottom: 8),
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: p.surface2.withOpacity(.5),
              borderRadius: BorderRadius.circular(10),
              border: Border(left: BorderSide(color: toneColor(context, '${x['tone']}') ?? p.line, width: 3)),
            ),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('${x['name']}', style: const TextStyle(fontWeight: FontWeight.w800)),
              const SizedBox(height: 4),
              Text('${x['detail']}', style: const TextStyle(fontSize: 13.5, height: 1.4)),
            ]),
          ),
      ]),
      kGap,
      SectionCard(title: 'Luận giải 12 cung', padding: const EdgeInsets.fromLTRB(4, 14, 4, 4), children: [
        for (final (i, r) in _maps(reading['palaces']).indexed)
          ExpansionTile(
            initiallyExpanded: i == 0,
            tilePadding: const EdgeInsets.symmetric(horizontal: 10),
            childrenPadding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
            expandedCrossAxisAlignment: CrossAxisAlignment.start,
            title: Text('${(r['palace'] as Map)['name']}', style: const TextStyle(fontWeight: FontWeight.w800)),
            subtitle: Text(
              '${(r['palace'] as Map)['chi']} · ${_strs(r['mainStars']).isEmpty ? 'Vô chính diệu' : _strs(r['mainStars']).join(', ')}${r['borrowed'] == true && _strs(r['mainStars']).isNotEmpty ? ' (mượn)' : ''}',
              style: TextStyle(color: p.ink2, fontSize: 12.5),
            ),
            trailing: r['score'] is num ? ScoreBadge(r['score'] as num) : null,
            children: [
              if (r['verdict'] != null) Padding(padding: const EdgeInsets.only(bottom: 6), child: Pill('${r['verdict']}')),
              _P('${r['intro'] ?? ''}'),
              for (final h in _strs(r['hoa'])) _P(h),
              if (r['tuanTriet'] is String) _P(r['tuanTriet']),
              for (final s in _maps(r['notableStars'])) _P('${s['name']}: ${s['meaning']}', boldPrefix: '${s['name']}'),
              if (r['tamPhuong'] is String) MutedText(r['tamPhuong']),
            ],
          ),
      ]),
      kGap,
      if (reading['disclaimer'] is String) MutedText(reading['disclaimer'], size: 12, align: TextAlign.center),
      kGap,
    ];
  }

  // ---------------- Tab Vận hạn ----------------
  List<Widget> _van(BuildContext context) {
    final p = context.pal;
    final view = Map<String, dynamic>.from(chart['view']);
    final year = (view['year'] as num).toInt();
    return [
      SectionCard(
        title: 'Năm $year · ${view['canChi']}',
        trailing: Row(mainAxisSize: MainAxisSize.min, children: [
          IconButton(onPressed: () => widget.onPatch({'xem': '${year - 1}'}), icon: const Icon(Icons.chevron_left), tooltip: 'Năm trước'),
          IconButton(onPressed: () => widget.onPatch({'xem': '${year + 1}'}), icon: const Icon(Icons.chevron_right), tooltip: 'Năm sau'),
        ]),
        children: [for (final t in _strs(reading['yearly'])) _P(t)],
      ),
      kGap,
      SectionCard(title: 'Đại hạn hiện tại', children: [
        if (reading['currentDaiHan'] is List)
          for (final t in _strs(reading['currentDaiHan'])) _P(t)
        else
          MutedText('Chưa vào đại hạn đầu tiên (bắt đầu từ ${(chart['cuc'] as Map)['so']} tuổi).'),
      ]),
      kGap,
      SectionCard(title: 'Các đại hạn 10 năm', children: [
        for (final d in _maps(reading['daiHan']))
          InkWell(
            onTap: () => setState(() {
              _sel = ((d['palace'] as Map)['index'] as num).toInt();
              _tab = 0;
            }),
            child: Container(
              padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 6),
              color: d['isCurrent'] == true ? p.hl.withOpacity(.6) : null,
              child: Row(children: [
                SizedBox(width: 62, child: Text('${((d['palace'] as Map)['daiHan'] as Map)['from']}–${((d['palace'] as Map)['daiHan'] as Map)['to']}', style: const TextStyle(fontWeight: FontWeight.w700))),
                Expanded(
                  child: Text(
                    '${(d['palace'] as Map)['name']} (${_maps((d['palace'] as Map)['chinhTinh']).map((s) => s['name']).join(', ').ifEmpty('VCD')})',
                    style: const TextStyle(fontSize: 13.5),
                  ),
                ),
                if (d['score'] is num) ScoreBadge(d['score'] as num),
              ]),
            ),
          ),
      ]),
      kGap,
      SectionCard(title: 'Nguyệt hạn $year (tháng âm)', children: [
        GridView.count(
          crossAxisCount: 3,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          childAspectRatio: 1.35,
          mainAxisSpacing: 6,
          crossAxisSpacing: 6,
          children: [
            for (final m in _maps(reading['monthly']))
              Container(
                padding: const EdgeInsets.all(6),
                decoration: BoxDecoration(color: p.surface2.withOpacity(.5), borderRadius: BorderRadius.circular(10)),
                child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                  Text('Tháng ${m['month']}', style: const TextStyle(fontWeight: FontWeight.w800)),
                  Text('${m['palace']}', style: TextStyle(fontSize: 11.5, color: p.ink2)),
                  const SizedBox(height: 3),
                  if (m['score'] is num) ScoreBadge(m['score'] as num),
                ]),
              ),
          ],
        ),
      ]),
      kGap,
    ];
  }
}

extension on String {
  String ifEmpty(String other) => isEmpty ? other : this;
}

class _P extends StatelessWidget {
  final String text;
  final String? boldPrefix;
  const _P(this.text, {this.boldPrefix});
  @override
  Widget build(BuildContext context) {
    if (text.isEmpty) return const SizedBox.shrink();
    final style = TextStyle(fontSize: 14.5, height: 1.5, color: context.pal.ink);
    final b = boldPrefix;
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: b != null && text.startsWith(b)
          ? Text.rich(TextSpan(style: style, children: [TextSpan(text: b, style: const TextStyle(fontWeight: FontWeight.w800)), TextSpan(text: text.substring(b.length))]))
          : Text(text, style: style),
    );
  }
}

class _Cell extends StatelessWidget {
  final Map<String, dynamic> p;
  final List<Map<String, dynamic>> keys;
  final bool selected, inTp;
  final VoidCallback onTap;
  const _Cell({required this.p, required this.keys, required this.selected, required this.inTp, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final pal = context.pal;
    final main = _maps(p['chinhTinh']);
    final now = p['isCurrentDaiHan'] == true;
    return GestureDetector(
      onTap: onTap,
      child: Container(
        margin: const EdgeInsets.all(1),
        padding: const EdgeInsets.all(3),
        decoration: BoxDecoration(
          color: selected ? pal.hl : pal.surface,
          border: Border.all(color: inTp ? pal.gold : pal.line, width: inTp ? 2 : 1),
        ),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Row(children: [
            Expanded(child: Text('${p['can']} ${p['chi']}', style: TextStyle(fontSize: 9, color: pal.ink2))),
            if (p['tuan'] == true) Text('Tuần ', style: TextStyle(fontSize: 8, color: pal.bad)),
            if (p['triet'] == true) Text('Triệt', style: TextStyle(fontSize: 8, color: pal.bad)),
          ]),
          Text(
            '${p['name']}${p['isThan'] == true ? ' · THÂN' : ''}',
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: pal.brand),
          ),
          const SizedBox(height: 2),
          if (main.isEmpty) Text('Vô chính diệu', style: TextStyle(fontSize: 9, color: pal.ink2, fontStyle: FontStyle.italic)),
          for (final s in main)
            Text.rich(
              TextSpan(children: [
                TextSpan(text: '${s['name']}', style: TextStyle(color: pal.hanh(s['hanh'] as String?) ?? pal.ink, fontWeight: FontWeight.w700)),
                if (s['hoa'] is String) TextSpan(text: ' ${(s['hoa'] as String).replaceAll('Hóa ', '')}', style: TextStyle(color: pal.gold, fontWeight: FontWeight.w800)),
              ]),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(fontSize: 9.5),
            ),
          const SizedBox(height: 2),
          Expanded(
            child: Text(
              keys.map((k) => '${k['name']}${k['hoa'] != null ? ' ${k['hoa']}' : ''}').join(' · '),
              overflow: TextOverflow.fade,
              style: TextStyle(fontSize: 8.5, color: pal.ink2, height: 1.2),
            ),
          ),
          Text(
            'ĐV ${(p['daiHan'] as Map)['from']}–${(p['daiHan'] as Map)['to']}',
            style: TextStyle(fontSize: 8.5, color: now ? pal.brand : pal.ink2, fontWeight: now ? FontWeight.w800 : FontWeight.w400),
          ),
        ]),
      ),
    );
  }
}

class _Center extends StatelessWidget {
  final Map<String, dynamic> c;
  const _Center(this.c);
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final s = Map<String, dynamic>.from(c['solar']);
    final l = Map<String, dynamic>.from(c['lunar']);
    final cc = Map<String, dynamic>.from(c['canChi']);
    final view = Map<String, dynamic>.from(c['view']);
    String p2(dynamic n) => '$n'.padLeft(2, '0');
    final rows = <(String, String)>[
      ('Dương lịch', '${s['day']}/${s['month']}/${s['year']}${s['hour'] != null ? ' ${p2(s['hour'])}:${p2(s['minute'] ?? 0)}' : ''}'),
      ('Âm lịch', '${l['day']}/${l['month']}${l['leap'] == true ? ' (nhuận)' : ''}/${l['year']}'),
      ('Giờ', '${cc['hour']} (${kGioRanges[(c['hourChi'] as num).toInt()]})'),
      ('Can chi', 'Ngày ${cc['day']}, tháng ${cc['month']}'),
      ('Bản mệnh', '${(c['banMenh'] as Map)['name']}'),
      ('Cục', '${(c['cuc'] as Map)['ten']}'),
      ('Mệnh chủ', '${c['menhChu']}'),
      ('Thân chủ', '${c['thanChu']}'),
      ('Năm xem', '${view['year']} ${view['canChi']} · ${view['age']} tuổi'),
    ];
    return Container(
      margin: const EdgeInsets.all(1),
      padding: const EdgeInsets.all(8),
      decoration: BoxDecoration(color: p.surface2.withOpacity(.6), border: Border.all(color: p.line)),
      child: FittedBox(
        fit: BoxFit.scaleDown,
        alignment: Alignment.topCenter,
        child: SizedBox(
          width: 200,
          child: Column(children: [
            Text('${c['name'] ?? ''}', style: TextStyle(fontWeight: FontWeight.w900, fontSize: 15, color: p.brand), textAlign: TextAlign.center),
            Text('${c['amDuong']} · ${cc['year']}', style: TextStyle(color: p.ink2, fontSize: 11)),
            const SizedBox(height: 6),
            for (final r in rows)
              Padding(
                padding: const EdgeInsets.only(bottom: 2),
                child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  SizedBox(width: 66, child: Text(r.$1, style: TextStyle(fontSize: 10.5, color: p.ink2))),
                  Expanded(child: Text(r.$2, style: const TextStyle(fontSize: 10.5, fontWeight: FontWeight.w600))),
                ]),
              ),
          ]),
        ),
      ),
    );
  }
}

/// "Đọc nhanh cung này" — dưới lá số.
class _PalaceRead extends StatelessWidget {
  final Map<String, dynamic> r, info;
  final VoidCallback onPrev, onNext;
  const _PalaceRead({required this.r, required this.info, required this.onPrev, required this.onNext});
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final pal = Map<String, dynamic>.from(r['palace']);
    final main = _maps(info['main']);
    final mainLine = main.map((s) => [s['name'], s['brightness']].where((x) => x != null && '$x'.isNotEmpty).join(' · ')).join(', ');
    final vcd = info['vcdNote'];
    return SectionCard(children: [
      Text('ĐỌC NHANH CUNG NÀY', style: TextStyle(fontSize: 11, letterSpacing: 1, color: p.gold, fontWeight: FontWeight.w800)),
      const SizedBox(height: 4),
      Row(children: [
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            MutedText('Cung ${pal['can']} ${pal['chi']}${pal['isThan'] == true ? ' · Thân cư' : ''}', size: 12),
            Text('${pal['name']}', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w900, color: p.brand)),
          ]),
        ),
        if (r['score'] is num) ScoreBadge(r['score'] as num, label: '${r['verdict'] ?? ''}'),
      ]),
      const SizedBox(height: 6),
      Text(
        '${mainLine.isEmpty ? 'Vô chính diệu' : mainLine}${r['borrowed'] == true && main.isNotEmpty ? ' (mượn cung xung chiếu)' : ''}',
        style: const TextStyle(fontWeight: FontWeight.w700),
      ),
      if (_maps(info['key']).isNotEmpty) ...[
        const SizedBox(height: 6),
        Wrap(spacing: 6, runSpacing: 6, children: [
          for (final k in _maps(info['key'])) Pill('${k['name']}${k['hoa'] != null ? ' · ${k['hoa']}' : ''}', tone: k['hung'] == true ? 'bad' : 'good'),
        ]),
      ],
      const SizedBox(height: 8),
      _P('${r['intro'] ?? ''}'),
      for (final h in _strs(r['hoa'])) _P(h),
      if (r['tuanTriet'] is String) _P(r['tuanTriet']),
      if (vcd is Map) ...[_P('${vcd['meaning'] ?? ''}'), _P('${vcd['advice'] ?? ''}')],
      for (final st in _maps(info['profiles']))
        ExpansionTile(
          tilePadding: EdgeInsets.zero,
          initiallyExpanded: st['borrowed'] != true,
          title: Text('${st['name']}${st['borrowed'] == true ? ' (mượn để tham khảo)' : ''}', style: const TextStyle(fontWeight: FontWeight.w800)),
          expandedCrossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _P('${st['nature'] ?? ''}'),
            Text('Điểm mạnh', style: TextStyle(fontWeight: FontWeight.w700, color: p.good)),
            _P('${st['bright'] ?? ''}'),
            Text('Điểm cần lưu ý', style: TextStyle(fontWeight: FontWeight.w700, color: p.bad)),
            _P('${st['dark'] ?? ''}'),
          ],
        ),
      for (final a in _maps(info['aux']))
        _P('${a['name']}${a['group'] != null ? ' (${a['group']})' : ''}: ${a['meaning'] ?? ''}', boldPrefix: '${a['name']}'),
      MutedText(
        'Đại vận ${(pal['daiHan'] as Map)['from']}–${(pal['daiHan'] as Map)['to']} tuổi${pal['isCurrentDaiHan'] == true ? ' (hiện tại)' : ''}'
        '${_strs(info['minor']).isNotEmpty ? ' · Tạp diệu: ${_strs(info['minor']).join(', ')}' : ''}',
        size: 12,
      ),
      const SizedBox(height: 8),
      Row(children: [
        Expanded(child: OutlinedButton.icon(onPressed: onPrev, icon: const Icon(Icons.chevron_left), label: const Text('Cung trước'))),
        const SizedBox(width: 8),
        Expanded(child: OutlinedButton.icon(onPressed: onNext, icon: const Icon(Icons.chevron_right), label: const Text('Cung sau'))),
      ]),
    ]);
  }
}
