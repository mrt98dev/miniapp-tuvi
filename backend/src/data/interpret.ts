// Kho luận giải Tử Vi Đẩu Số (trường phái Việt Nam).
// Văn phong hiện đại: mô tả xu hướng, điểm mạnh, thách thức và lời khuyên — không mang tính định mệnh.

export interface MainStarInfo {
  hanViet: string;
  element: string;
  nature: string;
  keywords: string[];
  bright: string;
  dark: string;
  career: string;
  wealth: string;
  love: string;
  health: string;
}

export interface AuxStarInfo {
  kind: 'cat' | 'hung' | 'trung';
  group: string;
  meaning: string;
}

export interface PalaceInfo {
  meaning: string;
  asks: string;
}

// ---------------------------------------------------------------------------
// 14 CHÍNH TINH
// ---------------------------------------------------------------------------

export const MAIN_STARS: Record<string, MainStarInfo> = {
  'Tử Vi': {
    hanViet: 'Đế tinh',
    element: 'Âm Thổ',
    nature:
      'Sao đứng đầu chòm Bắc Đẩu, tượng trưng cho người lãnh đạo, có khả năng điều phối và tạo sự ổn định. Tử Vi cần có "bá quan" (Tả Hữu, Khôi Việt, Xương Khúc) phò tá mới phát huy hết uy lực.',
    keywords: ['Lãnh đạo', 'Uy nghi', 'Tự trọng', 'Bao dung', 'Tổ chức'],
    bright:
      'Người đĩnh đạc, có chí lớn và phong thái đáng tin cậy, dễ được giao trọng trách. Biết nhìn tổng thể, giỏi dàn xếp mâu thuẫn và giữ được nguyên tắc trong công việc.',
    dark:
      'Có xu hướng tự cao, thích được tôn trọng nhưng thiếu người hỗ trợ thực chất nên dễ "đơn độc trên ngai". Nên học cách lắng nghe, làm việc nhóm và chứng minh năng lực bằng kết quả cụ thể.',
    career:
      'Phù hợp vị trí quản lý, điều hành, hành chính công hoặc khởi nghiệp với vai trò người đứng đầu. Phát triển tốt khi có đội ngũ cộng sự giỏi và quy trình rõ ràng.',
    wealth:
      'Tiền bạc thường đến từ địa vị và uy tín hơn là đầu cơ. Thu nhập tương đối ổn định, nên quản lý tài chính theo kế hoạch dài hạn thay vì chạy theo cơ hội ngắn.',
    love:
      'Coi trọng sự tôn trọng và danh dự trong hôn nhân, thường chọn người có địa vị hoặc phẩm chất đáng nể. Cần tránh áp đặt; một mối quan hệ bình đẳng sẽ bền vững hơn.',
    health:
      'Liên quan hệ tiêu hóa (tỳ vị) và huyết áp do áp lực trách nhiệm. Nên ăn uống điều độ, kiểm tra sức khỏe định kỳ và hỏi ý kiến bác sĩ khi có dấu hiệu bất thường.',
  },
  'Thiên Cơ': {
    hanViet: 'Thiện tinh (Mưu thần)',
    element: 'Âm Mộc',
    nature:
      'Sao của trí tuệ, tính toán và sự biến động. Thiên Cơ nhanh nhạy, khéo léo, giỏi lập kế hoạch nhưng tâm trí hay xoay chuyển, ít khi đứng yên.',
    keywords: ['Thông minh', 'Mưu lược', 'Linh hoạt', 'Khéo tay', 'Hay lo nghĩ'],
    bright:
      'Đầu óc sắc bén, học nhanh, giỏi phân tích và tìm giải pháp. Tính tình hiền hòa, có khiếu kỹ thuật hoặc nghệ thuật tinh xảo.',
    dark:
      'Dễ suy nghĩ quá nhiều, thay đổi kế hoạch liên tục và thiếu kiên định. Nên chọn một hướng đi rõ ràng, chia mục tiêu nhỏ và kiên trì hoàn thành.',
    career:
      'Hợp vai trò tham mưu, phân tích, lập trình, kỹ thuật, nghiên cứu, kế hoạch hoặc tư vấn. Làm tốt ở vị trí "bộ não" phía sau hơn là đứng mũi chịu sào.',
    wealth:
      'Kiếm tiền bằng trí óc và kỹ năng, thu nhập có thể lên xuống theo dự án. Nên có quỹ dự phòng và tránh đầu tư theo cảm hứng nhất thời.',
    love:
      'Thích người thông minh, có thể trò chuyện sâu; tình cảm dễ trải qua nhiều thay đổi về hoàn cảnh. Sự giao tiếp cởi mở giúp giảm hiểu lầm do suy diễn.',
    health:
      'Liên quan gan, mật, hệ thần kinh và tay chân. Nên ngủ đủ, hạn chế căng thẳng, tập thể dục đều và đi khám khi mất ngủ hay đau nhức kéo dài.',
  },
  'Thái Dương': {
    hanViet: 'Quý tinh (Nhật)',
    element: 'Dương Hỏa',
    nature:
      'Tượng trưng mặt trời: quang minh, hào phóng, cho đi nhiều. Thái Dương sáng hay tối phụ thuộc mạnh vào vị trí (ban ngày từ Dần đến Ngọ sáng, ban đêm tối dần).',
    keywords: ['Quang minh', 'Hào phóng', 'Năng nổ', 'Danh tiếng', 'Bác ái'],
    bright:
      'Nhiệt tình, thẳng thắn, có tinh thần trách nhiệm và thích giúp người. Dễ có danh tiếng, được nhiều người biết đến nhờ đóng góp công khai.',
    dark:
      'Làm nhiều nhưng ít được ghi nhận, dễ hao tổn sức lực vì việc của người khác. Nên biết giới hạn bản thân, tránh ôm đồm và chú ý nghỉ ngơi.',
    career:
      'Hợp ngành giáo dục, truyền thông, chính trị - xã hội, ngoại giao, năng lượng hoặc công việc cần xuất hiện trước công chúng.',
    wealth:
      'Tiền đến nhờ danh tiếng và công sức, nhưng cũng dễ chi tiêu rộng rãi cho người khác. Nên tách bạch tiền giúp đỡ và tiền tích lũy.',
    love:
      'Chân thành, che chở, thường giữ vai trò chủ động trong quan hệ. Cần tránh quá bận việc ngoài mà quên dành thời gian cho người thân.',
    health:
      'Liên quan mắt, tim mạch, huyết áp và vùng đầu. Nên bảo vệ mắt khi dùng màn hình nhiều, kiểm tra huyết áp và khám chuyên khoa khi có triệu chứng.',
  },
  'Vũ Khúc': {
    hanViet: 'Tài tinh',
    element: 'Âm Kim',
    nature:
      'Sao chủ về tài chính và sự quyết đoán. Vũ Khúc cương nghị, thực tế, làm việc có kỷ luật, thiên về hành động hơn lời nói.',
    keywords: ['Tài chính', 'Quyết đoán', 'Kỷ luật', 'Thực tế', 'Cương trực'],
    bright:
      'Có đầu óc kinh tế, chăm chỉ và bền bỉ, thường tự tay gây dựng tài sản. Nói ít làm nhiều, đáng tin cậy trong các việc cần tính chính xác.',
    dark:
      'Dễ cứng nhắc, nóng vội, quá chú trọng vật chất mà thiếu mềm mỏng trong ứng xử. Nên rèn sự linh hoạt và quan tâm hơn đến cảm xúc người xung quanh.',
    career:
      'Hợp tài chính, ngân hàng, kế toán, kinh doanh, kỹ thuật cơ khí hoặc ngành nghề cần kỷ luật như quân đội, công an.',
    wealth:
      'Đây là vị trí đắc lực của Vũ Khúc: có khả năng kiếm và giữ tiền tốt. Thành quả thường đến muộn nhưng chắc, nhờ tích lũy đều đặn.',
    love:
      'Thể hiện tình cảm bằng hành động hơn lời nói, đôi khi bị cho là khô khan. Kết hôn muộn hoặc chủ động trao đổi cảm xúc sẽ giúp quan hệ hài hòa hơn.',
    health:
      'Liên quan phổi, đường hô hấp, răng và xương. Nên tránh khói thuốc, giữ ấm, khám răng định kỳ và gặp bác sĩ khi ho kéo dài.',
  },
  'Thiên Đồng': {
    hanViet: 'Phúc tinh',
    element: 'Dương Thủy',
    nature:
      'Sao của phúc lộc và sự an hòa. Thiên Đồng ôn hòa, dễ gần, thích hưởng thụ và có khả năng hóa giải căng thẳng, nhưng đôi khi thiếu động lực phấn đấu.',
    keywords: ['Phúc hậu', 'Ôn hòa', 'Lạc quan', 'Hưởng thụ', 'Dễ thích nghi'],
    bright:
      'Tính tình hiền hậu, vui vẻ, được nhiều người quý mến. Thường gặp may mắn trong những lúc khó khăn và biết tận hưởng cuộc sống.',
    dark:
      'Dễ an phận, ngại thay đổi, dễ bị cảm xúc chi phối và thiếu quyết tâm. Nên đặt mục tiêu rõ ràng và tự tạo kỷ luật cho bản thân.',
    career:
      'Hợp dịch vụ, chăm sóc khách hàng, phúc lợi xã hội, giáo dục mầm non, ẩm thực, giải trí. Thành công thường đến sau giai đoạn đầu nhiều thử thách.',
    wealth:
      'Tài lộc thường đủ dùng, có quý nhân giúp đỡ, nhưng dễ chi cho hưởng thụ. Nên lập kế hoạch tiết kiệm tự động để tích lũy.',
    love:
      'Tình cảm nhẹ nhàng, lãng mạn, thích sự êm ấm; người phối ngẫu thường dễ chịu. Cần chủ động cùng nhau đối mặt vấn đề thay vì né tránh.',
    health:
      'Liên quan thận, bàng quang, hệ bài tiết và nội tiết. Nên uống đủ nước, hạn chế đồ ngọt, rượu bia và khám định kỳ chức năng thận.',
  },
  'Liêm Trinh': {
    hanViet: 'Tù tinh (Thứ đào hoa)',
    element: 'Âm Hỏa',
    nature:
      'Sao phức tạp, vừa liêm chính vừa mang tính đào hoa, chủ về pháp luật, kỷ cương và nội lực mạnh mẽ. Liêm Trinh tốt hay xấu tùy rất nhiều vào sao đi kèm.',
    keywords: ['Liêm chính', 'Nguyên tắc', 'Cá tính', 'Đam mê', 'Kỷ cương'],
    bright:
      'Ngay thẳng, có nguyên tắc, làm việc có trách nhiệm và giỏi giữ kỷ luật. Có sức hút riêng, năng lực tổ chức và khả năng vượt khó tốt.',
    dark:
      'Dễ nóng nảy, cố chấp, gặp rắc rối giấy tờ hoặc thị phi. Nên giữ minh bạch trong mọi giao dịch, kiềm chế cảm xúc và tuân thủ quy định.',
    career:
      'Hợp pháp luật, thanh tra, quân đội, công an, kỹ thuật điện tử, chính trị hoặc nghệ thuật biểu diễn.',
    wealth:
      'Tiền bạc kiếm được bằng năng lực và sự bền bỉ, nhưng cần đặc biệt minh bạch, tránh các khoản thu không rõ ràng. Lợi nhuận bền vững đến từ con đường chính danh.',
    love:
      'Tình cảm mãnh liệt, có sức hấp dẫn nhưng dễ gặp sóng gió do cá tính mạnh. Sự chung thủy và tôn trọng ranh giới là chìa khóa giữ hạnh phúc.',
    health:
      'Liên quan tim mạch, máu huyết và hệ thần kinh. Nên kiểm soát căng thẳng, tập luyện điều độ và khám tim mạch, xét nghiệm máu định kỳ.',
  },
  'Thiên Phủ': {
    hanViet: 'Tài khố tinh (Lệnh tinh)',
    element: 'Dương Thổ',
    nature:
      'Sao đứng đầu chòm Nam Đẩu, tượng trưng kho tàng và sự bảo thủ, giữ gìn. Thiên Phủ ổn định, chín chắn, giỏi quản lý tài sản và tạo nền tảng vững chắc.',
    keywords: ['Ổn định', 'Bao dung', 'Quản lý', 'Tích lũy', 'Thận trọng'],
    bright:
      'Điềm tĩnh, rộng lượng, có tài tổ chức và khả năng tích lũy tốt. Cuộc sống thường sung túc, được người tin cậy giao quản lý.',
    dark:
      'Dễ bảo thủ, ngại rủi ro đến mức bỏ lỡ cơ hội; nếu gặp Tuần Triệt hay sát tinh thì "kho trống", tài lộc kém ổn định. Nên mạnh dạn học hỏi cái mới một cách có tính toán.',
    career:
      'Hợp quản lý tài sản, ngân hàng, hành chính, bất động sản, kho vận hoặc vị trí quản trị trong tổ chức lớn.',
    wealth:
      'Rất thuận lợi cho tích lũy, giữ tiền tốt, phù hợp đầu tư an toàn dài hạn. Nên đa dạng hóa nhưng vẫn giữ nguyên tắc thận trọng.',
    love:
      'Ổn định, chu đáo, coi trọng gia đình và trách nhiệm. Đôi khi thiếu lãng mạn, nên chủ động tạo bất ngờ nhỏ để làm mới quan hệ.',
    health:
      'Liên quan dạ dày, tỳ vị và cân nặng. Nên ăn uống điều độ, hạn chế đồ béo ngọt, vận động thường xuyên và khám tiêu hóa khi cần.',
  },
  'Thái Âm': {
    hanViet: 'Phú tinh (Nguyệt)',
    element: 'Âm Thủy',
    nature:
      'Tượng trưng mặt trăng: dịu dàng, tinh tế, thiên về nội tâm và tích lũy. Thái Âm sáng vào ban đêm (từ Thân đến Tý) và kém sáng ở các cung ban ngày.',
    keywords: ['Dịu dàng', 'Tinh tế', 'Tích lũy', 'Nội tâm', 'Thẩm mỹ'],
    bright:
      'Ôn nhu, có óc thẩm mỹ, giàu cảm xúc và chu đáo. Giỏi tích lũy tài sản, đặc biệt nhà đất, và có đời sống tinh thần phong phú.',
    dark:
      'Dễ đa sầu đa cảm, thiếu tự tin, hay giữ trong lòng. Nên chia sẻ cảm xúc với người tin cậy và tập trung phát triển năng lực cụ thể.',
    career:
      'Hợp nghệ thuật, thiết kế, văn chương, tài chính, bất động sản, chăm sóc sức khỏe hoặc công việc ổn định, ít va chạm.',
    wealth:
      'Có khiếu tích lũy từ từ, thuận về bất động sản và tiết kiệm dài hạn. Tài lộc tăng dần theo thời gian hơn là đột biến.',
    love:
      'Lãng mạn, nhạy cảm, mong được thấu hiểu; thường quý trọng người bạn đời. Cần tránh im lặng chịu đựng, hãy nói rõ mong muốn của mình.',
    health:
      'Liên quan thận, nội tiết, mắt và hệ sinh sản (với nữ là kinh nguyệt). Nên ngủ đủ, giữ tâm lý thoải mái và khám chuyên khoa định kỳ.',
  },
  'Tham Lang': {
    hanViet: 'Đào hoa tinh (Hung tinh)',
    element: 'Dương Thủy (đới Mộc)',
    nature:
      'Sao của dục vọng, tham vọng và tài giao tế. Tham Lang đa tài, đa nghệ, ham học hỏi, giỏi ứng biến nhưng cần tiết chế ham muốn.',
    keywords: ['Đa tài', 'Giao tế', 'Tham vọng', 'Hưởng thụ', 'Linh hoạt'],
    bright:
      'Khéo giao tiếp, đa năng, có sức hút và tham vọng phát triển. Có thể thành công lớn trong kinh doanh, nghệ thuật hoặc lĩnh vực cần quan hệ rộng.',
    dark:
      'Dễ sa vào hưởng thụ, ham vui, thay đổi thất thường hoặc tham lam quá mức. Nên đặt giới hạn rõ ràng và giữ kỷ luật tài chính, tình cảm.',
    career:
      'Hợp kinh doanh, bán hàng, giải trí, ẩm thực, làm đẹp, quan hệ công chúng hoặc nghề cần nhiều kỹ năng mềm.',
    wealth:
      'Có cơ hội kiếm tiền đa dạng, đôi khi phát đột ngột (nhất là gặp Hỏa, Linh), nhưng cũng dễ tiêu nhanh. Nên trích lập tiết kiệm trước khi chi tiêu.',
    love:
      'Đào hoa, có sức hấp dẫn, thích mới lạ trong tình cảm. Cần chủ động vun đắp sự chung thủy và minh bạch để tránh rắc rối.',
    health:
      'Liên quan gan, thận, hệ sinh dục và các vấn đề do lối sống (rượu bia, thức khuya). Nên điều độ sinh hoạt và tầm soát sức khỏe định kỳ.',
  },
  'Cự Môn': {
    hanViet: 'Ám tinh',
    element: 'Âm Thủy',
    nature:
      'Sao của ngôn ngữ, lý luận và sự hoài nghi. Cự Môn giỏi ăn nói, phân tích sắc bén nhưng dễ vướng thị phi hoặc hiểu lầm vì lời nói.',
    keywords: ['Ăn nói', 'Lý luận', 'Hoài nghi', 'Phân tích', 'Thị phi'],
    bright:
      'Ăn nói lưu loát, lập luận chặt chẽ, có khả năng nghiên cứu và phản biện xuất sắc. Thành công nhờ tài hùng biện và kiến thức chuyên sâu.',
    dark:
      'Dễ nói thẳng gây mất lòng, hay nghi ngờ, vướng tranh cãi hoặc khẩu thiệt. Nên lựa lời, kiểm chứng thông tin và giữ thái độ xây dựng.',
    career:
      'Hợp luật sư, giảng dạy, truyền thông, tư vấn, bán hàng, ngoại ngữ, y khoa hoặc nghề lấy lời nói làm công cụ.',
    wealth:
      'Kiếm tiền bằng chuyên môn và lời nói, nhưng cần cẩn trọng với tranh chấp hợp đồng. Mọi thỏa thuận tài chính nên có văn bản rõ ràng.',
    love:
      'Dễ bất đồng do khác biệt quan điểm hoặc cách nói; cần nhiều thời gian để tin tưởng. Lắng nghe nhiều hơn và tránh lời lẽ gay gắt khi tranh luận.',
    health:
      'Liên quan miệng, họng, răng, dạ dày và tiêu hóa. Nên ăn uống chừng mực, giữ vệ sinh răng miệng và đi khám khi đau dạ dày kéo dài.',
  },
  'Thiên Tướng': {
    hanViet: 'Ấn tinh',
    element: 'Dương Thủy',
    nature:
      'Sao của ấn tín, chính trực và tinh thần phục vụ. Thiên Tướng trọng lẽ phải, thích bênh vực người yếu, giỏi phối hợp và giữ thể diện.',
    keywords: ['Chính trực', 'Trượng nghĩa', 'Phục vụ', 'Chỉn chu', 'Uy tín'],
    bright:
      'Đứng đắn, lịch thiệp, có tinh thần trách nhiệm và được tin tưởng giao việc quan trọng. Biết hỗ trợ cấp trên và hòa giải mâu thuẫn.',
    dark:
      'Dễ ôm việc vì nể nang, bị người khác lợi dụng hoặc chịu thiệt vì lòng tốt. Nên biết từ chối hợp lý và bảo vệ quyền lợi chính đáng của mình.',
    career:
      'Hợp hành chính, nhân sự, pháp chế, y tế, thời trang - làm đẹp hoặc vị trí phó, trợ lý cấp cao trong tổ chức.',
    wealth:
      'Tài chính tương đối ổn định, thường đến từ công việc chính đáng. Tránh đứng ra bảo lãnh nợ hoặc cho vay vì cả nể.',
    love:
      'Chu đáo, tôn trọng người bạn đời và coi trọng hình thức gia đình. Cần nói thật cảm xúc thay vì giữ thể diện mà để mâu thuẫn tích tụ.',
    health:
      'Liên quan da, bàng quang và hệ bài tiết. Nên giữ vệ sinh, uống đủ nước, chú ý dị ứng da và đi khám da liễu khi cần.',
  },
  'Thiên Lương': {
    hanViet: 'Ấm tinh (Thọ tinh)',
    element: 'Âm Mộc',
    nature:
      'Sao của sự che chở, đạo đức và tuổi thọ. Thiên Lương mang tính "người thầy, người cha", thích bảo bọc người khác và có khả năng hóa giải tai ách.',
    keywords: ['Che chở', 'Đạo đức', 'Từ thiện', 'Thanh cao', 'Hóa giải'],
    bright:
      'Chín chắn, trọng đạo lý, có lòng nhân ái và được người khác kính trọng. Thường gặp hung hóa cát, có quý nhân hoặc tự mình làm quý nhân cho người khác.',
    dark:
      'Dễ thành người hay giảng giải, cố chấp hoặc lo việc thiên hạ mà sao nhãng việc mình. Nên giữ sự khiêm tốn và chăm lo bản thân song song với giúp người.',
    career:
      'Hợp y tế, giáo dục, tư vấn, pháp luật, bảo hiểm, công tác xã hội hoặc nghiên cứu.',
    wealth:
      'Không thiên về làm giàu nhanh; tiền bạc đủ đầy nhờ uy tín và chuyên môn. Nên đầu tư ổn định, tránh mạo hiểm.',
    love:
      'Thường quan tâm, che chở người bạn đời; có thể hợp người hơn hoặc kém nhiều tuổi. Tránh tâm lý bao bọc quá mức khiến đối phương ngột ngạt.',
    health:
      'Có khả năng phục hồi tốt; liên quan dạ dày, gan mật và sức khỏe tuổi già. Nên duy trì lối sống lành mạnh và khám tổng quát định kỳ.',
  },
  'Thất Sát': {
    hanViet: 'Tướng tinh (Quyền tinh)',
    element: 'Âm Kim (đới Hỏa)',
    nature:
      'Sao của võ tướng, chủ về uy quyền, sự quả cảm và biến động mạnh. Thất Sát dám nghĩ dám làm, thích tự lập, chấp nhận rủi ro để đạt mục tiêu.',
    keywords: ['Quả cảm', 'Quyết liệt', 'Độc lập', 'Uy quyền', 'Biến động'],
    bright:
      'Gan dạ, có tầm nhìn chiến lược và khả năng xoay chuyển tình thế. Dễ lập nên sự nghiệp từ hai bàn tay trắng.',
    dark:
      'Dễ nóng vội, liều lĩnh, cuộc sống nhiều thăng trầm. Nên tính kỹ rủi ro, kiềm chế nóng giận và đặc biệt chú ý an toàn khi di chuyển, lao động.',
    career:
      'Hợp quân đội, công an, kỹ thuật, khởi nghiệp, thể thao, phẫu thuật hoặc lĩnh vực cần tiên phong, quyết đoán.',
    wealth:
      'Tài lộc biến động mạnh, có thể kiếm lớn nhờ dám làm nhưng cũng dễ hao hụt. Nên có quỹ an toàn tách riêng khỏi vốn đầu tư.',
    love:
      'Cá tính mạnh, dễ xung đột nếu hai người cùng cứng rắn. Kết hôn muộn hoặc chọn người kiên nhẫn, độc lập thường hài hòa hơn.',
    health:
      'Liên quan phổi, hô hấp và chấn thương tay chân, xương khớp. Nên tập luyện đúng cách, cẩn thận khi lái xe và khám ngay khi có chấn thương.',
  },
  'Phá Quân': {
    hanViet: 'Hao tinh',
    element: 'Âm Thủy',
    nature:
      'Sao của sự phá cũ dựng mới, đổi mới và tiêu hao. Phá Quân mạnh mẽ, không chịu khuôn khổ, thích thay đổi và mở đường cho cái mới.',
    keywords: ['Đổi mới', 'Phá cách', 'Mạo hiểm', 'Thẳng thắn', 'Biến đổi'],
    bright:
      'Dám thay đổi, có tinh thần tiên phong, phù hợp với vai trò cải cách hoặc gây dựng từ đầu. Thẳng thắn, sống hết mình và không ngại khó.',
    dark:
      'Dễ bốc đồng, hao tán tài sản, quan hệ hay đổ vỡ do thiếu kiên nhẫn. Nên lập kế hoạch trước khi phá bỏ và giữ lại những nền tảng có giá trị.',
    career:
      'Hợp khởi nghiệp, cải tổ doanh nghiệp, công nghệ, xây dựng, quân sự, vận tải hoặc ngành cần đổi mới liên tục.',
    wealth:
      'Tiền vào nhanh ra nhanh, thích hợp với mô hình phá cũ làm mới nhưng cần quản lý rủi ro. Nên tránh dồn toàn bộ vốn vào một canh bạc.',
    love:
      'Tình cảm sôi nổi nhưng dễ biến động; cần người bạn đời bao dung, hiểu cá tính độc lập. Sự kiên nhẫn và cam kết rõ ràng giúp quan hệ bền lâu.',
    health:
      'Liên quan thận, hệ tiết niệu, máu huyết và tổn thương do va chạm. Nên sinh hoạt điều độ, cẩn thận khi vận động mạnh và đi khám khi có triệu chứng bất thường.',
  },
};

