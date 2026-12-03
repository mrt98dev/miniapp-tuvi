// Kiến thức tham khảo cho nhóm "Xem bói qua ảnh" (chỉ tay, nhân tướng, nốt ruồi, chữ ký).
export interface KnowledgeItem {
  title: string;
  sub?: string;
  body: string[];
}

/* ---------------- Chỉ tay ---------------- */

export const PALM_LINES: KnowledgeItem[] = [
  {
    title: 'Đường Sinh đạo',
    sub: 'Vòng quanh gò ngón cái',
    body: [
      'Bắt đầu giữa ngón cái và ngón trỏ, uốn cong ôm lấy gò Kim Tinh. Thể hiện sức sống, thể lực và nhịp sống, không phải độ dài tuổi thọ.',
      'Đường sâu, rõ, vòng rộng: sức khỏe dồi dào, nhiệt huyết. Đường mảnh, đứt quãng: giai đoạn thay đổi lớn, cần chăm sóc sức khỏe.',
      'Có đường song song đi kèm (đường Hộ mệnh): được người thân che chở, phục hồi tốt sau biến cố.',
    ],
  },
  {
    title: 'Đường Trí đạo',
    sub: 'Ngang giữa lòng bàn tay',
    body: [
      'Bắt đầu cùng chỗ với Sinh đạo, chạy ngang lòng bàn tay. Thể hiện cách suy nghĩ, khả năng tập trung và phong cách học hỏi.',
      'Đường thẳng, dài: suy nghĩ logic, thực tế. Đường cong xuống gò Thái Âm: giàu trí tưởng tượng, thiên về nghệ thuật.',
      'Trí đạo tách xa Sinh đạo ở điểm đầu: độc lập, dám nghĩ dám làm. Dính liền một đoạn dài: thận trọng, cân nhắc kỹ.',
    ],
  },
  {
    title: 'Đường Tâm đạo',
    sub: 'Ngang phía dưới các ngón',
    body: [
      'Chạy ngang dưới chân các ngón tay, từ cạnh bàn tay phía ngón út. Thể hiện tình cảm, cách yêu thương và các mối quan hệ.',
      'Kết thúc giữa ngón trỏ và ngón giữa: tình cảm cân bằng, chân thành. Kéo dài tới ngón trỏ: lý tưởng hóa tình yêu.',
      'Đường cong lên: biểu lộ cảm xúc dễ dàng. Đường thẳng: kín đáo, giữ cảm xúc trong lòng.',
    ],
  },
  {
    title: 'Đường Định mệnh',
    sub: 'Dọc giữa lòng bàn tay',
    body: [
      'Chạy dọc từ cổ tay lên phía ngón giữa. Không phải ai cũng có. Thể hiện định hướng sự nghiệp và mức độ chịu tác động của hoàn cảnh.',
      'Đường rõ, liền: mục tiêu nghề nghiệp ổn định. Đường bắt đầu từ gò Thái Âm: thành công nhờ người khác giúp đỡ, quan hệ xã hội.',
      'Đứt quãng hoặc đổi hướng: có những bước ngoặt, đổi nghề. Không có đường Định mệnh: tự do, linh hoạt, tự vạch đường đi.',
    ],
  },
];

export const PALM_SHAPES: KnowledgeItem[] = [
  { title: 'Bàn tay Đất', sub: 'Lòng vuông, ngón ngắn', body: ['Thực tế, chăm chỉ, đáng tin cậy, thích làm việc bằng tay và những gì cụ thể.'] },
  { title: 'Bàn tay Khí', sub: 'Lòng vuông, ngón dài', body: ['Lý trí, giao tiếp tốt, tò mò, thích tư duy và trao đổi ý tưởng.'] },
  { title: 'Bàn tay Lửa', sub: 'Lòng dài, ngón ngắn', body: ['Nhiệt huyết, tự tin, hành động nhanh, có tố chất dẫn dắt.'] },
  { title: 'Bàn tay Nước', sub: 'Lòng dài, ngón dài', body: ['Nhạy cảm, giàu cảm xúc và trực giác, hợp nghệ thuật, chăm sóc người khác.'] },
];

