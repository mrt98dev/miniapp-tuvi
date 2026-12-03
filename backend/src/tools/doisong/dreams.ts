import { fold } from './util';

// Từ điển giải mộng theo quan niệm dân gian. Con số theo "sổ mơ" truyền miệng, chỉ để tham khảo vui.

export type DreamCat = 'dong-vat' | 'con-nguoi' | 'co-the' | 'hanh-dong' | 'thien-nhien' | 'do-vat' | 'tam-linh' | 'noi-chon';

export const DREAM_CATS: [DreamCat, string][] = [
  ['dong-vat', 'Động vật'],
  ['con-nguoi', 'Con người'],
  ['co-the', 'Cơ thể'],
  ['hanh-dong', 'Sự việc'],
  ['thien-nhien', 'Thiên nhiên'],
  ['do-vat', 'Đồ vật'],
  ['tam-linh', 'Tâm linh'],
  ['noi-chon', 'Nơi chốn'],
];

export interface Dream {
  key: string;
  cat: DreamCat;
  meaning: string;
  numbers: string[];
}

type Row = [string, DreamCat, string, string];

const ROWS: Row[] = [
  // Động vật
  ['Rắn', 'dong-vat', 'Có người theo đuổi hoặc tin vui về tình cảm; rắn cắn báo hiệu sắp có tài lộc bất ngờ.', '32 72'],
  ['Rắn cắn', 'dong-vat', 'Điềm lành về tiền bạc, sắp nhận được món lợi hoặc tin vui.', '52 25'],
  ['Rắn quấn người', 'dong-vat', 'Có người thầm thương, chuyện tình cảm tiến triển nhanh.', '34 74'],
  ['Chó', 'dong-vat', 'Có bạn bè trung thành giúp đỡ; chó sủa là lời cảnh báo cần cẩn trọng lời nói.', '11 51'],
  ['Chó cắn', 'dong-vat', 'Có thể bị người thân quen làm phiền lòng; nên giữ hòa khí.', '13 53'],
  ['Mèo', 'dong-vat', 'Cẩn thận người giả dối quanh mình; mèo ngoan là may mắn nhỏ.', '39 79'],
  ['Mèo đen', 'dong-vat', 'Lời nhắc nên tỉnh táo với những lời đường mật.', '36 76'],
  ['Chuột', 'dong-vat', 'Coi chừng hao tài nhỏ, đồ đạc thất lạc; nên giữ gìn tiền bạc.', '02 42'],
  ['Trâu', 'dong-vat', 'Công việc chăm chỉ được đền đáp, làm ăn bền vững.', '01 41'],
  ['Bò', 'dong-vat', 'Sung túc, ruộng vườn tốt tươi, thu nhập ổn định.', '21 61'],
  ['Hổ', 'dong-vat', 'Gặp quý nhân có quyền thế; hổ đuổi là áp lực từ cấp trên.', '78 98'],
  ['Mèo con', 'dong-vat', 'Có chuyện nhỏ cần chăm sóc, tình cảm dịu dàng.', '28 68'],
  ['Gà', 'dong-vat', 'Tin vui sắp đến; gà gáy là thời cơ đến, nên hành động.', '15 55'],
  ['Gà trống', 'dong-vat', 'Thăng tiến, được công nhận trong công việc.', '18 58'],
  ['Trứng', 'dong-vat', 'Khởi đầu mới đầy hứa hẹn, có thể có tin vui về con cái.', '00 40'],
  ['Vịt', 'dong-vat', 'Cuộc sống bình yên, gia đình êm ấm.', '04 44'],
  ['Ngỗng', 'dong-vat', 'Có tin tức từ phương xa, công việc thuận.', '03 43'],
  ['Cá', 'dong-vat', 'Tài lộc dồi dào ("cá" là "của"), làm ăn có lãi.', '08 48'],
  ['Cá chép', 'dong-vat', 'Thăng tiến, thi cử đỗ đạt, công danh rộng mở.', '18 98'],
  ['Cá chết', 'dong-vat', 'Hao tài, cơ hội trôi qua; nên thận trọng đầu tư.', '58 98'],
  ['Bắt cá', 'dong-vat', 'Nắm bắt được cơ hội kiếm tiền.', '28 82'],
  ['Rùa', 'dong-vat', 'Sống lâu, bình an, mọi việc chậm mà chắc.', '07 47'],
  ['Rồng', 'dong-vat', 'Đại cát: công danh hiển đạt, gặp quý nhân, có tin vui lớn.', '10 50'],
  ['Ngựa', 'dong-vat', 'Thăng tiến nhanh, có chuyến đi xa thuận lợi.', '12 52'],
  ['Dê', 'dong-vat', 'Cuộc sống đầy đủ, gia đạo hòa thuận.', '35 75'],
  ['Khỉ', 'dong-vat', 'Có người tinh ranh quanh mình; nên cẩn trọng giao dịch.', '19 59'],
  ['Lợn', 'dong-vat', 'Tài lộc, no đủ; lợn béo là năm làm ăn phát đạt.', '37 77'],
  ['Voi', 'dong-vat', 'Được người có thế lực giúp đỡ, việc lớn thành công.', '17 57'],
  ['Chim', 'dong-vat', 'Tin vui từ xa; chim bay vào nhà là có khách quý.', '16 56'],
  ['Chim bồ câu', 'dong-vat', 'Hòa bình, tình cảm thủy chung.', '23 63'],
  ['Chim sẻ', 'dong-vat', 'Niềm vui nhỏ trong cuộc sống hằng ngày.', '24 64'],
  ['Đại bàng', 'dong-vat', 'Chí lớn, vươn xa, được trọng dụng.', '30 70'],
  ['Quạ', 'dong-vat', 'Lời cảnh báo về thị phi, nên giữ mồm giữ miệng.', '38 78'],
  ['Bướm', 'dong-vat', 'Tình yêu lãng mạn, có người để ý.', '14 54'],
  ['Ong', 'dong-vat', 'Làm ăn phát đạt nhờ chăm chỉ; ong đốt là có chuyện bực mình.', '29 69'],
  ['Kiến', 'dong-vat', 'Tích tiểu thành đại, cần kiên nhẫn.', '27 67'],
  ['Gián', 'dong-vat', 'Chuyện phiền toái nhỏ, nên dọn dẹp cuộc sống.', '26 66'],
  ['Nhện', 'dong-vat', 'Có người giăng bẫy; hoặc may mắn đến bất ngờ (nhện sa).', '09 49'],
  ['Ếch', 'dong-vat', 'Thay đổi tốt, vận may dần đến.', '22 62'],
  ['Cóc', 'dong-vat', 'Tài lộc ("cóc ngậm tiền"), làm ăn có lời.', '33 73'],
  ['Cua', 'dong-vat', 'Gặp chuyện trắc trở nhỏ, cần đi đường vòng.', '46 86'],
  ['Tôm', 'dong-vat', 'Có lộc ăn uống, niềm vui sum họp.', '45 85'],
  ['Ốc', 'dong-vat', 'Công việc tiến triển chậm nhưng chắc.', '02 82'],
  ['Lươn', 'dong-vat', 'Cơ hội trơn tuột, cần nắm bắt kịp thời.', '06 46'],
  ['Cá sấu', 'dong-vat', 'Đề phòng kẻ tiểu nhân, đối thủ.', '42 92'],
  ['Sư tử', 'dong-vat', 'Có uy quyền, được người khác nể trọng.', '31 71'],
  ['Gấu', 'dong-vat', 'Có trở ngại lớn nhưng vượt qua được.', '48 88'],
  ['Hươu, nai', 'dong-vat', 'Lộc đến ("lộc" là hươu), công danh thăng tiến.', '25 65'],
  ['Thỏ', 'dong-vat', 'Hiền hòa, nhanh nhẹn, có tin vui gia đình.', '20 60'],
  ['Sâu', 'dong-vat', 'Cần đề phòng chuyện nhỏ làm hỏng việc lớn.', '05 45'],
  ['Giun', 'dong-vat', 'Có chuyện ngấm ngầm cần làm rõ.', '43 83'],
  ['Muỗi', 'dong-vat', 'Phiền phức, hao tổn nhỏ.', '47 87'],
  ['Ruồi', 'dong-vat', 'Có người làm phiền, đôi chút thị phi.', '44 84'],
  ['Thằn lằn', 'dong-vat', 'Có tin báo bất ngờ, nên lắng nghe.', '41 81'],
  ['Dơi', 'dong-vat', 'Phúc đến ("phúc" đồng âm "bức" — dơi), may mắn.', '49 89'],
  ['Cá vàng', 'dong-vat', 'Tiền tài, niềm vui gia đình.', '08 88'],
  ['Con công', 'dong-vat', 'Được khen ngợi, danh tiếng tăng.', '54 94'],
  ['Chó con', 'dong-vat', 'Có bạn mới đáng tin, niềm vui gia đình.', '11 91'],
  // Con người
  ['Người chết', 'con-nguoi', 'Dân gian cho là điềm tốt: sắp có tiền hoặc giải quyết xong việc cũ.', '26 62'],
  ['Người thân đã mất', 'con-nguoi', 'Nhớ thương, cũng là lời nhắc giữ gìn truyền thống, thăm hỏi gia đình.', '17 71'],
  ['Em bé', 'con-nguoi', 'Khởi đầu mới, ý tưởng mới, may mắn.', '12 21'],
  ['Em bé khóc', 'con-nguoi', 'Có việc dang dở cần quan tâm.', '13 31'],
  ['Mang thai', 'con-nguoi', 'Dự định mới đang thành hình, tài lộc đang đến.', '03 30'],
  ['Sinh con', 'con-nguoi', 'Thành quả mới, dự án thành công.', '05 50'],
  ['Người yêu cũ', 'con-nguoi', 'Chuyện cũ còn vương vấn; lời nhắc khép lại để bước tiếp.', '07 70'],
  ['Người yêu', 'con-nguoi', 'Tình cảm gắn bó; mơ cãi nhau là có hiểu lầm cần nói rõ.', '09 90'],
  ['Người lạ', 'con-nguoi', 'Sắp gặp người mới, cơ hội mới.', '19 91'],
  ['Bố mẹ', 'con-nguoi', 'Được che chở, nên quan tâm cha mẹ nhiều hơn.', '16 61'],
  ['Thầy giáo', 'con-nguoi', 'Bài học mới, được người đi trước chỉ dẫn.', '23 32'],
  ['Cảnh sát', 'con-nguoi', 'Lời nhắc tuân thủ quy tắc, cẩn trọng giấy tờ.', '34 43'],
  ['Kẻ trộm', 'con-nguoi', 'Đề phòng mất mát, giữ gìn đồ đạc và thông tin.', '37 73'],
  ['Ăn xin', 'con-nguoi', 'Dân gian cho là điềm phát tài, sắp có của.', '28 82'],
  ['Ma', 'tam-linh', 'Lo lắng trong lòng chưa giải tỏa; cũng có thể có lộc bất ngờ.', '00 05'],
  ['Người nổi tiếng', 'con-nguoi', 'Khát khao được công nhận, sắp có cơ hội thể hiện.', '35 53'],
  ['Đám đông', 'con-nguoi', 'Áp lực xã hội; hoặc sắp tham gia sự kiện vui.', '38 83'],
  ['Bạn bè', 'con-nguoi', 'Được giúp đỡ, quan hệ tốt đẹp.', '24 42'],
  ['Người già', 'con-nguoi', 'Gặp người có kinh nghiệm chỉ dẫn, sống thọ.', '29 92'],
  ['Cô dâu', 'con-nguoi', 'Hỷ sự, tình cảm thăng hoa.', '25 52'],
  ['Hôn nhau', 'con-nguoi', 'Hòa hợp, tình cảm tiến triển.', '27 72'],
  ['Cãi nhau', 'con-nguoi', 'Dân gian nói mơ cãi nhau là sắp có chuyện vui, hóa giải hiểu lầm.', '06 60'],
  ['Đánh nhau', 'con-nguoi', 'Có cạnh tranh, nên bình tĩnh xử lý mâu thuẫn.', '18 81'],
  ['Bị phản bội', 'con-nguoi', 'Bất an trong lòng, cần tin tưởng và trò chuyện nhiều hơn.', '47 74'],
  // Cơ thể
  ['Rụng răng', 'co-the', 'Lo lắng về sức khỏe người thân; nên thăm hỏi gia đình.', '32 23'],
  ['Gãy răng', 'co-the', 'Có chuyện bất ngờ cần bình tĩnh đối mặt.', '36 63'],
  ['Cắt tóc', 'co-the', 'Muốn thay đổi bản thân, dứt bỏ chuyện cũ.', '14 41'],
  ['Rụng tóc', 'co-the', 'Áp lực, lo âu; nên nghỉ ngơi.', '15 51'],
  ['Máu', 'co-the', 'Dân gian cho là điềm có tiền, tài lộc.', '22 66'],
  ['Chảy máu mũi', 'co-the', 'Sắp có tiền bất ngờ.', '33 66'],
  ['Khóc', 'co-the', 'Giải tỏa cảm xúc; dân gian cho là sắp có chuyện vui.', '39 93'],
  ['Cười', 'co-the', 'Cẩn thận vui quá hóa buồn, giữ chừng mực.', '40 04'],
  ['Bị ốm', 'co-the', 'Cơ thể cần nghỉ ngơi; cũng là điềm khỏi bệnh.', '45 54'],
  ['Mang thương tích', 'co-the', 'Tổn thương tinh thần cần chữa lành.', '46 64'],
  ['Mù mắt', 'co-the', 'Đang bỏ qua điều gì đó quan trọng, cần nhìn rõ hơn.', '48 84'],
  ['Khỏa thân', 'co-the', 'Sợ bị lộ điểm yếu; muốn được là chính mình.', '49 94'],
  ['Mọc tóc', 'co-the', 'Sức khỏe tốt, tài vận tăng.', '57 75'],
  ['Mang bầu (đàn ông)', 'co-the', 'Ý tưởng sáng tạo, dự án mới đang hình thành.', '58 85'],
  ['Phẫu thuật', 'co-the', 'Cần thay đổi dứt khoát một thói quen.', '59 95'],
  // Sự việc, hành động
  ['Đám cưới', 'hanh-dong', 'Có sự kết hợp mới (công việc, tình cảm); có người mơ là điềm ngược.', '25 75'],
  ['Đám ma', 'hanh-dong', 'Kết thúc chuyện cũ, mở ra điều mới; dân gian cho là có lộc.', '26 76'],
  ['Thi cử', 'hanh-dong', 'Đang bị đánh giá, áp lực; nên chuẩn bị kỹ.', '20 02'],
  ['Thi trượt', 'hanh-dong', 'Lo lắng quá mức; thực tế thường đạt kết quả tốt.', '21 12'],
  ['Bay', 'hanh-dong', 'Tự do, thăng tiến, vượt qua giới hạn.', '30 03'],
  ['Rơi từ trên cao', 'hanh-dong', 'Bất an, sợ mất kiểm soát; cần chậm lại.', '31 13'],
  ['Bị rượt đuổi', 'hanh-dong', 'Đang né tránh một vấn đề cần đối mặt.', '35 53'],
  ['Chạy trốn', 'hanh-dong', 'Áp lực công việc, nên sắp xếp lại ưu tiên.', '34 43'],
  ['Lạc đường', 'hanh-dong', 'Đang phân vân hướng đi, cần xác định mục tiêu.', '42 24'],
  ['Đi máy bay', 'hanh-dong', 'Cơ hội lớn, chuyến đi xa, thăng tiến nhanh.', '43 34'],
  ['Lỡ tàu xe', 'hanh-dong', 'Sợ bỏ lỡ cơ hội; nên chủ động hơn.', '44 04'],
  ['Tai nạn', 'hanh-dong', 'Lời nhắc cẩn thận khi đi lại, đừng vội vàng.', '47 07'],
  ['Cháy nhà', 'hanh-dong', 'Dân gian cho là điềm phát đạt, làm ăn "đỏ lửa".', '07 70'],
  ['Trúng số', 'hanh-dong', 'Mong muốn đổi đời; thực tế nên tiết kiệm, cẩn trọng.', '78 87'],
  ['Mất tiền', 'hanh-dong', 'Lo hao tài; thường lại là điềm sắp có tiền.', '59 95'],
  ['Nhặt được tiền', 'hanh-dong', 'Cẩn thận hao tài nhỏ; hoặc có may mắn bất ngờ.', '56 65'],
  ['Mất điện thoại', 'hanh-dong', 'Sợ mất kết nối với người quan trọng.', '57 75'],
  ['Mua nhà', 'hanh-dong', 'Ổn định, an cư, công việc vững vàng.', '68 86'],
  ['Chuyển nhà', 'hanh-dong', 'Thay đổi lớn sắp đến, nhiều cơ hội.', '69 96'],
  ['Đi chùa', 'hanh-dong', 'Tâm cần tĩnh, có quý nhân phù trợ.', '61 16'],
  ['Bơi lội', 'hanh-dong', 'Đang thích nghi tốt với hoàn cảnh.', '62 26'],
  ['Chết đuối', 'hanh-dong', 'Quá tải cảm xúc, cần chia sẻ với người thân.', '63 36'],
  ['Nấu ăn', 'hanh-dong', 'Chăm lo gia đình, đang chuẩn bị cho việc mới.', '64 46'],
  ['Ăn cơm', 'hanh-dong', 'No đủ, gia đình sum họp.', '65 56'],
  ['Uống rượu', 'hanh-dong', 'Có tiệc vui; cẩn thận lời nói khi vui quá.', '66 06'],
  ['Hát', 'hanh-dong', 'Tâm trạng vui vẻ, được khen ngợi.', '67 76'],
  ['Nhảy múa', 'hanh-dong', 'Niềm vui, tự tin thể hiện bản thân.', '71 17'],
  ['Đánh bạc', 'hanh-dong', 'Lời nhắc tránh mạo hiểm tiền bạc.', '72 27'],
  ['Bị bắt', 'hanh-dong', 'Cảm giác bị ràng buộc, cần giải tỏa.', '73 37'],
  ['Vào tù', 'hanh-dong', 'Bị gò bó; nên tìm cách thay đổi môi trường.', '74 47'],
  ['Kết hôn với người lạ', 'hanh-dong', 'Hợp tác mới bất ngờ đem lại lợi ích.', '75 57'],
  ['Ly hôn', 'hanh-dong', 'Lo sợ chia ly; cần vun đắp mối quan hệ.', '76 67'],
  ['Đi học', 'hanh-dong', 'Cần học thêm kỹ năng mới.', '77 07'],
  ['Đi làm muộn', 'hanh-dong', 'Áp lực thời gian, cần sắp xếp hợp lý.', '79 97'],
  ['Mua sắm', 'hanh-dong', 'Mong muốn được đáp ứng, nhưng chú ý chi tiêu.', '80 08'],
  ['Trèo cây', 'hanh-dong', 'Thăng tiến từng bước.', '81 18'],
  ['Leo núi', 'hanh-dong', 'Vượt khó khăn để đạt mục tiêu lớn.', '82 28'],
  ['Đào đất', 'hanh-dong', 'Tìm ra điều giá trị, có lộc đất đai.', '83 38'],
  ['Xây nhà', 'hanh-dong', 'Gây dựng sự nghiệp, kế hoạch dài hạn.', '84 48'],
  // Thiên nhiên
  ['Nước', 'thien-nhien', 'Nước trong là tài lộc, bình an; nước đục là phiền muộn.', '05 45'],
  ['Lũ lụt', 'thien-nhien', 'Dân gian cho là điềm tiền vào như nước.', '06 46'],
  ['Mưa', 'thien-nhien', 'Gột rửa phiền muộn, may mắn đến.', '09 49'],
  ['Mưa bão', 'thien-nhien', 'Biến động mạnh, cần vững vàng.', '10 01'],
  ['Sấm sét', 'thien-nhien', 'Tin tức bất ngờ, thay đổi đột ngột.', '11 10'],
  ['Cầu vồng', 'thien-nhien', 'Hy vọng, sau khó khăn là may mắn.', '12 20'],
  ['Mặt trời', 'thien-nhien', 'Thành công rực rỡ, được quý nhân soi sáng.', '13 30'],
  ['Mặt trăng', 'thien-nhien', 'Tình cảm êm đềm, gia đạo bình yên.', '14 40'],
  ['Sao', 'thien-nhien', 'Ước mơ, hy vọng, có người dẫn đường.', '15 50'],
  ['Biển', 'thien-nhien', 'Cơ hội rộng lớn; sóng lớn là thử thách.', '16 60'],
  ['Sông', 'thien-nhien', 'Dòng đời trôi chảy, công việc hanh thông.', '17 70'],
  ['Núi', 'thien-nhien', 'Vững vàng, có chỗ dựa; leo lên được là thành công.', '18 80'],
  ['Lửa', 'thien-nhien', 'Nhiệt huyết, phát đạt; lửa lớn là đại cát.', '19 90'],
  ['Cây xanh', 'thien-nhien', 'Sức khỏe, phát triển, con cháu sum vầy.', '20 90'],
  ['Hoa', 'thien-nhien', 'Tình yêu, niềm vui, thành quả nở rộ.', '21 91'],
  ['Hoa sen', 'thien-nhien', 'Thanh tịnh, phúc lành, được Phật độ.', '22 92'],
  ['Cây đổ', 'thien-nhien', 'Thay đổi lớn, nên chuẩn bị chỗ dựa khác.', '23 93'],
  ['Động đất', 'thien-nhien', 'Biến động trong cuộc sống, cần bình tĩnh.', '24 94'],
  ['Tuyết', 'thien-nhien', 'Thanh khiết, tạm ngừng để làm mới.', '25 95'],
  ['Gió', 'thien-nhien', 'Tin tức đến nhanh, thay đổi nhẹ.', '26 96'],
  ['Đất', 'thien-nhien', 'Nền tảng vững, có lộc đất đai.', '27 97'],
  ['Vàng (kim loại)', 'thien-nhien', 'Của cải, tài lộc tăng.', '28 98'],
  ['Đá', 'thien-nhien', 'Kiên định, nhưng có trở ngại cần vượt qua.', '29 99'],
  ['Trời tối', 'thien-nhien', 'Mơ hồ, chưa rõ đường đi; nên chờ thời.', '30 99'],
  ['Hoàng hôn', 'thien-nhien', 'Kết thúc một giai đoạn, chuẩn bị bắt đầu mới.', '31 99'],
  ['Trái cây', 'thien-nhien', 'Gặt hái thành quả, sung túc.', '32 92'],
  ['Lúa gạo', 'thien-nhien', 'No đủ, mùa màng bội thu.', '33 93'],
  // Đồ vật
  ['Tiền', 'do-vat', 'Mong muốn tài chính; cầm nhiều tiền là có lộc.', '04 40'],
  ['Vàng bạc', 'do-vat', 'Tài lộc, nhưng cẩn thận lòng tham.', '05 50'],
  ['Nhẫn', 'do-vat', 'Gắn kết, cam kết; được tặng nhẫn là hỷ sự.', '06 60'],
  ['Quần áo mới', 'do-vat', 'Khởi đầu mới, thay đổi hình ảnh.', '07 70'],
  ['Quần áo rách', 'do-vat', 'Lo lắng hình ảnh bản thân, cần tự tin hơn.', '08 80'],
  ['Giày dép', 'do-vat', 'Hành trình mới; mất giày là lo lắng hướng đi.', '09 90'],
  ['Xe máy', 'do-vat', 'Công việc chạy tốt, tự chủ.', '10 81'],
  ['Ô tô', 'do-vat', 'Kiểm soát cuộc sống, thăng tiến.', '11 82'],
  ['Điện thoại', 'do-vat', 'Muốn kết nối, có tin tức đến.', '12 83'],
  ['Gương', 'do-vat', 'Tự nhìn lại bản thân; gương vỡ là cần hàn gắn.', '13 84'],
  ['Chìa khóa', 'do-vat', 'Tìm ra lời giải, cơ hội mở ra.', '14 85'],
  ['Sách', 'do-vat', 'Tri thức, học hỏi, được chỉ dẫn.', '15 86'],
  ['Thư', 'do-vat', 'Tin tức từ xa, có người nhớ đến.', '16 87'],
  ['Dao', 'do-vat', 'Quyết đoán, cắt bỏ điều thừa; cẩn thận xung đột.', '17 88'],
  ['Súng', 'do-vat', 'Áp lực, xung đột; nên kiềm chế.', '18 89'],
  ['Đồng hồ', 'do-vat', 'Thời gian quý giá, đừng trì hoãn.', '19 80'],
  ['Hòm, quan tài', 'do-vat', 'Dân gian cho là "quan" (chức) và "tài" (của): thăng tiến, có lộc.', '20 80'],
  ['Hương nến', 'do-vat', 'Nhớ đến tổ tiên, tâm linh, cầu an.', '21 81'],
  ['Ô dù', 'do-vat', 'Được che chở, có người bảo vệ.', '22 82'],
  ['Thuyền', 'do-vat', 'Hành trình, làm ăn xuôi chèo mát mái.', '23 83'],
  ['Máy bay', 'do-vat', 'Thăng tiến nhanh, chuyến đi xa.', '24 84'],
  ['Tàu hỏa', 'do-vat', 'Tiến trình đều đặn, đúng hướng.', '25 85'],
  ['Bánh chưng', 'do-vat', 'Đoàn viên, sum họp gia đình.', '26 86'],
  ['Rượu', 'do-vat', 'Có tiệc vui, gặp gỡ bạn bè.', '27 87'],
  ['Hoa quả cúng', 'do-vat', 'Tổ tiên phù hộ, gia đạo yên ổn.', '28 88'],
  ['Giường', 'do-vat', 'Nghỉ ngơi, tình cảm vợ chồng.', '29 89'],
  ['Bàn thờ', 'do-vat', 'Nhắc nhở hướng về cội nguồn.', '30 80'],
  ['Cầu thang', 'do-vat', 'Thăng tiến (đi lên) hoặc chững lại (đi xuống).', '31 81'],
  ['Cửa', 'do-vat', 'Cơ hội mới; cửa đóng là chưa tới lúc.', '32 82'],
  ['Túi xách, ví', 'do-vat', 'Tài chính và danh tính; mất ví là lo lắng tiền bạc.', '33 83'],
  ['Kính mắt', 'do-vat', 'Cần nhìn nhận vấn đề rõ hơn.', '34 84'],
  // Tâm linh
  ['Phật', 'tam-linh', 'Đại cát, được phù hộ, mọi việc hanh thông.', '00 50'],
  ['Bồ Tát', 'tam-linh', 'Gặp quý nhân cứu giúp, qua cơn hoạn nạn.', '01 51'],
  ['Thần tiên', 'tam-linh', 'May mắn, được chỉ đường.', '02 52'],
  ['Ông bà tổ tiên', 'tam-linh', 'Tổ tiên nhắc nhở, phù hộ; nên thắp hương tưởng nhớ.', '03 53'],
  ['Thầy cúng', 'tam-linh', 'Cần giải tỏa nỗi lo trong lòng.', '04 54'],
  ['Mộ', 'tam-linh', 'Nhớ về cội nguồn; mơ thấy mộ kết thường là có lộc.', '05 55'],
  ['Nghĩa địa', 'tam-linh', 'Khép lại chuyện cũ để bắt đầu mới.', '06 56'],
  ['Chùa', 'tam-linh', 'Bình an, tâm thanh tịnh.', '07 57'],
  ['Nhà thờ', 'tam-linh', 'Cầu nguyện, mong được che chở.', '08 58'],
  ['Thiên thần', 'tam-linh', 'Được bảo vệ, có người giúp đỡ.', '09 59'],
  ['Quỷ', 'tam-linh', 'Nỗi sợ trong lòng cần đối diện.', '10 60'],
  ['Bị ma đè', 'tam-linh', 'Thường do mệt mỏi, ngủ sai tư thế; nên nghỉ ngơi điều độ.', '11 61'],
  // Nơi chốn
  ['Nhà cũ', 'noi-chon', 'Hoài niệm, nhớ người thân và tuổi thơ.', '40 04'],
  ['Nhà mới', 'noi-chon', 'Khởi đầu mới, an cư lạc nghiệp.', '41 14'],
  ['Trường học', 'noi-chon', 'Bài học cũ chưa xong, cần học thêm.', '42 24'],
  ['Bệnh viện', 'noi-chon', 'Cần chăm sóc sức khỏe, nghỉ ngơi.', '43 34'],
  ['Chợ', 'noi-chon', 'Buôn bán, giao dịch thuận lợi.', '44 45'],
  ['Cầu', 'noi-chon', 'Chuyển giao giai đoạn; cầu gãy là trở ngại.', '45 54'],
  ['Đường hầm', 'noi-chon', 'Giai đoạn khó khăn sắp qua, cuối đường có ánh sáng.', '46 64'],
  ['Thang máy', 'noi-chon', 'Thăng trầm nhanh, cần giữ bình tĩnh.', '47 74'],
  ['Nhà vệ sinh', 'noi-chon', 'Cần xả bỏ cảm xúc tiêu cực; dân gian cho là có tiền.', '48 84'],
  ['Sân bay', 'noi-chon', 'Chuẩn bị một bước ngoặt mới.', '49 94'],
  ['Rừng', 'noi-chon', 'Bối rối, nhiều lựa chọn; cần định hướng.', '50 05'],
  ['Hang động', 'noi-chon', 'Khám phá nội tâm, điều bí ẩn.', '51 15'],
  ['Cung điện', 'noi-chon', 'Vinh hoa, được trọng dụng.', '52 25'],
  ['Biển người', 'noi-chon', 'Muốn hòa nhập, tìm chỗ đứng.', '53 35'],
  ['Cánh đồng', 'noi-chon', 'Rộng mở, mùa màng bội thu.', '54 45'],
  ['Quê nhà', 'noi-chon', 'Nhớ gia đình, nên về thăm quê.', '55 55'],
];