// ---------------------------------------------------------------------------
// PHỤ TINH
// ---------------------------------------------------------------------------

export const AUX_STARS: Record<string, AuxStarInfo> = {
  // Lộc Tồn & Kình Đà
  'Lộc Tồn': {
    kind: 'cat',
    group: 'Lộc tinh',
    meaning:
      'Chủ về tài lộc ổn định và sự cẩn trọng, giúp giữ của và tích lũy. Người có Lộc Tồn thường tiết kiệm, hơi dè dặt nhưng có nền tài chính vững.',
  },
  'Kình Dương': {
    kind: 'hung',
    group: 'Lục sát tinh',
    meaning:
      'Sát tinh cương mãnh, mang tính cạnh tranh, quyết liệt và dễ va chạm. Đắc địa giúp tăng nghị lực, dám tranh đấu; hãm địa cần đề phòng xung đột và chấn thương.',
  },
  'Đà La': {
    kind: 'hung',
    group: 'Lục sát tinh',
    meaning:
      'Sát tinh âm thầm, gây trì trệ, dây dưa và chậm trễ. Đắc địa cho sự bền bỉ, nhẫn nại; hãm địa khiến việc hay vướng mắc, cần kiên nhẫn và tránh nóng vội.',
  },
  // Quý nhân
  'Thiên Khôi': {
    kind: 'cat',
    group: 'Lục cát tinh',
    meaning:
      'Quý nhân dương, thường là người lớn tuổi hoặc cấp trên nâng đỡ. Giúp thuận lợi trong thi cử, thăng tiến và được giới thiệu cơ hội tốt.',
  },
  'Thiên Việt': {
    kind: 'cat',
    group: 'Lục cát tinh',
    meaning:
      'Quý nhân âm, thường là sự giúp đỡ kín đáo hoặc từ người khác giới. Hỗ trợ thi cử, giấy tờ và mang lại cơ hội bất ngờ đúng lúc.',
  },
  'Văn Xương': {
    kind: 'cat',
    group: 'Lục cát tinh',
    meaning:
      'Văn tinh chủ về học vấn chính quy, văn bản, thi cử và khả năng diễn đạt bằng chữ viết. Tăng sự tao nhã, giỏi lý thuyết và giấy tờ.',
  },
  'Văn Khúc': {
    kind: 'cat',
    group: 'Lục cát tinh',
    meaning:
      'Văn tinh chủ về tài năng nghệ thuật, ăn nói, âm nhạc và năng khiếu ngoài sách vở. Tăng sự duyên dáng, khéo léo trong giao tiếp.',
  },
  'Tả Phù': {
    kind: 'cat',
    group: 'Lục cát tinh',
    meaning:
      'Trợ tinh chủ về sự hỗ trợ từ bạn bè, đồng nghiệp, cộng sự. Giúp công việc thuận lợi nhờ có người chung tay, tăng khả năng làm việc nhóm.',
  },
  'Hữu Bật': {
    kind: 'cat',
    group: 'Lục cát tinh',
    meaning:
      'Trợ tinh chủ về sự giúp đỡ mềm mỏng, linh hoạt, thường đến đúng lúc cần. Kết hợp với Tả Phù làm tăng sức mạnh tập thể và sự hậu thuẫn.',
  },
  // Không Kiếp, Hỏa Linh
  'Địa Không': {
    kind: 'hung',
    group: 'Lục sát tinh',
    meaning:
      'Chủ về sự trống rỗng, hao hụt bất ngờ nhưng cũng là tư duy độc đáo, khác người. Nên tránh đầu cơ mạo hiểm; hợp với sáng tạo, tôn giáo, triết học.',
  },
  'Địa Kiếp': {
    kind: 'hung',
    group: 'Lục sát tinh',
    meaning:
      'Chủ về biến cố, thất thoát và thăng trầm đột ngột. Cần quản lý rủi ro tài chính chặt chẽ; mặt tích cực là tinh thần dám nghĩ khác, dám làm lại từ đầu.',
  },
  'Hỏa Tinh': {
    kind: 'hung',
    group: 'Lục sát tinh',
    meaning:
      'Sát tinh nóng nảy, bộc phát, mang lại sự nhanh nhẹn nhưng dễ nóng giận. Gặp Tham Lang có thể phát nhanh; cần đề phòng hỏa hoạn và quyết định vội vàng.',
  },
  'Linh Tinh': {
    kind: 'hung',
    group: 'Lục sát tinh',
    meaning:
      'Sát tinh âm hỏa, tính cách sâu kín, dễ ấm ức và nóng giận ngầm. Đắc địa tăng mưu trí và sự gan góc; nên học cách giải tỏa căng thẳng lành mạnh.',
  },
  'Thiên Mã': {
    kind: 'trung',
    group: 'Mã tinh',
    meaning:
      'Chủ về di chuyển, thay đổi và năng động. Gặp Lộc Tồn hoặc Hóa Lộc là "Lộc Mã giao trì", thuận làm ăn xa; gặp Tuần Triệt hay sát tinh thì đi lại vất vả.',
  },
  'Thiên Hình': {
    kind: 'hung',
    group: 'Hình tinh',
    meaning:
      'Chủ về kỷ luật, pháp luật, dao kéo và sự nghiêm khắc. Đắc địa hợp nghề y (phẫu thuật), luật, quân đội; hãm địa cần đề phòng kiện tụng, chấn thương.',
  },
  'Thiên Riêu': {
    kind: 'trung',
    group: 'Đào hoa tinh',
    meaning:
      'Vừa mang tính đào hoa, lãng mạn vừa chủ về sự u uẩn, đa nghi. Đắc địa tăng sự duyên dáng, nhạy cảm nghệ thuật; hãm địa nên tiết chế cảm xúc và ham vui.',
  },
  'Thiên Y': {
    kind: 'cat',
    group: 'Y tinh',
    meaning:
      'Chủ về y dược và khả năng chữa lành, giúp giảm nhẹ bệnh tật. Hợp nghề y, dược, chăm sóc sức khỏe hoặc có duyên gặp thầy thuốc giỏi.',
  },
  'Thai Phụ': {
    kind: 'cat',
    group: 'Quý tinh',
    meaning:
      'Chủ về danh dự, văn bằng và sự trợ giúp trong học vấn, thăng tiến. Đi cùng Phong Cáo làm tăng uy tín và khả năng được khen thưởng.',
  },
  'Phong Cáo': {
    kind: 'cat',
    group: 'Quý tinh',
    meaning:
      'Chủ về bằng cấp, khen thưởng, sự công nhận chính thức. Tốt cho thi cử, thăng chức và các thủ tục giấy tờ.',
  },
  'Tam Thai': {
    kind: 'cat',
    group: 'Quý tinh',
    meaning:
      'Chủ về địa vị, sự tiến bộ từng bước và khả năng được đề bạt. Đi cặp với Bát Tọa tăng sự vững vàng trong sự nghiệp.',
  },
  'Bát Tọa': {
    kind: 'cat',
    group: 'Quý tinh',
    meaning:
      'Chủ về chỗ đứng vững chắc, chức vị và sự ổn định. Thường hỗ trợ nhà cửa, phương tiện và thế đứng trong tổ chức.',
  },
  'Ân Quang': {
    kind: 'cat',
    group: 'Quý tinh',
    meaning:
      'Chủ về ân huệ, sự giúp đỡ của người khác và lòng biết ơn. Tăng phúc đức, dễ được nâng đỡ khi gặp khó khăn.',
  },
  'Thiên Quý': {
    kind: 'cat',
    group: 'Quý tinh',
    meaning:
      'Chủ về quý nhân và đức độ, thường đi đôi với Ân Quang. Giúp hóa giải khó khăn nhờ phẩm chất tốt và quan hệ tốt.',
  },
  'Long Trì': {
    kind: 'cat',
    group: 'Văn tinh (Long Phượng)',
    meaning:
      'Chủ về tài năng nghệ thuật, sự thanh lịch và tin vui. Đi cùng Phượng Các tạo bộ Long Phượng, tốt cho hôn nhân, thi cử và danh tiếng.',
  },
  'Phượng Các': {
    kind: 'cat',
    group: 'Văn tinh (Long Phượng)',
    meaning:
      'Chủ về sự thanh nhã, thẩm mỹ, nhà cửa đẹp và hỷ sự. Kết hợp Long Trì giúp tăng vẻ sang trọng và cơ hội được công nhận.',
  },
  'Giải Thần': {
    kind: 'cat',
    group: 'Giải tinh',
    meaning:
      'Sao giải trừ, giúp hóa giải bớt khó khăn, tranh chấp, bệnh tật. Cũng có thể chỉ sự chia tách, nên trong tình cảm cần chú ý giữ gắn kết.',
  },
  'Hồng Loan': {
    kind: 'cat',
    group: 'Đào hoa tinh',
    meaning:
      'Chủ về duyên tình, hôn nhân, vẻ đẹp và sự dịu dàng. Thuận cho chuyện cưới hỏi, quan hệ xã hội và sức hút cá nhân.',
  },
  'Thiên Hỷ': {
    kind: 'cat',
    group: 'Đào hoa tinh',
    meaning:
      'Chủ về niềm vui, tin mừng, hỷ sự như cưới hỏi, sinh con. Mang lại tinh thần lạc quan và không khí vui vẻ.',
  },
  'Thiên Khốc': {
    kind: 'hung',
    group: 'Bại tinh (Khốc Hư)',
    meaning:
      'Chủ về buồn phiền, nước mắt, nhưng cũng là giọng nói vang và khả năng diễn đạt cảm xúc. Đắc địa ở Tý Ngọ lại giúp danh tiếng; nên giữ tinh thần lạc quan.',
  },
  'Thiên Hư': {
    kind: 'hung',
    group: 'Bại tinh (Khốc Hư)',
    meaning:
      'Chủ về sự trống trải, hư hao và lo âu vô cớ. Nên tránh hứa hẹn suông, chú trọng thực chất và chăm sóc sức khỏe tinh thần.',
  },
  'Cô Thần': {
    kind: 'hung',
    group: 'Cô Quả',
    meaning:
      'Chủ về tính độc lập, thích một mình, đôi khi cô đơn trong tình cảm. Nên chủ động kết nối, tham gia cộng đồng để cân bằng.',
  },
  'Quả Tú': {
    kind: 'hung',
    group: 'Cô Quả',
    meaning:
      'Chủ về sự lẻ loi, khép kín, ít chia sẻ. Có mặt tích cực là tự chủ, tập trung tốt; cần mở lòng để có quan hệ gắn bó.',
  },
  'Đào Hoa': {
    kind: 'trung',
    group: 'Đào hoa tinh',
    meaning:
      'Chủ về sức hút, duyên dáng, quan hệ xã hội rộng và chuyện tình cảm. Tốt cho nghề cần giao tiếp, nhưng nên giữ chừng mực trong quan hệ.',
  },
  'Hoa Cái': {
    kind: 'trung',
    group: 'Văn tinh',
    meaning:
      'Chủ về vẻ sang trọng, thích chưng diện, có khiếu nghệ thuật, tôn giáo, triết học. Đôi khi kiêu kỳ, nên khiêm tốn để được lòng người.',
  },
  'Kiếp Sát': {
    kind: 'hung',
    group: 'Sát tinh',
    meaning:
      'Chủ về tai nạn bất ngờ, mất mát hoặc bị cướp đoạt. Nên cẩn trọng tài sản, an toàn giao thông và tránh môi trường rủi ro.',
  },
  'Phá Toái': {
    kind: 'hung',
    group: 'Bại tinh',
    meaning:
      'Chủ về đổ vỡ, hao tốn vặt và công việc dang dở. Nên kiểm tra kỹ trước khi bắt đầu và hoàn thành dứt điểm từng việc.',
  },
  'Thiên Đức': {
    kind: 'cat',
    group: 'Tứ đức',
    meaning:
      'Phúc tinh chủ về đạo đức và sự che chở, giúp giảm nhẹ tai họa. Người có sao này thường hiền lành, được trời giúp.',
  },
  'Nguyệt Đức': {
    kind: 'cat',
    group: 'Tứ đức',
    meaning:
      'Phúc tinh mang tính hiền hòa, nhân hậu, giúp hóa giải điều xấu. Tốt cho quan hệ gia đình và hôn nhân.',
  },
  'Thiên Không': {
    kind: 'hung',
    group: 'Sát tinh',
    meaning:
      'Chủ về sự hư không, mưu tính dễ thành công cốc, dễ bị lừa. Có mặt tốt là óc tưởng tượng và khả năng nhìn thấu; nên thận trọng với lời hứa hẹn.',
  },
  'Thiên Tài': {
    kind: 'trung',
    group: 'Tài thọ',
    meaning:
      'Chủ về tài năng, sự khéo léo và khả năng đặc biệt. Tăng cường tốt điều tốt; nếu cung kém thì làm bộc lộ điểm yếu rõ hơn.',
  },
  'Thiên Thọ': {
    kind: 'cat',
    group: 'Tài thọ',
    meaning:
      'Chủ về tuổi thọ, sự điềm đạm và lòng nhân hậu. Giúp tâm tính ôn hòa, bền bỉ và sức khỏe dẻo dai.',
  },
  'Thiên Thương': {
    kind: 'hung',
    group: 'Thương Sứ',
    meaning:
      'Luôn ở cung Nô Bộc, chủ về hao tổn và phiền muộn do người khác. Khi hạn đi qua nên cẩn trọng giao dịch và sức khỏe.',
  },
  'Thiên Sứ': {
    kind: 'hung',
    group: 'Thương Sứ',
    meaning:
      'Luôn ở cung Tật Ách, chủ về tin buồn, trở ngại nhỏ. Khi hạn đi qua nên chú ý sức khỏe và giữ thận trọng trong quyết định.',
  },
  'Thiên La': {
    kind: 'hung',
    group: 'La Võng',
    meaning:
      'Cố định ở cung Thìn, tượng trưng lưới trời, gây cảm giác bị ràng buộc, trì trệ. Cần kiên nhẫn, tuân thủ quy tắc để vượt qua.',
  },
  'Địa Võng': {
    kind: 'hung',
    group: 'La Võng',
    meaning:
      'Cố định ở cung Tuất, tượng trưng lưới đất, chủ về vướng mắc, ràng buộc. Nên làm việc có kế hoạch và tránh rủi ro pháp lý.',
  },
  'Thiên Quan': {
    kind: 'cat',
    group: 'Quý nhân',
    meaning:
      'Quý nhân chủ về công danh, quan chức và sự giúp đỡ từ chính quyền, cấp trên. Tốt cho thăng tiến và thủ tục hành chính.',
  },
  'Thiên Phúc': {
    kind: 'cat',
    group: 'Quý nhân',
    meaning:
      'Quý nhân chủ về phúc lộc, giảm tai ương và mang lại may mắn. Thường đi cùng Thiên Quan tăng sự che chở.',
  },
  'Lưu Hà': {
    kind: 'hung',
    group: 'Sát tinh',
    meaning:
      'Chủ về tai nạn liên quan đến nước, máu và những việc trôi chảy bất ngờ. Nên cẩn thận khi đi sông nước và giữ an toàn khi làm việc.',
  },
  'Thiên Trù': {
    kind: 'cat',
    group: 'Phúc tinh',
    meaning:
      'Chủ về ăn uống, bếp núc và lộc ăn. Người có sao này thường có miệng ăn, hợp ngành ẩm thực.',
  },
  'Văn Tinh': {
    kind: 'cat',
    group: 'Văn tinh',
    meaning:
      'Chủ về văn chương, học hành và sự thông minh. Hỗ trợ việc học, viết lách và thi cử.',
  },
  'Quốc Ấn': {
    kind: 'cat',
    group: 'Quý tinh',
    meaning:
      'Chủ về ấn tín, quyền chức và sự công nhận chính thức. Tốt cho người làm việc trong cơ quan, tổ chức có thứ bậc.',
  },
  'Đường Phù': {
    kind: 'cat',
    group: 'Quý tinh',
    meaning:
      'Chủ về chức vị, danh dự và nhà cửa khang trang. Hỗ trợ thăng tiến và sự ổn định chỗ ở.',
  },
  'Đẩu Quân': {
    kind: 'trung',
    group: 'Nguyệt tướng',
    meaning:
      'Chủ về sự nghiêm khắc, kỷ luật và tính cẩn trọng, đôi khi khó gần. Nên kết hợp nguyên tắc với sự cảm thông để quan hệ suôn sẻ.',
  },
  'Thiên Giải': {
    kind: 'cat',
    group: 'Giải tinh',
    meaning:
      'Sao giải trừ, giúp tiêu tan bớt tai ương, rắc rối và bệnh tật. Tăng khả năng tìm được lối thoát khi gặp khó.',
  },
  'Địa Giải': {
    kind: 'cat',
    group: 'Giải tinh',
    meaning:
      'Sao giải trừ, hóa giải các vướng mắc liên quan đất đai, nhà cửa và việc đời thường. Hỗ trợ an ổn, giảm phiền phức.',
  },

  // Vòng Bác Sĩ
  'Bác Sĩ': {
    kind: 'cat',
    group: 'Vòng Bác Sĩ',
    meaning:
      'Chủ về sự thông minh, học thức và tính chính trực. Giúp người đứng đắn, có hiểu biết và được tín nhiệm.',
  },
  'Lực Sĩ': {
    kind: 'cat',
    group: 'Vòng Bác Sĩ',
    meaning:
      'Chủ về sức khỏe, sức mạnh và quyền lực thực thi. Tăng nghị lực, khả năng làm việc nặng nhọc và vượt khó.',
  },
  'Thanh Long': {
    kind: 'cat',
    group: 'Vòng Bác Sĩ',
    meaning:
      'Chủ về hỷ sự, may mắn và sự thăng tiến. Tốt cho thi cử, cưới hỏi và các sự kiện vui.',
  },
  'Tiểu Hao': {
    kind: 'hung',
    group: 'Vòng Bác Sĩ',
    meaning:
      'Chủ về hao tốn nhỏ, chi tiêu vặt và sự lơ đễnh. Nên lập ngân sách và theo dõi chi tiêu thường xuyên.',
  },
  'Tướng Quân': {
    kind: 'trung',
    group: 'Vòng Bác Sĩ',
    meaning:
      'Chủ về uy quyền, sự mạnh mẽ và tính cương quyết. Tốt cho lãnh đạo, nhưng cần tránh độc đoán.',
  },
  'Tấu Thư': {
    kind: 'cat',
    group: 'Vòng Bác Sĩ',
    meaning:
      'Chủ về văn thư, giấy tờ, khả năng viết và trình bày. Thuận lợi cho công việc liên quan văn bản, hồ sơ.',
  },
  'Phi Liêm': {
    kind: 'hung',
    group: 'Vòng Bác Sĩ',
    meaning:
      'Chủ về sự nhanh nhẹn nhưng cũng dễ mang thị phi, tin đồn. Nên cẩn trọng lời nói và kiểm chứng thông tin.',
  },
  'Hỷ Thần': {
    kind: 'cat',
    group: 'Vòng Bác Sĩ',
    meaning:
      'Chủ về niềm vui, tin mừng và sự hòa hợp. Mang đến không khí phấn khởi, hỗ trợ hỷ sự.',
  },
  'Bệnh Phù': {
    kind: 'hung',
    group: 'Vòng Bác Sĩ',
    meaning:
      'Chủ về bệnh vặt, mệt mỏi và trì trệ. Nên chăm sóc sức khỏe chủ động và khám bác sĩ khi cơ thể có dấu hiệu bất thường.',
  },
  'Đại Hao': {
    kind: 'hung',
    group: 'Vòng Bác Sĩ',
    meaning:
      'Chủ về hao tốn lớn, mất mát tài sản. Nên thận trọng với khoản chi lớn, đầu tư và cho vay.',
  },
  'Phục Binh': {
    kind: 'hung',
    group: 'Vòng Bác Sĩ',
    meaning:
      'Chủ về sự ngấm ngầm, tiểu nhân ẩn mặt và bất ngờ không mong muốn. Nên giữ kín kế hoạch quan trọng và chọn đối tác kỹ.',
  },
  'Quan Phủ': {
    kind: 'hung',
    group: 'Vòng Bác Sĩ',
    meaning:
      'Chủ về giấy tờ, thủ tục, có thể dính dáng kiện tụng. Nên làm đúng quy định và lưu giữ chứng từ đầy đủ.',
  },

  // Vòng Thái Tuế
  'Thái Tuế': {
    kind: 'trung',
    group: 'Vòng Thái Tuế',
    meaning:
      'Chủ về lời nói có trọng lượng, tính chính trực nhưng dễ va chạm khẩu thiệt. Hợp nghề dùng lời nói; nên nói đúng lúc, đúng chỗ.',
  },
  'Thiếu Dương': {
    kind: 'cat',
    group: 'Vòng Thái Tuế',
    meaning:
      'Chủ về sự thông minh, vui vẻ và may mắn nhỏ. Giúp tâm tính cởi mở, hòa đồng.',
  },
  'Tang Môn': {
    kind: 'hung',
    group: 'Vòng Thái Tuế',
    meaning:
      'Chủ về buồn phiền, tang chế hoặc chuyện không vui trong gia đình. Nên quan tâm sức khỏe người thân và giữ tinh thần vững vàng.',
  },
  'Thiếu Âm': {
    kind: 'cat',
    group: 'Vòng Thái Tuế',
    meaning:
      'Chủ về sự dịu dàng, nhân hậu và may mắn nhẹ nhàng. Tốt cho quan hệ thân thiết và tinh thần.',
  },
  'Quan Phù': {
    kind: 'hung',
    group: 'Vòng Thái Tuế',
    meaning:
      'Chủ về giấy tờ, pháp lý và quan hệ với cơ quan nhà nước. Nên minh bạch thủ tục để tránh rắc rối.',
  },
  'Tử Phù': {
    kind: 'hung',
    group: 'Vòng Thái Tuế',
    meaning:
      'Chủ về buồn rầu, lo lắng, những chuyện u ám nhẹ. Nên giữ cân bằng cảm xúc và chăm sóc sức khỏe.',
  },
  'Tuế Phá': {
    kind: 'hung',
    group: 'Vòng Thái Tuế',
    meaning:
      'Chủ về sự phá vỡ, chống đối, tính hay bất mãn. Nên giữ hòa khí và tránh tranh cãi không cần thiết.',
  },
  'Long Đức': {
    kind: 'cat',
    group: 'Vòng Thái Tuế',
    meaning:
      'Phúc tinh chủ về đức độ, sự giúp đỡ và hóa giải tai họa. Mang lại may mắn và lòng nhân hậu.',
  },
  'Bạch Hổ': {
    kind: 'hung',
    group: 'Vòng Thái Tuế',
    meaning:
      'Chủ về sự mạnh mẽ nhưng dễ gặp tai nạn, tranh chấp, máu huyết. Đi cùng Tấu Thư, Phi Liêm có thể thành tài ăn nói; cần chú ý an toàn.',
  },
  'Phúc Đức': {
    kind: 'cat',
    group: 'Vòng Thái Tuế',
    meaning:
      'Phúc tinh chủ về phúc lộc, lòng tốt và sự che chở. Hỗ trợ giảm nhẹ khó khăn.',
  },
  'Điếu Khách': {
    kind: 'hung',
    group: 'Vòng Thái Tuế',
    meaning:
      'Chủ về sự khoe khoang, ăn nói quá lời và tin buồn. Nên khiêm tốn, kiểm soát lời nói.',
  },
  'Trực Phù': {
    kind: 'hung',
    group: 'Vòng Thái Tuế',
    meaning:
      'Chủ về sự cô lập nhẹ, buồn phiền và trắc trở. Nên chủ động giao lưu, giữ tinh thần lạc quan.',
  },

  // Vòng Tràng Sinh
  'Trường Sinh': {
    kind: 'cat',
    group: 'Vòng Tràng Sinh',
    meaning:
      'Giai đoạn sinh khởi, chủ về sức sống, khởi đầu tốt và sự phát triển bền lâu. Tăng sinh lực cho cung có sao này.',
  },
  'Mộc Dục': {
    kind: 'trung',
    group: 'Vòng Tràng Sinh',
    meaning:
      'Giai đoạn tắm rửa, chủ về sự non nớt, thích làm đẹp và dễ bị cám dỗ. Mang tính đào hoa; nên giữ chừng mực.',
  },
  'Quan Đới': {
    kind: 'cat',
    group: 'Vòng Tràng Sinh',
    meaning:
      'Giai đoạn đội mũ đeo đai, chủ về sự trưởng thành và chuẩn bị bước vào sự nghiệp. Tốt cho công danh, học tập.',
  },
  'Lâm Quan': {
    kind: 'cat',
    group: 'Vòng Tràng Sinh',
    meaning:
      'Giai đoạn ra làm quan, chủ về sự thăng tiến, tự lập và có địa vị. Tăng năng lực thực thi.',
  },
  'Đế Vượng': {
    kind: 'cat',
    group: 'Vòng Tràng Sinh',
    meaning:
      'Giai đoạn cực thịnh, chủ về sức mạnh và vận khí cao nhất. Cần đề phòng tự mãn vì thịnh rồi sẽ suy.',
  },
  'Suy': {
    kind: 'trung',
    group: 'Vòng Tràng Sinh',
    meaning:
      'Giai đoạn bắt đầu suy giảm, chủ về sự chậm lại và cần bảo toàn. Nên củng cố thay vì mở rộng.',
  },
  'Bệnh': {
    kind: 'hung',
    group: 'Vòng Tràng Sinh',
    meaning:
      'Giai đoạn yếu đi, chủ về sức khỏe kém và thiếu năng lượng. Nên nghỉ ngơi hợp lý và chăm sóc sức khỏe chủ động.',
  },
  'Tử': {
    kind: 'hung',
    group: 'Vòng Tràng Sinh',
    meaning:
      'Giai đoạn ngưng trệ, chủ về sự trầm lặng, thiếu động lực. Đây là lúc tích lũy nội lực, không phải để hành động vội.',
  },
  'Mộ': {
    kind: 'trung',
    group: 'Vòng Tràng Sinh',
    meaning:
      'Giai đoạn thu tàng, chủ về sự tích trữ, giữ gìn và liên quan mồ mả, tổ tiên. Tốt cho tiết kiệm, cất giữ tài sản.',
  },
  'Tuyệt': {
    kind: 'hung',
    group: 'Vòng Tràng Sinh',
    meaning:
      'Giai đoạn đứt đoạn, chủ về sự cắt đứt, khó khăn và thiếu hỗ trợ. Cũng là điểm chuyển tiếp để bắt đầu chu kỳ mới.',
  },
  'Thai': {
    kind: 'trung',
    group: 'Vòng Tràng Sinh',
    meaning:
      'Giai đoạn thai nghén, chủ về ý tưởng mới mẻ đang hình thành. Còn non yếu, cần thời gian và sự kiên nhẫn để phát triển.',
  },
  'Dưỡng': {
    kind: 'cat',
    group: 'Vòng Tràng Sinh',
    meaning:
      'Giai đoạn nuôi dưỡng, chủ về sự chăm sóc, bồi đắp và chuẩn bị. Tốt cho học tập, đào tạo và nuôi dạy con cái.',
  },

  // Tứ hóa
  'Hóa Lộc': {
    kind: 'cat',
    group: 'Tứ hóa',
    meaning:
      'Chủ về tài lộc, cơ hội và sự hanh thông. Làm cho chính tinh đi kèm dễ sinh lợi, thuận lợi trong giao thiệp và làm ăn.',
  },
  'Hóa Quyền': {
    kind: 'cat',
    group: 'Tứ hóa',
    meaning:
      'Chủ về quyền lực, năng lực kiểm soát và tính chủ động. Giúp có tiếng nói, thực quyền; cần tránh độc đoán.',
  },
  'Hóa Khoa': {
    kind: 'cat',
    group: 'Tứ hóa',
    meaning:
      'Chủ về danh tiếng, học vấn và uy tín. Giúp được biết đến nhờ tài năng thật và có khả năng hóa giải rắc rối nhẹ.',
  },
  'Hóa Kỵ': {
    kind: 'hung',
    group: 'Tứ hóa',
    meaning:
      'Chủ về trắc trở, ám ảnh, thị phi và sự vướng mắc. Cũng cho thấy điều ta quan tâm nhiều nhất, cần đầu tư công sức để chuyển hóa.',
  },

  // Tuần Triệt
  'Tuần': {
    kind: 'trung',
    group: 'Không vong',
    meaning:
      'Tuần Không làm giảm cả cái tốt lẫn cái xấu của cung, ảnh hưởng mạnh nửa đầu đời và nhẹ dần về sau. Thường khiến việc đến chậm nhưng bền.',
  },
  'Triệt': {
    kind: 'trung',
    group: 'Không vong',
    meaning:
      'Triệt Lộ cắt ngang, gây trở ngại mạnh ở giai đoạn đầu đời (khoảng trước 30 tuổi). Sao hãm gặp Triệt lại được hóa giải bớt; sao sáng gặp Triệt thì bị kém đi.',
  },
};

