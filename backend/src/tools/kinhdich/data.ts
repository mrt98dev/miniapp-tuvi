// Dữ liệu Kinh Dịch: 8 quẻ đơn (bát quái) và 64 quẻ kép theo thứ tự Văn Vương.
import type { Hanh } from '../../engine/constants';

export type Level = 'cat' | 'binh' | 'hung';
export const LEVEL_LABEL: Record<Level, string> = { cat: 'Cát', binh: 'Bình', hung: 'Hung' };

export interface Trigram {
  /** Số Tiên Thiên (Mai Hoa): 1 Càn … 8 Khôn. */
  id: number;
  name: string;
  /** Tượng tự nhiên, dùng để ghép tên quẻ kép (Thiên, Trạch, Hỏa…). */
  nature: string;
  symbol: string;
  hanh: Hanh;
  direction: string;
  family: string;
  /** Ba hào từ dưới lên, 1 = dương. */
  lines: [number, number, number];
  trait: string;
}

export const TRIGRAMS: Trigram[] = [
  { id: 1, name: 'Càn', nature: 'Thiên', symbol: '☰', hanh: 'Kim', direction: 'Tây Bắc', family: 'Cha', lines: [1, 1, 1], trait: 'Trời — cương kiện, sáng tạo, lãnh đạo' },
  { id: 2, name: 'Đoài', nature: 'Trạch', symbol: '☱', hanh: 'Kim', direction: 'Tây', family: 'Thiếu nữ', lines: [1, 1, 0], trait: 'Đầm — vui vẻ, giao tiếp, lời nói' },
  { id: 3, name: 'Ly', nature: 'Hỏa', symbol: '☲', hanh: 'Hỏa', direction: 'Nam', family: 'Trung nữ', lines: [1, 0, 1], trait: 'Lửa — sáng suốt, văn minh, bám vào' },
  { id: 4, name: 'Chấn', nature: 'Lôi', symbol: '☳', hanh: 'Mộc', direction: 'Đông', family: 'Trưởng nam', lines: [1, 0, 0], trait: 'Sấm — khởi động, chấn động, hành động' },
  { id: 5, name: 'Tốn', nature: 'Phong', symbol: '☴', hanh: 'Mộc', direction: 'Đông Nam', family: 'Trưởng nữ', lines: [0, 1, 1], trait: 'Gió — mềm mỏng, thâm nhập, lan tỏa' },
  { id: 6, name: 'Khảm', nature: 'Thủy', symbol: '☵', hanh: 'Thủy', direction: 'Bắc', family: 'Trung nam', lines: [0, 1, 0], trait: 'Nước — hiểm trở, trí tuệ, linh hoạt' },
  { id: 7, name: 'Cấn', nature: 'Sơn', symbol: '☶', hanh: 'Thổ', direction: 'Đông Bắc', family: 'Thiếu nam', lines: [0, 0, 1], trait: 'Núi — dừng lại, vững chãi, tích lũy' },
  { id: 8, name: 'Khôn', nature: 'Địa', symbol: '☷', hanh: 'Thổ', direction: 'Tây Nam', family: 'Mẹ', lines: [0, 0, 0], trait: 'Đất — nhu thuận, bao dung, nuôi dưỡng' },
];

export const trigram = (id: number) => TRIGRAMS[id - 1];

export interface HexData {
  n: number;
  /** Tên ngắn (Càn, Truân, Tiểu Súc…). */
  short: string;
  han: string;
  upper: number;
  lower: number;
  level: Level;
  meaning: string;
  cv: string;
  tc: string;
  tl: string;
  /** Lời hào từ hào 1 (sơ) đến hào 6 (thượng). */
  hao: [string, string, string, string, string, string];
}

type Row = [number, string, string, number, number, Level, string, string, string, string, string[]];