export const PALM_MOUNTS: KnowledgeItem[] = [
  {
    title: 'Các gò trên bàn tay',
    body: [
      'Gò Kim Tinh (chân ngón cái): tình yêu, sức sống, đam mê.',
      'Gò Mộc Tinh (chân ngón trỏ): tham vọng, khả năng lãnh đạo, lòng tự trọng.',
      'Gò Thổ Tinh (chân ngón giữa): trách nhiệm, sự nghiêm túc, chiều sâu.',
      'Gò Thái Dương (chân ngón áp út): sáng tạo, danh tiếng, niềm vui.',
      'Gò Thủy Tinh (chân ngón út): giao tiếp, kinh doanh, sự lanh lợi.',
      'Gò Thái Âm (cạnh bàn tay phía dưới ngón út): trí tưởng tượng, trực giác, đi xa.',
      'Gò nổi đầy đặn là phẩm chất đó mạnh; gò phẳng là phẩm chất đó còn tiềm ẩn.',
    ],
  },
  {
    title: 'Xem tay trái hay tay phải?',
    body: [
      'Quan niệm phổ biến: tay không thuận cho thấy tiềm năng bẩm sinh; tay thuận cho thấy những gì bạn đã phát triển qua trải nghiệm.',
      'Dân gian Việt Nam hay nói "nam tả nữ hữu" (nam xem tay trái, nữ xem tay phải). Bạn có thể xem cả hai để so sánh.',
    ],
  },
];

export function palmPrompt(hand: 'trai' | 'phai'): string {
  return [
    `Ảnh đính kèm là ảnh lòng bàn tay ${hand === 'trai' ? 'TRÁI' : 'PHẢI'} của người dùng.`,
    'Nhiệm vụ: đọc chỉ tay từ ảnh theo trình tự:',
    '1. Kiểm tra ảnh: nếu ảnh không phải lòng bàn tay, quá mờ, quá tối, bị che hoặc không thấy rõ các đường chỉ, hãy nói rõ là KHÔNG ĐỌC ĐƯỢC và hướng dẫn chụp lại (đủ sáng, mở thẳng bàn tay, chụp chính diện, lấy nét lòng bàn tay). Không được đoán bừa.',
    '2. Hình dáng bàn tay (Đất, Khí, Lửa, Nước) dựa trên tỉ lệ lòng bàn tay và ngón tay.',
    '3. Đường Sinh đạo, Trí đạo, Tâm đạo, Định mệnh: mô tả những gì thấy được (độ dài, độ sâu, hướng, chỗ đứt, nhánh) rồi giải nghĩa.',
    '4. Các gò nổi bật (Kim Tinh, Mộc Tinh, Thổ Tinh, Thái Dương, Thủy Tinh, Thái Âm) nếu nhìn thấy.',
    '5. Tổng kết tính cách, điểm mạnh, điều cần lưu ý và lời khuyên.',
    'Chỉ nói về những gì thực sự nhìn thấy trong ảnh; phần nào không rõ thì nói là không rõ. Nhắc rằng chỉ tay mang tính tham khảo.',
    '',
    'Kiến thức tham khảo:',
    ...PALM_LINES.map((k) => `- ${k.title}: ${k.body.join(' ')}`),
    ...PALM_SHAPES.map((k) => `- ${k.title} (${k.sub}): ${k.body[0]}`),
    ...PALM_MOUNTS[0].body.map((b) => `- ${b}`),
  ].join('\n');
}

/* ---------------- Nhân tướng ---------------- */