// ---------------------------------------------------------------------------
// 12 CUNG + THÂN
// ---------------------------------------------------------------------------

export const PALACE_INFO: Record<string, PalaceInfo> = {
  'Mệnh': {
    meaning:
      'Cung trung tâm của lá số, phản ánh tính cách, năng lực bẩm sinh, ngoại hình và khuynh hướng chung của cuộc đời. Ảnh hưởng mạnh nhất ở nửa đầu đời.',
    asks: 'Tôi là người như thế nào, điểm mạnh và điểm cần rèn luyện là gì?',
  },
  'Phụ Mẫu': {
    meaning:
      'Phản ánh quan hệ với cha mẹ, sự hỗ trợ từ bề trên và môi trường giáo dục thuở nhỏ. Cũng liên quan đến cấp trên và giấy tờ.',
    asks: 'Mối quan hệ với cha mẹ, bề trên và nền tảng gia đình ra sao?',
  },
  'Phúc Đức': {
    meaning:
      'Phản ánh phúc phần dòng họ, đời sống tinh thần, sự an vui nội tâm và tuổi thọ. Được xem là gốc rễ hỗ trợ toàn bộ lá số.',
    asks: 'Đời sống tinh thần, sự bình an và nền phúc của gia đình thế nào?',
  },
  'Điền Trạch': {
    meaning:
      'Phản ánh nhà cửa, đất đai, tài sản cố định và không khí gia đình. Cho biết khả năng sở hữu và giữ bất động sản.',
    asks: 'Chuyện nhà cửa, bất động sản và môi trường sống ra sao?',
  },
  'Quan Lộc': {
    meaning:
      'Phản ánh sự nghiệp, công việc, năng lực làm việc và địa vị xã hội. Gợi ý ngành nghề và cách thức phát triển phù hợp.',
    asks: 'Tôi hợp với công việc gì và con đường sự nghiệp phát triển thế nào?',
  },
  'Nô Bộc': {
    meaning:
      'Phản ánh quan hệ bạn bè, đồng nghiệp, cấp dưới và đối tác. Cho biết mức độ được hỗ trợ hay dễ gặp phiền phức từ người xung quanh.',
    asks: 'Bạn bè, đồng nghiệp và cấp dưới mang lại hỗ trợ hay thử thách gì?',
  },
  'Thiên Di': {
    meaning:
      'Phản ánh hoạt động bên ngoài, khi đi xa, giao tiếp xã hội và cách người khác nhìn nhận mình. Là cung đối diện, chiếu thẳng vào Mệnh.',
    asks: 'Khi ra ngoài xã hội, đi xa hay làm việc nơi khác thì vận thế ra sao?',
  },
  'Tật Ách': {
    meaning:
      'Phản ánh thể chất, các vùng cơ thể cần lưu ý và những trở ngại có thể gặp. Chỉ mang tính gợi ý để chủ động chăm sóc sức khỏe, không thay thế chẩn đoán y khoa.',
    asks: 'Những khía cạnh sức khỏe nào tôi nên chủ động chăm sóc?',
  },
  'Tài Bạch': {
    meaning:
      'Phản ánh cách kiếm tiền, quản lý và sử dụng tiền bạc. Cho biết nguồn thu nhập phù hợp và thái độ đối với vật chất.',
    asks: 'Tôi kiếm tiền, giữ tiền và tiêu tiền theo khuynh hướng nào?',
  },
  'Tử Tức': {
    meaning:
      'Phản ánh con cái, quan hệ với thế hệ sau, học trò và cả khả năng sáng tạo. Cũng liên quan đời sống tình dục và sinh sản.',
    asks: 'Duyên con cái và mối quan hệ với thế hệ sau ra sao?',
  },
  'Phu Thê': {
    meaning:
      'Phản ánh tình yêu, hôn nhân, mẫu người bạn đời và cách hai người tương tác. Cho biết những thuận lợi, thử thách trong đời sống lứa đôi.',
    asks: 'Đời sống tình cảm, hôn nhân và người bạn đời có xu hướng thế nào?',
  },
  'Huynh Đệ': {
    meaning:
      'Phản ánh quan hệ anh chị em ruột, người cùng thế hệ thân thiết và đối tác ngang hàng. Cho biết mức độ gắn bó, hỗ trợ lẫn nhau.',
    asks: 'Quan hệ với anh chị em và những người ngang hàng thân thiết ra sao?',
  },
  'Thân': {
    meaning:
      'Cung Thân thể hiện con người hành động và hậu vận, ảnh hưởng rõ từ khoảng 30–35 tuổi trở đi. Thân cư cung nào thì lĩnh vực của cung đó trở thành trọng tâm cuộc đời (ví dụ Thân cư Quan Lộc là người đặt nặng sự nghiệp).',
    asks: 'Về sau tôi sẽ dồn tâm sức vào lĩnh vực nào và hậu vận phát triển ra sao?',
  },
};

