import 'package:flutter/material.dart';

import '../../core/api.dart';
import '../../core/birth_input.dart';
import '../../core/profiles.dart';
import '../../core/tool_specs.dart';
import '../theme.dart';
import 'common.dart';

/// Chọn nhanh hồ sơ đã lưu để điền form.
class ProfilePicker extends StatelessWidget {
  final String? selectedId;
  final void Function(Profile p) onPick;
  const ProfilePicker({super.key, this.selectedId, required this.onPick});
  @override
  Widget build(BuildContext context) {
    final list = Profiles.list();
    if (list.isEmpty) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: Row(children: [
          for (final p in list)
            Padding(
              padding: const EdgeInsets.only(right: 6),
              child: ChoiceChip(
                selected: p.id == selectedId,
                label: Text('${p.name.isEmpty ? 'Không tên' : p.name}${p.relation != null ? ' · ${p.relation}' : ''}'),
                onSelected: (_) => onPick(p),
              ),
            ),
        ]),
      ),
    );
  }
}

class _Seg<T> extends StatelessWidget {
  final T value;
  final List<(T, String)> options;
  final ValueChanged<T> onChanged;
  const _Seg({required this.value, required this.options, required this.onChanged});
  @override
  Widget build(BuildContext context) => SegmentedButton<T>(
        showSelectedIcon: false,
        segments: [for (final o in options) ButtonSegment(value: o.$1, label: Text(o.$2))],
        selected: {value},
        onSelectionChanged: (s) => onChanged(s.first),
      );
}

/// Các ô nhập ngày sinh của một người (dùng trong form một người và hai người).
class BirthFields extends StatefulWidget {
  final BirthInput? initial;
  final HourMode hour;
  final bool askGender, askName;
  final String? fixedGender;
  final String? title;
  const BirthFields({super.key, this.initial, this.hour = HourMode.required, this.askGender = true, this.askName = true, this.fixedGender, this.title});
  @override
  State<BirthFields> createState() => BirthFieldsState();
}

class BirthFieldsState extends State<BirthFields> {
  late final TextEditingController name;
  late String gender, calendar;
  late int day, month, year, hourChi;
  late bool leap;

  @override
  void initState() {
    super.initState();
    final i = widget.initial;
    name = TextEditingController(text: i?.name ?? '');
    gender = widget.fixedGender ?? i?.gender ?? 'nam';
    calendar = i?.calendar ?? 'solar';
    day = i?.day ?? 1;
    month = i?.month ?? 1;
    year = i?.year ?? 1995;
    leap = i?.leapMonth ?? false;
    hourChi = i?.chiIndex ?? -1;
    if (hourChi < 0 && widget.hour == HourMode.chart) hourChi = 0;
  }

  void fill(BirthInput i) => setState(() {
        name.text = i.name ?? '';
        if (widget.fixedGender == null) gender = i.gender;
        calendar = i.calendar;
        day = i.day;
        month = i.month;
        year = i.year;
        leap = i.leapMonth;
        if (widget.hour != HourMode.none && i.chiIndex >= 0) hourChi = i.chiIndex;
      });

  @override
  void dispose() {
    name.dispose();
    super.dispose();
  }

  /// Trả về (input, lỗi). Không kiểm tra ngày tồn tại (việc đó do checkBirth).
  (BirthInput?, String?, bool needGuess) read() {
    final i = BirthInput(calendar: calendar, year: year, month: month, day: day, gender: gender, leapMonth: calendar == 'lunar' && leap);
    if (widget.askName && name.text.trim().isNotEmpty) i.name = name.text.trim();
    if (widget.hour != HourMode.none) {
      if (hourChi >= 0) {
        i.hourChi = hourChi;
      } else if (widget.hour == HourMode.required) {
        return (null, 'Vui lòng chọn giờ sinh.', false);
      } else if (widget.hour == HourMode.chart) {
        return (
          null,
          'Chưa lập được lá số khi không rõ giờ sinh, vì cung Mệnh và phần lớn các sao tính từ giờ sinh. '
              'Bạn có thể hỏi người thân, xem lại giấy tờ khi sinh, hoặc dùng công cụ Đoán giờ sinh.',
          true
        );
      }
    }
    return (i, null, false);
  }