export const FACE_KNOWLEDGE: KnowledgeItem[] = [
  {
    title: 'Tam đình',
    sub: 'Ba phần của khuôn mặt',
    body: [
      'Thượng đình (từ chân tóc đến chân mày): ứng với tuổi thiếu niên (15–30), trí tuệ, phúc ấm cha mẹ. Trán cao rộng, sáng sủa là được học hành, sớm thành đạt.',
      'Trung đình (từ chân mày đến chóp mũi): ứng với trung niên (31–50), ý chí và sự nghiệp. Mũi thẳng, gò má cân đối là có nghị lực, tự lập.',
      'Hạ đình (từ dưới mũi đến cằm): ứng với hậu vận (51 trở đi), nhà cửa, con cháu. Cằm đầy đặn, tròn trịa là về già an nhàn.',
      'Ba đình cân bằng nhau được xem là tướng tốt, cuộc đời ổn định qua các giai đoạn.',
    ],
  },
  {
    title: 'Trán',
    body: ['Trán cao, rộng, không nhiều nếp nhăn: thông minh, có tầm nhìn. Trán hẹp: thực tế, làm việc chăm chỉ, thành công đến muộn hơn. Trán dô: suy nghĩ độc lập, sáng tạo.'],
  },
  {
    title: 'Lông mày',
    body: ['Mày dài quá mắt, mượt, đều: anh em hòa thuận, nhiều bạn bè. Mày rậm, đậm: quyết đoán, nóng tính. Mày thưa, ngắn: tự lập, ít dựa dẫm người khác. Hai mày cách xa (ấn đường rộng): rộng lượng, lạc quan.'],
  },
  {
    title: 'Mắt',
    body: ['Mắt sáng, có thần, lòng đen rõ: tinh anh, chân thành. Mắt to: cởi mở, giàu cảm xúc. Mắt nhỏ, dài: điềm tĩnh, sâu sắc, cẩn trọng. Đuôi mắt hơi xếch lên: tự tin, có chí tiến thủ.'],
  },
  {
    title: 'Mũi',
    body: ['Mũi là "cung Tài Bạch". Sống mũi thẳng, đầu mũi tròn đầy, cánh mũi nở: giỏi giữ tiền, tài lộc vững. Mũi cao: tự trọng, tham vọng. Mũi nhỏ, thanh: tinh tế, chi tiêu cẩn thận.'],
  },
  {
    title: 'Miệng và môi',
    body: ['Miệng rộng, môi dày vừa: hào phóng, giao tiếp tốt. Môi mỏng: lý trí, ăn nói sắc sảo. Khóe miệng cong lên: lạc quan, được lòng người. Nhân trung sâu, rõ: sức khỏe tốt, đường con cái thuận.'],
  },
  {
    title: 'Cằm và hàm',
    body: ['Cằm tròn, đầy: hậu vận sung túc, được con cháu đỡ đần. Cằm vuông, hàm bạnh: kiên định, ý chí mạnh. Cằm nhọn: nhạy bén, linh hoạt nhưng cần chú ý giữ của về già.'],
  },
  {
    title: 'Tai',
    body: ['Tai to, dày, dái tai đầy: phúc hậu, sống thọ. Tai cao hơn chân mày: thông minh sớm. Tai sát đầu: cẩn trọng, biết giữ ý. Tai vểnh: độc lập, thích tự do.'],
  },
  {
    title: 'Ngũ quan',
    sub: 'Năm bộ phận chính',
    body: [
      'Ngũ quan gồm: tai (Thái thính quan), mày (Bảo thọ quan), mắt (Giám sát quan), mũi (Thẩm biện quan), miệng (Xuất nạp quan).',
      'Nhân tướng học coi trọng sự hài hòa giữa các bộ phận hơn là đẹp từng phần. Thần sắc (ánh mắt, khí sắc, nụ cười) quan trọng hơn hình dáng.',
    ],
  },
];