// ---------------------------------------------------------------------------
// TỨ HÓA (năm sinh) Ở 12 CUNG
// ---------------------------------------------------------------------------

type SiHua = 'Hóa Lộc' | 'Hóa Quyền' | 'Hóa Khoa' | 'Hóa Kỵ';

export const SIHUA_IN_PALACE: Record<SiHua, Record<string, string>> = {
  'Hóa Lộc': {
    'Mệnh': 'Bản thân có duyên với cơ hội, dễ được yêu mến và có khả năng tạo ra nguồn lợi từ chính năng lực của mình.',
    'Phụ Mẫu': 'Được cha mẹ, bề trên hỗ trợ về vật chất hoặc cơ hội; quan hệ với cấp trên thuận hòa.',
    'Phúc Đức': 'Đời sống tinh thần dễ chịu, biết hưởng thụ và thường nhận được phúc lộc từ gia đình, dòng họ.',
    'Điền Trạch': 'Thuận lợi về nhà cửa, đất đai; có cơ hội tạo dựng hoặc thừa hưởng bất động sản.',
    'Quan Lộc': 'Công việc hanh thông, dễ gặp cơ hội tốt và có thu nhập từ sự nghiệp ổn định.',
    'Nô Bộc': 'Bạn bè, đồng nghiệp mang lại nhiều cơ hội; nên giữ quan hệ cho tốt và cân bằng cho - nhận.',
    'Thiên Di': 'Đi xa, ra ngoài xã hội dễ gặp may và mở rộng nguồn thu, hợp làm việc ở môi trường rộng.',
    'Tật Ách': 'Thể chất tương đối được nâng đỡ, nhưng nên tránh ăn uống, hưởng thụ quá đà gây hại sức khỏe.',
    'Tài Bạch': 'Tài lộc thuận lợi, có năng khiếu kiếm tiền; nên quản lý tốt để dòng tiền bền vững.',
    'Tử Tức': 'Có duyên với con cái, con cái có thể mang lại niềm vui và lợi ích; cũng thuận cho sáng tạo.',
    'Phu Thê': 'Tình cảm ngọt ngào, người bạn đời có thể hỗ trợ về tài chính hoặc cơ hội.',
    'Huynh Đệ': 'Anh chị em hòa thuận, có thể hợp tác làm ăn hoặc hỗ trợ nhau về vật chất.',
  },
  'Hóa Quyền': {
    'Mệnh': 'Có cá tính mạnh, tự tin, thích làm chủ và có năng lực điều khiển công việc; cần tránh áp đặt.',
    'Phụ Mẫu': 'Cha mẹ hoặc cấp trên có uy, nghiêm khắc; có thể nhận được sự rèn luyện kỷ luật từ nhỏ.',
    'Phúc Đức': 'Tinh thần mạnh mẽ, có chính kiến, thích tự quyết; nên học cách thư giãn để không căng thẳng.',
    'Điền Trạch': 'Có khả năng làm chủ tài sản, quyết định trong việc nhà cửa, có thể kinh doanh bất động sản.',
    'Quan Lộc': 'Có thực quyền trong công việc, dễ giữ vị trí quản lý hoặc chuyên gia có tiếng nói.',
    'Nô Bộc': 'Bạn bè, cấp dưới có năng lực nhưng cá tính mạnh; cần khéo léo để hợp tác hiệu quả.',
    'Thiên Di': 'Ra ngoài có uy tín và sức ảnh hưởng, dễ được trọng dụng ở môi trường mới.',
    'Tật Ách': 'Sức đề kháng tương đối tốt nhưng hay làm việc quá sức; nên cân bằng và khám sức khỏe định kỳ.',
    'Tài Bạch': 'Chủ động trong kiếm tiền, giỏi nắm bắt và kiểm soát dòng tiền; cẩn thận với quyết định quá mạnh tay.',
    'Tử Tức': 'Con cái có cá tính, năng lực; nên tôn trọng sự độc lập thay vì kiểm soát.',
    'Phu Thê': 'Người bạn đời có cá tính, năng lực; cần phân chia vai trò rõ ràng để tránh tranh quyền.',
    'Huynh Đệ': 'Anh chị em có năng lực, có thể giúp đỡ nhưng dễ bất đồng quan điểm; nên tôn trọng nhau.',
  },
  'Hóa Khoa': {
    'Mệnh': 'Thông minh, có học thức và uy tín, dễ được người khác tin cậy và gặp quý nhân.',
    'Phụ Mẫu': 'Cha mẹ có học thức hoặc danh dự; thuận lợi trong giấy tờ, thi cử và quan hệ với cấp trên.',
    'Phúc Đức': 'Tâm hồn thanh nhã, yêu tri thức, gia đình có truyền thống tốt đẹp, giúp gặp hung hóa cát.',
    'Điền Trạch': 'Nhà cửa ổn định, giấy tờ nhà đất minh bạch, không khí gia đình nề nếp.',
    'Quan Lộc': 'Sự nghiệp có danh tiếng, phát triển nhờ chuyên môn và uy tín, hợp ngành học thuật, chuyên gia.',
    'Nô Bộc': 'Có bạn bè, đồng nghiệp hiểu biết, đáng tin cậy, thường được giới thiệu cơ hội tốt.',
    'Thiên Di': 'Ra ngoài được nhiều người biết đến, có tiếng tốt và thuận lợi khi giao tiếp.',
    'Tật Ách': 'Dễ gặp thầy thuốc giỏi, bệnh tật được giảm nhẹ khi chủ động điều trị đúng cách.',
    'Tài Bạch': 'Kiếm tiền nhờ danh tiếng, chuyên môn; quản lý tiền bạc có kế hoạch, ít rủi ro.',
    'Tử Tức': 'Con cái thông minh, học hành tốt, có thể mang lại niềm tự hào cho gia đình.',
    'Phu Thê': 'Người bạn đời có học thức, hiểu biết; quan hệ dựa trên sự tôn trọng lẫn nhau.',
    'Huynh Đệ': 'Anh chị em có học thức, quan hệ hòa nhã và có thể góp ý giúp nhau tiến bộ.',
  },
  'Hóa Kỵ': {
    'Mệnh': 'Hay lo nghĩ, cầu toàn và dễ tự tạo áp lực; nên tập trung vào mục tiêu chính và chăm sóc tinh thần.',
    'Phụ Mẫu': 'Có thể có khoảng cách thế hệ hoặc bất đồng với cha mẹ, cấp trên; chủ động trò chuyện sẽ giúp cải thiện.',
    'Phúc Đức': 'Tâm trí hay bận rộn, khó thư thái; thiền, vận động và giữ thói quen lành mạnh rất có ích.',
    'Điền Trạch': 'Chuyện nhà cửa, đất đai dễ phát sinh vướng mắc; cần kiểm tra pháp lý kỹ trước khi giao dịch.',
    'Quan Lộc': 'Công việc nhiều thử thách, áp lực hoặc thay đổi; kiên trì và cải thiện kỹ năng sẽ giúp vượt qua.',
    'Nô Bộc': 'Dễ gặp hiểu lầm, phiền phức từ bạn bè, đồng nghiệp; nên chọn người cẩn thận và rõ ràng trong hợp tác.',
    'Thiên Di': 'Ra ngoài dễ gặp trở ngại hoặc thị phi; nên chuẩn bị kỹ khi đi xa và giữ thái độ khiêm tốn.',
    'Tật Ách': 'Cần chú ý sức khỏe hơn, có thể có vấn đề kéo dài; nên khám định kỳ và tuân thủ hướng dẫn của bác sĩ.',
    'Tài Bạch': 'Tiền bạc dễ căng thẳng, chi tiêu khó kiểm soát; cần lập ngân sách, tránh vay mượn và đầu cơ.',
    'Tử Tức': 'Có thể lo lắng nhiều về con cái hoặc duyên con đến muộn; sự kiên nhẫn và giao tiếp cởi mở là chìa khóa.',
    'Phu Thê': 'Tình cảm dễ có hiểu lầm hoặc kỳ vọng lệch nhau; cần lắng nghe và nói rõ mong muốn để vun đắp.',
    'Huynh Đệ': 'Quan hệ anh chị em có thể xa cách hoặc vướng chuyện tiền bạc; nên rõ ràng và tránh hùn vốn cảm tính.',
  },
};

