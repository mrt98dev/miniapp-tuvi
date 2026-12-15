// SINH TỰ ĐỘNG từ backend/src/tools/tarot/engine.ts bởi tool/gen_data.mts — không sửa tay.
// ignore_for_file: constant_identifier_names, prefer_single_quotes, lines_longer_than_80_chars

const Map<String, dynamic> DEFAULT_POSITIONS = <String, dynamic>{
  '1': <dynamic>['Thông điệp'],
  '3': <dynamic>['Quá khứ', 'Hiện tại', 'Tương lai'],
  '5': <dynamic>['Hiện tại', 'Trở ngại', 'Gốc rễ', 'Lời khuyên', 'Kết quả'],
};

const Map<String, dynamic> TOPICS = <String, dynamic>{
  'tinh-yeu': <String, dynamic>{
    'toolId': 'tarot-tinh-yeu',
    'title': 'Tình yêu & tình cảm',
    'focus': 'love',
    'focusLabel': 'Tình cảm',
    'suggestions': <dynamic>[
      'Người ấy nghĩ gì về tôi?',
      'Mối quan hệ này sẽ đi về đâu?',
      'Khi nào tôi gặp được người phù hợp?',
      'Tôi có nên quay lại với người cũ?',
    ],
  },
  'cong-viec': <String, dynamic>{
    'toolId': 'tarot-cong-viec',
    'title': 'Công việc & sự nghiệp',
    'focus': 'work',
    'focusLabel': 'Công việc',
    'suggestions': <dynamic>[
      'Tôi có nên đổi việc không?',
      'Công việc sắp tới của tôi thế nào?',
      'Dự án này có thành công không?',
      'Làm sao để được thăng tiến?',
    ],
  },
  'tai-chinh': <String, dynamic>{
    'toolId': 'tarot-tai-chinh',
    'title': 'Tài chính & tiền bạc',
    'focus': 'money',
    'focusLabel': 'Tài chính',
    'suggestions': <dynamic>[
      'Tài chính của tôi sắp tới ra sao?',
      'Có nên đầu tư khoản này không?',
      'Làm sao để cải thiện thu nhập?',
      'Khi nào tôi trả hết nợ?',
    ],
  },
  'ban-than': <String, dynamic>{
    'toolId': 'tarot-ban-than',
    'title': 'Bản thân & tương lai',
    'focus': 'general',
    'focusLabel': 'Ý nghĩa',
    'suggestions': <dynamic>[
      'Tôi cần thay đổi điều gì ở bản thân?',
      'Tương lai gần của tôi thế nào?',
      'Điều gì đang cản trở tôi?',
      'Thế mạnh của tôi là gì?',
    ],
  },
  'moi-quan-he': <String, dynamic>{
    'toolId': 'tarot-moi-quan-he',
    'title': 'Mối quan hệ',
    'focus': 'love',
    'focusLabel': 'Quan hệ',
    'suggestions': <dynamic>[
      'Quan hệ của tôi với gia đình thế nào?',
      'Đồng nghiệp này có đáng tin không?',
      'Làm sao để hòa giải với bạn tôi?',
      'Tôi nên ứng xử ra sao với người này?',
    ],
    'positions': <String, dynamic>{
      '3': <dynamic>['Bạn', 'Người kia', 'Mối quan hệ'],
      '5': <dynamic>['Bạn', 'Người kia', 'Điều gắn kết', 'Thử thách', 'Hướng đi'],
    },
  },
  'tuan-thang': <String, dynamic>{
    'toolId': 'tarot-tuan-thang',
    'title': 'Tuần / tháng tới',
    'focus': 'general',
    'focusLabel': 'Ý nghĩa',
    'suggestions': <dynamic>[
      'Tuần này của tôi sẽ thế nào?',
      'Tháng tới tôi cần lưu ý gì?',
      'Tuần này có tin vui không?',
      'Tháng này tài lộc ra sao?',
    ],
    'positions': <String, dynamic>{
      '1': <dynamic>['Năng lượng chính'],
      '3': <dynamic>['Đầu kỳ', 'Giữa kỳ', 'Cuối kỳ'],
      '5': <dynamic>['Tổng quan', 'Công việc', 'Tình cảm', 'Tài chính', 'Lời khuyên'],
    },
  },
};
