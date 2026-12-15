// Port của backend/src/tools/doisong/vankhan-data.ts — văn khấn cổ truyền (dữ liệu sinh sẵn ở
// gen/tools_doisong_vankhan_data.g.dart; VanKhan là Map {id, title, cat, when, offerings, text}).
import '../../gen/tools_doisong_vankhan_data.g.dart';
import 'util.dart';

export '../../gen/tools_doisong_vankhan_data.g.dart';

typedef VanKhan = Map<String, dynamic>;

List<VanKhan> searchVanKhan(String q, [String? cat]) {
  final all = VAN_KHAN.cast<VanKhan>();
  final pool = cat != null ? all.where((v) => v['cat'] == cat).toList() : all.toList();
  final f = fold(q);
  if (f.isEmpty) return pool;
  return pool.where((v) => fold('${v['title']} ${v['when']}').contains(f)).toList();
}
