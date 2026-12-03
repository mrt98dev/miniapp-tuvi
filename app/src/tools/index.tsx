// Ánh xạ id công cụ → component (tải lười để gói ban đầu nhẹ).
import { lazy, type ComponentType } from 'react';
import type { ChuDeTopic } from './tuvi/ChuDe';
import type { BaziTopicId } from './bazi/BaziTopic';
import type { ThanSoTopicId } from './thansohoc/ThanSoTopic';

type C = ComponentType<object>;

const TronDoi = lazy(() => import('./tuvi/TronDoi'));
const GiaiDoan = lazy(() => import('./tuvi/GiaiDoan'));
const DoanGioSinh = lazy(() => import('./tuvi/DoanGioSinh'));
const ChuDe = lazy(() => import('./tuvi/ChuDe'));
const CanXuong = lazy(() => import('./canxuong/CanXuong'));
const LuanVanMenh = lazy(() => import('./vanmenh/LuanVanMenh'));
const BatTu = lazy(() => import('./bazi/BatTu'));
const VanKhi = lazy(() => import('./bazi/VanKhi'));
const BaziTopic = lazy(() => import('./bazi/BaziTopic'));
const baziTopic = (topic: BaziTopicId): C => () => <BaziTopic topic={topic} />;
const ConGiap = lazy(() => import('./congiap/ConGiap'));
const VanHan = lazy(() => import('./vanhan/VanHan'));
const ThanSoHoc = lazy(() => import('./thansohoc/ThanSoHoc'));
const ThanSoTopic = lazy(() => import('./thansohoc/ThanSoTopic'));
const thanSoTopic = (topic: ThanSoTopicId): C => () => <ThanSoTopic topic={topic} />;
const BAZI_TOPICS: BaziTopicId[] = ['dung-than', 'hy-ky-than', 'vuong-suy-ngu-hanh', 'ngu-hanh-ban-menh', 'thien-can-dia-chi'];
const TSH_TOPICS: ThanSoTopicId[] = ['con-so-chu-dao', 'bieu-do-ngay-sinh', 'nam-ca-nhan', 'thang-ca-nhan', 'ngay-ca-nhan', 'dinh-cao-cuoc-doi', 'thu-thach-cuoc-doi', 'bieu-do-ten'];

const XayNha = lazy(() => import('./xemtuoi/XayNha'));
const SinhCon = lazy(() => import('./xemtuoi/SinhCon'));
const LamAn = lazy(() => import('./xemtuoi/LamAn'));
const XongDat = lazy(() => import('./xemtuoi/XongDat'));

const XemNgay = lazy(() => import('./xemngay/XemNgay'));
const LichVanTrinh = lazy(() => import('./xemngay/LichVanTrinh'));

const TarotDaily = lazy(() => import('./tarot/TarotDaily'));
const TarotSpread = lazy(() => import('./tarot/TarotSpread'));

const SeDuyen = lazy(() => import('./tinhduyen/SeDuyen'));
const XemTuoiKetHon = lazy(() => import('./tinhduyen/XemTuoiKetHon'));
const BatTuHopHon = lazy(() => import('./tinhduyen/BatTuHopHon'));
const BoiTinhYeuTheoTen = lazy(() => import('./tinhduyen/BoiTinhYeuTheoTen'));
const CungHoangDao = lazy(() => import('./tinhduyen/CungHoangDao'));

const KinhDich = lazy(() => import('./kinhdich/KinhDich'));
const MaiHoa = lazy(() => import('./kinhdich/MaiHoa'));
const QueDauNam = lazy(() => import('./kinhdich/QueDauNam'));

const LaBan = lazy(() => import('./phongthuy/LaBan'));
const ThuocLoBan = lazy(() => import('./phongthuy/ThuocLoBan'));
const GiaiMaTen = lazy(() => import('./phongthuy/GiaiMaTen'));
const BoiSo = lazy(() => import('./phongthuy/BoiSo'));

const ChiTay = lazy(() => import('./quaanh/ChiTay'));
const NhanTuong = lazy(() => import('./quaanh/NhanTuong'));
const NotRuoi = lazy(() => import('./quaanh/NotRuoi'));
const ChuKy = lazy(() => import('./quaanh/ChuKy'));
const GiaiMong = lazy(() => import('./doisong/GiaiMong'));
const VanKhan = lazy(() => import('./doisong/VanKhan'));
const DemNguoc = lazy(() => import('./doisong/DemNguoc'));

const XinXam = lazy(() => import('./gieoque/XinXam'));
const BoiBaiTay = lazy(() => import('./gieoque/BoiBaiTay'));
const BoiKieu = lazy(() => import('./gieoque/BoiKieu'));

