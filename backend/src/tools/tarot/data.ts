// Bộ Tarot Rider-Waite 78 lá — ý nghĩa tiếng Việt (diễn giải riêng, mang tính tham khảo).

export type Suit = 'major' | 'gay' | 'coc' | 'kiem' | 'tien';

export interface TarotCard {
  /** Chỉ số 0–77: 0–21 Ẩn chính, rồi Gậy, Cốc, Kiếm, Tiền (mỗi chất 14 lá). */
  index: number;
  id: string;
  vi: string;
  en: string;
  suit: Suit;
  /** Ẩn chính: 0–21. Ẩn phụ: 1 (Át) … 10, 11 Thị đồng, 12 Hiệp sĩ, 13 Hoàng hậu, 14 Vua. */
  number: number;
  kwUp: string;
  kwRev: string;
  up: string;
  rev: string;
  love: string;
  work: string;
  money: string;
  advice: string;
}

export const SUIT_INFO: Record<Suit, { vi: string; en: string; symbol: string; element: string; theme: string }> = {
  major: { vi: 'Ẩn chính', en: 'Major Arcana', symbol: '✶', element: '', theme: 'Bài học lớn của cuộc đời' },
  gay: { vi: 'Gậy', en: 'Wands', symbol: '🪄', element: 'Lửa', theme: 'Đam mê, hành động, ý chí' },
  coc: { vi: 'Cốc', en: 'Cups', symbol: '🏆', element: 'Nước', theme: 'Cảm xúc, tình cảm, trực giác' },
  kiem: { vi: 'Kiếm', en: 'Swords', symbol: '⚔️', element: 'Khí', theme: 'Lý trí, xung đột, sự thật' },
  tien: { vi: 'Tiền', en: 'Pentacles', symbol: '🪙', element: 'Đất', theme: 'Tiền bạc, công việc, vật chất' },
};

export const MAJOR_EMOJI = ['🎒', '♾️', '📜', '🌾', '🏛', '🔑', '💞', '🏇', '🦁', '🏮', '☸', '⚖️', '🙃', '🥀', '🏺', '⛓', '🌩', '⭐', '🌙', '☀️', '📯', '🌍'];

type Row = [kwUp: string, kwRev: string, up: string, rev: string, love: string, work: string, money: string, advice: string];

