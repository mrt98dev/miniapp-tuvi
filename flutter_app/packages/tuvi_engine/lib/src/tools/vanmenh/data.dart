// Port của backend/src/tools/vanmenh/data.ts (chỉ có dữ liệu; sinh sẵn ở gen/tools_vanmenh_data.g.dart).
// NUMBER_INFO / HANH_INFO / NAP_AM_INFO là Map khóa chuỗi ('1'…'33', 'Kim'…, tên nạp âm);
// CON_GIAP_INFO / CAN_INFO là List theo chỉ số chi / can.
import '../../gen/tools_vanmenh_data.g.dart';

export '../../gen/tools_vanmenh_data.g.dart';

/// NUMBER_INFO[n] của TS (null nếu không có).
Map<String, dynamic>? numberInfo(int n) => NUMBER_INFO['$n'] as Map<String, dynamic>?;

/// HANH_INFO[h].
Map<String, dynamic> hanhInfo(String h) => HANH_INFO[h] as Map<String, dynamic>;

/// CON_GIAP_INFO[chi].
Map<String, dynamic> conGiapInfo(int chi) => CON_GIAP_INFO[chi] as Map<String, dynamic>;

/// NAP_AM_INFO[name] (null nếu không có).
Map<String, dynamic>? napAmInfo(String name) => NAP_AM_INFO[name] as Map<String, dynamic>?;