const chuDe = (topic: ChuDeTopic): C => () => <ChuDe topic={topic} />;

const TUVI_TOPICS: ChuDeTopic[] = [
  'cung-menh', 'cung-than', 'cung-phu-the', 'cung-tai-bach', 'cung-quan-loc', 'cung-dien-trach', 'cung-tu-tuc',
  'cung-phuc-duc', 'dai-van', 'tieu-van', 'tai-van', 'tinh-duyen', 'cong-danh', 'gia-dao-con-cai', 'suc-khoe',
];

export const TOOL_COMPONENTS: Record<string, C> = {
  'tu-vi-tron-doi': TronDoi,
  'giai-doan-cuoc-doi': GiaiDoan,
  'doan-gio-sinh': DoanGioSinh,
  'can-xuong': CanXuong,
  'luan-van-menh': LuanVanMenh,
  'bat-tu': BatTu,
  'tu-vi-hang-ngay': () => <ConGiap ky="ngay" />,
  'tu-vi-tuan': () => <ConGiap ky="tuan" />,
  'tu-vi-thang': () => <ConGiap ky="thang" />,
  'tu-vi-nam': () => <ConGiap ky="nam" />,
  'xem-van-han-nam': () => <VanHan mode="tong-hop" />,
  'han-tam-tai': () => <VanHan mode="tam-tai" />,
  'han-thai-tue': () => <VanHan mode="thai-tue" />,
  'han-kim-lau': () => <VanHan mode="kim-lau" />,
  'han-hoang-oc': () => <VanHan mode="hoang-oc" />,
  'van-khi': VanKhi,
  ...Object.fromEntries(BAZI_TOPICS.map((t) => [t, baziTopic(t)])),
  ...Object.fromEntries(TUVI_TOPICS.map((t) => [t, chuDe(t)])),
  'than-so-hoc': ThanSoHoc,
  ...Object.fromEntries(TSH_TOPICS.map((t) => [t, thanSoTopic(t)])),
  'xem-tuoi-xay-nha': XayNha,
  'xem-tuoi-sinh-con': SinhCon,
  'xem-tuoi-lam-an': LamAn,
  'xem-tuoi-xong-dat': XongDat,
  'xem-ngay': () => <XemNgay />,
  'xem-ngay-cuoi-hoi': () => <XemNgay purpose="cuoi-hoi" />,
  'xem-ngay-khai-truong': () => <XemNgay purpose="khai-truong" />,
  'xem-ngay-xuat-hanh': () => <XemNgay purpose="xuat-hanh" />,
  'xem-ngay-nhap-trach': () => <XemNgay purpose="nhap-trach" />,
  'lich-van-trinh': LichVanTrinh,
  'tarot': TarotDaily,
  'tarot-tinh-yeu': () => <TarotSpread topic="tinh-yeu" />,
  'tarot-cong-viec': () => <TarotSpread topic="cong-viec" />,
  'tarot-tai-chinh': () => <TarotSpread topic="tai-chinh" />,
  'tarot-ban-than': () => <TarotSpread topic="ban-than" />,
  'tarot-moi-quan-he': () => <TarotSpread topic="moi-quan-he" />,
  'tarot-tuan-thang': () => <TarotSpread topic="tuan-thang" />,
  'se-duyen': SeDuyen,
  'xem-tuoi-ket-hon': XemTuoiKetHon,
  'bat-tu-hop-hon': BatTuHopHon,
  'boi-tinh-yeu-theo-ten': BoiTinhYeuTheoTen,
  'cung-hoang-dao-hop-nhau': CungHoangDao,
  'kinh-dich': KinhDich,
  'mai-hoa-dich-so': MaiHoa,
  'gieo-que-dau-nam': QueDauNam,
  'la-ban': LaBan,
  'thuoc-lo-ban': ThuocLoBan,
  'giai-ma-ten': GiaiMaTen,
  'boi-so-dien-thoai': () => <BoiSo mode="phone" />,
  'boi-bien-so-xe': () => <BoiSo mode="plate" />,
  'chi-tay': ChiTay,
  'nhan-tuong': NhanTuong,
  'xem-not-ruoi': NotRuoi,
  'xem-chu-ky': ChuKy,
  'giai-mong': GiaiMong,
  'van-khan': VanKhan,
  'dem-nguoc': DemNguoc,
  'xin-xam': XinXam,
  'boi-bai-tay': BoiBaiTay,
  'boi-kieu': BoiKieu,
};