const MAJOR: [en: string, vi: string, ...Row][] = [
  ['The Fool', 'Kẻ Khờ', 'khởi đầu mới, tự do, hồn nhiên, dám thử', 'liều lĩnh, thiếu chuẩn bị, chần chừ',
    'Một chặng đường mới đang mở ra. Bạn có thể bước đi với tâm thế cởi mở, tin vào những điều chưa biết.',
    'Hăng hái nhưng thiếu tính toán, hoặc ngược lại, nỗi sợ khiến bạn mãi không dám bắt đầu.',
    'Mối quan hệ tươi mới, vô tư; người độc thân dễ gặp duyên bất ngờ.',
    'Cơ hội thử việc mới, khởi nghiệp hay rẽ hướng — học nhanh và giữ sự linh hoạt.',
    'Tránh chi tiêu bốc đồng; khoản đầu tư mới cần tìm hiểu kỹ trước khi xuống tiền.',
    'Cứ bước đi, nhưng nhớ nhìn đường.'],
  ['The Magician', 'Nhà Ảo Thuật', 'chủ động, tài năng, tập trung, biến ý tưởng thành thật', 'thao túng, phân tán, tài năng bị bỏ phí',
    'Bạn đang có đủ công cụ trong tay. Khi tập trung ý chí, ý tưởng có thể trở thành hiện thực.',
    'Năng lực bị phân tán hoặc dùng sai chỗ; cẩn thận lời hứa hào nhoáng, kể cả từ chính mình.',
    'Bạn có sức hút và biết cách bày tỏ; hãy chân thành thay vì "diễn".',
    'Thời điểm tốt để thuyết trình, bán hàng, khởi động dự án bằng kỹ năng sẵn có.',
    'Có khả năng tạo thêm nguồn thu từ tay nghề; tránh các lời mời làm giàu nhanh.',
    'Dùng đúng thứ bạn đang có, ngay bây giờ.'],
  ['The High Priestess', 'Nữ Tư Tế', 'trực giác, bí ẩn, lắng nghe bên trong, tri thức ẩn', 'phớt lờ trực giác, bí mật bị che giấu, xa cách',
    'Câu trả lời nằm bên trong bạn. Hãy chậm lại, quan sát và tin vào cảm nhận tinh tế của mình.',
    'Bạn đang gạt đi tiếng nói bên trong, hoặc có điều gì đó bị giấu kín chưa được nói ra.',
    'Tình cảm sâu sắc nhưng kín đáo; có điều chưa được bày tỏ giữa hai người.',
    'Nên quan sát, thu thập thông tin trước khi hành động; tin vào linh cảm khi đánh giá người khác.',
    'Đừng quyết định tài chính khi thông tin còn mù mờ.',
    'Im lặng một chút để nghe rõ chính mình.'],
  ['The Empress', 'Nữ Hoàng', 'sung túc, nuôi dưỡng, sáng tạo, nữ tính, sinh sôi', 'phụ thuộc, bỏ bê bản thân, bế tắc sáng tạo',
    'Giai đoạn đủ đầy và sinh sôi. Sự chăm sóc bạn gieo xuống đang bắt đầu đơm hoa.',
    'Bạn đang cho đi quá nhiều mà quên chăm sóc mình, hoặc nguồn cảm hứng tạm cạn.',
    'Tình yêu ấm áp, chăm chút; có thể là tin vui về gia đình, con cái.',
    'Dự án phát triển tốt; công việc sáng tạo, chăm sóc, nghệ thuật rất thuận.',
    'Tài chính ổn định, có của ăn của để; chi tiêu cho sự thoải mái ở mức vừa phải.',
    'Nuôi dưỡng những gì bạn muốn lớn lên.'],
  ['The Emperor', 'Hoàng Đế', 'kỷ luật, quyền lực, trật tự, trách nhiệm, che chở', 'độc đoán, cứng nhắc, mất kiểm soát',
    'Cần cấu trúc và kỷ luật. Bạn có khả năng dẫn dắt nếu đặt ra nguyên tắc rõ ràng.',
    'Kiểm soát quá mức hoặc thiếu kỷ luật; quyền lực bị lạm dụng, quan hệ trên dưới căng thẳng.',
    'Quan hệ cần sự ổn định và cam kết; tránh áp đặt người kia.',
    'Vai trò lãnh đạo, quản lý; làm việc với cấp trên hay cơ quan nhà nước thuận nếu theo đúng quy trình.',
    'Lập kế hoạch tài chính chặt chẽ, có ngân sách rõ ràng.',
    'Đặt luật chơi rõ ràng, rồi giữ lấy nó.'],
  ['The Hierophant', 'Giáo Hoàng', 'truyền thống, niềm tin, người thầy, khuôn phép', 'phá lệ, nghi ngờ khuôn mẫu, giáo điều',
    'Đi theo con đường đã được kiểm chứng, học từ người có kinh nghiệm hoặc truyền thống.',
    'Bạn muốn thoát khỏi khuôn khổ cũ, hoặc đang bị ràng buộc bởi lề lối không còn phù hợp.',
    'Quan hệ hướng tới cam kết chính thức, được gia đình chấp thuận.',
    'Môi trường có quy chuẩn; nên học hỏi từ người hướng dẫn, thi cử, chứng chỉ thuận lợi.',
    'Chọn cách quản lý tiền an toàn, truyền thống thay vì mạo hiểm.',
    'Tìm một người thầy, hoặc trở thành người thầy.'],
  ['The Lovers', 'Tình Nhân', 'tình yêu, hòa hợp, lựa chọn, giá trị chung', 'bất hòa, lựa chọn sai, mất cân bằng',
    'Một sự gắn kết sâu sắc, hoặc một lựa chọn quan trọng dựa trên giá trị thật của bạn.',
    'Mâu thuẫn giá trị, quan hệ lệch nhịp, hoặc bạn đang né tránh một quyết định.',
    'Hòa hợp, tâm đầu ý hợp; người độc thân có thể gặp người rất hợp.',
    'Hợp tác tốt; đứng trước lựa chọn nghề nghiệp — hãy chọn điều đúng với giá trị của mình.',
    'Cân nhắc tài chính chung; quyết định chi tiêu cần sự đồng thuận.',
    'Chọn bằng trái tim nhưng đừng bỏ quên lý trí.'],
  ['The Chariot', 'Cỗ Xe', 'quyết tâm, chiến thắng, kiểm soát, tiến lên', 'mất phương hướng, nóng vội, giằng co',
    'Ý chí mạnh mẽ giúp bạn vượt chướng ngại. Giữ tay lái vững thì sẽ tới đích.',
    'Các lực kéo theo nhiều hướng; bạn mất kiểm soát hoặc đang cố quá sức.',
    'Cần chủ động theo đuổi; vượt qua khác biệt để cùng tiến.',
    'Thăng tiến nhờ nỗ lực; thuận cho dự án cần tốc độ, cạnh tranh.',
    'Đạt mục tiêu tài chính nếu kỷ luật; có thể liên quan mua xe, đi lại.',
    'Nắm chặt dây cương, nhìn thẳng phía trước.'],
  ['Strength', 'Sức Mạnh', 'can đảm, kiên nhẫn, dịu dàng mà vững vàng, tự chủ', 'tự ti, mất bình tĩnh, yếu lòng',
    'Sức mạnh thật đến từ sự bình tĩnh và lòng trắc ẩn, không phải từ cưỡng ép.',
    'Bạn nghi ngờ bản thân, hoặc cảm xúc đang lấn át lý trí.',
    'Kiên nhẫn và dịu dàng giúp hàn gắn; bao dung khuyết điểm của nhau.',
    'Bạn đủ năng lực xử lý áp lực; dùng sự mềm mỏng để thuyết phục.',
    'Kiềm chế ham muốn chi tiêu; kiên trì tích lũy.',
    'Mềm mà không yếu.'],
  ['The Hermit', 'Ẩn Sĩ', 'chiêm nghiệm, tìm kiếm bên trong, cô độc, minh triết', 'cô lập, trốn tránh, lạc lối',
    'Thời gian để lui lại, suy ngẫm và tìm câu trả lời bằng chính ánh đèn của mình.',
    'Ở một mình quá lâu thành cô lập, hoặc bạn đang né tránh việc nhìn vào bên trong.',
    'Cần khoảng lặng để hiểu mình muốn gì trước khi tiến xa.',
    'Hợp nghiên cứu, làm việc độc lập; có thể cần xem lại định hướng.',
    'Sống tối giản, xem lại thói quen chi tiêu.',
    'Đi chậm lại để thấy rõ đường.'],
  ['Wheel of Fortune', 'Bánh Xe Số Phận', 'chu kỳ, vận may, bước ngoặt, thay đổi', 'vận xui tạm thời, cưỡng lại thay đổi',
    'Bánh xe đang quay: một bước ngoặt đến, thường mang theo cơ hội.',
    'Giai đoạn trồi sụt; điều bạn không kiểm soát được đang chi phối — hãy thuận theo và chuẩn bị.',
    'Duyên đến bất ngờ hoặc quan hệ bước sang giai đoạn mới.',
    'Thời cơ thay đổi công việc; nắm bắt khi cơ hội tới.',
    'Tài chính lên xuống theo chu kỳ; đừng đặt cược tất cả.',
    'Thay đổi là điều duy nhất chắc chắn.'],
  ['Justice', 'Công Lý', 'công bằng, sự thật, nhân quả, trách nhiệm', 'bất công, thiếu trung thực, né tránh hệ quả',
    'Gieo gì gặt nấy. Quyết định công bằng và trung thực sẽ mang lại kết quả xứng đáng.',
    'Có sự thiên lệch hoặc thiếu minh bạch; bạn cần nhận trách nhiệm phần mình.',
    'Quan hệ cần sòng phẳng, cho và nhận cân bằng.',
    'Hợp đồng, giấy tờ, pháp lý cần rõ ràng; được đánh giá đúng năng lực.',
    'Xử lý nợ nần, giấy tờ tài chính minh bạch.',
    'Trung thực với người, và với chính mình.'],
  ['The Hanged Man', 'Người Treo Ngược', 'tạm dừng, buông bỏ, nhìn từ góc khác, hy sinh', 'trì hoãn vô ích, bế tắc, hy sinh không đáng',
    'Tạm dừng không phải thất bại. Nhìn vấn đề từ góc khác sẽ thấy lời giải.',
    'Bạn bị kẹt vì không chịu buông; chờ đợi đã quá lâu mà không thay đổi cách nghĩ.',
    'Quan hệ đang lơ lửng; cần nhìn lại kỳ vọng của mỗi người.',
    'Dự án chững lại; dùng thời gian này để học hỏi, điều chỉnh.',
    'Chưa nên quyết định tài chính lớn; chờ thông tin rõ hơn.',
    'Đổi góc nhìn, đổi kết quả.'],
  ['Death', 'Cái Chết', 'kết thúc, chuyển hóa, khép lại để mở ra', 'níu kéo, sợ thay đổi, trì trệ',
    'Một chương khép lại để chương mới bắt đầu. Lá này nói về chuyển hóa, không phải điều xấu theo nghĩa đen.',
    'Bạn đang níu giữ điều đã hết; càng cưỡng lại thì càng mệt mỏi.',
    'Quan hệ thay đổi sâu sắc — hoặc kết thúc, hoặc lột xác thành giai đoạn mới.',
    'Chuyển việc, tái cấu trúc; điều cũ không còn phù hợp sẽ ra đi.',
    'Thay đổi cách quản lý tiền; cắt bỏ khoản chi không cần thiết.',
    'Buông tay để đón điều mới.'],
  ['Temperance', 'Tiết Chế', 'cân bằng, điều độ, hòa hợp, kiên nhẫn', 'mất cân bằng, thái quá, nóng vội',
    'Pha trộn đúng liều lượng: kiên nhẫn và điều độ sẽ đem lại sự hài hòa.',
    'Đang thái quá ở đâu đó — làm việc, ăn uống, chi tiêu hay cảm xúc.',
    'Hai người cùng nhường nhịn, tìm điểm cân bằng.',
    'Phối hợp nhóm tốt; tiến bộ đều đặn hơn là bứt phá.',
    'Cân đối thu chi; tích lũy từ từ.',
    'Vừa đủ là đẹp.'],
  ['The Devil', 'Ác Quỷ', 'ràng buộc, cám dỗ, vật chất, thói quen xấu', 'giải thoát, nhận ra xiềng xích, buông bỏ',
    'Có điều gì đang trói buộc bạn — một thói quen, ham muốn hay mối quan hệ không lành mạnh.',
    'Bạn bắt đầu nhận ra và thoát khỏi sự ràng buộc; dấu hiệu tích cực.',
    'Cẩn thận ghen tuông, chiếm hữu hoặc sức hút thuần thể xác.',
    'Áp lực vật chất, công việc độc hại hoặc làm chỉ vì tiền.',
    'Cảnh giác nợ nần, cờ bạc, mua sắm vô độ.',
    'Xiềng xích thường được khóa từ bên trong.'],
  ['The Tower', 'Tòa Tháp', 'biến cố, sụp đổ đột ngột, thức tỉnh', 'tránh được tai họa, sợ thay đổi, khủng hoảng kéo dài',
    'Một biến cố bất ngờ làm lung lay nền móng, nhưng giúp lộ ra sự thật và xây lại vững hơn.',
    'Bạn né được cú sốc lớn, hoặc đang cố giữ thứ vốn đã nứt vỡ.',
    'Sự thật được phơi bày, có thể gây sóng gió.',
    'Thay đổi đột ngột trong công việc; chuẩn bị phương án dự phòng.',
    'Có thể phát sinh chi phí bất ngờ; nên có quỹ dự phòng.',
    'Cái gì đổ được thì nên để nó đổ.'],
  ['The Star', 'Ngôi Sao', 'hy vọng, chữa lành, cảm hứng, niềm tin', 'mất niềm tin, chán nản, thiếu cảm hứng',
    'Sau giông bão là bình yên. Hy vọng và sự chữa lành đang trở lại.',
    'Bạn đang mất niềm tin vào bản thân; hãy nhớ ánh sao vẫn ở đó.',
    'Tình cảm chân thành, nhẹ nhàng, hàn gắn vết thương cũ.',
    'Ý tưởng sáng tạo được đón nhận; hướng đi dài hạn sáng sủa.',
    'Tài chính dần hồi phục; lạc quan nhưng thực tế.',
    'Giữ hy vọng như giữ ngọn đèn.'],
  ['The Moon', 'Mặt Trăng', 'mơ hồ, lo âu, ảo tưởng, tiềm thức', 'sáng tỏ, vượt qua nỗi sợ, sự thật lộ ra',
    'Mọi thứ chưa rõ ràng; nỗi lo có thể lớn hơn thực tế. Đừng vội tin những gì bề ngoài.',
    'Sương mù tan dần; điều bị che giấu bắt đầu lộ diện.',
    'Nghi ngờ, thiếu minh bạch hoặc cảm xúc rối bời trong quan hệ.',
    'Thông tin chưa đầy đủ; cẩn thận lừa dối hay hiểu lầm.',
    'Tránh đầu tư khi chưa rõ; đọc kỹ điều khoản.',
    'Chờ trăng sáng rồi hãy đi.'],
  ['The Sun', 'Mặt Trời', 'thành công, niềm vui, sáng sủa, sức sống', 'niềm vui bị che khuất, chủ quan, chậm trễ',
    'Một trong những lá tốt nhất: niềm vui, thành công và sự rõ ràng.',
    'Vẫn tích cực nhưng bị trì hoãn, hoặc quá tự tin dẫn tới chủ quan.',
    'Hạnh phúc, công khai, ấm áp; tin vui về gia đình.',
    'Thành tựu được ghi nhận, năng lượng dồi dào.',
    'Tài chính khả quan, có thể có khoản thưởng.',
    'Hãy tỏa sáng, không cần giấu mình.'],
  ['Judgement', 'Phán Xét', 'thức tỉnh, đánh giá lại, tiếng gọi, tái sinh', 'tự phán xét khắt khe, bỏ lỡ tiếng gọi, hối tiếc',
    'Thời điểm nhìn lại, rút bài học và đón nhận một tiếng gọi mới.',
    'Bạn quá khắt khe với chính mình hoặc chần chừ trước bước chuyển.',
    'Có thể gặp lại người cũ, hoặc nhìn lại để làm mới quan hệ.',
    'Đánh giá, xét duyệt, cơ hội thứ hai; đi theo tiếng gọi nghề nghiệp.',
    'Rà soát lại tài chính, giải quyết các khoản tồn đọng.',
    'Tha thứ cho mình, rồi đứng dậy.'],
  ['The World', 'Thế Giới', 'hoàn thành, viên mãn, trọn vẹn, du hành', 'dang dở, thiếu một bước, trì hoãn kết thúc',
    'Một chu kỳ hoàn tất trọn vẹn. Bạn gặt hái thành quả và sẵn sàng cho hành trình mới.',
    'Gần tới đích nhưng còn dang dở; cần hoàn thành nốt phần còn thiếu.',
    'Quan hệ viên mãn, gắn bó; có thể tiến tới hôn nhân.',
    'Hoàn thành dự án lớn, được công nhận; cơ hội làm việc xa hoặc quốc tế.',
    'Đạt mục tiêu tài chính; ổn định.',
    'Ăn mừng, rồi bắt đầu vòng mới.'],
];

