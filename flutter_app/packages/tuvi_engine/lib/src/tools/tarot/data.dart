// Port của backend/src/tools/tarot/data.ts (phần hàm; dữ liệu ở gen/tools_tarot_data.g.dart).
import '../../gen/tools_tarot_data.g.dart';

export '../../gen/tools_tarot_data.g.dart';

typedef TarotCard = Map<String, dynamic>;

const _rankVi = ['', 'Át', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Thị Đồng', 'Hiệp Sĩ', 'Hoàng Hậu', 'Vua'];
const _roman = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

TarotCard cardAt(int i) => CARDS[i] as TarotCard;

/// Nhãn góc trên của lá bài.
String cardLabel(TarotCard c) {
  final n = c['number'] as int;
  if (c['suit'] == 'major') return _roman[n];
  if (n == 1) return 'Át';
  if (n <= 10) return _roman[n];
  return _rankVi[n];
}

String cardSymbol(TarotCard c) =>
    c['suit'] == 'major' ? MAJOR_EMOJI[c['number'] as int] as String : (SUIT_INFO[c['suit']] as Map)['symbol'] as String;

String suitLine(TarotCard c) {
  final s = SUIT_INFO[c['suit']] as Map;
  return c['suit'] == 'major' ? '${s['vi']} · ${s['theme']}' : 'Chất ${s['vi']} (${s['element']}) · ${s['theme']}';
}