const ROWS: Row[] = [
  [1, 'Càn', '乾', 1, 1, 'cat', 'Trời cương kiện, vận hành không ngừng. Thời của sức mạnh, sáng tạo và tự cường; thành công lớn nếu giữ chính đạo.', 'Thuận lợi để dẫn dắt, khởi sự việc lớn; tránh tự mãn.', 'Chủ động, mạnh mẽ nhưng cần mềm mỏng, tránh áp đặt.', 'Tài lộc vượng, đầu tư dài hạn tốt.', [
    'Rồng còn ẩn dưới nước, chưa nên hành động; hãy tích lũy thực lực.',
    'Rồng hiện ở ruộng, gặp quý nhân nâng đỡ, bắt đầu được biết đến.',
    'Ngày cần mẫn, tối vẫn thận trọng; tuy nguy nhưng không lỗi.',
    'Rồng nhảy ở vực sâu, tiến hay lui tùy thời đều không sai.',
    'Rồng bay trên trời, thời vận cực thịnh, gặp người tài giúp sức.',
    'Rồng lên quá cao ắt hối hận; biết dừng đúng lúc.',
  ]],
  [2, 'Khôn', '坤', 8, 8, 'cat', 'Đất nhu thuận, bao dung muôn vật. Đi sau thì được, đi trước thì lạc; hợp tác, nhẫn nại sẽ thành.', 'Hợp vai trò hỗ trợ, làm việc nhóm; không nên tranh vị trí dẫn đầu.', 'Dịu dàng, chung thủy, được yêu thương; vun đắp từ từ.', 'Tích lũy đều đặn, bất động sản và đất đai thuận lợi.', [
    'Giẫm sương biết băng cứng sắp đến; đề phòng từ việc nhỏ.',
    'Ngay thẳng, vuông vức, rộng lớn; không cố gắng mà vẫn lợi.',
    'Giữ tài năng kín đáo, theo việc chung sẽ có kết quả.',
    'Thắt miệng túi, kín đáo giữ mình thì không lỗi cũng không khen.',
    'Váy vàng — khiêm nhường mà quý hiển, rất tốt.',
    'Rồng đánh nhau ngoài đồng, máu chảy; tranh chấp gây tổn hại.',
  ]],
  [3, 'Truân', '屯', 6, 4, 'hung', 'Cây non đội đất mọc lên: khó khăn buổi đầu. Đừng nóng vội, hãy lập nền móng và tìm người giúp.', 'Khởi nghiệp gian nan, cần kiên nhẫn và cộng sự đáng tin.', 'Tình cảm mới chớm còn trắc trở, đừng ép buộc.', 'Tiền vào chậm, chi tiêu dè dặt.', [
    'Chần chừ khó tiến; giữ chính đạo, lập nền móng và tìm người giúp.',
    'Gian nan vướng víu, phải kiên nhẫn chờ thời mới thành.',
    'Đuổi hươu không người dẫn đường, lạc vào rừng; nên dừng lại.',
    'Cầu hôn, cầu hợp tác — tiến tới thì tốt, không gì bất lợi.',
    'Ân huệ khó ban rộng; việc nhỏ thì tốt, việc lớn thì xấu.',
    'Khóc than đẫm lệ, bế tắc; cần thay đổi cách làm.',
  ]],
  [4, 'Mông', '蒙', 7, 6, 'binh', 'Non nớt, mờ mịt như sương dưới núi. Thời của học hỏi; tìm thầy giỏi, khiêm tốn tiếp thu sẽ sáng ra.', 'Còn thiếu kinh nghiệm, nên học thêm, hỏi người đi trước.', 'Còn ngây thơ, dễ ngộ nhận; tìm hiểu kỹ đối phương.', 'Chưa nên đầu tư lớn khi chưa hiểu rõ.', [
    'Dạy dỗ cần nghiêm nhưng đừng quá khắt khe.',
    'Bao dung người non nớt thì tốt, gánh vác được việc nhà.',
    'Đừng vội chạy theo cái lợi trước mắt mà đánh mất mình.',
    'Bế tắc trong mê muội, thiếu người dẫn dắt, đáng tiếc.',
    'Khiêm tốn học hỏi như trẻ nhỏ, tốt.',
    'Đánh vào sự mê muội: ngăn cái sai chứ đừng gây hấn.',
  ]],
  [5, 'Nhu', '需', 6, 1, 'binh', 'Mây lên trời chờ mưa: thời chờ đợi. Có thực lực nhưng chưa đến lúc; kiên nhẫn, giữ thành tín thì hanh thông.', 'Kế hoạch tốt nhưng cần chờ thời cơ, đừng vội ký kết.', 'Chờ đợi sẽ có kết quả, đừng thúc ép.', 'Tiền sẽ đến nhưng chậm; giữ dòng tiền an toàn.', [
    'Chờ ở ngoài đồng, giữ nếp bình thường thì không lỗi.',
    'Chờ ở bãi cát, có chút lời ra tiếng vào nhưng cuối cùng tốt.',
    'Chờ trong bùn lầy, tự chuốc rắc rối; cẩn trọng.',
    'Chờ trong máu, cố thoát khỏi hang; thuận theo mà nghe.',
    'Chờ bên rượu thịt, giữ chính thì tốt.',
    'Vào hang gặp ba khách không mời, kính trọng họ thì cuối cùng tốt.',
  ]],
  [6, 'Tụng', '訟', 1, 6, 'hung', 'Trời và nước đi ngược nhau: tranh chấp, kiện tụng. Nên hòa giải giữa chừng; theo đuổi đến cùng thì xấu.', 'Dễ bất đồng với đồng nghiệp, đối tác; tránh kiện cáo.', 'Hay cãi vã, cần nhường nhịn và lắng nghe.', 'Tranh chấp tiền bạc, hợp đồng; giấy tờ phải rõ ràng.', [
    'Không kéo dài tranh chấp; có chút điều tiếng nhưng cuối cùng tốt.',
    'Không thắng kiện, rút về nhà thì tránh được tai họa.',
    'Giữ đức cũ, theo việc người trên; cuối cùng tốt.',
    'Không thắng kiện, quay về theo lẽ phải thì yên.',
    'Xử kiện công minh, rất tốt.',
    'Dù được ban thưởng nhờ kiện thắng, cũng sớm bị tước mất.',
  ]],
  [7, 'Sư', '師', 8, 6, 'binh', 'Nước ẩn trong đất: quân đội, tổ chức. Cần kỷ luật và người chỉ huy đức độ thì mới thắng.', 'Hợp quản lý đội nhóm, cạnh tranh; cần kỷ luật, phân công rõ.', 'Cần sự rõ ràng, có trách nhiệm; tránh mệnh lệnh.', 'Tài chính cần kỷ luật, chi theo kế hoạch.', [
    'Ra quân phải có kỷ luật, không thì xấu.',
    'Ở giữa quân, được tín nhiệm — tốt, không lỗi.',
    'Quân chở xác về, thất bại; đừng giao việc sai người.',
    'Quân lui đóng trại; biết lùi thì không lỗi.',
    'Ruộng có thú, bắt lấy thì lợi; giao việc đúng người tài.',
    'Luận công ban thưởng; kẻ tiểu nhân chớ dùng.',
  ]],
  [8, 'Tỷ', '比', 6, 8, 'cat', 'Nước trên mặt đất, gắn bó thân thiết. Thời của đoàn kết, kết bạn, liên minh; đến sớm thì tốt, đến muộn thì lỡ.', 'Hợp tác, liên minh thuận lợi; chọn đúng người để theo.', 'Gắn bó, hòa hợp; hợp để tiến tới.', 'Làm ăn chung có lợi, nhờ quan hệ.', [
    'Thành tín gắn bó thì không lỗi, có điều tốt bất ngờ.',
    'Gắn bó từ bên trong, giữ chính thì tốt.',
    'Gắn bó với người không đúng, đáng buồn.',
    'Gắn bó với người hiền bên ngoài, tốt.',
    'Gắn bó công khai rộng rãi, để người tự đến, tốt.',
    'Gắn bó mà không có đầu mối, xấu.',
  ]],
  [9, 'Tiểu Súc', '小畜', 5, 1, 'binh', 'Gió trên trời, mây dày chưa mưa: tích lũy nhỏ, bị kìm hãm tạm thời. Lấy mềm chế cứng, chuẩn bị chu đáo.', 'Tiến độ chậm, bị cản nhỏ; tích lũy kỹ năng.', 'Có chút trục trặc nhỏ, cần nhẫn nại.', 'Tích tiểu thành đại, tiết kiệm.', [
    'Quay về đường của mình, có gì lỗi đâu, tốt.',
    'Được kéo trở về, tốt.',
    'Xe gãy trục, vợ chồng bất hòa.',
    'Có thành tín, tránh được lo sợ, không lỗi.',
    'Thành tín gắn kết, cùng giàu với láng giềng.',
    'Mưa đã xuống, tích đủ rồi; nên dừng, tiến tiếp thì nguy.',
  ]],
  [10, 'Lý', '履', 1, 2, 'binh', 'Giẫm lên đuôi hổ mà hổ không cắn: hành xử theo lễ, thận trọng từng bước thì an toàn.', 'Làm việc với cấp trên khó tính; giữ lễ, cẩn trọng.', 'Tôn trọng nhau, giữ chừng mực.', 'Cẩn thận rủi ro, không mạo hiểm.', [
    'Đi theo lối giản dị, tiến thì không lỗi.',
    'Đi trên đường bằng phẳng, người ẩn dật giữ chính thì tốt.',
    'Chột mà cố nhìn, què mà cố đi, giẫm đuôi hổ bị cắn; xấu.',
    'Giẫm đuôi hổ mà thận trọng sợ hãi, cuối cùng tốt.',
    'Quyết đoán bước đi; giữ chính nhưng có nguy.',
    'Xem lại bước đã đi, xét điềm lành, rất tốt.',
  ]],
  [11, 'Thái', '泰', 8, 1, 'cat', 'Trời đất giao hòa, trên dưới thông suốt. Thời thịnh vượng, an bình; nhớ giữ gìn vì thịnh rồi sẽ suy.', 'Mọi việc hanh thông, hợp mở rộng, thăng tiến.', 'Hòa hợp, hạnh phúc, hợp cưới hỏi.', 'Tài lộc dồi dào, làm ăn phát đạt.', [
    'Nhổ cỏ tranh kéo cả rễ, cùng bạn tiến lên, tốt.',
    'Bao dung, dám vượt sông, không bỏ người xa, được trọng.',
    'Không bằng nào mà không dốc; giữ chính trong gian khó thì không lỗi.',
    'Nhẹ nhàng hạ mình với láng giềng, thành tâm không cần răn.',
    'Vua gả em gái, nhờ đó được phúc, rất tốt.',
    'Thành sụp xuống hào; thời thịnh đã qua, đừng dùng binh.',
  ]],
  [12, 'Bĩ', '否', 1, 8, 'hung', 'Trời đất không giao, trên dưới bế tắc. Tiểu nhân lấn át; quân tử nên thu mình, giữ đức chờ thời.', 'Bế tắc, khó thăng tiến; giữ vững vị trí, không mạo hiểm.', 'Lạnh nhạt, khó thông cảm; cần kiên nhẫn.', 'Tài chính khó khăn, tránh đầu tư.', [
    'Nhổ cỏ tranh cả rễ; giữ chính thì tốt và hanh thông.',
    'Bao dung chịu đựng: tiểu nhân thì tốt, đại nhân bĩ mà vẫn thông.',
    'Ôm điều xấu hổ trong lòng.',
    'Có mệnh trời, không lỗi; bạn bè cùng hưởng phúc.',
    'Bĩ sắp hết, đại nhân tốt; luôn nhớ "sắp mất, sắp mất".',
    'Bĩ đã hết, trước bĩ sau vui.',
  ]],
  [13, 'Đồng Nhân', '同人', 1, 3, 'cat', 'Lửa dưới trời, người cùng chí hướng. Đoàn kết rộng rãi, công khai, vô tư thì làm được việc lớn.', 'Hợp làm việc nhóm, kết nối cộng đồng.', 'Tâm đầu ý hợp, được bạn bè ủng hộ.', 'Hùn vốn, góp sức cùng có lợi.', [
    'Hòa đồng với người ngoài cửa, không lỗi.',
    'Chỉ hòa đồng trong phe nhóm, đáng tiếc.',
    'Phục binh trong bụi rậm, ba năm không dậy nổi.',
    'Leo lên tường thành nhưng không đánh, tốt.',
    'Trước khóc sau cười, đại quân gặp nhau.',
    'Hòa đồng ở ngoại ô, không hối hận.',
  ]],
  [14, 'Đại Hữu', '大有', 3, 1, 'cat', 'Mặt trời trên cao chiếu khắp: có được nhiều. Thời sung túc, thành đạt; giữ khiêm tốn để bền lâu.', 'Thành công, được trọng dụng, uy tín cao.', 'Viên mãn, được ngưỡng mộ.', 'Tài lộc lớn, của cải dồi dào.', [
    'Không giao du với điều hại; biết khó thì không lỗi.',
    'Xe lớn chở nặng, có nơi để đi, không lỗi.',
    'Bậc công hầu dâng lên thiên tử; tiểu nhân không làm được.',
    'Không phô trương sự giàu có, không lỗi.',
    'Thành tín giao tiếp, có uy, tốt.',
    'Trời phù hộ, tốt, không gì bất lợi.',
  ]],
  [15, 'Khiêm', '謙', 8, 7, 'cat', 'Núi cao ẩn dưới đất: khiêm tốn. Khiêm nhường thì được lòng người, việc gì cũng có kết quả tốt.', 'Khiêm tốn sẽ được nâng đỡ, thăng tiến bền.', 'Nhường nhịn, chân thành được đáp lại.', 'Thu nhập ổn định, biết đủ là giàu.', [
    'Khiêm rồi lại khiêm, vượt sông lớn, tốt.',
    'Khiêm tốn được tiếng tốt, giữ chính thì tốt.',
    'Có công mà khiêm, quân tử có kết quả tốt.',
    'Không gì bất lợi, phát huy đức khiêm.',
    'Không giàu mà được láng giềng theo; dùng uy cũng lợi.',
    'Tiếng khiêm vang xa, lợi cho việc chỉnh đốn.',
  ]],
  [16, 'Dự', '豫', 4, 8, 'cat', 'Sấm ra khỏi đất, muôn vật vui mừng. Thời hứng khởi, thuận lợi lập kế hoạch và kêu gọi mọi người; tránh ham vui quên việc.', 'Hợp khởi động dự án, truyền thông, sự kiện.', 'Vui vẻ, lãng mạn; đừng hời hợt.', 'Có lộc nhưng dễ tiêu xài.', [
    'Khoe khoang niềm vui, xấu.',
    'Vững như đá, chẳng đợi hết ngày đã biết; giữ chính thì tốt.',
    'Ngước nhìn mà vui, chậm trễ sẽ hối.',
    'Nguồn vui từ mình, được nhiều, bạn bè tụ về.',
    'Bệnh dai dẳng mà không chết; giữ chừng mực.',
    'Vui trong mê muội; sửa đổi kịp thì không lỗi.',
  ]],
  [17, 'Tùy', '隨', 2, 4, 'cat', 'Sấm trong đầm, thuận theo thời. Biết theo người đúng, việc đúng thì hanh thông; tùy thời mà biến.', 'Theo người giỏi, thích nghi thay đổi sẽ thuận.', 'Hòa hợp nhờ biết lắng nghe.', 'Thuận theo xu thế thị trường thì có lợi.', [
    'Thay đổi chủ trương, giữ chính thì tốt; ra ngoài giao thiệp có công.',
    'Theo kẻ nhỏ, mất người lớn.',
    'Theo người lớn, bỏ kẻ nhỏ; cầu được, giữ chính thì lợi.',
    'Theo để được lợi, dù chính cũng xấu; giữ thành tín thì sáng.',
    'Thành tín với điều tốt đẹp, tốt.',
    'Gắn bó chặt chẽ, được tôn kính.',
  ]],
  [18, 'Cổ', '蠱', 7, 5, 'binh', 'Gió dưới núi, đồ để lâu sinh sâu mọt: chấn chỉnh cái hư hỏng. Dám sửa sai từ gốc thì đổi mới được.', 'Cần cải tổ, sửa quy trình cũ, xử lý tồn đọng.', 'Giải quyết khúc mắc cũ, nhất là chuyện gia đình.', 'Rà soát nợ nần, chi phí lãng phí.', [
    'Sửa lỗi của cha; có con như thế thì không lỗi, cuối cùng tốt.',
    'Sửa lỗi của mẹ, không nên quá cứng rắn.',
    'Sửa lỗi của cha, hơi hối nhưng không lỗi lớn.',
    'Dung túng lỗi cũ, tiến lên sẽ hối.',
    'Sửa lỗi của cha, được khen ngợi.',
    'Không phụng sự vương hầu, giữ chí cao thượng.',
  ]],
  [19, 'Lâm', '臨', 8, 2, 'cat', 'Đất trên đầm, đến gần và trông nom. Thời vận đang lên; nắm lấy cơ hội nhưng nhớ đến tháng tám ắt có biến.', 'Được giao trọng trách, cơ hội thăng tiến.', 'Tình cảm tiến triển, gần gũi hơn.', 'Tài lộc tăng dần.', [
    'Cùng cảm mà đến, giữ chính thì tốt.',
    'Cùng cảm mà đến, tốt, không gì bất lợi.',
    'Đến bằng lời ngọt, không lợi; biết lo thì không lỗi.',
    'Đến tận nơi, không lỗi.',
    'Đến bằng trí tuệ, việc của bậc đại quân, tốt.',
    'Đến bằng sự đôn hậu, tốt, không lỗi.',
  ]],
  [20, 'Quán', '觀', 5, 8, 'binh', 'Gió thổi trên đất, quan sát và làm gương. Nên nhìn rộng, xét kỹ trước khi hành động.', 'Quan sát, học hỏi, nghiên cứu thị trường trước khi làm.', 'Tìm hiểu kỹ, đừng vội quyết.', 'Chưa phải lúc xuống tiền; theo dõi thêm.', [
    'Nhìn như trẻ con: tiểu nhân không lỗi, quân tử thì đáng tiếc.',
    'Nhìn trộm qua khe cửa, chỉ hợp với sự kín đáo.',
    'Xét đời mình để định tiến lui.',
    'Nhìn ánh sáng của nước, nên làm khách của vua.',
    'Xét đời mình, quân tử không lỗi.',
    'Xét đời người khác, quân tử không lỗi.',
  ]],
  [21, 'Phệ Hạp', '噬嗑', 3, 4, 'binh', 'Cắn vỡ vật cản trong miệng. Có trở ngại phải quyết đoán xử lý, dùng luật lệ phân minh.', 'Có vật cản, cần dứt khoát giải quyết, chú ý pháp lý.', 'Có người xen vào, cần thẳng thắn.', 'Thu hồi nợ, xử lý tranh chấp.', [
    'Đeo cùm che ngón chân; lỗi nhỏ sửa sớm thì không lỗi.',
    'Cắn thịt mềm đến mất mũi, không lỗi.',
    'Cắn thịt khô gặp độc, hơi tiếc nhưng không lỗi.',
    'Cắn thịt khô có xương, được tên đồng; gian nan giữ chính thì tốt.',
    'Cắn thịt khô được vàng; giữ chính dù nguy vẫn không lỗi.',
    'Đeo gông che tai, xấu.',
  ]],
  [22, 'Bí', '賁', 7, 3, 'binh', 'Lửa dưới núi, trang sức đẹp đẽ. Hình thức có ích cho việc nhỏ; việc lớn cần thực chất.', 'Hợp thiết kế, thương hiệu, trình bày; đừng chỉ chú trọng vẻ ngoài.', 'Lãng mạn, đẹp đẽ nhưng cần chân thành.', 'Tránh chi tiêu phô trương.', [
    'Trang sức ngón chân, bỏ xe đi bộ.',
    'Trang sức bộ râu, theo người trên.',
    'Trang sức bóng bẩy; giữ chính lâu dài thì tốt.',
    'Trang sức trắng tinh, ngựa trắng phi; không phải giặc mà là cầu hôn.',
    'Trang sức vườn đồi, lễ vật đơn sơ; tuy tiếc nhưng cuối cùng tốt.',
    'Trang sức mộc mạc, không lỗi.',
  ]],
  [23, 'Bác', '剝', 7, 8, 'hung', 'Núi lở xuống đất, cái cũ bị bào mòn. Thời suy, tiểu nhân lấn tới; không nên tiến, giữ mình chờ phục hồi.', 'Vị trí lung lay, đề phòng tiểu nhân; giữ an toàn.', 'Tình cảm rạn nứt, cần hàn gắn từ gốc.', 'Hao hụt, tránh đầu tư rủi ro.', [
    'Chân giường bị gãy, mất chính, xấu.',
    'Thân giường bị gãy, mất chính, xấu.',
    'Bóc mà không lỗi, vì lìa bỏ kẻ tiểu nhân.',
    'Gãy đến tận da, xấu.',
    'Dẫn đàn cá, được sủng ái như cung nhân, không gì bất lợi.',
    'Quả lớn không bị ăn; quân tử được xe, tiểu nhân mất nhà.',
  ]],
  [24, 'Phục', '復', 8, 4, 'cat', 'Sấm trong lòng đất, dương khí trở về. Thời phục hồi, bắt đầu chu kỳ mới; tiến từng bước thì tốt.', 'Cơ hội quay lại, khởi đầu mới thuận lợi.', 'Hàn gắn, quay lại với người cũ có thể tốt.', 'Tài chính hồi phục dần.', [
    'Lạc chưa xa đã quay về, không hối, rất tốt.',
    'Quay về đẹp đẽ, tốt.',
    'Quay về nhiều lần, nguy nhưng không lỗi.',
    'Đi giữa đám đông mà một mình quay về.',
    'Quay về với sự đôn hậu, không hối.',
    'Lạc đường mà không quay về, xấu, có tai họa.',
  ]],
  [25, 'Vô Vọng', '無妄', 1, 4, 'binh', 'Sấm dưới trời, hành động hồn nhiên ngay thẳng. Không mưu cầu càn bậy thì tốt; làm trái sẽ gặp tai bất ngờ.', 'Làm đúng việc, đúng luật; đừng đầu cơ.', 'Chân thật, tự nhiên; đừng toan tính.', 'Không nên cầu lợi bất chính hay may rủi.', [
    'Không càn bậy, tiến lên thì tốt.',
    'Không cày mà gặt, không vỡ đất mà có ruộng; tiến thì lợi.',
    'Tai họa bất ngờ không do mình gây ra.',
    'Có thể giữ chính, không lỗi.',
    'Bệnh không do mình gây, đừng dùng thuốc, sẽ khỏi.',
    'Không càn bậy mà hành động vẫn gặp tai, không lợi.',
  ]],
  [26, 'Đại Súc', '大畜', 7, 1, 'cat', 'Trời ẩn trong núi: tích lũy lớn. Nuôi dưỡng tài đức, chờ đủ lực thì làm việc lớn.', 'Tích lũy kiến thức, nguồn lực; hợp học tập, nghiên cứu.', 'Bền chặt nhờ vun đắp lâu dài.', 'Tiết kiệm, đầu tư dài hạn tốt.', [
    'Có nguy, nên dừng lại thì lợi.',
    'Xe tháo trục, dừng lại không lỗi.',
    'Ngựa tốt đuổi theo; gian nan giữ chính thì lợi.',
    'Gỗ chắn sừng bê non, rất tốt.',
    'Răng lợn thiến, tốt.',
    'Con đường trời thông suốt, hanh thông.',
  ]],
  [27, 'Di', '頤', 7, 4, 'binh', 'Hình cái miệng: nuôi dưỡng. Cẩn trọng lời nói, ăn uống; nuôi thân và nuôi đức đúng cách.', 'Chú ý cách nuôi đội ngũ, chăm lo con người.', 'Quan tâm chăm sóc nhau.', 'Chi tiêu cho nhu cầu thiết yếu, tránh phung phí.', [
    'Bỏ rùa thiêng của mình, nhìn người mà thèm, xấu.',
    'Nuôi ngược, trái lẽ thường, tiến lên xấu.',
    'Trái đạo nuôi dưỡng, mười năm không dùng được, xấu.',
    'Nuôi ngược mà tốt, như hổ rình mồi, không lỗi.',
    'Trái lẽ thường, giữ chính thì tốt, chưa nên vượt sông lớn.',
    'Là nguồn nuôi dưỡng mọi người, nguy mà tốt, lợi vượt sông lớn.',
  ]],
  [28, 'Đại Quá', '大過', 2, 5, 'hung', 'Nước đầm ngập cây: quá mức, xà nhà cong oằn. Gánh nặng quá sức; cần hành động phi thường nhưng thận trọng.', 'Áp lực quá tải, cần san sẻ công việc.', 'Chênh lệch lớn, dễ mất cân bằng.', 'Tránh vay nợ quá khả năng.', [
    'Lót bằng cỏ tranh trắng, cẩn thận thì không lỗi.',
    'Cây dương khô nảy chồi, ông già lấy vợ trẻ, không gì bất lợi.',
    'Xà nhà cong gãy, xấu.',
    'Xà nhà vươn cao, tốt; có điều khác thì tiếc.',
    'Cây dương khô nở hoa, bà già lấy chồng trẻ, không khen không chê.',
    'Lội qua sông ngập đầu, xấu nhưng không lỗi.',
  ]],
  [29, 'Khảm', '坎', 6, 6, 'hung', 'Nước chồng nước, hiểm nối hiểm. Giữ lòng thành, vững như dòng nước chảy mãi thì vượt qua được.', 'Nhiều rủi ro, cần thận trọng và giữ chữ tín.', 'Nhiều trắc trở, cần tin tưởng nhau.', 'Đề phòng thất thoát, lừa đảo.', [
    'Hố hiểm chồng chất, rơi vào hố sâu, xấu.',
    'Ở chỗ hiểm, cầu nhỏ thì được.',
    'Đến đi đều hiểm, đừng hành động.',
    'Chén rượu bát cơm đơn sơ, thành thật thì cuối cùng không lỗi.',
    'Hố chưa đầy, đã bình, không lỗi.',
    'Bị trói giữa bụi gai, ba năm không thoát, xấu.',
  ]],
  [30, 'Ly', '離', 3, 3, 'cat', 'Lửa nối lửa, sáng rực và bám vào nhau. Nương vào chính đạo, người tốt thì hanh thông.', 'Hợp công việc trí tuệ, truyền thông; cần chỗ dựa vững.', 'Nồng nhiệt; tránh nóng nảy.', 'Thu nhập khá nhờ danh tiếng.', [
    'Bước chân lộn xộn, kính cẩn thì không lỗi.',
    'Ánh vàng rực rỡ, rất tốt.',
    'Ánh mặt trời xế chiều, chẳng vui thì than; xấu.',
    'Đến đột ngột như lửa bùng rồi tắt, bị bỏ.',
    'Nước mắt tuôn, lo buồn mà tốt.',
    'Vua dùng để ra quân, có công, diệt đầu sỏ.',
  ]],
  [31, 'Hàm', '咸', 2, 7, 'cat', 'Đầm trên núi, cảm ứng lẫn nhau. Thời của rung động, giao cảm chân thành; rất hợp hôn nhân.', 'Được cảm tình, thuận đàm phán, kết nối.', 'Tình cảm đến tự nhiên, hợp cưới hỏi.', 'Có lợi nhờ quan hệ tốt.', [
    'Cảm ở ngón chân cái, mới manh nha.',
    'Cảm ở bắp chân, xấu; ở yên thì tốt.',
    'Cảm ở đùi, theo người khác, tiến lên đáng tiếc.',
    'Giữ chính thì tốt, hối hận tiêu; lăn tăn qua lại, bạn theo ý mình.',
    'Cảm ở thịt lưng, không hối.',
    'Cảm ở má, lưỡi — chỉ nói suông.',
  ]],
  [32, 'Hằng', '恆', 4, 5, 'cat', 'Sấm và gió đi cùng nhau, bền lâu. Giữ vững chí hướng, đạo lâu dài thì hanh thông.', 'Kiên trì con đường đã chọn, ổn định.', 'Bền vững, chung thủy, hôn nhân lâu dài.', 'Thu nhập đều, đầu tư bền vững.', [
    'Đòi hỏi sâu bền quá sớm, xấu.',
    'Hối hận tiêu tan.',
    'Không giữ được đức bền, chịu nhục.',
    'Đi săn không được thú.',
    'Bền đức: phụ nữ tốt, đàn ông xấu.',
    'Dao động không ngừng, xấu.',
  ]],
  [33, 'Độn', '遯', 1, 7, 'binh', 'Núi dưới trời, lui ẩn. Tiểu nhân đang mạnh; biết lui đúng lúc để bảo toàn là khôn.', 'Nên lùi một bước, tránh đối đầu.', 'Giữ khoảng cách, tránh ràng buộc vội.', 'Bảo toàn vốn, rút khỏi thương vụ rủi ro.', [
    'Đuôi lui, nguy, chớ hành động.',
    'Buộc bằng da bò vàng, không ai gỡ được.',
    'Lui mà vướng bận, nguy; nuôi người hầu thì tốt.',
    'Lui tốt đẹp: quân tử tốt, tiểu nhân thì không.',
    'Lui đúng lúc tốt đẹp, giữ chính thì tốt.',
    'Lui ung dung, không gì bất lợi.',
  ]],
  [34, 'Đại Tráng', '大壯', 4, 1, 'cat', 'Sấm trên trời, sức mạnh lớn. Đang mạnh nhưng phải giữ chính, đừng cậy sức mà húc càn.', 'Có thực lực, tiến được nhưng tránh hấp tấp.', 'Chủ động nhưng đừng lấn át.', 'Tài chính mạnh, tránh đầu cơ liều.', [
    'Mạnh ở ngón chân, tiến lên xấu.',
    'Giữ chính thì tốt.',
    'Tiểu nhân dùng sức, quân tử thì không; dê húc rào mắc sừng.',
    'Giữ chính thì tốt; rào mở không vướng.',
    'Mất dê ở nơi dễ dàng, không hối.',
    'Dê húc rào, không lui không tiến; biết gian nan thì tốt.',
  ]],
  [35, 'Tấn', '晉', 3, 8, 'cat', 'Mặt trời mọc trên đất, tiến lên. Thời thăng tiến, được trọng dụng và khen thưởng.', 'Thăng chức, được ghi nhận, mở rộng.', 'Tình cảm tiến triển tốt.', 'Thu nhập tăng.', [
    'Tiến mà bị cản, giữ chính thì tốt; chưa được tin cũng không lỗi.',
    'Tiến mà lo buồn, giữ chính thì tốt, nhận phúc lớn.',
    'Mọi người tin theo, hối hận tiêu tan.',
    'Tiến như chuột đồng, giữ chính cũng nguy.',
    'Hối tiêu, đừng lo được mất, tiến thì tốt.',
    'Tiến đến sừng, chỉ dùng để chỉnh đốn mình.',
  ]],
  [36, 'Minh Di', '明夷', 8, 3, 'hung', 'Mặt trời lặn vào đất, ánh sáng bị che. Thời tối tăm; giấu tài, giữ chính trong gian khó.', 'Bị chèn ép, không được ghi nhận; nhẫn nhịn, kín đáo.', 'Hiểu lầm, buồn phiền; giữ lòng tin.', 'Tài chính eo hẹp, đề phòng mất mát.', [
    'Chim bay sa cánh, ba ngày không ăn; có nơi để đi.',
    'Bị thương ở đùi trái, nhờ ngựa khỏe cứu, tốt.',
    'Đi săn phương Nam, bắt được đầu đảng; không nên vội.',
    'Vào bụng trái, hiểu lòng kẻ ám muội, ra khỏi cửa.',
    'Như Cơ Tử giấu sáng, giữ chính thì lợi.',
    'Không sáng mà tối: ban đầu lên trời, sau rơi xuống đất.',
  ]],
  [37, 'Gia Nhân', '家人', 5, 3, 'cat', 'Gió từ lửa mà ra: người trong nhà. Gia đình nề nếp, mỗi người đúng vai thì mọi việc yên.', 'Công việc gắn với gia đình, nội bộ ổn định.', 'Gia đạo êm ấm, hợp hôn nhân.', 'Kinh tế gia đình vững.', [
    'Phòng ngừa trong nhà, hối tiêu.',
    'Không tự ý, lo việc bếp núc, giữ chính thì tốt.',
    'Nghiêm khắc dù hối nhưng tốt; buông thả thì cuối cùng tiếc.',
    'Làm giàu cho nhà, rất tốt.',
    'Vua đến với nhà, đừng lo, tốt.',
    'Có thành tín, có uy nghiêm, cuối cùng tốt.',
  ]],
  [38, 'Khuê', '睽', 3, 2, 'binh', 'Lửa bốc lên, đầm chảy xuống: trái ngược, chia lìa. Việc nhỏ vẫn tốt; tìm điểm chung giữa khác biệt.', 'Bất đồng quan điểm; làm việc nhỏ, tìm đồng thuận.', 'Hiểu lầm, xa cách; cần đối thoại.', 'Không nên hùn vốn lúc này.', [
    'Mất ngựa đừng đuổi, tự quay về; gặp kẻ xấu cũng không lỗi.',
    'Gặp chủ trong ngõ hẹp, không lỗi.',
    'Xe bị kéo lại, trâu bị giữ; đầu xấu nhưng kết cục tốt.',
    'Cô độc lìa xa, gặp người tốt, tin nhau dù nguy không lỗi.',
    'Hối tiêu; người cùng tông thân thiết, tiến lên có gì lỗi.',
    'Cô độc nghi ngờ, thấy lợn dính bùn, xe chở ma; sau gặp mưa thì tốt.',
  ]],
  [39, 'Kiển', '蹇', 6, 7, 'hung', 'Nước trên núi, đường đi gian nan. Nên dừng lại tự xét mình, tìm bậc hiền giúp sức.', 'Gặp trở ngại lớn, nên tạm dừng, tìm người hỗ trợ.', 'Nhiều trắc trở, cần thời gian.', 'Khó khăn tài chính, thắt chặt chi tiêu.', [
    'Đi thì khó, về được khen.',
    'Bề tôi gian nan chồng chất, không vì bản thân.',
    'Đi thì khó, nên quay về.',
    'Đi thì khó, về liên kết với người.',
    'Gian nan lớn, bạn bè đến giúp.',
    'Đi thì khó, về thì lớn, tốt; nên gặp bậc đại nhân.',
  ]],
  [40, 'Giải', '解', 4, 6, 'cat', 'Sấm mưa nổi lên, băng tan: giải tỏa. Khó khăn được gỡ bỏ; làm nhanh, tha thứ lỗi cũ.', 'Vướng mắc được gỡ, việc trôi chảy.', 'Hiểu lầm được hóa giải.', 'Nợ nần được giải quyết.', [
    'Không lỗi.',
    'Đi săn được ba con cáo, được tên vàng; giữ chính thì tốt.',
    'Vác đồ mà ngồi xe, chuốc giặc đến.',
    'Gỡ ngón chân cái, bạn đến tin tưởng.',
    'Quân tử biết cởi bỏ, tốt; tiểu nhân phải phục.',
    'Bắn chim cắt trên tường cao, được, không gì bất lợi.',
  ]],
  [41, 'Tổn', '損', 7, 2, 'binh', 'Đầm dưới núi, bớt dưới thêm trên. Hy sinh, giảm bớt đúng lúc lại thành được; thành tâm thì tốt.', 'Cắt giảm việc thừa, tập trung trọng tâm.', 'Hy sinh vì nhau, bớt cái tôi.', 'Chi phí tăng, nên tiết chế.', [
    'Xong việc mau đi, không lỗi; cân nhắc mà giảm.',
    'Giữ chính thì lợi, tiến lên xấu; không giảm mình mà tăng cho người.',
    'Ba người đi thì bớt một, một người đi thì được bạn.',
    'Giảm bệnh của mình, nhanh thì có vui, không lỗi.',
    'Có người tặng mười cặp rùa quý, không từ chối được, rất tốt.',
    'Không giảm mà tăng, không lỗi, giữ chính thì tốt.',
  ]],
  [42, 'Ích', '益', 5, 4, 'cat', 'Gió sấm giúp nhau, bớt trên thêm dưới: tăng ích. Thời có lợi, nên làm việc lớn và giúp người.', 'Phát triển, mở rộng, được hỗ trợ.', 'Tình cảm tăng tiến, cùng có lợi.', 'Tài lộc tăng, đầu tư có lãi.', [
    'Lợi làm việc lớn, rất tốt, không lỗi.',
    'Có người tặng mười cặp rùa quý, giữ chính lâu dài thì tốt.',
    'Tăng thêm nhờ việc khó, không lỗi; cần thành tín.',
    'Theo đường giữa báo với trên thì được nghe, lợi dời đổi.',
    'Thành tín với lòng nhân, không cần hỏi, rất tốt.',
    'Không ai giúp mà có kẻ đánh; lòng không bền, xấu.',
  ]],
  [43, 'Quải', '夬', 2, 1, 'binh', 'Nước đầm dâng lên trời, quyết đoán loại bỏ. Phải dứt khoát với điều sai nhưng công khai, không dùng bạo lực.', 'Cần quyết định dứt khoát, loại bỏ yếu tố xấu.', 'Nói rõ ràng, chấm dứt mối quan hệ độc hại.', 'Cắt lỗ dứt khoát.', [
    'Mạnh ở ngón chân trước, tiến không thắng thì lỗi.',
    'Cảnh giác kêu la, đêm có giặc cũng không lo.',
    'Mạnh ở gò má, xấu; quân tử quyết đoán đi một mình.',
    'Mông không da, đi chập choạng; nghe lời mà không tin.',
    'Rau dền dại cần quyết nhổ, giữ trung đạo thì không lỗi.',
    'Không kêu la, cuối cùng xấu.',
  ]],
  [44, 'Cấu', '姤', 1, 5, 'binh', 'Gió dưới trời, gặp gỡ bất ngờ. Một âm gặp năm dương; cẩn thận với cám dỗ, quan hệ chớp nhoáng.', 'Gặp cơ hội bất ngờ nhưng cần thẩm định.', 'Gặp gỡ bất chợt, đừng vội gắn bó.', 'Lợi nhỏ bất ngờ, cẩn thận cạm bẫy.', [
    'Buộc vào cọc sắt, giữ chính thì tốt; tiến lên gặp xấu.',
    'Trong bếp có cá, không lỗi; không lợi cho khách.',
    'Mông không da, đi chập choạng; nguy nhưng không lỗi lớn.',
    'Trong bếp không cá, khởi sự xấu.',
    'Dùng lá kỷ bọc dưa, giấu vẻ đẹp, phúc từ trời rơi xuống.',
    'Gặp ở sừng, tiếc nhưng không lỗi.',
  ]],
  [45, 'Tụy', '萃', 2, 8, 'cat', 'Đầm trên đất, tụ họp. Người và của quy tụ; nên có người đứng đầu đức độ, chuẩn bị đề phòng biến.', 'Tập hợp nhân lực, hội họp, sự kiện thuận.', 'Sum họp, gặp gỡ, cưới hỏi.', 'Của cải tụ về.', [
    'Có thành tín mà không trọn, lúc loạn lúc tụ; cười thì không lo.',
    'Được dẫn dắt thì tốt, không lỗi; thành tín dâng lễ mọn.',
    'Tụ họp mà than thở, không lợi; đi thì không lỗi, hơi tiếc.',
    'Rất tốt, không lỗi.',
    'Tụ họp có địa vị, không lỗi; chưa được tin thì giữ chính lâu dài.',
    'Than thở nước mắt nước mũi, không lỗi.',
  ]],
  [46, 'Thăng', '升', 8, 5, 'cat', 'Cây mọc trong đất, lớn dần lên. Thăng tiến từng bước, gặp bậc đại nhân giúp đỡ.', 'Thăng tiến đều đặn, hợp gặp lãnh đạo.', 'Tiến triển tốt dần.', 'Tài sản tăng đều.', [
    'Được tin mà lên, rất tốt.',
    'Thành tín dâng lễ mọn, không lỗi.',
    'Lên vào thành trống không.',
    'Vua tế ở núi Kỳ, tốt, không lỗi.',
    'Giữ chính thì tốt, lên từng bậc.',
    'Lên trong mờ tối, lợi ở sự kiên trì không ngừng.',
  ]],
  [47, 'Khốn', '困', 2, 6, 'hung', 'Đầm cạn nước: khốn cùng. Lời nói không ai tin; giữ vững chí, người quân tử trong khốn vẫn hanh thông.', 'Bế tắc, thiếu nguồn lực; nói ít làm nhiều.', 'Mệt mỏi, khó giãi bày.', 'Thiếu hụt tiền, cần thắt lưng buộc bụng.', [
    'Mông khốn ở gốc cây, vào hang tối, ba năm không thấy.',
    'Khốn vì rượu thịt, sắp được ban chức; tế lễ thì lợi, đi thì xấu.',
    'Khốn ở đá, dựa vào gai; vào nhà không thấy vợ, xấu.',
    'Đến chậm chạp, khốn ở xe vàng; tiếc nhưng có kết cục.',
    'Bị cắt mũi chân, khốn vì người trên; dần dần có vui.',
    'Khốn ở dây leo, chông chênh; biết hối thì đi tốt.',
  ]],
  [48, 'Tỉnh', '井', 6, 5, 'cat', 'Nước trên gỗ, cái giếng: nguồn nuôi dưỡng không cạn. Làng đổi mà giếng không đổi; giữ nền tảng và phục vụ người.', 'Công việc ổn định, phục vụ cộng đồng; chú ý bảo trì.', 'Bền bỉ, chăm sóc.', 'Nguồn thu ổn định.', [
    'Giếng bùn không uống được, giếng cũ chim không đến.',
    'Giếng chỉ đủ bắn cá, vò vỡ dột.',
    'Giếng đã sạch mà không ai uống, lòng buồn.',
    'Xây lại thành giếng, không lỗi.',
    'Giếng trong mát, suối lạnh để uống.',
    'Giếng múc lên không đậy, có thành tín, rất tốt.',
  ]],
  [49, 'Cách', '革', 2, 3, 'cat', 'Lửa trong đầm, thay đổi lớn. Đúng thời thì cải cách được lòng người, hối hận tiêu tan.', 'Đổi việc, cải tổ, làm mới thuận lợi.', 'Thay đổi cách yêu, hoặc bước sang giai đoạn mới.', 'Thay đổi chiến lược tài chính.', [
    'Buộc bằng da bò vàng, chưa nên thay đổi.',
    'Đến ngày thì thay đổi, tiến lên tốt, không lỗi.',
    'Tiến lên xấu, giữ chính cũng nguy; bàn ba lần mới tin.',
    'Hối tiêu, có thành tín, thay đổi mệnh, tốt.',
    'Đại nhân thay đổi như hổ, chưa bói đã được tin.',
    'Quân tử thay đổi như báo, tiểu nhân đổi mặt; ở yên thì tốt.',
  ]],
  [50, 'Đỉnh', '鼎', 3, 5, 'cat', 'Lửa trên gỗ, cái vạc nấu: đổi mới, định vị thế. Thời xây dựng cơ đồ, trọng dụng hiền tài.', 'Củng cố vị thế, xây dựng hệ thống mới.', 'Ổn định, có thể tiến tới hôn nhân.', 'Tài lộc vững, đầu tư cơ bản.', [
    'Vạc lật chân, lợi đổ bỏ cái cũ; không lỗi.',
    'Vạc đầy thức ăn, kẻ đố kỵ không làm gì được, tốt.',
    'Tai vạc thay đổi, đường đi bị tắc; cuối cùng tốt.',
    'Vạc gãy chân, đổ thức ăn, xấu.',
    'Vạc có tai vàng, quai vàng, giữ chính thì lợi.',
    'Vạc có quai ngọc, rất tốt, không gì bất lợi.',
  ]],
  [51, 'Chấn', '震', 4, 4, 'binh', 'Sấm nối sấm, chấn động. Có biến cố gây sợ hãi nhưng nếu giữ bình tĩnh thì sau sẽ cười vui.', 'Biến động bất ngờ, phản ứng nhanh và bình tĩnh.', 'Sóng gió bất ngờ, sau sẽ yên.', 'Biến động thị trường, giữ vững tâm lý.', [
    'Sấm đến sợ hãi, sau cười nói vui vẻ, tốt.',
    'Sấm đến nguy, mất của; đừng đuổi, bảy ngày được lại.',
    'Sấm khiến bàng hoàng, hành động thì không tai họa.',
    'Sấm rơi vào bùn, mất sức.',
    'Sấm qua lại nguy, nhưng không mất gì, có việc làm.',
    'Sấm khiến run rẩy, nhìn ngơ ngác; tiến thì xấu.',
  ]],
  [52, 'Cấn', '艮', 7, 7, 'binh', 'Núi chồng núi, dừng lại. Biết dừng đúng chỗ, tĩnh lặng nội tâm thì không lỗi.', 'Tạm dừng, củng cố; chưa nên mở rộng.', 'Giữ khoảng lặng, đừng vội vàng.', 'Giữ tiền, chưa đầu tư mới.', [
    'Dừng ở ngón chân, không lỗi, giữ chính lâu dài.',
    'Dừng ở bắp chân, không cứu được người theo, lòng không vui.',
    'Dừng ở thắt lưng, nguy hiểm, lòng nóng như đốt.',
    'Dừng ở thân, không lỗi.',
    'Dừng ở miệng, lời nói có thứ tự, hối tiêu.',
    'Dừng đôn hậu, tốt.',
  ]],
  [53, 'Tiệm', '漸', 5, 7, 'cat', 'Cây trên núi lớn dần: tiến từng bước. Như cô gái về nhà chồng theo lễ; chậm mà chắc thì tốt.', 'Thăng tiến từ từ, bền vững.', 'Tình cảm tiến triển đúng trình tự, hợp cưới hỏi.', 'Tài sản tăng dần.', [
    'Ngỗng trời tiến đến bờ, con nhỏ nguy, có lời ra tiếng vào.',
    'Ngỗng đến tảng đá, ăn uống vui vẻ, tốt.',
    'Ngỗng đến đất bằng, chồng đi không về; lợi chống giặc.',
    'Ngỗng đến cây, tìm được cành bằng, không lỗi.',
    'Ngỗng đến gò, cuối cùng không gì thắng được, tốt.',
    'Ngỗng đến đường mây, lông làm nghi lễ, tốt.',
  ]],
  [54, 'Quy Muội', '歸妹', 4, 2, 'hung', 'Sấm trên đầm, em gái về nhà chồng không đúng lễ. Quan hệ lệch vị trí; tiến lên xấu, giữ phận thì yên.', 'Vị trí không chính danh, cẩn thận cam kết.', 'Quan hệ thiếu danh phận, cần rõ ràng.', 'Tránh giao dịch thiếu minh bạch.', [
    'Em gái làm vợ lẽ, què mà đi được, tiến thì tốt.',
    'Chột mà nhìn được, lợi cho người ẩn dật giữ chính.',
    'Em gái chờ đợi, về làm vợ lẽ.',
    'Em gái lỡ thì, chậm về có lúc.',
    'Áo vợ cả không đẹp bằng áo vợ lẽ; trăng gần rằm, tốt.',
    'Gái cầm giỏ không có quả, trai giết dê không có máu, không lợi.',
  ]],
  [55, 'Phong', '豐', 4, 3, 'cat', 'Sấm chớp cùng đến: thịnh lớn, sung túc. Như mặt trời giữa trưa; tận hưởng nhưng biết thịnh cực sẽ suy.', 'Đỉnh cao thành công, tận dụng thời cơ.', 'Hạnh phúc viên mãn.', 'Tài lộc dồi dào, nên dành dụm.', [
    'Gặp chủ tương xứng, mười ngày không lỗi, tiến có công.',
    'Màn che dày, giữa trưa thấy sao; thành tín thì tốt.',
    'Màn che rậm, giữa trưa thấy sao nhỏ; gãy tay phải, không lỗi.',
    'Màn che dày, gặp chủ cùng chí hướng, tốt.',
    'Đem lại vẻ đẹp, có phúc có tiếng, tốt.',
    'Nhà to lớn che kín, cửa vắng tanh, ba năm không thấy ai, xấu.',
  ]],
  [56, 'Lữ', '旅', 3, 7, 'binh', 'Lửa trên núi, người lữ khách. Thời xa nhà, không ổn định; khiêm nhường, giữ chính thì việc nhỏ hanh thông.', 'Đi công tác, thay đổi chỗ làm; tạm thời.', 'Xa cách, quan hệ chưa bền.', 'Chi tiêu khi đi xa, giữ tiền cẩn thận.', [
    'Lữ khách vụn vặt, tự chuốc tai họa.',
    'Lữ khách đến quán trọ, mang tiền, được người hầu trung thành.',
    'Quán trọ bị cháy, mất người hầu, nguy.',
    'Lữ khách ở tạm, được tiền và rìu, lòng không vui.',
    'Bắn chim trĩ, mất một mũi tên, cuối cùng được khen.',
    'Chim đốt tổ, lữ khách trước cười sau khóc, xấu.',
  ]],
  [57, 'Tốn', '巽', 5, 5, 'binh', 'Gió nối gió, thâm nhập mềm mỏng. Thuận theo, khéo léo thì việc nhỏ thành; nên gặp bậc đại nhân.', 'Dùng sự mềm dẻo, thuyết phục; hợp ngoại giao.', 'Nhẹ nhàng, tinh tế.', 'Lợi nhỏ đều đặn.', [
    'Tiến lui do dự, lợi cho sự kiên định của người võ.',
    'Thuận ở dưới giường, dùng nhiều thầy cúng, tốt, không lỗi.',
    'Thuận nhiều lần, đáng tiếc.',
    'Hối tiêu, đi săn được ba loại thú.',
    'Giữ chính thì tốt, hối tiêu; không đầu mà có cuối.',
    'Thuận ở dưới giường, mất tiền và rìu; giữ chính cũng xấu.',
  ]],
  [58, 'Đoài', '兌', 2, 2, 'cat', 'Đầm nối đầm, vui vẻ. Vui hòa, chân thành, trao đổi học hỏi lẫn nhau thì hanh thông.', 'Hợp giao tiếp, bán hàng, thương lượng.', 'Vui vẻ, hạnh phúc.', 'Có lộc từ lời nói, giao dịch.', [
    'Vui hòa thuận, tốt.',
    'Vui thành tín, tốt, hối tiêu.',
    'Đến để cầu vui, xấu.',
    'Cân nhắc niềm vui chưa yên; tránh điều hại thì có mừng.',
    'Tin kẻ bóc lột, có nguy.',
    'Dụ dỗ niềm vui.',
  ]],
  [59, 'Hoán', '渙', 5, 6, 'binh', 'Gió thổi trên nước, tan rã. Cần quy tụ lòng người, hóa giải chia rẽ, có thể đi xa.', 'Tổ chức lỏng lẻo, cần gắn kết lại; hợp đi xa.', 'Xa cách, cần hàn gắn.', 'Tiền dễ tản mát, quản lý chặt.', [
    'Dùng ngựa khỏe cứu giúp, tốt.',
    'Ly tán chạy đến chỗ dựa, hối tiêu.',
    'Ly tán thân mình, không hối.',
    'Ly tán bè đảng, rất tốt; tụ lại như gò, người thường không nghĩ tới.',
    'Mồ hôi lệnh lớn ban ra, phân tán của vua, không lỗi.',
    'Ly tán máu, đi xa, không lỗi.',
  ]],
  [60, 'Tiết', '節', 6, 2, 'binh', 'Nước trên đầm, có giới hạn. Tiết chế vừa phải thì hanh thông, quá khắt khe thì khổ.', 'Giữ kỷ luật, làm đúng quy định.', 'Có chừng mực, tôn trọng giới hạn.', 'Chi tiêu điều độ.', [
    'Không ra khỏi cửa sân, không lỗi.',
    'Không ra khỏi cửa nhà, xấu.',
    'Không tiết chế thì than thở, không trách ai.',
    'An với tiết chế, hanh thông.',
    'Tiết chế ngọt ngào, tốt; tiến lên được khen.',
    'Tiết chế khổ sở, giữ cứng thì xấu, biết hối thì tiêu.',
  ]],
  [61, 'Trung Phu', '中孚', 5, 2, 'cat', 'Gió trên đầm, lòng thành tín. Thành thật cảm hóa được cả loài vật; vượt sông lớn cũng lợi.', 'Uy tín cá nhân là chìa khóa, được tin cậy.', 'Chân thành, tin tưởng nhau.', 'Giao dịch trên chữ tín thuận lợi.', [
    'Lo liệu thì tốt, có ý khác thì không yên.',
    'Hạc kêu trong bóng râm, con họa theo; ta có chén ngon, cùng nhau chia.',
    'Gặp đối thủ, lúc đánh trống lúc dừng, lúc khóc lúc hát.',
    'Trăng gần rằm, ngựa mất bạn, không lỗi.',
    'Có thành tín gắn bó, không lỗi.',
    'Tiếng gà bay lên trời, giữ cứng cũng xấu.',
  ]],
  [62, 'Tiểu Quá', '小過', 4, 7, 'binh', 'Sấm trên núi, hơi quá. Việc nhỏ làm được, việc lớn thì không; nên khiêm hạ hơn là vươn cao.', 'Làm việc nhỏ, tránh dự án lớn.', 'Chú ý chi tiết nhỏ, tránh phô trương.', 'Lợi nhỏ, không nên mạo hiểm lớn.', [
    'Chim bay lên cao mà gặp xấu.',
    'Vượt qua ông, gặp bà; không đến vua, gặp bề tôi, không lỗi.',
    'Không đề phòng kỹ, có kẻ hại, xấu.',
    'Không lỗi; tiến thì nguy, phải răn mình.',
    'Mây dày không mưa từ cõi Tây; bắn chim trong hang.',
    'Không gặp mà vượt qua, chim bay mắc lưới, xấu.',
  ]],
  [63, 'Ký Tế', '既濟', 6, 3, 'binh', 'Nước trên lửa, việc đã xong. Mọi thứ đúng vị trí nhưng đầu tốt cuối dễ loạn; giữ gìn, đề phòng.', 'Hoàn thành mục tiêu; củng cố, phòng sai sót.', 'Đã ổn định, đừng chủ quan.', 'Giữ thành quả, tránh mở rộng liều.', [
    'Kéo bánh xe lại, ướt đuôi, không lỗi.',
    'Đàn bà mất rèm xe, đừng đuổi, bảy ngày được lại.',
    'Cao Tông đánh Quỷ Phương, ba năm mới thắng; tiểu nhân chớ dùng.',
    'Áo rách mặc lót, suốt ngày đề phòng.',
    'Láng giềng giết bò tế lớn không bằng lễ đơn sơ mà thành.',
    'Ướt đầu, nguy.',
  ]],
  [64, 'Vị Tế', '未濟', 3, 6, 'binh', 'Lửa trên nước, việc chưa xong. Còn đang dang dở nhưng đầy hứa hẹn; cẩn thận đến bước cuối mới thành.', 'Dự án chưa hoàn thành, cần kiên trì về đích.', 'Chưa đến hồi kết, còn cơ hội.', 'Chưa thu được, cần thêm thời gian.', [
    'Ướt đuôi, đáng tiếc.',
    'Kéo bánh xe lại, giữ chính thì tốt.',
    'Chưa xong, tiến lên xấu; lợi vượt sông lớn.',
    'Giữ chính thì tốt, hối tiêu; ba năm được thưởng.',
    'Giữ chính thì tốt, không hối; ánh sáng quân tử, có thành tín.',
    'Thành tín uống rượu, không lỗi; ướt đầu thì mất chừng mực.',
  ]],
];

export const HEXAGRAMS: HexData[] = ROWS.map(([n, short, han, upper, lower, level, meaning, cv, tc, tl, hao]) => ({
  n, short, han, upper, lower, level, meaning, cv, tc, tl, hao: hao as HexData['hao'],
}));

/** Tên đầy đủ: "Thuần Càn", "Thiên Phong Cấu"… */
export function hexName(h: HexData): string {
  return h.upper === h.lower ? `Thuần ${trigram(h.upper).name}` : `${trigram(h.upper).nature} ${trigram(h.lower).nature} ${h.short}`;
}

export const HAO_NAME = ['Sơ', 'Nhị', 'Tam', 'Tứ', 'Ngũ', 'Thượng'];

/** Tên hào kiểu cổ: Sơ Cửu, Lục Nhị, Thượng Lục… */
export function haoLabel(i: number, yang: boolean): string {
  const v = yang ? 'Cửu' : 'Lục';
  if (i === 0) return `Sơ ${v}`;
  if (i === 5) return `Thượng ${v}`;
  return `${v} ${HAO_NAME[i]}`;
}