const MINOR: Record<Exclude<Suit, 'major'>, Row[]> = {
  gay: [
    ['cảm hứng, khởi đầu, đam mê mới', 'trì hoãn, thiếu động lực', 'Một tia lửa mới: ý tưởng, đam mê hoặc cơ hội vừa nhen lên.', 'Ý tưởng chưa thành hình, nhiệt huyết bị dập tắt.', 'Sức hút mạnh, quan hệ mới đầy hứng khởi.', 'Khởi động dự án, có ý tưởng sáng tạo.', 'Cơ hội kiếm tiền mới từ sáng kiến.', 'Đốt lửa ngay khi còn hứng.'],
    ['lập kế hoạch, tầm nhìn, lựa chọn hướng đi', 'sợ rủi ro, kế hoạch mơ hồ', 'Bạn đứng trước bản đồ, cân nhắc mở rộng tầm nhìn.', 'Ngại bước ra khỏi vùng an toàn.', 'Cân nhắc tương lai chung, có thể yêu xa.', 'Lập kế hoạch dài hạn, mở rộng thị trường.', 'Tính toán đầu tư dài hạn.', 'Nhìn xa, rồi bước một bước.'],
    ['mở rộng, chờ kết quả, nhìn xa', 'chậm trễ, kỳ vọng hụt', 'Hạt giống đã gieo, nay chờ thuyền về; tầm nhìn mở rộng.', 'Kết quả chậm hơn mong đợi.', 'Quan hệ phát triển, có thể liên quan đi xa.', 'Hợp tác, xuất khẩu, mở rộng thuận lợi.', 'Thu nhập tăng dần.', 'Kiên nhẫn chờ con thuyền.'],
    ['ăn mừng, ổn định, mái ấm', 'bất ổn trong nhà, thiếu gắn kết', 'Niềm vui, sự ổn định; một cột mốc đáng ăn mừng.', 'Không khí gia đình chưa yên.', 'Đính hôn, về chung nhà, ra mắt gia đình.', 'Hoàn thành giai đoạn, ăn mừng cùng nhóm.', 'Chi cho nhà cửa, sự kiện vui.', 'Dừng lại ăn mừng chặng đã qua.'],
    ['cạnh tranh, va chạm, bất đồng', 'né xung đột, mâu thuẫn ngầm', 'Nhiều ý kiến va chạm; cạnh tranh có thể kích thích tiến bộ.', 'Xung đột âm ỉ không được nói ra.', 'Hay cãi vặt; cần lắng nghe nhau.', 'Cạnh tranh nội bộ hoặc thị trường gay gắt.', 'Tranh chấp nhỏ về tiền.', 'Tranh luận để tìm ra cách, không để thắng.'],
    ['chiến thắng, được công nhận, tự hào', 'kiêu ngạo, thiếu ghi nhận', 'Thành công được công nhận, bạn tự tin tiến lên.', 'Chờ ghi nhận mãi không tới, hoặc tự mãn.', 'Được người kia trân trọng, tự hào về nhau.', 'Thăng chức, khen thưởng, thắng thầu.', 'Phần thưởng xứng đáng.', 'Nhận vinh quang, nhưng giữ khiêm tốn.'],
    ['bảo vệ lập trường, kiên định', 'kiệt sức, buông xuôi', 'Bạn phải giữ vững quan điểm trước nhiều áp lực.', 'Mệt mỏi vì phải chống đỡ quá nhiều.', 'Bảo vệ mối quan hệ trước tác động bên ngoài.', 'Giữ vị trí trước cạnh tranh.', 'Bảo vệ tài sản, không nhượng bộ vô lý.', 'Đứng vững ở chỗ cao.'],
    ['tốc độ, tin tức, tiến triển nhanh', 'vội vàng, trì hoãn, lỡ nhịp', 'Mọi việc tăng tốc, tin tức đến dồn dập.', 'Vội quá hóa hỏng, hoặc mọi thứ bị chặn lại.', 'Tình cảm tiến triển nhanh, tin nhắn bất ngờ.', 'Công việc chuyển động nhanh, đi công tác.', 'Dòng tiền về nhanh.', 'Đi nhanh nhưng giữ thăng bằng.'],
    ['bền bỉ, phòng thủ, trận cuối', 'kiệt sức, đa nghi', 'Bạn đã qua nhiều thử thách; còn một chặng nữa thôi.', 'Quá mệt và cảnh giác thái quá.', 'Vết thương cũ khiến bạn dè dặt.', 'Cố gắng thêm chút nữa để về đích.', 'Giữ quỹ phòng thân.', 'Gắng thêm một bước.'],
    ['gánh nặng, trách nhiệm, quá tải', 'buông bớt, ủy thác', 'Bạn đang gánh quá nhiều việc.', 'Đến lúc đặt bớt gánh nặng xuống.', 'Một người gánh hết trách nhiệm trong quan hệ.', 'Quá tải; cần ủy thác, sắp xếp ưu tiên.', 'Áp lực nợ nần, chi phí.', 'Không ai bắt bạn mang hết.'],
    ['hào hứng, khám phá, tin tốt', 'trẻ con, thiếu định hướng', 'Tin vui, ý tưởng mới, tinh thần ham học hỏi.', 'Nhiệt tình nhưng thiếu kiên trì.', 'Tán tỉnh vui vẻ, lời mời bất ngờ.', 'Cơ hội học việc, thử sức mới.', 'Ý tưởng kiếm tiền nhỏ.', 'Tò mò là khởi đầu tốt.'],
    ['phiêu lưu, dũng cảm, bốc đồng', 'nóng nảy, liều lĩnh', 'Năng lượng mạnh, dám hành động và theo đuổi.', 'Hành động thiếu suy nghĩ, bỏ dở giữa chừng.', 'Say nắng mãnh liệt nhưng dễ nguội.', 'Theo đuổi mục tiêu quyết liệt; đổi việc.', 'Chi tiêu bốc đồng.', 'Can đảm nhưng đừng liều.'],
    ['tự tin, ấm áp, quyết đoán', 'ghen tị, nóng tính, đòi hỏi', 'Bạn tự tin, cuốn hút và truyền cảm hứng.', 'Tự tin bị lung lay hoặc biến thành kiểm soát.', 'Người yêu nồng nhiệt, chân thành.', 'Lãnh đạo bằng sức hút, được tin tưởng.', 'Tự chủ tài chính tốt.', 'Tỏa sáng mà vẫn ấm áp.'],
    ['tầm nhìn, lãnh đạo, quyết đoán', 'độc đoán, nóng vội', 'Người dẫn dắt có tầm nhìn, dám chịu trách nhiệm.', 'Áp đặt, kỳ vọng quá cao ở người khác.', 'Người bạn đời mạnh mẽ, đáng tin.', 'Khởi nghiệp, làm chủ, dẫn dắt dự án lớn.', 'Tầm nhìn đầu tư dài hạn.', 'Dẫn đường bằng ví dụ.'],
  ],
  coc: [
    ['tình cảm mới, cảm xúc tràn đầy', 'cảm xúc bị dồn nén, trống rỗng', 'Cảm xúc dâng tràn; khởi đầu của yêu thương và kết nối.', 'Cảm xúc bị chặn lại, khó mở lòng.', 'Tình yêu mới, cảm xúc chân thành.', 'Công việc mang lại niềm vui, cảm hứng.', 'Món quà, tiền đến nhờ quan hệ.', 'Mở lòng để nhận.'],
    ['kết đôi, đồng điệu, hợp tác', 'bất hòa, mất kết nối', 'Hai tâm hồn gặp nhau; sự đồng điệu và tôn trọng.', 'Hiểu lầm, quan hệ mất cân bằng.', 'Tình yêu đôi lứa hòa hợp, tỏ tình.', 'Hợp tác ăn ý với đối tác.', 'Thỏa thuận tài chính đôi bên cùng lợi.', 'Gặp nhau ở giữa.'],
    ['bạn bè, ăn mừng, cộng đồng', 'tiệc tùng quá đà, người thứ ba', 'Niềm vui cùng bạn bè, những cuộc hội ngộ.', 'Vui chơi quá mức, hoặc lời ra tiếng vào.', 'Hẹn hò vui vẻ; cẩn thận người thứ ba.', 'Làm việc nhóm vui vẻ, ăn mừng.', 'Chi cho tiệc tùng, giao lưu.', 'Chia vui với người thương.'],
    ['chán nản, thờ ơ, suy ngẫm', 'thức tỉnh, nhận cơ hội', 'Bạn thờ ơ với những gì đang có và bỏ qua lời mời mới.', 'Bắt đầu nhận ra cơ hội trước mắt.', 'Quan hệ nhạt, cần làm mới.', 'Chán việc; đừng bỏ lỡ cơ hội vì lơ đễnh.', 'Đừng bỏ qua cơ hội nhỏ.', 'Ngẩng lên nhìn chiếc cốc đang được trao.'],
    ['mất mát, tiếc nuối, buồn bã', 'chấp nhận, bước tiếp', 'Bạn đang đau buồn vì điều đã mất mà quên những gì còn lại.', 'Dần chấp nhận và bước tiếp.', 'Chia tay, tổn thương, nuối tiếc.', 'Thất vọng về kết quả; rút kinh nghiệm.', 'Mất mát nhỏ; đừng tiếc mãi.', 'Hai chiếc cốc vẫn còn đứng đó.'],
    ['hoài niệm, ngây thơ, kỷ niệm', 'mắc kẹt quá khứ', 'Kỷ niệm đẹp, lòng tốt giản dị, có thể gặp lại người xưa.', 'Bám mãi vào quá khứ.', 'Người cũ quay lại hoặc tình cảm trong sáng.', 'Quay lại việc cũ, dự án quen.', 'Quà tặng, trợ giúp từ gia đình.', 'Giữ kỷ niệm, sống hiện tại.'],
    ['ảo tưởng, nhiều lựa chọn, mơ mộng', 'tỉnh táo, rõ ràng', 'Quá nhiều lựa chọn khiến bạn mơ hồ; không phải điều gì cũng thật.', 'Bạn tỉnh táo hơn để chọn đúng.', 'Mơ mộng về người kia; nhìn cho rõ.', 'Nhiều hướng đi, cần ưu tiên.', 'Cẩn thận đầu tư viển vông.', 'Chọn một thứ, làm cho thật.'],
    ['rời đi, tìm ý nghĩa, buông bỏ', 'sợ rời bỏ, lưỡng lự', 'Bạn rời bỏ điều không còn nuôi dưỡng tâm hồn để tìm ý nghĩa sâu hơn.', 'Muốn đi mà không dám.', 'Rời khỏi quan hệ không còn hạnh phúc.', 'Bỏ việc để tìm đam mê thật.', 'Buông bỏ thứ không còn giá trị.', 'Đi để tìm điều đáng giá hơn.'],
    ['mãn nguyện, ước nguyện thành', 'tự mãn, thỏa mãn hời hợt', 'Lá điều ước: sự hài lòng và mong muốn được đáp ứng.', 'Đủ đầy bên ngoài nhưng trống bên trong.', 'Hạnh phúc, viên mãn.', 'Đạt mục tiêu, được hài lòng.', 'Tài chính thoải mái.', 'Biết đủ là đủ.'],
    ['gia đình hạnh phúc, hòa thuận', 'bất hòa gia đình, kỳ vọng lệch', 'Hạnh phúc trọn vẹn, gia đình yên ấm.', 'Bề ngoài êm đẹp nhưng bên trong có rạn nứt.', 'Quan hệ lâu dài, về chung một nhà.', 'Môi trường làm việc như gia đình.', 'Ổn định, vun vén cho gia đình.', 'Nhà là nơi trái tim ở lại.'],
    ['tin vui, nhạy cảm, sáng tạo', 'non nớt cảm xúc, thất vọng', 'Một thông điệp tình cảm bất ngờ, trực giác trẻ trung.', 'Cảm xúc thất thường, mơ mộng quá.', 'Lời tỏ tình, tin vui tình cảm.', 'Ý tưởng sáng tạo mới.', 'Tin nhỏ vui về tiền.', 'Lắng nghe cảm xúc như lắng nghe đứa trẻ.'],
    ['lãng mạn, lời mời, theo đuổi lý tưởng', 'mộng mơ, thất hứa', 'Người mang lời mời lãng mạn; theo đuổi bằng trái tim.', 'Lời hứa hào nhoáng, cảm xúc thất thường.', 'Được theo đuổi, cầu hôn.', 'Đề nghị hấp dẫn; xem kỹ thực tế.', 'Đừng quyết định tiền bạc theo cảm xúc.', 'Lãng mạn nhưng giữ lời.'],
    ['thấu cảm, dịu dàng, trực giác', 'cảm xúc lấn át, phụ thuộc', 'Bạn thấu hiểu và nâng đỡ người khác bằng trái tim ấm áp.', 'Quá nhạy cảm, quên bảo vệ mình.', 'Người yêu biết chăm sóc, thấu hiểu.', 'Hợp nghề chăm sóc, tư vấn.', 'Chi tiêu theo cảm xúc; cần tỉnh táo.', 'Thương người nhưng nhớ thương mình.'],
    ['điềm tĩnh, cân bằng cảm xúc, bao dung', 'thao túng cảm xúc, lạnh lùng', 'Người làm chủ cảm xúc, bình tĩnh giữa sóng gió.', 'Kìm nén hoặc dùng cảm xúc để kiểm soát.', 'Người bạn đời chín chắn, bao dung.', 'Lãnh đạo bằng sự thấu hiểu.', 'Quản lý tiền bình tĩnh.', 'Giữ đầu lạnh, tim ấm.'],
  ],
  kiem: [
    ['sự thật, rõ ràng, đột phá', 'hỗn loạn, hiểu lầm', 'Tư duy sắc bén giúp bạn thấy rõ sự thật.', 'Suy nghĩ rối, thông tin sai lệch.', 'Nói thẳng sự thật trong quan hệ.', 'Ý tưởng đột phá, quyết định rõ ràng.', 'Quyết định tài chính dứt khoát.', 'Cắt bằng sự thật.'],
    ['phân vân, bế tắc, né tránh', 'quyết định, sự thật lộ ra', 'Bạn khó chọn giữa hai hướng và đang né tránh.', 'Buộc phải đưa ra lựa chọn.', 'Lưỡng lự trong tình cảm.', 'Bế tắc giữa hai lựa chọn.', 'Hoãn quyết định tài chính.', 'Mở mắt ra để chọn.'],
    ['đau lòng, tổn thương, chia ly', 'hồi phục, tha thứ', 'Nỗi đau từ lời nói hay sự thật khó nghe.', 'Vết thương bắt đầu lành.', 'Đổ vỡ, phản bội hoặc tổn thương.', 'Thất vọng, bị chỉ trích.', 'Mất mát gây buồn lòng.', 'Cho phép mình buồn, rồi hồi phục.'],
    ['nghỉ ngơi, hồi phục, tĩnh dưỡng', 'kiệt sức, bồn chồn', 'Cần nghỉ ngơi để lấy lại sức.', 'Bạn cố quá sức, không chịu dừng.', 'Tạm lùi lại để bình tâm.', 'Nghỉ phép, tạm dừng dự án.', 'Không vội quyết định lớn.', 'Nghỉ ngơi cũng là làm việc.'],
    ['xung đột, thắng thua, tổn hại', 'hòa giải, hối hận', 'Thắng mà mất nhiều; xung đột không đáng.', 'Muốn hòa giải sau tranh cãi.', 'Cãi nhau để thắng sẽ mất nhau.', 'Mâu thuẫn đồng nghiệp, chơi xấu.', 'Tranh chấp tài chính.', 'Chọn trận đáng đánh.'],
    ['chuyển tiếp, rời xa khó khăn', 'mắc kẹt, hành lý cũ', 'Bạn rời vùng sóng gió sang nơi yên bình hơn.', 'Muốn đi nhưng vẫn kéo theo chuyện cũ.', 'Quan hệ qua giai đoạn khó.', 'Chuyển việc, chuyển nơi làm.', 'Tài chính dần ổn.', 'Đi qua rồi sẽ yên.'],
    ['mưu mẹo, lén lút, chiến lược', 'bị phát hiện, thú nhận', 'Có người (hoặc bạn) đang hành động lén lút.', 'Điều giấu giếm bị lộ.', 'Cẩn thận thiếu trung thực.', 'Cạnh tranh không lành mạnh; giữ bí mật kế hoạch.', 'Cẩn thận lừa đảo.', 'Khôn ngoan, nhưng ngay thẳng.'],
    ['bế tắc, tự giới hạn, sợ hãi', 'tự giải thoát, nhìn rõ', 'Bạn cảm thấy bị trói buộc, nhưng phần lớn do suy nghĩ của chính mình.', 'Tự gỡ được nút thắt.', 'Cảm giác mắc kẹt trong quan hệ.', 'Thấy bị bó tay; tìm lối ra.', 'Cảm giác thiếu thốn, bế tắc.', 'Dây trói lỏng hơn bạn nghĩ.'],
    ['lo âu, mất ngủ, ám ảnh', 'vượt qua lo âu, tìm trợ giúp', 'Nỗi lo khiến bạn mất ngủ; thực tế thường nhẹ hơn.', 'Nỗi lo dần vơi khi chia sẻ.', 'Lo lắng, nghi ngờ trong quan hệ.', 'Căng thẳng công việc.', 'Lo âu về tiền bạc.', 'Nói ra để nỗi lo nhẹ đi.'],
    ['kết thúc đau đớn, chạm đáy', 'hồi sinh, qua cơn bĩ cực', 'Điểm thấp nhất đã tới — từ đây chỉ có đi lên.', 'Bắt đầu hồi phục sau cú sốc.', 'Kết thúc dứt khoát.', 'Thất bại, kết thúc dự án.', 'Tổn thất lớn; làm lại từ đầu.', 'Đáy là nơi bắt đầu đi lên.'],
    ['tò mò, cảnh giác, ham học', 'nói xấu, soi mói', 'Đầu óc nhanh nhạy, ham tìm hiểu.', 'Lời đồn, soi mói.', 'Tìm hiểu kỹ người kia.', 'Học hỏi, nghiên cứu, thu thập thông tin.', 'Tìm hiểu trước khi đầu tư.', 'Hỏi nhiều, nói ít.'],
    ['quyết liệt, thẳng thắn, hành động nhanh', 'hấp tấp, gây hấn', 'Hành động nhanh và thẳng tiến tới mục tiêu.', 'Lao đi không suy nghĩ, lời nói gây tổn thương.', 'Thẳng thắn quá có thể làm đau.', 'Quyết liệt xử lý vấn đề.', 'Đừng vội đầu tư.', 'Nhanh nhưng đừng sắc tới mức cắt người.'],
    ['độc lập, sáng suốt, thẳng thắn', 'lạnh lùng, cay nghiệt', 'Người sáng suốt, nói thật và có ranh giới rõ.', 'Lạnh lùng, khó gần.', 'Cần sự thẳng thắn, rõ ràng.', 'Phán đoán sắc bén, chuyên môn cao.', 'Quản lý tiền lý trí.', 'Sáng suốt mà vẫn tử tế.'],
    ['lý trí, công tâm, quyền lực trí tuệ', 'lạm quyền, thao túng', 'Người phán xét công bằng bằng lý trí.', 'Dùng lý lẽ để áp đặt.', 'Quan hệ cần lý trí và tôn trọng.', 'Pháp lý, chuyên gia, quyết định quan trọng.', 'Tham vấn chuyên gia tài chính.', 'Lấy lý mà xét, lấy tình mà nói.'],
  ],
  tien: [
    ['cơ hội tài chính, khởi đầu vững chắc', 'mất cơ hội, kế hoạch lỏng lẻo', 'Một cơ hội vật chất cụ thể vừa xuất hiện.', 'Cơ hội trượt khỏi tay vì thiếu chuẩn bị.', 'Quan hệ thực tế, bền vững.', 'Việc mới, dự án có tiềm năng.', 'Khoản thu mới, khởi đầu tiết kiệm.', 'Gieo hạt vào đất tốt.'],
    ['cân bằng, xoay xở, linh hoạt', 'quá tải, mất cân đối', 'Bạn khéo léo cân bằng nhiều việc.', 'Xoay không kịp, rối tung.', 'Cân bằng công việc và tình yêu.', 'Làm nhiều việc cùng lúc.', 'Xoay vòng dòng tiền.', 'Giữ nhịp, đừng làm rơi bóng.'],
    ['hợp tác, tay nghề, làm việc nhóm', 'thiếu phối hợp, làm qua loa', 'Thành công nhờ phối hợp và tay nghề.', 'Nhóm thiếu ăn ý.', 'Cùng xây dựng tương lai.', 'Được ghi nhận tay nghề; dự án nhóm.', 'Thu nhập từ chuyên môn.', 'Ghép từng viên gạch cùng nhau.'],
    ['giữ của, an toàn, kiểm soát', 'keo kiệt, sợ mất', 'Bạn giữ chặt những gì có để an toàn.', 'Bám quá chặt, ngại cho đi.', 'Chiếm hữu, ngại mở lòng.', 'Giữ vị trí an toàn.', 'Tiết kiệm tốt nhưng đừng keo kiệt.', 'Giữ, nhưng biết lúc buông.'],
    ['khó khăn, thiếu thốn, bị bỏ rơi', 'hồi phục, tìm được trợ giúp', 'Giai đoạn thiếu thốn; trợ giúp ở gần hơn bạn nghĩ.', 'Khó khăn dần qua.', 'Cảm giác bị bỏ rơi.', 'Mất việc, khó khăn.', 'Túng thiếu; nhờ hỗ trợ.', 'Ánh đèn ở ngay cửa sổ bên cạnh.'],
    ['cho và nhận, rộng lượng, giúp đỡ', 'nợ nần, cho nhận lệch', 'Cho và nhận đúng lúc; được hoặc đi giúp đỡ.', 'Cho đi có điều kiện, nợ nần.', 'Cân bằng cho và nhận.', 'Được hỗ trợ, tài trợ.', 'Vay mượn, từ thiện.', 'Cho đi khi có, nhận khi cần.'],
    ['kiên nhẫn, đầu tư dài hạn, chờ thu hoạch', 'sốt ruột, đầu tư sai', 'Bạn đã gieo trồng; giờ là lúc kiên nhẫn chờ.', 'Nỗ lực chưa thấy kết quả, nghi ngờ.', 'Tình cảm cần thời gian.', 'Dự án dài hạn, chờ kết quả.', 'Đầu tư dài hạn.', 'Trái chín cần thời gian.'],
    ['chăm chỉ, rèn luyện, tỉ mỉ', 'cầu toàn, làm việc máy móc', 'Rèn giũa tay nghề bằng sự chăm chỉ.', 'Làm cho có, thiếu tâm.', 'Vun đắp từng chút.', 'Học nghề, nâng cao kỹ năng.', 'Thu nhập tăng nhờ chăm chỉ.', 'Làm tốt từng việc nhỏ.'],
    ['tự chủ, sung túc, tận hưởng', 'phụ thuộc, sống quá khả năng', 'Bạn tự chủ và tận hưởng thành quả.', 'Phụ thuộc tài chính hoặc chi tiêu vượt khả năng.', 'Độc lập trong tình yêu.', 'Thành quả tự thân.', 'Tài chính dư dả.', 'Tận hưởng những gì tự tay làm ra.'],
    ['gia sản, bền vững, truyền đời', 'tranh chấp tài sản, bất ổn', 'Sự giàu có bền vững, gia đình vững chắc.', 'Mâu thuẫn tiền bạc trong gia đình.', 'Quan hệ bền lâu, hôn nhân.', 'Doanh nghiệp vững, công việc lâu dài.', 'Tài sản, thừa kế, bất động sản.', 'Xây cho dài lâu.'],
    ['học hỏi, cơ hội mới, thực tế', 'lười, thiếu tập trung', 'Một cơ hội học tập hay công việc mới.', 'Lười biếng, thiếu thực tế.', 'Tìm hiểu nghiêm túc.', 'Học việc, thực tập.', 'Học quản lý tiền.', 'Học từ việc nhỏ.'],
    ['kiên trì, đáng tin, chậm mà chắc', 'trì trệ, cứng nhắc', 'Từng bước chắc chắn tới đích.', 'Quá chậm, nhàm chán.', 'Người đáng tin, chung thủy.', 'Làm việc bền bỉ.', 'Tích lũy đều đặn.', 'Chậm mà chắc.'],
    ['chăm lo, thực tế, đảm đang', 'lo toan quá mức, bỏ bê bản thân', 'Người thực tế, chăm lo gia đình và vật chất.', 'Lo toan quá, quên mình.', 'Người bạn đời chu đáo.', 'Quản lý tốt, đáng tin.', 'Vun vén giỏi.', 'Chăm người, chăm cả mình.'],
    ['thành đạt, giàu có, vững vàng', 'tham lam, cứng nhắc', 'Người thành đạt, quản lý tài sản tốt.', 'Coi trọng tiền quá mức.', 'Quan hệ ổn định, chu cấp tốt.', 'Thành công kinh doanh.', 'Tài chính vững mạnh.', 'Giàu để làm điều tốt.'],
  ],
};