  DropdownMenuItem<int> _item(int v, String l) => DropdownMenuItem(value: v, child: Text(l, overflow: TextOverflow.ellipsis));

  @override
  Widget build(BuildContext context) {
    final p = context.pal;
    final maxDay = calendar == 'lunar' ? 30 : 31;
    if (day > maxDay) day = maxDay;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      if (widget.title != null) Text(widget.title!, style: TextStyle(fontWeight: FontWeight.w800, color: p.brand, fontSize: 15)),
      if (widget.askName) ...[
        const SizedBox(height: 10),
        TextField(controller: name, decoration: const InputDecoration(labelText: 'Họ và tên', hintText: 'Không bắt buộc'), textCapitalization: TextCapitalization.words),
      ],
      if (widget.askGender && widget.fixedGender == null) ...[
        const SizedBox(height: 10),
        _Seg<String>(value: gender, options: const [('nam', 'Nam'), ('nu', 'Nữ')], onChanged: (v) => setState(() => gender = v)),
      ],
      const SizedBox(height: 10),
      _Seg<String>(value: calendar, options: const [('solar', 'Dương lịch'), ('lunar', 'Âm lịch')], onChanged: (v) => setState(() => calendar = v)),
      const SizedBox(height: 10),
      Row(children: [
        Expanded(
          child: DropdownButtonFormField<int>(
            value: day,
            isExpanded: true,
            decoration: const InputDecoration(labelText: 'Ngày'),
            items: [for (var d = 1; d <= maxDay; d++) _item(d, '$d')],
            onChanged: (v) => setState(() => day = v!),
          ),
        ),
        const SizedBox(width: 8),
        Expanded(
          child: DropdownButtonFormField<int>(
            value: month,
            isExpanded: true,
            decoration: const InputDecoration(labelText: 'Tháng'),
            items: [for (var m = 1; m <= 12; m++) _item(m, '$m')],
            onChanged: (v) => setState(() => month = v!),
          ),
        ),
        const SizedBox(width: 8),
        Expanded(
          flex: 2,
          child: DropdownButtonFormField<int>(
            value: year,
            isExpanded: true,
            decoration: const InputDecoration(labelText: 'Năm'),
            items: [for (var y = 2100; y >= 1900; y--) _item(y, '$y')],
            onChanged: (v) => setState(() => year = v!),
          ),
        ),
      ]),
      if (calendar == 'lunar')
        CheckboxListTile(
          contentPadding: EdgeInsets.zero,
          dense: true,
          controlAffinity: ListTileControlAffinity.leading,
          value: leap,
          title: const Text('Tháng nhuận'),
          onChanged: (v) => setState(() => leap = v ?? false),
        ),
      if (widget.hour != HourMode.none) ...[
        const SizedBox(height: 10),
        DropdownButtonFormField<int>(
          value: hourChi,
          isExpanded: true,
          decoration: InputDecoration(labelText: 'Giờ sinh${widget.hour == HourMode.optional ? ' (không bắt buộc)' : ''}'),
          items: [
            if (widget.hour == HourMode.required) _item(-1, 'Chọn giờ sinh'),
            for (var i = 0; i < 12; i++) _item(i, kGioLabels[i]),
            if (widget.hour != HourMode.required) _item(-1, 'Không rõ giờ sinh'),
          ],
          onChanged: (v) => setState(() => hourChi = v!),
        ),
        const SizedBox(height: 4),
        const MutedText('Sinh từ 23:00 đến 24:00 thì chọn giờ Tý và ghi ngày sinh là ngày hôm sau.', size: 12),
      ],
    ]);
  }
}

/// Kiểm tra ngày sinh có tồn tại (vd. ngày 30 của tháng âm thiếu) bằng engine trên máy.
Future<String?> checkBirth(BirthInput i) async {
  try {
    final r = await Api.call<Map<String, dynamic>>('/api/birth/check', body: {'input': i.toJson()});
    if (r['ok'] != true) return '${r['error'] ?? 'Ngày sinh không hợp lệ.'}';
    return null;
  } catch (e) {
    return '$e';
  }
}

