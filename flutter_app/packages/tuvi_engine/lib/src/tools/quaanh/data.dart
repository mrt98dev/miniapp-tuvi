// Port của backend/src/tools/quaanh/data.ts (phần hàm; dữ liệu ở gen/tools_quaanh_data.g.dart).
import '../../gen/tools_quaanh_data.g.dart';

export '../../gen/tools_quaanh_data.g.dart';

typedef MoleEntry = Map<String, dynamic>;

String _bodyJoin(Object? k) => ((k as Map)['body'] as List).join(' ');

String palmPrompt(String hand) => [
      'Ảnh đính kèm là ảnh lòng bàn tay ${hand == 'trai' ? 'TRÁI' : 'PHẢI'} của người dùng.',
      'Nhiệm vụ: đọc chỉ tay từ ảnh theo trình tự:',
      '1. Kiểm tra ảnh: nếu ảnh không phải lòng bàn tay, quá mờ, quá tối, bị che hoặc không thấy rõ các đường chỉ, hãy nói rõ là KHÔNG ĐỌC ĐƯỢC và hướng dẫn chụp lại (đủ sáng, mở thẳng bàn tay, chụp chính diện, lấy nét lòng bàn tay). Không được đoán bừa.',
      '2. Hình dáng bàn tay (Đất, Khí, Lửa, Nước) dựa trên tỉ lệ lòng bàn tay và ngón tay.',
      '3. Đường Sinh đạo, Trí đạo, Tâm đạo, Định mệnh: mô tả những gì thấy được (độ dài, độ sâu, hướng, chỗ đứt, nhánh) rồi giải nghĩa.',
      '4. Các gò nổi bật (Kim Tinh, Mộc Tinh, Thổ Tinh, Thái Dương, Thủy Tinh, Thái Âm) nếu nhìn thấy.',
      '5. Tổng kết tính cách, điểm mạnh, điều cần lưu ý và lời khuyên.',
      'Chỉ nói về những gì thực sự nhìn thấy trong ảnh; phần nào không rõ thì nói là không rõ. Nhắc rằng chỉ tay mang tính tham khảo.',
      '',
      'Kiến thức tham khảo:',
      ...PALM_LINES.map((k) => '- ${(k as Map)['title']}: ${_bodyJoin(k)}'),
      ...PALM_SHAPES.map((k) => '- ${(k as Map)['title']} (${k['sub']}): ${(k['body'] as List)[0]}'),
      ...((PALM_MOUNTS[0] as Map)['body'] as List).map((b) => '- $b'),
    ].join('\n');

String facePrompt() => [
      'Ảnh đính kèm là ảnh khuôn mặt của người dùng.',
      'Nhiệm vụ: xem nhân tướng theo trình tự:',
      '1. Kiểm tra ảnh: nếu không thấy rõ một khuôn mặt chính diện (bị nghiêng nhiều, che khuất, quá mờ, quá tối, nhiều người) thì nói rõ là KHÔNG ĐỌC ĐƯỢC và hướng dẫn chụp lại. Không đoán bừa.',
      '2. Hình dáng khuôn mặt và Tam đình (thượng, trung, hạ đình) cân đối thế nào.',
      '3. Ngũ quan: trán, lông mày, mắt, mũi, miệng, cằm, tai — mô tả những gì thấy rồi giải nghĩa theo nhân tướng học.',
      '4. Tổng kết: tính cách, điểm mạnh, sự nghiệp, tình cảm, lời khuyên.',
      'Quy tắc: lời lẽ tôn trọng, tích cực và mang tính xây dựng. Không bình luận về độ đẹp xấu, cân nặng, chủng tộc, tôn giáo, sức khỏe bệnh lý; không đoán danh tính. Nhắc rằng nhân tướng chỉ mang tính tham khảo văn hóa.',
      '',
      'Kiến thức tham khảo:',
      ...FACE_KNOWLEDGE.map((k) => '- ${(k as Map)['title']}: ${_bodyJoin(k)}'),
    ].join('\n');

String moleText(MoleEntry e, String gender) {
  final extra = gender == 'nam' ? e['nam'] as String? : e['nu'] as String?;
  return '${e['name']} — ${TONE_LABEL[e['tone']]}: ${e['meaning']}${extra != null && extra.isNotEmpty ? ' $extra' : ''}';
}

String molePrompt(List<MoleEntry> picked, String gender, bool hasImage) => [
      'Giới tính: ${gender == 'nam' ? 'nam' : 'nữ'}.',
      'Người dùng muốn xem ý nghĩa nốt ruồi theo quan niệm dân gian Việt Nam / nhân tướng học.',
      picked.isNotEmpty
          ? 'Các vị trí đã chọn và nghĩa tra cứu:\n${picked.map((e) => '- ${moleText(e, gender)}').join('\n')}'
          : 'Người dùng chưa chọn vị trí nào trên sơ đồ.',
      hasImage
          ? 'Có ảnh đính kèm: xác định các nốt ruồi nhìn rõ trên mặt và đối chiếu kiến thức dân gian; nếu ảnh không rõ thì nói rõ là không đọc được.'
          : '',
      'Tổng hợp ý nghĩa, liên hệ các nốt ruồi với nhau, đưa lời khuyên tích cực.',
      'Luôn nhắc: đây là quan niệm dân gian; nếu nốt ruồi thay đổi bất thường thì nên đi khám da liễu. Không chẩn đoán bệnh.',
    ].where((s) => s.isNotEmpty).join('\n');

String signaturePrompt(String name) => [
      'Ảnh đính kèm là chữ ký của người dùng${name.isNotEmpty ? ' (tên: $name)' : ''}.',
      'Nhiệm vụ: phân tích chữ ký theo bút tự học (graphology) và quan niệm dân gian về chữ ký đẹp:',
      '1. Nếu ảnh không có chữ ký rõ ràng thì nói KHÔNG ĐỌC ĐƯỢC và hướng dẫn ký lại.',
      '2. Mô tả: hướng (đi lên/ngang/xuống), độ lớn, lực nét, độ nghiêng, độ rõ ràng, nét mở đầu, nét kết thúc, gạch chân, vòng khép kín.',
      '3. Giải nghĩa tính cách từ các đặc điểm trên.',
      '4. Gợi ý chỉnh sửa để chữ ký hài hòa, may mắn hơn (cụ thể, dễ làm).',
      'Nhắc rằng bút tự học mang tính tham khảo.',
      '',
      'Kiến thức tham khảo:',
      ...SIGNATURE_TIPS.map((k) => '- ${(k as Map)['title']}: ${_bodyJoin(k)}'),
    ].join('\n');
