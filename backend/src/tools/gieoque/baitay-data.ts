// Bộ bài tây 52 lá với ý nghĩa bói dân gian Việt Nam.
// Chất: Cơ – tình cảm, Rô – tiền bạc, Chuồn – công việc, Bích – trở ngại.

export type SuitKey = 'co' | 'ro' | 'chuon' | 'bich';
export type Tone = 1 | 0 | -1;

export const SUITS: { key: SuitKey; name: string; symbol: string; red: boolean; theme: string }[] = [
  { key: 'co', name: 'Cơ', symbol: '♥', red: true, theme: 'tình cảm, gia đình' },
  { key: 'ro', name: 'Rô', symbol: '♦', red: true, theme: 'tiền bạc, giấy tờ' },
  { key: 'chuon', name: 'Chuồn', symbol: '♣', red: false, theme: 'công việc, bạn bè' },
  { key: 'bich', name: 'Bích', symbol: '♠', red: false, theme: 'trở ngại, thử thách' },
];

export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;
const RANK_NAME: Record<string, string> = { A: 'Át', J: 'Bồi', Q: 'Đầm', K: 'Già' };

/** [tone, ý nghĩa] theo thứ tự RANKS. */
const MEANING: Record<SuitKey, [Tone, string][]> = {
  co: [
    [1, 'Tình yêu, hạnh phúc gia đình; có tin vui về nhà cửa.'],
    [1, 'Có người thương mến; một mối tình nhẹ nhàng bắt đầu.'],
    [0, 'Lời hứa, hẹn hò; cẩn thận đừng hứa quá sức.'],
    [1, 'Chuyến đi gần, đổi chỗ ở hoặc đi chơi vui vẻ.'],
    [0, 'Ghen tuông nhỏ, lòng còn do dự chưa quyết.'],
    [1, 'Gặp lại người cũ, kỷ niệm đẹp quay về.'],
    [0, 'Mong đợi nhiều; kỳ vọng quá dễ thất vọng.'],
    [1, 'Tiệc tùng, mời mọc, gặp gỡ đông vui.'],
    [1, 'Lá điều ước: mong muốn sắp thành sự thật.'],
    [1, 'Hạnh phúc trọn vẹn, may mắn trong gia đình.'],
    [1, 'Người bạn trẻ hoặc người yêu chân thành.'],
    [1, 'Người phụ nữ hiền hậu, tốt bụng, thương mình.'],
    [1, 'Người đàn ông tốt bụng, có địa vị, sẵn lòng giúp.'],
  ],
  ro: [
    [1, 'Thư từ, giấy tờ, tin tức về tiền bạc; có thể là nhẫn cưới.'],
    [0, 'Khoản tiền nhỏ; chuyện tình cảm bị người nhà ngăn cản.'],
    [-1, 'Rắc rối giấy tờ, tranh chấp nhỏ về pháp lý.'],
    [1, 'Nhận được tiền hoặc quà; tài chính cải thiện.'],
    [1, 'Làm ăn thuận lợi, buôn bán khá.'],
    [0, 'Vay mượn, nợ nần; chuyện cũ lặp lại.'],
    [-1, 'Bị bàn tán, gièm pha về tiền; giữ lời ăn tiếng nói.'],
    [0, 'Đi xa, mua bán, giao dịch; nên tính kỹ.'],
    [0, 'Tiền đến nhanh đi nhanh; lòng muốn thay đổi.'],
    [1, 'Tiền nhiều, tài lộc lớn.'],
    [0, 'Người đưa tin, người môi giới; chưa hẳn đáng tin.'],
    [0, 'Người phụ nữ sắc sảo, thích hưởng thụ, giỏi buôn bán.'],
    [0, 'Người đàn ông nóng tính, có tiền, cứng rắn.'],
  ],
  chuon: [
    [1, 'Thành công, danh tiếng; công việc phát đạt.'],
    [-1, 'Có đối thủ, cản trở nhỏ trong công việc.'],
    [0, 'Hai lựa chọn hoặc hai đối tác; cần cân nhắc.'],
    [-1, 'Cẩn thận bị lừa hoặc phản bội trong công việc.'],
    [1, 'Gặp bạn mới, đồng nghiệp tốt.'],
    [1, 'Được giúp đỡ về vốn liếng, làm ăn.'],
    [0, 'Thành công nếu tránh được chuyện tình cảm rắc rối.'],
    [-1, 'Đừng vội vàng, tránh đầu tư liều lĩnh.'],
    [-1, 'Cãi vã với bạn bè, đồng nghiệp.'],
    [1, 'May mắn bất ngờ, chuyến công tác thuận lợi.'],
    [1, 'Người bạn trung thành, đáng tin cậy.'],
    [1, 'Người phụ nữ tự tin, giỏi giang, có sức hút.'],
    [1, 'Người đàn ông trung thực, hào phóng, biết dẫn dắt.'],
  ],
  bich: [
    [-1, 'Tin không vui hoặc kết thúc một việc; có thể là thay đổi lớn.'],
    [-1, 'Chia ly, xa cách; phải đưa ra quyết định khó.'],
    [-1, 'Đau lòng, chia rẽ tình cảm.'],
    [-1, 'Mệt mỏi, ốm yếu; cần nghỉ ngơi.'],
    [-1, 'Trở ngại, cản trở; nhưng rồi sẽ qua.'],
    [1, 'Tiến bộ dần dần, vượt qua khó khăn.'],
    [0, 'Lời khuyên không được nghe, mất mát nhỏ.'],
    [-1, 'Rắc rối, thất vọng; xem lại kế hoạch.'],
    [-1, 'Lo âu, mất ngủ; lá xấu nhất bộ bài, cần thận trọng.'],
    [-1, 'Buồn phiền, việc không như ý.'],
    [-1, 'Người trẻ có ý xấu, hay ghen ghét.'],
    [0, 'Người phụ nữ khó tính, nhiều mưu tính.'],
    [0, 'Người đàn ông có quyền, tham vọng; nên dè chừng.'],
  ],
};

export interface PlayingCard {
  id: number;
  rank: (typeof RANKS)[number];
  suit: SuitKey;
  name: string;
  symbol: string;
  red: boolean;
  tone: Tone;
  meaning: string;
}

export const DECK: PlayingCard[] = SUITS.flatMap((s, si) =>
  RANKS.map((r, ri) => {
    const [tone, meaning] = MEANING[s.key][ri];
    return {
      id: si * 13 + ri,
      rank: r,
      suit: s.key,
      name: `${RANK_NAME[r] ?? r} ${s.name}`,
      symbol: s.symbol,
      red: s.red,
      tone,
      meaning,
    };
  }),
);

export const SPREAD_POS = ['Quá khứ', 'Hiện tại', 'Tương lai'] as const;
