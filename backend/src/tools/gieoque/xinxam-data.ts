// 100 quẻ xăm Quan Âm. Thơ và lời giải được viết lại bằng lời riêng, mang tính tham khảo văn hóa.
// Mỗi dòng: "mức|điển tích|câu 1/câu 2/câu 3/câu 4|ý nghĩa".

export type XamLevel = 'TT' | 'T' | 'TB' | 'H' | 'HH';

export const LEVEL_LABEL: Record<XamLevel, string> = {
  TT: 'Thượng thượng',
  T: 'Thượng',
  TB: 'Trung bình',
  H: 'Hạ',
  HH: 'Hạ hạ',
};

export const LEVEL_TONE: Record<XamLevel, 'good' | 'mid' | 'bad'> = { TT: 'good', T: 'good', TB: 'mid', H: 'bad', HH: 'bad' };

export const VIEC = [
  ['gia-dao', 'Gia đạo'],
  ['cong-danh', 'Công danh'],
  ['tai-loc', 'Tài lộc'],
  ['hon-nhan', 'Hôn nhân'],
  ['benh-tat', 'Bệnh tật'],
  ['kien-tung', 'Kiện tụng'],
  ['xuat-hanh', 'Xuất hành'],
] as const;

export type ViecKey = (typeof VIEC)[number][0];