/// Form một người: chọn hồ sơ + nhập ngày sinh + nút gửi.
class BirthForm extends StatefulWidget {
  final BirthInput? initial;
  final ToolSpec spec;
  final String submitLabel;
  final void Function(BirthInput input) onSubmit;
  final VoidCallback? onGuessHour;
  const BirthForm({super.key, this.initial, required this.spec, this.submitLabel = 'Xem kết quả', required this.onSubmit, this.onGuessHour});
  @override
  State<BirthForm> createState() => _BirthFormState();
}

class _BirthFormState extends State<BirthForm> {
  final _f = GlobalKey<BirthFieldsState>();
  String? _picked, _error;
  bool _needGuess = false, _busy = false;

  Future<void> _submit() async {
    final (input, err, guess) = _f.currentState!.read();
    setState(() {
      _error = err;
      _needGuess = guess;
    });
    if (input == null) return;
    setState(() => _busy = true);
    final bad = await checkBirth(input);
    if (!mounted) return;
    setState(() {
      _busy = false;
      _error = bad;
    });
    if (bad == null) widget.onSubmit(input);
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.spec;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      ProfilePicker(
        selectedId: _picked,
        onPick: (p) {
          setState(() => _picked = p.id);
          _f.currentState?.fill(p.toBirthInput());
        },
      ),
      SectionCard(children: [
        BirthFields(key: _f, initial: widget.initial, hour: s.hour, askGender: s.askGender, askName: s.askName),
        if (_error != null) ...[
          const SizedBox(height: 10),
          Text(_error!, style: TextStyle(color: context.pal.bad)),
          if (_needGuess && widget.onGuessHour != null) TextButton(onPressed: widget.onGuessHour, child: const Text('Đoán giờ sinh →')),
        ],
        const SizedBox(height: 14),
        FilledButton(onPressed: _busy ? null : _submit, child: Text(_busy ? 'Đang kiểm tra…' : widget.submitLabel)),
      ]),
    ]);
  }
}

/// Form hai người (tình duyên, xem tuổi). Trả về query đã mã hóa theo kiểu của công cụ.
class PairForm extends StatefulWidget {
  final ToolSpec spec;
  final void Function(Map<String, String> query) onSubmit;
  const PairForm({super.key, required this.spec, required this.onSubmit});
  @override
  State<PairForm> createState() => _PairFormState();
}

class _PairFormState extends State<PairForm> {
  final _a = GlobalKey<BirthFieldsState>();
  final _b = GlobalKey<BirthFieldsState>();
  bool _withB = true, _busy = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _withB = !widget.spec.secondOptional;
  }

  Future<void> _submit() async {
    final (a, ea, _) = _a.currentState!.read();
    if (a == null) return setState(() => _error = ea);
    BirthInput? b;
    if (_withB) {
      final (bb, eb, _) = _b.currentState!.read();
      if (bb == null) return setState(() => _error = eb);
      b = bb;
    }
    setState(() {
      _busy = true;
      _error = null;
    });
    final bad = await checkBirth(a) ?? (b != null ? await checkBirth(b) : null);
    if (!mounted) return;
    setState(() {
      _busy = false;
      _error = bad;
    });
    if (bad != null) return;
    final q = <String, String>{};
    if (widget.spec.kind == InputKind.pairNested) {
      q['a'] = a.encode();
      if (b != null) q['b'] = b.encode();
    } else {
      a.toQuery().forEach((k, v) => q['a$k'] = v);
      b?.toQuery().forEach((k, v) => q['b$k'] = v);
    }
    widget.onSubmit(q);
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.spec;
    final self = Profiles.active;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      SectionCard(children: [
        ProfilePicker(onPick: (p) => _a.currentState?.fill(p.toBirthInput())),
        BirthFields(key: _a, title: s.pairLabels.$1, initial: self?.toBirthInput(), hour: s.hour, askName: s.askName, askGender: s.askGender, fixedGender: s.pairGenders.$1),
      ]),
      kGap,
      SectionCard(children: [
        if (s.secondOptional)
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            value: _withB,
            title: Text(s.pairLabels.$2),
            onChanged: (v) => setState(() => _withB = v),
          ),
        if (_withB) ...[
          ProfilePicker(onPick: (p) => _b.currentState?.fill(p.toBirthInput())),
          BirthFields(
            key: _b,
            title: s.secondOptional ? null : s.pairLabels.$2,
            initial: BirthInput(day: 1, month: 1, year: 1996, gender: s.pairGenders.$2 ?? (self?.gender == 'nam' ? 'nu' : 'nam')),
            hour: s.hour,
            askName: s.askName,
            askGender: s.askGender,
            fixedGender: s.pairGenders.$2,
          ),
        ],
      ]),
      if (_error != null) Padding(padding: const EdgeInsets.only(top: 10), child: Text(_error!, style: TextStyle(color: context.pal.bad))),
      kGap,
      FilledButton(onPressed: _busy ? null : _submit, child: Text(_busy ? 'Đang kiểm tra…' : 'Xem kết quả')),
    ]);
  }
}