export function facePrompt(): string {
  return [
    'Ảnh đính kèm là ảnh khuôn mặt của người dùng.',
    'Nhiệm vụ: xem nhân tướng theo trình tự:',
    '1. Kiểm tra ảnh: nếu không thấy rõ một khuôn mặt chính diện (bị nghiêng nhiều, che khuất, quá mờ, quá tối, nhiều người) thì nói rõ là KHÔNG ĐỌC ĐƯỢC và hướng dẫn chụp lại. Không đoán bừa.',
    '2. Hình dáng khuôn mặt và Tam đình (thượng, trung, hạ đình) cân đối thế nào.',
    '3. Ngũ quan: trán, lông mày, mắt, mũi, miệng, cằm, tai — mô tả những gì thấy rồi giải nghĩa theo nhân tướng học.',
    '4. Tổng kết: tính cách, điểm mạnh, sự nghiệp, tình cảm, lời khuyên.',
    'Quy tắc: lời lẽ tôn trọng, tích cực và mang tính xây dựng. Không bình luận về độ đẹp xấu, cân nặng, chủng tộc, tôn giáo, sức khỏe bệnh lý; không đoán danh tính. Nhắc rằng nhân tướng chỉ mang tính tham khảo văn hóa.',
    '',
    'Kiến thức tham khảo:',
    ...FACE_KNOWLEDGE.map((k) => `- ${k.title}: ${k.body.join(' ')}`),
  ].join('\n');
}

/* ---------------- Nốt ruồi ---------------- */

export type Tone = 'good' | 'bad' | 'mid';

export interface MolePos {
  id: string;
  name: string;
  /** Tọa độ trên hình mặt (viewBox 0 0 200 250). */
  x: number;
  y: number;
  tone: Tone;
  meaning: string;
  nam?: string;
  nu?: string;
}

/** Vị trí đối xứng, được nhân đôi trái/phải ở FACE_MOLES. */
interface PairDef {
  key: string;
  name: string;
  dx: number; // khoảng cách tới trục giữa (x = 100)
  y: number;
  tone: Tone;
  meaning: string;
  nam?: string;
  nu?: string;
  /** Nghĩa riêng nếu bên trái/phải khác nhau. */
  left?: string;
  right?: string;
}

const CENTER: MolePos[] = [
  { id: 'dinh-tran', name: 'Chính giữa đỉnh trán', x: 100, y: 38, tone: 'good', meaning: 'Thông minh, có chí lớn, được quý nhân nâng đỡ trên đường công danh.', nu: 'Với nữ: tính cách mạnh mẽ, độc lập, có thể vượng phu nhưng hơi khắc khẩu.' },
  { id: 'giua-tran', name: 'Giữa trán', x: 100, y: 58, tone: 'good', meaning: 'Có tài lãnh đạo, công danh hanh thông, được cấp trên tin tưởng.', nam: 'Với nam: dễ giữ chức vụ quản lý.', nu: 'Với nữ: giỏi giang, chủ động trong công việc nhưng hôn nhân nên kết muộn.' },
  { id: 'an-duong', name: 'Ấn đường (giữa hai mày)', x: 100, y: 84, tone: 'good', meaning: 'Thông minh, may mắn, có tố chất lãnh đạo, dễ thành danh nếu biết kiên trì.', nu: 'Với nữ: số vượng phu ích tử.' },
  { id: 'son-can', name: 'Sơn căn (gốc sống mũi)', x: 100, y: 100, tone: 'bad', meaning: 'Dễ gặp trắc trở thời trung niên, cần chú ý sức khỏe tiêu hóa và giữ hòa khí gia đình.' },
  { id: 'song-mui', name: 'Sống mũi', x: 100, y: 118, tone: 'mid', meaning: 'Có ý chí, làm việc chăm chỉ nhưng nên tránh đầu tư mạo hiểm, chú ý sức khỏe.' },
  { id: 'dau-mui', name: 'Đầu mũi (Chuẩn đầu)', x: 100, y: 138, tone: 'good', meaning: 'Tài lộc tốt, kiếm tiền giỏi, có khiếu kinh doanh.', nam: 'Với nam: tiêu tiền hào phóng.', nu: 'Với nữ: giỏi vun vén, giữ của.' },
  { id: 'nhan-trung', name: 'Nhân trung', x: 100, y: 156, tone: 'mid', meaning: 'Nốt ruồi giữa nhân trung: đường con cái có chút trắc trở lúc đầu, về sau hưởng phúc. Cần giữ gìn sức khỏe sinh sản.' },
  { id: 'tren-moi', name: 'Ngay trên môi trên', x: 100, y: 164, tone: 'good', meaning: 'Có lộc ăn uống, ăn nói có duyên, được nhiều người quý mến.' },
  { id: 'duoi-moi', name: 'Ngay dưới môi dưới', x: 100, y: 188, tone: 'good', meaning: 'Có lộc ăn, cuộc sống sung túc, thích hưởng thụ, nhà cửa ổn định.' },
  { id: 'giua-cam', name: 'Giữa cằm', x: 100, y: 210, tone: 'good', meaning: 'Hậu vận tốt, nhà cửa vững chắc, được con cháu hiếu thảo. Hợp làm bất động sản.' },
  { id: 'duoi-cam', name: 'Dưới cằm', x: 100, y: 226, tone: 'mid', meaning: 'Tính cách điềm đạm, về già an nhàn nhưng nên đề phòng sông nước khi đi xa.' },
];

