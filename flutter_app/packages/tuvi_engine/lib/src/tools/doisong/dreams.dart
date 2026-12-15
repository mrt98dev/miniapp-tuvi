// Port của backend/src/tools/doisong/dreams.ts — từ điển giải mộng (dữ liệu sinh sẵn ở
// gen/tools_doisong_dreams.g.dart; Dream là Map {key, cat, meaning, numbers}).
import '../../gen/tools_doisong_dreams.g.dart';
import '../../js.dart';
import 'util.dart';

export '../../gen/tools_doisong_dreams.g.dart';

typedef Dream = Map<String, dynamic>;

List<String> _nums(Dream d) => (d['numbers'] as List).cast<String>();

/// Tìm theo từ khóa (ưu tiên khớp tên, sau đó khớp nghĩa).
List<Dream> searchDreams(String q, [String? cat]) {
  final all = DREAMS.cast<Dream>();
  final pool = cat != null ? all.where((d) => d['cat'] == cat).toList() : all.toList();
  final f = fold(q);
  if (f.isEmpty) return pool;
  final byKey = pool.where((d) => fold(d['key'] as String).contains(f)).toList();
  final byMeaning = pool.where((d) => !byKey.contains(d) && fold(d['meaning'] as String).contains(f)).toList();
  return [...byKey, ...byMeaning];
}

/// Các mục có tên xuất hiện trong lời kể giấc mơ (khớp cả cụm từ).
List<Dream> matchDreams(String story, [int limit = 12]) {
  final nonAlnum = RegExp('[^a-z0-9]+');
  final f = ' ${fold(story).replaceAll(nonAlnum, ' ')} ';
  final hits = DREAMS.cast<Dream>().where((d) => fold(d['key'] as String)
      .split(RegExp(r',\s*'))
      .any((k) => f.contains(' ${k.replaceAll(nonAlnum, ' ').trim()} ')));
  final sorted = stableSort(hits, (Dream a, Dream b) => (b['key'] as String).length - (a['key'] as String).length);
  return sorted.length > limit ? sorted.sublist(0, limit) : sorted;
}

/// Hướng dẫn cho AI kèm các mục từ điển khớp với lời kể.
String dreamPrompt(List<Dream> matched) => [
      'Người dùng kể lại giấc mơ (ở câu hỏi). Hãy giải mộng theo quan niệm dân gian Việt Nam, kết hợp góc nhìn tâm lý học (giấc mơ phản ánh cảm xúc, lo lắng, mong muốn).',
      matched.isNotEmpty
          ? 'Các mục tra được trong từ điển giải mộng:\n${matched.map((d) => '- Mơ thấy ${d['key']}: ${d['meaning']} (con số theo sổ mơ: ${_nums(d).join(', ')})').join('\n')}'
          : 'Không tra được mục nào trong từ điển — hãy giải theo hiểu biết dân gian chung.',
      'Trình bày: ý nghĩa chính của giấc mơ → từng hình ảnh nổi bật → góc nhìn tâm lý → lời khuyên. Có thể nhắc con số theo sổ mơ nhưng nói rõ chỉ để tham khảo vui, không khuyến khích cờ bạc.',
    ].join('\n');