/// Các ô nhập tự do theo FieldSpec.
class FieldsForm extends StatefulWidget {
  final List<FieldSpec> fields;
  final Map<String, String> initial;
  final String submitLabel;
  final bool compact;
  final void Function(Map<String, String> values) onSubmit;
  const FieldsForm({super.key, required this.fields, this.initial = const {}, this.submitLabel = 'Xem kết quả', this.compact = false, required this.onSubmit});
  @override
  State<FieldsForm> createState() => _FieldsFormState();
}

class _FieldsFormState extends State<FieldsForm> {
  final _ctl = <String, TextEditingController>{};
  final _sel = <String, String>{};
  String? _error;

  @override
  void initState() {
    super.initState();
    for (final f in widget.fields) {
      final v = widget.initial[f.param] ?? f.initial ?? '';
      if (f.type == FieldType.select) {
        _sel[f.param] = f.options.any((o) => o.$1 == v) ? v : (f.options.isEmpty ? '' : f.options.first.$1);
      } else {
        _ctl[f.param] = TextEditingController(text: v);
      }
    }
  }

  @override
  void dispose() {
    for (final c in _ctl.values) {
      c.dispose();
    }
    super.dispose();
  }

  void _submit() {
    final out = <String, String>{};
    for (final f in widget.fields) {
      final v = (f.type == FieldType.select ? _sel[f.param] : _ctl[f.param]!.text.trim()) ?? '';
      if (f.required && v.isEmpty) return setState(() => _error = 'Vui lòng nhập ${f.label.toLowerCase()}.');
      out[f.param] = v;
    }
    setState(() => _error = null);
    FocusScope.of(context).unfocus();
    widget.onSubmit(out);
  }

  @override
  Widget build(BuildContext context) {
    final children = <Widget>[];
    for (final f in widget.fields) {
      if (children.isNotEmpty) children.add(const SizedBox(height: 10));
      if (f.type == FieldType.select) {
        children.add(DropdownButtonFormField<String>(
          value: _sel[f.param],
          isExpanded: true,
          decoration: InputDecoration(labelText: f.label),
          items: [for (final o in f.options) DropdownMenuItem(value: o.$1, child: Text(o.$2, overflow: TextOverflow.ellipsis))],
          onChanged: (v) {
            setState(() => _sel[f.param] = v ?? '');
            if (widget.compact) _submit();
          },
        ));
      } else {
        children.add(TextField(
          controller: _ctl[f.param],
          keyboardType: f.type == FieldType.number ? TextInputType.number : (f.type == FieldType.multiline ? TextInputType.multiline : TextInputType.text),
          maxLines: f.type == FieldType.multiline ? 4 : 1,
          textInputAction: TextInputAction.done,
          onSubmitted: (_) => _submit(),
          decoration: InputDecoration(labelText: f.label, hintText: f.hint),
        ));
      }
    }
    return SectionCard(children: [
      ...children,
      if (_error != null) Padding(padding: const EdgeInsets.only(top: 8), child: Text(_error!, style: TextStyle(color: context.pal.bad))),
      if (!(widget.compact && widget.fields.every((f) => f.type == FieldType.select))) ...[
        const SizedBox(height: 12),
        FilledButton(onPressed: _submit, child: Text(widget.submitLabel)),
      ],
    ]);
  }
}