export const DREAMS: Dream[] = ROWS.map(([key, cat, meaning, nums]) => ({ key, cat, meaning, numbers: nums.split(' ') }));

/** Tìm theo từ khóa (ưu tiên khớp tên, sau đó khớp nghĩa). */
export function searchDreams(q: string, cat?: DreamCat): Dream[] {
  const pool = cat ? DREAMS.filter((d) => d.cat === cat) : DREAMS;
  const f = fold(q);
  if (!f) return pool;
  const byKey = pool.filter((d) => fold(d.key).includes(f));
  const byMeaning = pool.filter((d) => !byKey.includes(d) && fold(d.meaning).includes(f));
  return [...byKey, ...byMeaning];
}

/** Các mục có tên xuất hiện trong lời kể giấc mơ (khớp cả cụm từ). */
export function matchDreams(story: string, limit = 12): Dream[] {
  const f = ` ${fold(story).replace(/[^a-z0-9]+/g, ' ')} `;
  return DREAMS.filter((d) =>
    fold(d.key)
      .split(/,\s*/)
      .some((k) => f.includes(` ${k.replace(/[^a-z0-9]+/g, ' ').trim()} `)),
  )
    .sort((a, b) => b.key.length - a.key.length)
    .slice(0, limit);
}

/** Hướng dẫn cho AI kèm các mục từ điển khớp với lời kể. */
export function dreamPrompt(matched: Dream[]): string {
  return [
    'Người dùng kể lại giấc mơ (ở câu hỏi). Hãy giải mộng theo quan niệm dân gian Việt Nam, kết hợp góc nhìn tâm lý học (giấc mơ phản ánh cảm xúc, lo lắng, mong muốn).',
    matched.length
      ? `Các mục tra được trong từ điển giải mộng:\n${matched.map((d) => `- Mơ thấy ${d.key}: ${d.meaning} (con số theo sổ mơ: ${d.numbers.join(', ')})`).join('\n')}`
      : 'Không tra được mục nào trong từ điển — hãy giải theo hiểu biết dân gian chung.',
    'Trình bày: ý nghĩa chính của giấc mơ → từng hình ảnh nổi bật → góc nhìn tâm lý → lời khuyên. Có thể nhắc con số theo sổ mơ nhưng nói rõ chỉ để tham khảo vui, không khuyến khích cờ bạc.',
  ].join('\n');
}
