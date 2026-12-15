// Màn kết quả riêng cho công cụ có tương tác đặc thù: lịch tháng (xem ngày), đoán giờ sinh.
import 'package:flutter/material.dart';

import '../theme.dart';
import '../widgets/common.dart';
import '../widgets/result_view.dart';

typedef Patch = void Function(Map<String, String> patch);

List<Map<String, dynamic>> maps(dynamic v) => v is List ? [for (final x in v.whereType<Map>()) Map<String, dynamic>.from(x)] : [];

/// Ô trong lịch tháng.
class DayCell {
  final int day;
  final String? sub;
  final Color? color;
  final bool selected, today, dot;
  const DayCell(this.day, {this.sub, this.color, this.selected = false, this.today = false, this.dot = false});
}

/// Lưới lịch tháng (tuần bắt đầu từ thứ Hai, `lead` ô trống đầu tháng).
class MonthGrid extends StatelessWidget {
  final int lead;
  final List<DayCell> cells;
  final void Function(int day)? onTap;
  const MonthGrid({super.key, required this.lead, required this.cells, this.onTap});
  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    const head = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    return Column(children: [
      Row(children: [for (final h in head) Expanded(child: Center(child: Text(h, style: TextStyle(fontSize: 12, color: p.ink2, fontWeight: FontWeight.w700))))]),
      const SizedBox(height: 4),
      GridView.count(
        crossAxisCount: 7,
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        mainAxisSpacing: 4,
        crossAxisSpacing: 4,
        childAspectRatio: .82,
        children: [
          for (var i = 0; i < lead; i++) const SizedBox.shrink(),
          for (final c in cells)
            InkWell(
              borderRadius: BorderRadius.circular(8),
              onTap: onTap == null ? null : () => onTap!(c.day),
              child: Container(
                decoration: BoxDecoration(
                  color: c.selected ? p.hl : (c.color?.withOpacity(.13) ?? p.surface2.withOpacity(.4)),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: c.today ? p.brand : (c.color?.withOpacity(.45) ?? Colors.transparent), width: c.today ? 2 : 1),
                ),
                child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                  Text('${c.day}', style: TextStyle(fontWeight: FontWeight.w800, color: c.color ?? p.ink)),
                  if (c.sub != null) Text(c.sub!, style: TextStyle(fontSize: 9.5, color: p.ink2)),
                  if (c.dot) Container(width: 4, height: 4, margin: const EdgeInsets.only(top: 2), decoration: BoxDecoration(color: p.gold, shape: BoxShape.circle)),
                ]),
              ),
            ),
        ],
      ),
    ]);
  }
}

/// Xem ngày tốt xấu: chọn việc, tuổi, tháng; chạm ngày để xem chi tiết.
class XemNgayView extends StatelessWidget {
  final Map<String, dynamic> data;
  final Patch onPatch;
  const XemNgayView({super.key, required this.data, required this.onPatch});

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final month = Map<String, dynamic>.from(data['month'] as Map);
    final sel = data['selected'] is Map ? Map<String, dynamic>.from(data['selected']) : null;
    final today = month['isThisMonth'] == true ? month['today'] : null;
    final tuoi = maps(data['tuoiOptions']);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      SectionCard(children: [
        Wrap(spacing: 6, runSpacing: 6, children: [
          for (final x in maps(data['purposes']))
            ChoiceChip(label: Text('${x['label']}'), selected: x['id'] == data['purpose'], onSelected: (_) => onPatch({'v': '${x['id']}', 'ng': ''})),
        ]),
        if (tuoi.isNotEmpty) ...[
          const SizedBox(height: 10),
          DropdownButtonFormField<String>(
            value: tuoi.any((t) => '${t['value']}' == '${data['tuoiChi']}') ? '${data['tuoiChi']}' : null,
            isExpanded: true,
            decoration: const InputDecoration(labelText: 'Tuổi người làm việc'),
            items: [for (final t in tuoi) DropdownMenuItem(value: '${t['value']}', child: Text('${t['label']}'))],
            onChanged: (v) => onPatch({'t': v ?? ''}),
          ),
        ],
      ]),
      kGap,
      SectionCard(children: [
        Row(children: [
          IconButton(onPressed: () => onPatch({'m': '${month['prev']}', 'ng': ''}), icon: const Icon(Icons.chevron_left)),
          Expanded(child: Center(child: Text('${month['title']}', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: p.brand)))),
          IconButton(onPressed: () => onPatch({'m': '${month['next']}', 'ng': ''}), icon: const Icon(Icons.chevron_right)),
        ]),
        MonthGrid(
          lead: (month['lead'] as num?)?.toInt() ?? 0,
          cells: [
            for (final c in maps(data['cells']))
              DayCell(
                (c['d'] as num).toInt(),
                sub: c['lunar'] as String?,
                color: toneColor(context, '${c['cls']}'),
                dot: c['dot'] == true,
                selected: sel != null && sel['d'] == c['d'],
                today: today != null && today == c['d'],
              ),
          ],
          onTap: (d) => onPatch({'ng': '$d'}),
        ),
        const SizedBox(height: 8),
        Wrap(spacing: 10, children: [
          Pill('Tốt', tone: 'good'),
          Pill('Bình thường', tone: 'mid'),
          Pill('Xấu', tone: 'bad'),
        ]),
      ]),
      kGap,
      if (sel != null) ...[
        SectionCard(
          title: '${sel['title']}',
          trailing: IconButton(onPressed: () => onPatch({'ng': ''}), icon: const Icon(Icons.close), tooltip: 'Đóng'),
          children: [ResultView(sel['detail'])],
        ),
        kGap,
      ],
      SectionCard(title: '${data['bestTitle'] ?? 'Ngày tốt trong tháng'}', children: [
        for (final b in maps(data['best']))
          ListTile(
            contentPadding: EdgeInsets.zero,
            onTap: () => onPatch({'ng': '${b['d']}'}),
            leading: CircleAvatar(backgroundColor: p.good.withOpacity(.15), child: Text('${b['d']}', style: TextStyle(color: p.good, fontWeight: FontWeight.w800))),
            title: Text('${b['weekday']} ${b['dm']}', style: const TextStyle(fontWeight: FontWeight.w700)),
            subtitle: Text('${b['line1']}\n${b['line2']}', style: const TextStyle(fontSize: 12.5)),
            isThreeLine: true,
            trailing: b['score'] is num ? ScoreBadge(b['score'] as num) : null,
          ),
        if (maps(data['best']).isEmpty) const MutedText('Tháng này không có ngày thật đẹp cho việc đã chọn.'),
      ]),
    ]);
  }
}