const PAIRS: PairDef[] = [
  { key: 'tran-ben', name: 'Hai bên trán (Biên địa)', dx: 40, y: 52, tone: 'mid', meaning: 'Thích đi xa, hợp làm ăn xa quê, có duyên với việc liên quan nước ngoài; cần chú ý an toàn khi đi lại.' },
  { key: 'thai-duong', name: 'Thái dương', dx: 62, y: 74, tone: 'mid', meaning: 'Nhạy bén, có duyên với nghệ thuật; hôn nhân nên tìm hiểu kỹ trước khi quyết định.' },
  { key: 'tren-may', name: 'Trên lông mày', dx: 30, y: 72, tone: 'good', meaning: 'Có phúc khí, được cha mẹ, cấp trên che chở; con đường học vấn suôn sẻ.' },
  { key: 'trong-may', name: 'Trong lông mày (Thảo lý tàng châu)', dx: 32, y: 82, tone: 'good', meaning: 'Thông minh, giàu có, được anh em bạn bè giúp đỡ — "ngọc ẩn trong cỏ", tướng rất tốt.' },
  { key: 'dau-may', name: 'Đầu lông mày', dx: 16, y: 84, tone: 'mid', meaning: 'Tính tình cương trực, hơi nóng nảy; nên mềm mỏng hơn trong giao tiếp.' },
  { key: 'duoi-may', name: 'Đuôi lông mày', dx: 50, y: 82, tone: 'mid', meaning: 'Đào hoa, giao thiệp rộng; cần chú ý giữ chừng mực trong tình cảm.' },
  { key: 'mi-mat', name: 'Mí mắt trên (Điền trạch)', dx: 30, y: 92, tone: 'mid', meaning: 'Liên quan nhà đất: có thể phải tự mình gây dựng nhà cửa, đổi chỗ ở vài lần.' },
  { key: 'duoi-mat', name: 'Đuôi mắt (Gian môn)', dx: 52, y: 98, tone: 'bad', meaning: 'Đa tình, dễ có rắc rối tình cảm; hôn nhân cần vun đắp và chung thủy.', nu: 'Với nữ: dễ bị người khác giới để ý, cần tỉnh táo.' },
  { key: 'duoi-bong-mat', name: 'Dưới mắt (Lệ đường)', dx: 30, y: 108, tone: 'bad', meaning: 'Nốt ruồi "lệ": giàu cảm xúc, dễ buồn lo vì con cái, người thân. Nên sống lạc quan.' },
  { key: 'canh-mui', name: 'Cánh mũi', dx: 14, y: 138, tone: 'mid', meaning: 'Kiếm tiền tốt nhưng tiêu cũng nhanh; nên lập kế hoạch tài chính, tránh cho vay mượn.' },
  { key: 'go-ma', name: 'Gò má (Quyền)', dx: 46, y: 124, tone: 'mid', meaning: 'Có quyền lực, ý chí mạnh nhưng dễ gặp thị phi; nên khiêm tốn để được lòng người.', nu: 'Với nữ: tính cách mạnh, nên nhường nhịn trong gia đình.' },
  { key: 'ma-duoi', name: 'Má dưới', dx: 44, y: 150, tone: 'mid', meaning: 'Hay lo nghĩ, vất vả lúc trẻ, sau 40 tuổi cuộc sống ổn định hơn.' },
  { key: 'goc-mieng', name: 'Khóe miệng', dx: 22, y: 176, tone: 'good', meaning: 'Có lộc ăn uống, ăn nói khéo léo, hợp nghề giao tiếp, bán hàng.' },
  { key: 'canh-cam', name: 'Hai bên cằm (Địa các)', dx: 26, y: 206, tone: 'good', meaning: 'Có của ăn của để, nhà cửa đất đai, hậu vận vững vàng.' },
  { key: 'ham', name: 'Xương hàm', dx: 52, y: 186, tone: 'mid', meaning: 'Ý chí kiên định, chịu khó; hợp công việc ổn định, lâu dài.' },
  { key: 'tai', name: 'Vành tai', dx: 84, y: 104, tone: 'good', meaning: 'Thông minh, hiếu thảo, sống thọ, được phúc của tổ tiên.' },
  { key: 'dai-tai', name: 'Dái tai', dx: 82, y: 128, tone: 'good', meaning: 'Phúc hậu, có lộc, tài vận tốt, được người lớn tuổi yêu quý.' },
  { key: 'co', name: 'Cổ (hai bên)', dx: 34, y: 244, tone: 'mid', meaning: 'Có tài, khéo tay, ưa cái đẹp; nên chủ động nắm bắt cơ hội.' },
];