const SUIT_EN: Record<Exclude<Suit, 'major'>, string> = { gay: 'Wands', coc: 'Cups', kiem: 'Swords', tien: 'Pentacles' };
const RANK_EN = ['', 'Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Page', 'Knight', 'Queen', 'King'];
const RANK_VI = ['', 'Át', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'Thị Đồng', 'Hiệp Sĩ', 'Hoàng Hậu', 'Vua'];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function rowToCard(base: Pick<TarotCard, 'index' | 'vi' | 'en' | 'suit' | 'number'>, r: Row): TarotCard {
  const [kwUp, kwRev, up, rev, love, work, money, advice] = r;
  return { ...base, id: slug(base.en), kwUp, kwRev, up, rev, love, work, money, advice };
}

export const CARDS: TarotCard[] = [
  ...MAJOR.map(([en, vi, ...r], i) => rowToCard({ index: i, en, vi, suit: 'major', number: i }, r as Row)),
  ...(['gay', 'coc', 'kiem', 'tien'] as const).flatMap((suit, si) =>
    MINOR[suit].map((r, k) =>
      rowToCard(
        { index: 22 + si * 14 + k, suit, number: k + 1, en: `${RANK_EN[k + 1]} of ${SUIT_EN[suit]}`, vi: `${RANK_VI[k + 1]} ${SUIT_INFO[suit].vi}` },
        r,
      ),
    ),
  ),
];

const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];

/** Nhãn góc trên của lá bài. */
export function cardLabel(c: TarotCard): string {
  if (c.suit === 'major') return ROMAN[c.number];
  if (c.number === 1) return 'Át';
  if (c.number <= 10) return ROMAN[c.number];
  return RANK_VI[c.number];
}

export const cardSymbol = (c: TarotCard) => (c.suit === 'major' ? MAJOR_EMOJI[c.number] : SUIT_INFO[c.suit].symbol);

export function suitLine(c: TarotCard) {
  const s = SUIT_INFO[c.suit];
  return c.suit === 'major' ? `${s.vi} · ${s.theme}` : `Chất ${s.vi} (${s.element}) · ${s.theme}`;
}