/// Đoán giờ sinh: trả lời câu hỏi → engine xếp hạng 12 canh giờ.
class DoanGioView extends StatelessWidget {
  final Map<String, dynamic> data;
  final Patch onPatch;
  final void Function(int hourChi) onOpenChart;
  const DoanGioView({super.key, required this.data, required this.onPatch, required this.onOpenChart});

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final qs = maps(data['questions']);
    final answers = [for (final a in (data['answers'] as List? ?? [])) a];
    while (answers.length < qs.length) {
      answers.add(null);
    }
    final windows = [for (final w in (data['windows'] as List? ?? [])) '$w'];
    String enc(List a) => a.map((x) => x == null ? '' : '$x').join(',');
    final top = maps(data['top']);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      SectionCard(title: 'Trả lời vài câu hỏi', children: [
        MutedText('Trả lời ít nhất ${data['minAnswers'] ?? 4} câu để có gợi ý. Đã trả lời ${data['answered'] ?? 0}.'),
        const SizedBox(height: 10),
        if (windows.isNotEmpty)
          DropdownButtonFormField<int>(
            value: (data['win'] as num?)?.toInt() ?? 0,
            isExpanded: true,
            decoration: const InputDecoration(labelText: 'Bạn có nhớ sinh vào buổi nào?'),
            items: [for (var i = 0; i < windows.length; i++) DropdownMenuItem(value: i, child: Text(windows[i]))],
            onChanged: (v) => onPatch({'win': '${v ?? 0}', 'ans': enc(answers)}),
          ),
        for (var i = 0; i < qs.length; i++) ...[
          const SizedBox(height: 10),
          DropdownButtonFormField<int?>(
            value: (answers[i] as num?)?.toInt(),
            isExpanded: true,
            decoration: InputDecoration(labelText: '${qs[i]['q']}'),
            items: [
              const DropdownMenuItem<int?>(value: null, child: Text('— Bỏ qua —')),
              for (var j = 0; j < (qs[i]['opts'] as List).length; j++) DropdownMenuItem<int?>(value: j, child: Text('${(qs[i]['opts'] as List)[j]}', overflow: TextOverflow.ellipsis)),
            ],
            onChanged: (v) {
              final a = [...answers];
              a[i] = v;
              onPatch({'ans': enc(a), 'win': '${data['win'] ?? 0}'});
            },
          ),
        ],
      ]),
      kGap,
      if (top.isNotEmpty) ...[
        SectionCard(title: 'Giờ sinh có khả năng nhất', children: [
          for (final t in top)
            ListTile(
              contentPadding: EdgeInsets.zero,
              title: Text('Giờ ${t['chi']} (${t['range']})', style: const TextStyle(fontWeight: FontWeight.w800)),
              subtitle: Text('Mệnh tại ${t['menhChi']} · ${(t['stars'] as List? ?? []).join(', ')}\n${t['keywords'] ?? ''}'),
              isThreeLine: true,
              trailing: TextButton(onPressed: () => onOpenChart((t['h'] as num).toInt()), child: const Text('Xem lá số')),
            ),
        ]),
        kGap,
      ],
      SectionCard(title: '12 canh giờ', children: [
        for (final h in maps(data['hours']))
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: Row(children: [
              SizedBox(width: 120, child: Text('${h['chi']} ${h['range']}', style: TextStyle(fontSize: 13, color: h['allowed'] == false ? p.ink2 : p.ink))),
              Expanded(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(4),
                  child: LinearProgressIndicator(value: ((h['pct'] as num?) ?? 0) / 100, minHeight: 8, color: p.gold, backgroundColor: p.surface2),
                ),
              ),
              SizedBox(width: 40, child: Text('${h['pct']}%', textAlign: TextAlign.right, style: const TextStyle(fontSize: 12))),
            ]),
          ),
      ]),
      kGap,
      if (data['disclaimer'] is String) MutedText(data['disclaimer'], size: 12, align: TextAlign.center),
    ]);
  }
}