// ---------------------------------------------------------------------------
// CỤC
// ---------------------------------------------------------------------------

export const CUC_INFO: Record<string, string> = {
  'Thủy nhị cục':
    'Khởi đại vận từ 2 tuổi. Tính Thủy mềm mại, linh hoạt, thông minh và giỏi thích nghi; cần thêm sự kiên định để không bị cuốn theo hoàn cảnh.',
  'Mộc tam cục':
    'Khởi đại vận từ 3 tuổi. Tính Mộc hướng phát triển, nhân hậu, có chí vươn lên; cần nuôi dưỡng bền bỉ để thành tựu lớn dần theo năm tháng.',
  'Kim tứ cục':
    'Khởi đại vận từ 4 tuổi. Tính Kim cứng rắn, quyết đoán, trọng nguyên tắc; nên rèn thêm sự mềm mỏng trong giao tiếp.',
  'Thổ ngũ cục':
    'Khởi đại vận từ 5 tuổi. Tính Thổ vững vàng, đáng tin, chậm mà chắc; thành công thường đến nhờ tích lũy và kiên nhẫn.',
  'Hỏa lục cục':
    'Khởi đại vận từ 6 tuổi. Tính Hỏa nhiệt huyết, nhanh nhạy, giàu năng lượng; nên kiểm soát sự nóng vội để duy trì thành quả.',
};