export const FACE_MOLES: MolePos[] = [
  ...CENTER,
  ...PAIRS.flatMap((p) =>
    (['trai', 'phai'] as const).map((side) => ({
      id: `${p.key}-${side}`,
      name: `${p.name} ${side === 'trai' ? 'trái' : 'phải'}`,
      x: side === 'trai' ? 100 - p.dx : 100 + p.dx,
      y: p.y,
      tone: p.tone,
      meaning: (side === 'trai' ? p.left : p.right) ?? p.meaning,
      nam: p.nam,
      nu: p.nu,
    })),
  ),
];

export interface BodyMole {
  id: string;
  name: string;
  tone: Tone;
  meaning: string;
  nam?: string;
  nu?: string;
}

export const BODY_MOLES: BodyMole[] = [
  { id: 'dinh-dau', name: 'Đỉnh đầu', tone: 'good', meaning: 'Thông minh, có chí lớn, được quý nhân giúp, dễ thành danh.' },
  { id: 'gay', name: 'Gáy', tone: 'mid', meaning: 'Trung thực, chăm chỉ nhưng hơi bảo thủ; hậu vận khá.' },
  { id: 'vai-trai', name: 'Vai trái', tone: 'mid', meaning: 'Gánh vác nhiều trách nhiệm, vất vả nhưng được tin cậy.' },
  { id: 'vai-phai', name: 'Vai phải', tone: 'good', meaning: 'Có tài, gánh vác việc lớn, được cấp trên trọng dụng.' },
  { id: 'nguc', name: 'Ngực', tone: 'good', meaning: 'Rộng lượng, giàu tình cảm, có phúc lộc.', nu: 'Với nữ: có duyên, được chồng con yêu thương.' },
  { id: 'nguc-trai', name: 'Ngực trái', tone: 'mid', meaning: 'Tình cảm sâu sắc, chung thủy nhưng hay lo nghĩ.' },
  { id: 'nguc-phai', name: 'Ngực phải', tone: 'good', meaning: 'Có tài lãnh đạo, giàu nghị lực.' },
  { id: 'ron', name: 'Rốn', tone: 'good', meaning: 'Tướng phú quý, cả đời không lo thiếu ăn, tài lộc dồi dào.' },
  { id: 'bung', name: 'Bụng', tone: 'good', meaning: 'Ăn uống đầy đủ, có của dư; tính cách cởi mở.' },
  { id: 'lung', name: 'Lưng', tone: 'good', meaning: 'Có quý nhân phù trợ âm thầm, gánh vác được việc lớn ("lưng cõng của").' },
  { id: 'eo', name: 'Thắt lưng', tone: 'mid', meaning: 'Hay phải xa nhà, vất vả lúc trẻ, trung vận ổn định.' },
  { id: 'canh-tay', name: 'Cánh tay', tone: 'mid', meaning: 'Khéo tay, giỏi kỹ thuật, tự thân lập nghiệp.' },
  { id: 'khuyu-tay', name: 'Khuỷu tay', tone: 'mid', meaning: 'Thích đi xa, nhiều nghề tay trái; nên tập trung một hướng.' },
  { id: 'co-tay', name: 'Cổ tay', tone: 'good', meaning: 'Khéo léo, có năng khiếu nghệ thuật, thủ công.' },
  { id: 'long-ban-tay', name: 'Lòng bàn tay', tone: 'good', meaning: '"Nắm tiền trong tay": giỏi kiếm tiền, tài vận tốt.' },
  { id: 'mu-ban-tay', name: 'Mu bàn tay', tone: 'mid', meaning: 'Chăm chỉ, tài lộc vừa phải, nên chi tiêu có kế hoạch.' },
  { id: 'dui', name: 'Đùi', tone: 'mid', meaning: 'Hiếu động, thích du lịch, khám phá.' },
  { id: 'dau-goi', name: 'Đầu gối', tone: 'mid', meaning: 'Chịu khó, kiên nhẫn, thành quả đến từ sự bền bỉ.' },
  { id: 'bap-chan', name: 'Bắp chân', tone: 'mid', meaning: 'Hay di chuyển, công việc gắn với đi lại.' },
  { id: 'long-ban-chan', name: 'Lòng bàn chân', tone: 'good', meaning: '"Đạp tiền dưới chân": có quyền uy, làm chủ, được người dưới phục tùng.' },
  { id: 'mu-ban-chan', name: 'Mu bàn chân', tone: 'mid', meaning: 'Thích đi đây đi đó, công việc có tính di động.' },
];

