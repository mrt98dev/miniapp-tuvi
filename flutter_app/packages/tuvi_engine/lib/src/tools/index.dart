// Port của backend/src/tools/index.ts: gộp handler của mọi nhóm công cụ.
import 'types.dart';
import 'bazi/api.dart' as bazi;
import 'canxuong/api.dart' as canxuong;
import 'congiap/api.dart' as congiap;
import 'doisong/api.dart' as doisong;
import 'gieoque/api.dart' as gieoque;
import 'kinhdich/api.dart' as kinhdich;
import 'phongthuy/api.dart' as phongthuy;
import 'quaanh/api.dart' as quaanh;
import 'tarot/api.dart' as tarot;
import 'thansohoc/api.dart' as thansohoc;
import 'tinhduyen/api.dart' as tinhduyen;
import 'tuvi/api.dart' as tuvi;
import 'vanhan/api.dart' as vanhan;
import 'vanmenh/api.dart' as vanmenh;
import 'xemngay/api.dart' as xemngay;
import 'xemtuoi/api.dart' as xemtuoi;

final Map<String, ToolHandler> handlers = {
  ...bazi.handlers,
  ...canxuong.handlers,
  ...congiap.handlers,
  ...doisong.handlers,
  ...gieoque.handlers,
  ...kinhdich.handlers,
  ...phongthuy.handlers,
  ...quaanh.handlers,
  ...tarot.handlers,
  ...thansohoc.handlers,
  ...tinhduyen.handlers,
  ...tuvi.handlers,
  ...vanhan.handlers,
  ...vanmenh.handlers,
  ...xemngay.handlers,
  ...xemtuoi.handlers,
};