export const MENH_CUC_RELATION: Record<
  'cuc_sinh_menh' | 'menh_sinh_cuc' | 'cuc_khac_menh' | 'menh_khac_cuc' | 'binh_hoa',
  string
> = {
  cuc_sinh_menh:
    'Cục sinh Bản Mệnh: môi trường và hoàn cảnh nâng đỡ bản thân, dễ gặp thuận lợi và được hỗ trợ. Đây là cách cục tốt, nên tận dụng để phát triển.',
  menh_sinh_cuc:
    'Bản Mệnh sinh Cục: bản thân phải bỏ nhiều công sức để vun đắp cho hoàn cảnh, thành quả đến từ sự cống hiến. Nên giữ sức và biết cân bằng cho - nhận.',
  cuc_khac_menh:
    'Cục khắc Bản Mệnh: hoàn cảnh thường tạo áp lực, thử thách. Đây là động lực rèn luyện bản lĩnh; nên chuẩn bị kỹ và kiên trì để vượt qua.',
  menh_khac_cuc:
    'Bản Mệnh khắc Cục: bản thân có khả năng chế ngự hoàn cảnh nhưng phải vất vả, tranh đấu. Thành công đến nhờ nỗ lực chủ động.',
  binh_hoa:
    'Bản Mệnh và Cục đồng hành (bình hòa): bản thân và hoàn cảnh tương đối hài hòa, cuộc sống ít biến động lớn. Thành công phụ thuộc chủ yếu vào lựa chọn và nỗ lực cá nhân.',
};

export const AM_DUONG_RELATION: Record<'thuan' | 'nghich', string> = {
  thuan:
    'Âm dương thuận lý: âm dương của năm sinh và cung Mệnh hòa hợp, cuộc sống có nhiều thuận lợi, làm việc ít trắc trở hơn.',
  nghich:
    'Âm dương nghịch lý: âm dương của năm sinh và cung Mệnh không đồng điệu, có thể gặp nhiều thử thách hơn. Điều này rèn luyện sự kiên trì; nỗ lực chủ động sẽ bù đắp được.',
};

export const DISCLAIMER =
  'Tử Vi Đẩu Số là một nét văn hóa truyền thống, mang tính tham khảo để tự chiêm nghiệm, không phải định mệnh. Với các quyết định quan trọng về sức khỏe, tài chính, hôn nhân hay sự nghiệp, hãy cân nhắc thực tế và tham khảo ý kiến chuyên gia phù hợp.';