export const MOLE_NOTES = [
  'Dân gian phân biệt "nốt ruồi sống" (đen nhánh hoặc đỏ son, bóng, nổi, có thể mọc lông) mang ý nghĩa tốt hơn "nốt ruồi chết" (xám, mờ, xỉn màu).',
  'Ý nghĩa ở đây là quan niệm dân gian để tham khảo. Nếu nốt ruồi thay đổi kích thước, màu sắc, hình dạng, chảy máu hoặc ngứa, hãy đi khám bác sĩ da liễu.',
];

export const TONE_LABEL: Record<Tone, string> = { good: 'Tốt', mid: 'Trung bình', bad: 'Cần lưu ý' };

export interface MoleEntry {
  id: string;
  name: string;
  tone: Tone;
  meaning: string;
  nam?: string;
  nu?: string;
}

export const ALL_MOLES: MoleEntry[] = [...FACE_MOLES, ...BODY_MOLES.map((b) => ({ ...b, name: `${b.name} (cơ thể)` }))];

export function moleText(e: MoleEntry, gender: 'nam' | 'nu'): string {
  const extra = gender === 'nam' ? e.nam : e.nu;
  return `${e.name} — ${TONE_LABEL[e.tone]}: ${e.meaning}${extra ? ' ' + extra : ''}`;
}

