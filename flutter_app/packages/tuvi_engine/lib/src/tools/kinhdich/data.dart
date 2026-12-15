// Port của backend/src/tools/kinhdich/data.ts — 8 quẻ đơn (bát quái) và 64 quẻ kép theo thứ tự Văn Vương.
// Dữ liệu sinh sẵn ở gen/tools_kinhdich_data.g.dart. Trigram / HexData là Map<String, dynamic>:
//   Trigram {id, name, nature, symbol, hanh, direction, family, lines, trait}
//   HexData {n, short, han, upper, lower, level, meaning, cv, tc, tl, hao}
// ignore_for_file: constant_identifier_names
import '../../gen/tools_kinhdich_data.g.dart';

export '../../gen/tools_kinhdich_data.g.dart';

typedef Trigram = Map<String, dynamic>;
typedef HexData = Map<String, dynamic>;

Trigram trigram(int id) => TRIGRAMS[id - 1] as Trigram;

/// Tên đầy đủ: "Thuần Càn", "Thiên Phong Cấu"…
String hexName(HexData h) => h['upper'] == h['lower']
    ? 'Thuần ${trigram(h['upper'] as int)['name']}'
    : '${trigram(h['upper'] as int)['nature']} ${trigram(h['lower'] as int)['nature']} ${h['short']}';

/// Tên hào kiểu cổ: Sơ Cửu, Lục Nhị, Thượng Lục…
String haoLabel(int i, bool yang) {
  final v = yang ? 'Cửu' : 'Lục';
  if (i == 0) return 'Sơ $v';
  if (i == 5) return 'Thượng $v';
  return '$v ${HAO_NAME[i]}';
}