const RAW = `TT|Hán Cao Tổ nhập Quan|Gió xuân thổi mở cửa thành xa/Cờ đỏ dẫn đường ngựa tiến qua/Người hiền tụ hội lòng như một/Nghiệp lớn dựng xây khắp nước nhà|Khởi đầu đại cát, việc lớn thuận lợi, được nhiều người góp sức.
T|Khương Thái Công câu cá sông Vị|Cần câu thẳng lưỡi chẳng cần mồi/Kiên nhẫn bên sông đợi đúng thời/Một sớm minh quân tìm đến hỏi/Công danh tuy muộn vững suốt đời|Thành công đến muộn nhưng bền; cứ giữ chí và chờ thời.
TT|Lưu Bị ba lần đến lều tranh|Ba lần gõ cửa chẳng ngại xa/Tấm lòng thành thật cảm người ta/Rồng nằm thức dậy ra giúp sức/Từ đây sự nghiệp mở bao la|Thành tâm cầu người tài sẽ được giúp; việc lớn có quý nhân.
TT|Khổng Minh mượn gió Đông|Đàn cao khấn nguyện giữa trời đông/Gió đổi chiều sang đúng ý mong/Thuyền lửa một phen tan vạn địch/Mưu hay gặp lúc lập kỳ công|Thời cơ đã đến, tính toán đúng lúc thì thắng lớn.
H|Tô Vũ chăn dê|Tuyết phủ đồng xa lạnh thấu xương/Chăn dê nơi đất khách tha phương/Cây cờ tiết nghĩa không rời tay/Mười chín năm sau mới hồi hương|Gian khổ kéo dài, phải giữ tiết tháo; cuối cùng vẫn có ngày về.
TB|Hàn Tín chịu nhục luồn trôn|Nhẫn nhịn một phen chớ tranh hơn/Chí lớn đâu màng chuyện thiệt hơn/Ngày sau đăng đàn làm đại tướng/Nhục xưa hóa bậc để bước lên|Tạm chịu thiệt để giữ mình; nhịn được thì về sau sẽ lên.
T|Bá Nha gặp Tử Kỳ|Tiếng đàn trên núi gửi trăng thanh/Bỗng gặp người hay hiểu khúc mình/Tri âm khó kiếm nay đã gặp/Bạn hiền nâng bước tới đường lành|Gặp người hiểu mình, có bạn tốt giúp đỡ; nên trân trọng.
T|Mạnh Mẫu ba lần dời nhà|Chọn chỗ an cư giữ nếp nhà/Ba lần dời đến chốn hiền hòa/Gần đèn gần sách nên nhân cách/Con trẻ thành người rạng ông cha|Thay đổi môi trường sống sẽ tốt; lợi cho con cái và học hành.
TB|Văn Vương bói quẻ|Ngồi trong ngục tối vẽ quẻ hào/Lẽ trời biến đổi hiểu dường bao/Chớ vội than thân khi bị khốn/Hết cơn bĩ cực đến hồi cao|Đang bị bó buộc, hãy học hỏi và chờ thời; bĩ cực rồi thái lai.
TT|Trương Lương nhặt dép|Cầu cũ ông già đánh rơi giày/Cúi nhặt dâng lên chẳng ngại ngày/Lễ độ được trao pho sách quý/Mai sau giúp chúa dựng cơ này|Khiêm cung, lễ phép thì được người trên trao cơ hội lớn.
T|Quan Công qua năm ải|Một ngựa một đao vượt núi non/Năm cửa sáu tướng chẳng sờn lòng/Nghĩa khí theo anh không đổi dạ/Giữ trọn chữ trung tới thành công|Nhiều trở ngại nhưng giữ chữ tín, chữ nghĩa thì vượt qua được.
TT|Đào Viên kết nghĩa|Vườn đào hoa nở thắm ba người/Thề cùng sống chết một câu lời/Đồng tâm hiệp lực nên nghiệp lớn/Anh em đồng chí sáng ngời ngời|Hợp tác, kết bạn đều tốt; đồng lòng làm việc lớn ắt thành.
H|Tôn Tẫn giả điên|Bạn cũ ghen tài hại đến thân/Giả điên giữ mạng đợi xoay vần/Âm thầm chờ gió đưa thuyền thoát/Trí khôn cứu mình lúc gian truân|Đề phòng tiểu nhân, người thân quen hại mình; giấu tài để giữ thân.
TB|Câu Tiễn nằm gai nếm mật|Nằm gai nếm mật nhớ ngày thua/Mười năm nuôi chí chẳng hề lơ/Gom sức dựng lại cơ đồ mới/Kiên trì ắt có lúc gặp thời|Đang khó khăn, phải chịu khổ tích lũy lâu dài; về sau sẽ phục hồi.
T|Tư Mã Quang đập vỡ chum|Bạn rơi chum nước hiểm khôn lường/Đứa trẻ nhanh tay đập vỡ luôn/Biết bỏ của nhỏ cứu người lớn/Trí sáng một phen nức bốn phương|Việc gấp cần quyết đoán, dám bỏ cái nhỏ để giữ cái lớn.
T|Khổng Dung nhường lê|Rổ lê chọn trái nhỏ phần mình/Nhường anh quả lớn giữ nghĩa tình/Lễ nhường nuôi dưỡng nhà hòa thuận/Phúc đức dày dần tự tâm sinh|Biết nhường nhịn thì gia đạo êm ấm, phúc tự đến.
T|Hoàng Hương quạt gối|Hè nóng quạt nồng gối mẹ cha/Đông về ấp ấm chiếu trong nhà/Lòng hiếu cảm thông trời đất thấu/Phúc lành trải xuống khắp gần xa|Hiếu thuận thì được phúc; chăm lo gia đình là gốc của mọi việc.
TB|Tào Thực làm thơ bảy bước|Bảy bước làm thơ giữa điện đường/Hạt đậu đun cành xót đau thương/Ruột rà sao nỡ tranh nhau mãi/Một chữ hòa thôi vạn sự yên|Có tranh chấp trong nhà, giữa anh em; nên nhẫn và hòa.
TB|Lý Bạch say trăng|Chén rượu nâng mời bóng nguyệt soi/Thơ hay bay bổng giữa đất trời/Tài cao chớ để men làm lỡ/Tỉnh táo mới thành việc lâu dài|Có tài nhưng dễ buông thả; giữ chừng mực thì mới thành.
H|Tô Đông Pha đi đày|Lời ngay bị ghét phải xa kinh/Đất lạ đường xa một bóng mình/Lòng vẫn ung dung vui với cảnh/Chờ ngày mây tạnh lại trời xanh|Bị hiểu lầm, phải đổi chỗ không như ý; giữ tâm an thì sẽ qua.
T|Nhạc Phi tận trung báo quốc|Bốn chữ trên lưng mẹ khắc ghi/Một lòng vì nước chẳng sờn chi/Danh thơm muôn thuở người ca tụng/Ngay thẳng nhưng phòng kẻ thị phi|Giữ ngay thẳng thì danh tốt; cẩn thận người gièm pha sau lưng.
T|Bao Công xử án|Gương sáng treo cao giữa công đường/Phải trái phân minh rõ mọi đường/Kẻ gian hết chốn che giấu mặt/Người ngay khỏi chịu cảnh oan ương|Kiện tụng được phân xử công bằng; sự thật sẽ sáng tỏ.
T|Tiết Nhân Quý chinh Đông|Áo trắng tòng quân giữa trận tiền/Lập công xuất chúng được ngợi khen/Trước nghèo sau hiển nhờ tài sức/Một bước thăng lên rạng tổ tiên|Xuất thân khó khăn nhưng nhờ thực lực mà thăng tiến.
TB|Phàn Lê Huê ba lần trắc trở|Tài cao lại gặp chuyện nhân duyên/Trắc trở ba lần mới được yên/Kiên tâm giữ ý không thay đổi/Cuối cùng hôn sự cũng thành duyên|Việc gì cũng trắc trở vài lần rồi mới thành, nhất là hôn nhân.
H|Vương Chiêu Quân cống Hồ|Ôm đàn ra ải gió heo may/Ngoảnh lại quê nhà khuất dặm mây/Phận mình gánh vác vì đại cục/Lòng buồn nhưng vẫn giữ thẳng ngay|Phải đi xa, hy sinh vì việc chung; tình cảm chia lìa.
TB|Tây Thi giặt lụa|Bên suối giặt lụa sắc nghiêng thành/Bị cuốn vào vòng chuyện chiến tranh/Tài sắc đem dùng cho việc lớn/Xong rồi mới được sống an lành|Bị người khác lợi dụng, cuốn vào việc không phải của mình; xong việc mới yên.
H|Hằng Nga lên cung trăng|Trộm thuốc trường sinh bỏ cõi trần/Cung trăng lạnh lẽo một mình thân/Được cái này lại mất cái nọ/Tham cao nên chịu cảnh cô đơn|Tham lợi trước mắt sẽ mất người thân; cân nhắc kỹ trước khi chọn.
TB|Ngưu Lang Chức Nữ|Sông Ngân cách trở mỗi một phương/Ô thước bắc cầu gặp mặt thương/Tình sâu chẳng sợ đường xa ngái/Hợp tan rồi lại có tương phùng|Tình cảm xa cách, gặp ít xa nhiều; nhưng không đứt đoạn.
HH|Lương Sơn Bá Chúc Anh Đài|Ba năm đèn sách chẳng hay tình/Biết ra thì đã lỡ duyên lành/Mộ đôi hóa bướm cùng bay mãi/Đời này khó vẹn chữ ba sinh|Duyên phận trắc trở lớn; việc cầu khó thành, nên buông bỏ.
T|Mộc Lan tòng quân|Thay cha khoác giáp ra biên thùy/Mười hai năm trận chẳng nao chi/Công thành chẳng nhận quan cao lộc/Trở về sum họp tuổi xuân thì|Gánh vác thay người thân sẽ thành công, được khen; về sau đoàn tụ.
H|Tần Thúc Bảo bán ngựa|Lỡ bước túng tiền nơi đất khách/Đành đem ngựa quý đổi lấy tiền/Anh hùng lỡ vận cũng nghèo khó/Gặp bạn giúp rồi lại vững yên|Kẹt tiền bạc tạm thời, phải bán đồ; sau có bạn giúp đỡ.
TB|Đường Tam Tạng thỉnh kinh|Đường xa muôn dặm lắm yêu ma/Tám mươi mốt nạn phải vượt qua/Có trò giỏi giúp lòng không đổi/Kinh về chánh quả mới đơm hoa|Việc lớn nhiều trắc trở, cần người giúp và lòng bền; cuối cùng sẽ thành.
H|Tôn Ngộ Không đại náo thiên cung|Tài cao chí lớn chẳng ai bằng/Ngông cuồng phá phách chốn thiên đình/Năm trăm năm phải nằm dưới núi/Kiêu căng chuốc họa tự thân mình|Cậy tài kiêu ngạo sẽ chuốc họa; phải biết khiêm tốn.
HH|Trư Bát Giới cưới vợ|Giả dạng người ta để cưới xin/Lộ hình nhà vợ đuổi đi liền/Dối gian chẳng giữ được bền lâu/Mưu tính không ngay tự hại mình|Lừa dối để được việc sẽ đổ bể; hôn nhân không thành.
TB|Na Tra náo hải|Tuổi nhỏ gan to khuấy biển đông/Gây ra họa lớn khổ cha ông/Trả thân báo hiếu rồi hóa lại/Sen hồng tái tạo được thành công|Nóng nảy gây họa liên lụy người nhà; sửa mình thì có cơ hội làm lại.
H|Khương Duy chín lần ra quân|Chín lần xuất trận chẳng nên công/Sức người khó cưỡng ý trời trông/Lòng trung tuy đáng muôn đời phục/Biết dừng đúng lúc mới là xong|Cố làm điều quá sức sẽ hao tổn; nên biết dừng.
HH|Tào Tháo bại Xích Bích|Tám mươi vạn quân sóng Trường Giang/Thuyền liền một lửa cháy tan hoang/Kiêu binh ắt bại xưa nay vậy/Chạy lối Hoa Dung bước vội vàng|Chủ quan khinh địch sẽ thất bại lớn; tránh mạo hiểm.
TB|Chu Du đánh Hoàng Cái|Một người muốn đánh một người cam/Khổ nhục kế này mấy ai am/Chịu đau trước mắt mưu sau lớn/Ngoài nhìn tưởng xấu việc lại kham|Bề ngoài có vẻ thiệt nhưng có lợi về sau; chịu khó trước.
T|Triệu Tử Long cứu A Đẩu|Đơn thương xông pha giữa vạn quân/Ôm con chúa thoát chốn nguy nan/Một lòng dũng cảm trung can lắm/Hiểm nguy rồi cũng hóa bình an|Gặp nguy có người cứu; dũng cảm vượt qua sẽ bình an.
T|Trương Phi đứng cầu Trường Bản|Một tiếng thét vang dậy đầu cầu/Quân thù khiếp vía lui về sau/Khí thế mạnh làm tan mưu địch/Giữ vững một mình chẳng lo âu|Giữ vững lập trường, khí thế mạnh thì đối phương tự lui.
T|Lưu Bị vượt suối Đàn Khê|Người đuổi phía sau suối chắn ngang/Ngựa quý tung mình vọt bước sang/Đường cùng lại mở ra lối sống/Quý nhân phù trợ thoát nguy nan|Lúc tưởng bế tắc lại có lối thoát bất ngờ.
TB|Gia Cát Lượng không thành kế|Thành không lính giữ cửa mở toang/Ngồi gảy đàn chơi mặt ung dung/Bình tĩnh khiến người sinh nghi ngại/Trí khôn cứu nguy lúc khốn cùng|Thực lực mỏng, cần bình tĩnh và mưu trí để qua cơn nguy.
TB|Tư Mã Ý giả bệnh|Giả ốm nằm nhà chẳng hỏi han/Âm thầm chờ đợi lúc thời gian/Khi cơ hội đến ra tay quyết/Việc lớn thu về một chuyến an|Chưa phải lúc thì nên ẩn nhẫn, chờ thời rồi mới hành động.
H|Lã Bố và Điêu Thuyền|Anh hùng vướng phải sắc hồng nhan/Cha con trở mặt chuyện tan hoang/Say mê một chút sinh tai họa/Tỉnh lại thì đà lỡ muộn màng|Vướng tình sắc mà hỏng việc; đề phòng chuyện tình cảm phức tạp.
TB|Vương Doãn liên hoàn kế|Một kế gài thêm kế nữa trong/Ly gián kẻ ác chẳng còn đồng/Mưu sâu tuy được trừ gian tặc/Hậu họa về sau phải giữ phòng|Dùng mưu thì được việc nhưng còn hậu họa; cẩn thận.
HH|Đổng Trác loạn triều|Cậy quyền lấn át cả triều đình/Ác nghiệp chất cao đổ tự mình/Phú quý phi nghĩa như mây nổi/Gieo gió gặt bão lẽ đành rành|Làm điều trái sẽ gặp quả xấu; tránh tham lam quyền lợi.
HH|Hạng Vũ biệt Ngu Cơ|Bốn bề vang tiếng hát quê nhà/Ngựa ô bịn rịn chẳng muốn xa/Sức nhổ núi mà thời đã mất/Biệt ly nước mắt lúc chiều tà|Thời vận đã hết, sức mạnh cũng vô ích; nên lui để giữ mình.
H|Hồng Môn yến|Tiệc vui ẩn giấu lưỡi gươm kề/Múa kiếm trong bàn ý khó che/Nhờ có người khuyên mà thoát hiểm/Cẩn phòng lời ngọt kẻo sa mê|Bề ngoài vui vẻ nhưng có hiểm nguy; cẩn thận lời mời mọc.
T|Tiêu Hà đuổi Hàn Tín dưới trăng|Đêm trăng phi ngựa đuổi người tài/Giữ lại một người hơn vạn ai/Biết người biết của nên nghiệp lớn/Hiền tài đắc dụng rạng tương lai|Được người trọng dụng, tiến cử; có cơ hội thăng tiến.
H|Kinh Kha sang Tần|Gió hiu hiu thổi sông Dịch lạnh/Một đi không hẹn ngày quay về/Việc làm quá sức thân khó giữ/Khí khái tuy hay lắm hiểm nguy|Việc quá mạo hiểm, nên cân nhắc, không nên liều.
TT|Lạn Tương Như đem ngọc về Triệu|Ngọc quý mang sang nước hiểm nguy/Trí dũng song toàn chẳng mất chi/Ngọc lành nguyên vẹn về quê cũ/Danh tiếng vang xa khắp mọi bề|Giữ được của, được danh; việc giao thiệp thuận lợi.
T|Liêm Pha chịu đòn nhận tội|Biết mình sai trái cõng roi sang/Nhận lỗi trước người chẳng ngại ngần/Tướng tướng hòa nhau nên nước mạnh/Bất hòa hóa giải thành tri âm|Biết nhận lỗi thì hóa giải mâu thuẫn; hợp tác sẽ thành.
T|Mạnh Thường Quân nuôi khách|Ba nghìn thực khách ở trong nhà/Tài mọn tài to cũng có mà/Lúc nguy mỗi người giúp một việc/Rộng lòng đối đãi phúc tràn qua|Rộng rãi với mọi người, lúc cần sẽ được giúp lại.
TT|Phạm Lãi du Ngũ Hồ|Công thành thân thoái lẽ cao minh/Thuyền nhỏ năm hồ thả lênh đênh/Buôn bán làm giàu thành phú hộ/Biết dừng đúng lúc phúc an lành|Biết đủ, biết dừng thì giàu sang yên ổn; buôn bán tốt.
TB|Ngũ Tử Tư qua ải Chiêu Quan|Một đêm lo nghĩ bạc mái đầu/Vượt ải trốn đi chốn hiểm sâu/Nhờ người giúp sức qua cửa khó/Việc lớn còn dài ở phía sau|Lo âu nhiều, phải nhờ người giúp vượt cửa ải; việc còn dài.
HH|Khuất Nguyên bên sông Mịch La|Lòng ngay mà bị kẻ gian gièm/Vua chẳng dùng mình nỗi uất thêm/Bên sông ôm hận lòng trong sạch/Chớ nên tuyệt vọng hãy lặng yên|Bị gièm pha, không được dùng; tránh quyết định cực đoan, nên tĩnh dưỡng.
TB|Giới Tử Thôi cõng mẹ vào núi|Công lao chẳng kể ẩn rừng sâu/Cõng mẹ an thân chẳng mong cầu/Danh lợi có khi thành họa lớn/Thanh bạch giữ mình tiếng mãi lâu|Làm tốt mà không được ghi nhận; giữ thanh cao, đừng tranh giành.
T|Tấn Văn Công phục quốc|Mười chín năm trời lưu lạc xa/Gian truân rèn chí vững như đá/Về nước lên ngôi thành bá chủ/Lận đận trước rồi sướng về già|Trước vất vả lưu lạc, sau thành đạt lớn.
TT|Tề Hoàn Công dùng Quản Trọng|Bỏ qua thù cũ dùng người tài/Mũi tên năm ấy chẳng ghi hoài/Rộng lượng nên thành nghiệp bá chủ/Hiền thần giúp nước rạng tương lai|Rộng lượng, dùng đúng người thì đại thành.
TT|Tình bạn Quản Trọng – Bão Thúc|Biết nhau từ thuở hàn vi xưa/Chia tiền nhường bạn chẳng so đo/Hiểu lòng nhau trọn như ruột thịt/Bạn bè như thế phúc dư thừa|Có bạn tri kỷ giúp đỡ; hợp tác làm ăn tốt.
TB|Thương Ưởng biến pháp|Đổi mới phép xưa nước giàu mạnh/Nghiêm hình nên lắm kẻ oán căm/Công lớn mà thân không giữ được/Cứng quá thì gãy phải nhu hòa|Cải cách được việc nhưng gây oán; cần mềm dẻo.
TB|Tần Thủy Hoàng đắp trường thành|Vạn dặm thành cao chắn bắc phương/Dân phu cực khổ lắm đau thương/Công trình to lớn danh muôn thuở/Làm lớn chớ quên sức bình thường|Làm việc lớn tốn kém, hao người; cân nhắc sức mình.
H|Mạnh Khương Nữ tìm chồng|Đem áo sang thăm chồng chẳng còn/Khóc ròng thành đổ cả đá non/Tình sâu cảm động trời đất thấu/Nỗi đau ly biệt khó vuông tròn|Tin buồn về người thân ở xa; tìm kiếm khó gặp.
T|Trương Khiên đi Tây Vực|Lạc đà muôn dặm vượt cát vàng/Mở lối thông thương đến xứ sang/Mười mấy năm trường không nản chí/Con đường mới mở rộng thênh thang|Đi xa làm ăn, mở thị trường mới; lâu nhưng có thành quả.
T|Ban Siêu ném bút tòng quân|Ném bút đứng lên chí bốn phương/Tòng quân giữ ải lập công thường/Đổi nghề đúng lúc nên danh vọng/Can đảm bước ra mới rõ đường|Dám thay đổi hướng đi, đổi công việc thì thành danh.
TT|Tô Đông Pha chơi Xích Bích|Thuyền nhỏ trăng trong gió mát lành/Rượu ngon bạn quý chén đầy xanh/Trời cao nước rộng lòng thanh thản/Nhàn tâm phúc thọ tự sinh thành|Tâm an, bình yên; mọi việc thuận theo tự nhiên là tốt.
TT|Vương Hy Chi viết Lan Đình|Hội xuân bên suối nước quanh co/Một nét bút thành báu vật cho/Tài hoa gặp lúc trời thuận ý/Danh truyền muôn thuở chẳng phai mờ|Học hành, thi cử, nghệ thuật đại cát; danh tiếng lớn.
T|Đào Uyên Minh về ruộng|Chẳng vì năm đấu gạo cúi lưng/Về vườn hái cúc dưới rào xanh/Giàu sang chẳng bằng lòng an lạc/Ruộng vườn vui thú cảnh thanh bình|Rời chốn tranh giành về nơi yên ổn là tốt.
TB|Trúc Lâm thất hiền|Rừng trúc bảy người rượu với đàn/Mặc đời xuôi ngược chẳng màng tham/Thanh cao xa lánh nơi phiền nhiễu/Nhưng việc đời còn phải gánh mang|Muốn tránh việc đời nhưng trách nhiệm vẫn còn; cần cân bằng.
TT|Tạ An đánh cờ|Trận lớn thắng rồi tin báo sang/Vẫn ngồi đánh cờ mặt bình an/Lòng vững như non không dao động/Việc lớn thành công khéo vẹn toàn|Tin vui sắp đến; giữ bình tĩnh thì việc lớn thành.
T|Tổ Địch nghe gà gáy múa kiếm|Nửa đêm gà gáy dậy luyện gươm/Chí lớn nuôi từ thuở sớm hôm/Siêng năng chuẩn bị không lơi lỏng/Đến ngày ra sức chẳng còn buồn|Siêng năng rèn luyện, chuẩn bị kỹ thì thành công.
H|Khổng Tử gặp nạn nước Trần|Bảy ngày thiếu gạo giữa đồng không/Thầy trò đói khát vẫn giữ lòng/Người quân tử khốn mà không loạn/Qua hạn rồi đây sẽ thong dong|Gặp cảnh túng thiếu tạm thời; giữ đạo đức thì sẽ qua.
TB|Nhan Hồi vui trong ngõ hẹp|Một giỏ cơm với một bầu nước/Ngõ hẹp nhà nghèo vẫn vui tươi/Đức hạnh quý hơn vàng với bạc/Nghèo mà thanh thản được lòng người|Tiền bạc chưa khá nhưng tâm an, được người kính trọng.
T|Tử Lộ đội gạo nuôi cha mẹ|Trăm dặm đội gạo về nuôi cha/Vất vả chẳng màng gió mưa sa/Sau làm quan lớn còn thương nhớ/Hiếu đạo được trời giữ phúc nhà|Chăm lo cha mẹ được phúc; vất vả trước, sau được hưởng.
T|Mẫn Tử Khiên mặc áo hoa lau|Mẹ kế cho mặc áo hoa lau/Rét run chẳng một tiếng kêu đau/Xin cha tha mẹ cho em có/Lòng nhân hóa giải hết hận sầu|Nhẫn nhịn trong gia đình sẽ cảm hóa người; nhà yên ấm.
TB|Đổng Vĩnh bán mình chôn cha|Bán mình lo việc hiếu cho cha/Cảm động tiên nương xuống giúp ra/Trăm tấm lụa dệt xong trả nợ/Lòng thành gặp được phúc tiên gia|Đang lo việc nhà, nợ nần; lòng thành sẽ có người giúp.
T|Lão Lai mặc áo sặc sỡ|Bảy mươi vẫn múa áo hoa tươi/Làm trò cho mẹ cha vui cười/Nhà vui con cháu đầy sân trước/Phúc lộc trường thọ đến đời đời|Gia đình vui vầy, cha mẹ khỏe mạnh; tuổi thọ tốt.
TB|Vương Tường nằm băng|Mùa đông mẹ thèm cá tươi ngon/Nằm trên băng giá chẳng màng thân/Băng tan cá nhảy lên tay đón/Lòng thành cảm động việc khó xong|Việc khó nhưng thành tâm thì được; cần chịu khó.
T|Chu Mãi Thần đọc sách|Gánh củi trên vai sách trên tay/Vợ chê nghèo khó bỏ đi ngay/Năm mươi tuổi mới thành danh lớn/Muộn màng nhưng chắc phúc về đầy|Thành đạt muộn; đừng nản vì bị chê bai.
T|Tô Tần treo tóc dùi vế|Dùi vế treo tóc đọc thâu đêm/Thất bại một lần chí chẳng mềm/Sáu nước ấn vàng đeo một lúc/Công phu rèn luyện mới nên duyên|Học hành, thi cử cần khổ luyện; về sau đỗ đạt.
T|Khuông Hành đục vách mượn đèn|Nhà nghèo không có ngọn đèn khuya/Đục vách mượn đèn hàng xóm kia/Ham học vượt nghèo nên sự nghiệp/Có chí thì nên chẳng xa lìa|Thiếu điều kiện nhưng có chí sẽ tìm ra cách.
T|Xa Dận đựng đom đóm đọc sách|Đom đóm túi the sáng mập mờ/Đêm hè chăm chỉ học không ngơ/Ánh nhỏ tích dần thành đuốc sáng/Ngày sau đỗ đạt chẳng phải chờ|Tích lũy từ việc nhỏ, kiên trì sẽ có kết quả.
TB|Tôn Khang đọc sách dưới tuyết|Tuyết trắng soi trang sách giữa đêm/Lạnh lùng tay cóng vẫn học thêm/Khó khăn hôm nay là hạt giống/Mùa xuân sẽ nở lộc êm đềm|Hiện còn lạnh lẽo khó khăn; cố gắng thì sau thuận.
TT|Lý Thế Dân lên ngôi|Anh hùng trẻ tuổi dẹp loạn ly/Thái bình thịnh trị rạng mọi bề/Biết nghe lời phải dùng hiền sĩ/Thiên hạ an vui khắp mọi khi|Đại cát, thịnh vượng; biết nghe lời hay thì phát mạnh.
T|Ngụy Trưng can gián|Lời ngay trái tai chẳng ngại nói/Vua hiền nghe được nước bình yên/Gương soi đúng sai nhờ bạn thẳng/Nghe lời khuyên phải phúc liên miên|Nên nghe lời khuyên thẳng thắn; có người tốt góp ý.
TB|Võ Tắc Thiên lên ngôi|Phận gái mà lên đến đế vương/Mưu sâu quyền lớn khắp bốn phương/Được quyền nhưng cũng nhiều tai tiếng/Cứng quá dễ sinh lắm đoạn trường|Có quyền lực, tham vọng lớn thì được việc nhưng dễ gây oán.
T|Địch Nhân Kiệt phá án|Dấu vết nhỏ nhoi chẳng bỏ qua/Lần ra manh mối thật hay là/Công minh sáng suốt xét từng việc/Sự thật rồi đây sẽ hiện ra|Việc khuất tất sẽ sáng tỏ; xem xét kỹ thì ra.
TT|Quách Tử Nghi chúc thọ|Con cháu đầy nhà chúc thọ ông/Công danh phú quý vẹn đôi đường/Trên kính dưới nhường nhà hưng thịnh/Phúc lộc thọ toàn khắp bốn phương|Đại cát: phúc lộc thọ đầy đủ, con cháu sum vầy.
H|Dương Quý Phi|Sủng ái một thời nhất hậu cung/Vinh hoa chóng tắt giữa đường cùng/Gió loạn bất ngờ hoa rơi rụng/Thịnh quá thì suy chớ ung dung|Đang thịnh mà không cẩn thận sẽ suy nhanh.
TB|Đường Minh Hoàng du nguyệt điện|Mộng đẹp bay lên cõi điện trăng/Nghe khúc nghê thường đẹp vô ngần/Tỉnh ra mới biết là giấc mộng/Việc đời thực tế chớ mơ màng|Mơ mộng viển vông; nên thực tế, tránh ảo tưởng.
TB|Lưu Thần Nguyễn Triệu lạc Thiên Thai|Hái thuốc lạc vào cõi động tiên/Vui say quên cả lối về miền/Trở về cảnh cũ người không thấy/Vui quá quên nhà dễ đảo điên|Mải vui bên ngoài quên việc nhà; nên biết đủ.
TB|Từ Thức gặp tiên|Cởi áo chuộc người cứu hoa nương/Được duyên tiên cảnh lạ phi thường/Nhớ nhà về lại người đâu cả/Duyên đẹp mà khó vẹn đôi đường|Có duyên lạ, cơ hội tốt nhưng phải đánh đổi.
TT|Chử Đồng Tử gặp Tiên Dung|Nghèo không manh khố vùi bãi cát/Gặp nàng công chúa kết duyên lành/Trời định nhân duyên không phân biệt/Phú quý vinh hoa bỗng đến nhanh|Duyên trời định, đổi đời bất ngờ; hôn nhân đại cát.
TT|Thánh Gióng đánh giặc Ân|Ba năm im lặng chẳng nói cười/Giặc đến vươn vai lớn ngất trời/Roi sắt ngựa sắt tan quân dữ/Công thành bay về núi thảnh thơi|Đến lúc thì bộc lộ tài năng, thắng lớn.
TB|Sơn Tinh Thủy Tinh|Hai chàng cầu hôn đến một lần/Ai nhanh sính lễ được giai nhân/Kẻ thua dâng nước năm năm đánh/Phải đắp đê cao giữ vững chân|Có cạnh tranh, người đến trước được; đề phòng bị trả đũa.
T|Mai An Tiêm trồng dưa hấu|Bị đày ra đảo giữa trùng khơi/Tự tay gieo hạt chẳng than trời/Dưa đỏ ngọt lành thành của quý/Tự lực cánh sinh đổi vận đời|Gặp cảnh bị bỏ rơi nhưng tự lực sẽ làm nên.
TT|Lang Liêu dâng bánh chưng|Không vàng không ngọc của cao sang/Bánh gạo vuông tròn tấm lòng vàng/Giản dị chân thành vua chọn trúng/Ngôi cao truyền lại phúc an khang|Thật thà, giản dị mà được chọn; thi cử, ứng tuyển tốt.
T|Trạng Trình đoán vận|Đọc lẽ âm dương biết trước sau/Lời khuyên giữ đạo lánh xa sầu/Thời cơ biết đợi theo vận nước/Biết thời biết thế chẳng lo đâu|Nghe lời khuyên người hiểu biết, nhìn xa trông rộng thì tốt.
T|Lương Thế Vinh cân voi|Đo cân voi lớn bằng con thuyền/Học rộng tính hay khéo vẹn toàn/Việc khó dùng trí thành việc dễ/Tiền tài học hành thảy thuận yên|Dùng trí tuệ giải quyết việc khó; tài chính, học hành thuận lợi.
TB|Quan Âm Thị Kính|Oan khuất bao phen chịu một mình/Nhẫn nhục tu hành giữ lòng thanh/Cuối cùng sự thật đều sáng tỏ/Hóa thân Bồ Tát phúc an lành|Bị oan, phải nhẫn nhịn; cuối cùng sáng tỏ, được bình an.`;