export function molePrompt(picked: MoleEntry[], gender: 'nam' | 'nu', hasImage: boolean): string {
  return [
    `Giới tính: ${gender === 'nam' ? 'nam' : 'nữ'}.`,
    'Người dùng muốn xem ý nghĩa nốt ruồi theo quan niệm dân gian Việt Nam / nhân tướng học.',
    picked.length
      ? `Các vị trí đã chọn và nghĩa tra cứu:\n${picked.map((e) => '- ' + moleText(e, gender)).join('\n')}`
      : 'Người dùng chưa chọn vị trí nào trên sơ đồ.',
    hasImage ? 'Có ảnh đính kèm: xác định các nốt ruồi nhìn rõ trên mặt và đối chiếu kiến thức dân gian; nếu ảnh không rõ thì nói rõ là không đọc được.' : '',
    'Tổng hợp ý nghĩa, liên hệ các nốt ruồi với nhau, đưa lời khuyên tích cực.',
    'Luôn nhắc: đây là quan niệm dân gian; nếu nốt ruồi thay đổi bất thường thì nên đi khám da liễu. Không chẩn đoán bệnh.',
  ].filter(Boolean).join('\n');
}

/* ---------------- Chữ ký ---------------- */

export const SIGNATURE_TIPS: KnowledgeItem[] = [
  { title: 'Hướng chữ ký', body: ['Đi lên: lạc quan, cầu tiến, có ý chí vươn lên. Đi ngang: điềm tĩnh, ổn định. Đi xuống: dễ mệt mỏi, bi quan — dân gian khuyên nên tránh.'] },
  { title: 'Độ lớn và lực nét', body: ['Chữ ký to, nét đậm: tự tin, muốn được chú ý. Chữ ký nhỏ, nét nhẹ: khiêm tốn, kín đáo, chú ý chi tiết. Nét quá mạnh làm rách giấy: nóng vội.'] },
  { title: 'Độ rõ ràng', body: ['Ký rõ tên: thẳng thắn, minh bạch. Ký khó đọc: kín đáo, giữ khoảng cách hoặc bận rộn, nhanh nhẹn.'] },
  { title: 'Nét mở đầu và kết thúc', body: ['Nét mở đầu dứt khoát: chủ động. Nét kết thúc kéo lên: kết thúc công việc tốt, có hậu. Nét kết thúc kéo xuống hoặc cắt ngang chữ ký: dễ tự làm khó mình.'] },
  { title: 'Gạch chân và khép kín', body: ['Gạch chân dưới chữ ký: tự tin, khẳng định bản thân. Vòng tròn bao kín chữ ký: muốn tự bảo vệ, khép mình — nên để thoáng.'] },
  { title: 'Gợi ý chữ ký đẹp, may mắn', body: ['Có nét đi lên ở cuối, không gạch xóa chữ ký của chính mình, không có nét đứt gãy giữa chừng, bố cục cân đối, dễ ký lại giống nhau.'] },
];

export function signaturePrompt(name: string): string {
  return [
    'Ảnh đính kèm là chữ ký của người dùng' + (name ? ` (tên: ${name})` : '') + '.',
    'Nhiệm vụ: phân tích chữ ký theo bút tự học (graphology) và quan niệm dân gian về chữ ký đẹp:',
    '1. Nếu ảnh không có chữ ký rõ ràng thì nói KHÔNG ĐỌC ĐƯỢC và hướng dẫn ký lại.',
    '2. Mô tả: hướng (đi lên/ngang/xuống), độ lớn, lực nét, độ nghiêng, độ rõ ràng, nét mở đầu, nét kết thúc, gạch chân, vòng khép kín.',
    '3. Giải nghĩa tính cách từ các đặc điểm trên.',
    '4. Gợi ý chỉnh sửa để chữ ký hài hòa, may mắn hơn (cụ thể, dễ làm).',
    'Nhắc rằng bút tự học mang tính tham khảo.',
    '',
    'Kiến thức tham khảo:',
    ...SIGNATURE_TIPS.map((k) => `- ${k.title}: ${k.body.join(' ')}`),
  ].join('\n');
}
