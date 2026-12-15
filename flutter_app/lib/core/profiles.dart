// Hồ sơ bản thân + người thân, lưu trên máy (trong dữ liệu người dùng của backend cục bộ).
import 'package:uuid/uuid.dart';

import 'api.dart';
import 'birth_input.dart';

class Profile {
  String id;
  String name;
  String gender;
  String calendar;
  int day, month, year;
  bool leapMonth;
  int? hour, minute, hourChi;
  String? relation;
  int createdAt;

  Profile({
    required this.id,
    required this.name,
    required this.gender,
    required this.calendar,
    required this.day,
    required this.month,
    required this.year,
    this.leapMonth = false,
    this.hour,
    this.minute,
    this.hourChi,
    this.relation,
    required this.createdAt,
  });

  factory Profile.fromJson(Map<String, dynamic> j) => Profile(
        id: '${j['id']}',
        name: '${j['name'] ?? ''}',
        gender: j['gender'] == 'nu' ? 'nu' : 'nam',
        calendar: j['calendar'] == 'lunar' ? 'lunar' : 'solar',
        day: (j['day'] as num).toInt(),
        month: (j['month'] as num).toInt(),
        year: (j['year'] as num).toInt(),
        leapMonth: j['leapMonth'] == true,
        hour: (j['hour'] as num?)?.toInt(),
        minute: (j['minute'] as num?)?.toInt(),
        hourChi: (j['hourChi'] as num?)?.toInt(),
        relation: j['relation'] as String?,
        createdAt: (j['createdAt'] as num?)?.toInt() ?? DateTime.now().millisecondsSinceEpoch,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'gender': gender,
        'calendar': calendar,
        'day': day,
        'month': month,
        'year': year,
        if (leapMonth) 'leapMonth': true,
        if (hour != null) 'hour': hour,
        if (minute != null) 'minute': minute,
        if (hourChi != null) 'hourChi': hourChi,
        if (relation != null) 'relation': relation,
        'createdAt': createdAt,
      };

  BirthInput toBirthInput() => BirthInput(
        name: name,
        gender: gender,
        calendar: calendar,
        day: day,
        month: month,
        year: year,
        leapMonth: leapMonth,
        hour: hour,
        minute: hour != null ? (minute ?? 0) : null,
        hourChi: hour == null && hourChi != null && hourChi! >= 0 ? hourChi : null,
      );

  static Profile fromBirthInput(BirthInput i, {String? relation, String? id}) => Profile(
        id: id ?? const Uuid().v4(),
        name: i.name ?? '',
        gender: i.gender,
        calendar: i.calendar,
        day: i.day,
        month: i.month,
        year: i.year,
        leapMonth: i.leapMonth,
        hour: i.hour,
        minute: i.minute,
        hourChi: i.hourChi,
        relation: relation ?? 'Bản thân',
        createdAt: DateTime.now().millisecondsSinceEpoch,
      );
}

class Profiles {
  Profiles._();

  static Map<String, dynamic> get _d => Api.local.data;

  static List<Profile> list() {
    final raw = _d['profiles'];
    if (raw is! List) return [];
    return [
      for (final x in raw.whereType<Map>())
        try_(() => Profile.fromJson(Map<String, dynamic>.from(x))),
    ].whereType<Profile>().toList();
  }

  static T? try_<T>(T Function() f) {
    try {
      return f();
    } catch (_) {
      return null;
    }
  }

  static void _write(List<Profile> ps) {
    _d['profiles'] = ps.map((p) => p.toJson()).toList();
    Api.save();
  }

  static Profile? get(String id) => list().where((p) => p.id == id).firstOrNull;

  static void save(Profile p) {
    final ps = list();
    final i = ps.indexWhere((x) => x.id == p.id);
    if (i >= 0) {
      ps[i] = p;
    } else {
      ps.add(p);
    }
    _write(ps);
  }

  static void delete(String id) {
    _write(list().where((p) => p.id != id).toList());
    if (activeId == id) setActive(null);
  }

  static String? get activeId => _d['activeProfileId'] as String?;

  static void setActive(String? id) {
    _d['activeProfileId'] = id;
    Api.save();
  }

  static Profile? get active => activeId == null ? null : get(activeId!);
}