/** Lời giải ngắn theo mức quẻ × việc hỏi, mỗi ô 2 biến thể (chọn theo số quẻ). */
const ANSWERS: Record<XamLevel, Record<ViecKey, [string, string]>> = {
  TT: {
    'gia-dao': ['Gia đạo hưng thịnh, trên thuận dưới hòa.', 'Nhà cửa yên vui, sắp có tin mừng.'],
    'cong-danh': ['Công danh hiển đạt, được cất nhắc.', 'Thi cử đỗ đạt, công việc thăng tiến.'],
    'tai-loc': ['Tài lộc dồi dào, cầu được ước thấy.', 'Làm ăn phát đạt, có lộc bất ngờ.'],
    'hon-nhan': ['Hôn nhân tốt đẹp, xứng đôi vừa lứa.', 'Duyên lành đã đến, nên tiến tới.'],
    'benh-tat': ['Bệnh nhẹ, mau khỏi.', 'Gặp thầy giỏi thuốc hay, sức khỏe hồi phục.'],
    'kien-tung': ['Kiện tụng được lý, thắng.', 'Có người giúp, việc kiện hòa giải tốt đẹp.'],
    'xuat-hanh': ['Xuất hành đại lợi, đi đâu cũng thuận.', 'Đi xa gặp quý nhân, đi về bình an.'],
  },
  T: {
    'gia-dao': ['Gia đạo bình yên.', 'Nhà cửa êm ấm, nên giữ hòa khí.'],
    'cong-danh': ['Công danh có tiến triển, cần kiên trì.', 'Có cơ hội thăng tiến nếu chăm chỉ.'],
    'tai-loc': ['Tài lộc khá, làm có ăn.', 'Tiền bạc đến từ từ, nên tích lũy.'],
    'hon-nhan': ['Hôn nhân thuận, có người mai mối tốt.', 'Duyên đang đến, chờ thêm chút sẽ thành.'],
    'benh-tat': ['Bệnh sẽ khỏi, nên chữa sớm.', 'Sức khỏe ổn, chú ý nghỉ ngơi.'],
    'kien-tung': ['Kiện tụng có lợi, nhưng nên hòa.', 'Phải trái rõ ràng, việc sẽ êm.'],
    'xuat-hanh': ['Xuất hành tốt.', 'Đi xa thuận lợi, nên đi sớm.'],
  },
  TB: {
    'gia-dao': ['Gia đạo bình thường, có chút lục đục.', 'Trong nhà cần nhường nhịn nhau.'],
    'cong-danh': ['Công danh chưa tới, cần chờ thời.', 'Giữ được việc đang làm, chưa nên đổi.'],
    'tai-loc': ['Tài lộc vừa đủ, chớ đầu tư lớn.', 'Thu chi cân bằng, nên tiết kiệm.'],
    'hon-nhan': ['Hôn nhân còn trắc trở, nên tìm hiểu thêm.', 'Duyên chưa chín, không nên vội.'],
    'benh-tat': ['Bệnh kéo dài, cần kiên trì chữa.', 'Nên đổi thầy đổi thuốc, giữ gìn ăn uống.'],
    'kien-tung': ['Kiện tụng dây dưa, nên hòa giải.', 'Thắng thua chưa rõ, tránh làm to chuyện.'],
    'xuat-hanh': ['Xuất hành bình thường, nên cẩn thận.', 'Đi gần thì được, đi xa nên hoãn.'],
  },
  H: {
    'gia-dao': ['Gia đạo có điều phiền muộn.', 'Trong nhà dễ bất hòa, cần nhẫn nhịn.'],
    'cong-danh': ['Công danh trắc trở, chớ vội cầu.', 'Dễ gặp tiểu nhân cản trở.'],
    'tai-loc': ['Tài lộc hao hụt, đề phòng mất mát.', 'Không nên cho vay hay đầu tư lúc này.'],
    'hon-nhan': ['Hôn nhân khó thành.', 'Tình cảm nhiều sóng gió, nên suy xét kỹ.'],
    'benh-tat': ['Bệnh cần chú ý, nên đi khám sớm.', 'Sức khỏe sa sút, nên nghỉ ngơi.'],
    'kien-tung': ['Kiện tụng bất lợi, nên hòa.', 'Dễ thua thiệt, tránh tranh chấp.'],
    'xuat-hanh': ['Xuất hành không lợi, nên hoãn.', 'Đi xa dễ gặp trở ngại, cẩn thận.'],
  },
  HH: {
    'gia-dao': ['Gia đạo nhiều lo âu, cần đoàn kết.', 'Nhà có chuyện buồn, giữ bình tĩnh.'],
    'cong-danh': ['Công danh khó thành, nên giữ việc hiện tại.', 'Không nên thay đổi công việc lúc này.'],
    'tai-loc': ['Tài lộc khó khăn, tránh mọi rủi ro.', 'Dễ mất của, nên giữ chặt tiền bạc.'],
    'hon-nhan': ['Hôn nhân không thuận, nên dừng lại.', 'Duyên khó thành, chờ thời khác.'],
    'benh-tat': ['Bệnh nặng, phải chữa trị cẩn thận.', 'Giữ gìn sức khỏe, tránh chủ quan.'],
    'kien-tung': ['Kiện tụng thua, nên tránh.', 'Hòa là thượng sách.'],
    'xuat-hanh': ['Không nên xuất hành.', 'Ở yên là tốt nhất.'],
  },
};

export interface XamLot {
  n: number;
  level: XamLevel;
  title: string;
  poem: string[];
  meaning: string;
  answers: Record<ViecKey, string>;
}

export const XAM: XamLot[] = RAW.split('\n').map((line, i) => {
  const [level, title, poem, meaning] = line.split('|');
  const lv = level as XamLevel;
  const answers = Object.fromEntries(VIEC.map(([k]) => [k, ANSWERS[lv][k][i % 2]])) as Record<ViecKey, string>;
  return { n: i + 1, level: lv, title, poem: poem.split('/'), meaning, answers };
});
