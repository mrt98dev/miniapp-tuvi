// Engine lập lá số Tử Vi — trường phái Việt Nam.
import {
  BRIGHTNESS_LABEL, CAN, CHI, CHINH_TINH_BRIGHTNESS, CUC_BY_HANH, CUNG_CHUC, DAO_HOA_BY_GROUP,
  HOA_CAI_BY_GROUP, HOA_NAMES, HOA_TINH_START, HUNG_TINH, KIEP_SAT_BY_GROUP, LINH_TINH_START, LOC_TON,
  LUU_HA, MENH_CHU, PHU_TINH_BRIGHTNESS, STAR_HANH, THAN_CHU, THIEN_KHOI, THIEN_MA_BY_GROUP,
  THIEN_PHUC, THIEN_QUAN, THIEN_TRU, THIEN_VIET, TIEU_HAN_START, TRUONG_SINH_START, TU_HOA, VAN_TINH,
  VONG_BAC_SI, VONG_THAI_TUE, VONG_TRUONG_SINH, mod12, napAm, tamHopGroup, KHAC, SINH,
  type Brightness, type Hanh, type HoaName,
} from './constants';
import { jdFromDate, jdToDate, lunarToSolar, solarToLunar } from './lunar';

export type Gender = 'nam' | 'nu';
export type LateZiRule = 'next_day' | 'same_day';
export type LeapMonthRule = 'split_15' | 'current' | 'next';

export interface BirthInput {
  name?: string;
  calendar: 'solar' | 'lunar';
  year: number;
  month: number;
  day: number;
  /** Lịch âm: có phải tháng nhuận không. */
  leapMonth?: boolean;
  /** Giờ đồng hồ 0–23 (ưu tiên nếu có) … */
  hour?: number;
  minute?: number;
  /** … hoặc chỉ số giờ địa chi 0=Tý … 11=Hợi. */
  hourChi?: number;
  gender: Gender;
  /** Năm âm lịch muốn xem vận hạn (mặc định: năm hiện tại). */
  viewYear?: number;
  lateZiRule?: LateZiRule;
  leapMonthRule?: LeapMonthRule;
}

export type StarKind = 'chinh' | 'cat' | 'hung' | 'hoa' | 'luu';

export interface Star {
  name: string;
  kind: StarKind;
  hanh?: Hanh;
  brightness?: Brightness;
  /** Tứ hóa sinh năm gắn vào sao này. */
  hoa?: HoaName;
}

export interface Palace {
  /** Chỉ số địa chi 0–11. */
  index: number;
  chi: string;
  can: string;
  canIndex: number;
  /** Tên cung chức: Mệnh, Phụ Mẫu… */
  name: string;
  isThan: boolean;
  chinhTinh: Star[];
  catTinh: Star[];
  hungTinh: Star[];
  /** Sao lưu niên của năm xem. */
  luuTinh: Star[];
  truongSinh: string;
  daiHan: { from: number; to: number };
  /** Năm (địa chi) có tiểu hạn rơi vào cung này. */
  tieuHanChi: string;
  tuan: boolean;
  triet: boolean;
  /** Cung đại hạn hiện hành của năm xem. */
  isCurrentDaiHan: boolean;
  /** Cung tiểu hạn của năm xem. */
  isTieuHan: boolean;
  /** Cung Lưu Thái Tuế của năm xem. */
  isLuuThaiTue: boolean;
  /** Tên cung chức của đại hạn hiện hành (Đại Mệnh, Đại Tài…) */
  daiHanName?: string;
}

export interface Chart {
  input: BirthInput;
  name: string;
  gender: Gender;
  solar: { day: number; month: number; year: number; hour?: number; minute?: number };
  lunar: { day: number; month: number; year: number; leap: boolean; chartMonth: number };
  canChi: { year: string; month: string; day: string; hour: string };
  yearCan: number;
  yearChi: number;
  hourChi: number;
  amDuong: string; // 'Dương Nam' | 'Âm Nữ' ...
  isThuan: boolean; // dương nam / âm nữ → thuận
  banMenh: { name: string; hanh: Hanh };
  cuc: { so: number; ten: string; hanh: Hanh };
  menhIndex: number;
  thanIndex: number;
  thanCu: string;
  menhChu: string;
  thanChu: string;
  menhCucRelation: 'cuc_sinh_menh' | 'menh_sinh_cuc' | 'cuc_khac_menh' | 'menh_khac_cuc' | 'binh_hoa';
  amDuongMenh: 'thuan' | 'nghich';
  palaces: Palace[]; // index theo địa chi 0..11
  starIndex: Record<string, number>;
  tuHoa: Record<HoaName, { star: string; index: number }>;
  view: {
    year: number;
    canChi: string;
    age: number;
    daiHanIndex: number | null;
    tieuHanIndex: number;
    luuThaiTueIndex: number;
    daiHanHoa: Record<HoaName, { star: string; index: number }> | null;
    luuHoa: Record<HoaName, { star: string; index: number }>;
    nguyetHan: number[]; // cung của tháng 1..12 (âm) trong năm xem
  };
  notes: string[];
}

const BRIGHT_ORDER: Record<Brightness, number> = { M: 5, V: 4, Đ: 3, B: 2, H: 1 };
export const brightnessScore = (b?: Brightness) => (b ? BRIGHT_ORDER[b] : 0);
export const brightnessLabel = (b?: Brightness) => (b ? BRIGHTNESS_LABEL[b] : '');

/** Vị trí sao Tử Vi theo Cục và ngày sinh âm lịch. */
export function tuViPosition(cuc: number, day: number): number {
  const q = Math.ceil(day / cuc);
  const x = q * cuc - day;
  return mod12(2 + q - 1 + (x % 2 === 0 ? x : -x));
}

/** Can của cung theo can năm (khởi Dần theo ngũ hổ độn). */
export function palaceCan(yearCan: number, chi: number): number {
  const canDan = ((yearCan % 5) * 2 + 2) % 10;
  return (canDan + mod12(chi - 2)) % 10;
}

function hanhRelation(menh: Hanh, cuc: Hanh): Chart['menhCucRelation'] {
  if (menh === cuc) return 'binh_hoa';
  if (SINH[cuc] === menh) return 'cuc_sinh_menh';
  if (SINH[menh] === cuc) return 'menh_sinh_cuc';
  if (KHAC[cuc] === menh) return 'cuc_khac_menh';
  return 'menh_khac_cuc';
}

function hourToChi(hour: number): number {
  return Math.floor((hour + 1) / 2) % 12;
}

export function currentLunarYear(): number {
  const now = new Date();
  return solarToLunar(now.getDate(), now.getMonth() + 1, now.getFullYear()).year;
}

/** Chuẩn hóa đầu vào → ngày âm, giờ chi, thông tin dương lịch. */
function normalize(input: BirthInput) {
  const notes: string[] = [];
  const lateZi = input.lateZiRule ?? 'next_day';
  let hourChi: number;
  let isLateZi = false;
  if (input.hour !== undefined) {
    hourChi = hourToChi(input.hour);
    isLateZi = input.hour === 23;
  } else if (input.hourChi !== undefined) {
    hourChi = input.hourChi;
  } else {
    throw new Error('Thiếu giờ sinh');
  }

  let sd: number, sm: number, sy: number;
  if (input.calendar === 'solar') {
    [sd, sm, sy] = [input.day, input.month, input.year];
  } else {
    const s = lunarToSolar(input.day, input.month, input.year, !!input.leapMonth);
    if (!s) throw new Error(`Năm ${input.year} không có tháng ${input.month} nhuận`);
    [sd, sm, sy] = s;
  }
  const solar = { day: sd, month: sm, year: sy, hour: input.hour, minute: input.minute };

  // Giờ Tý muộn (23:00–23:59): mặc định tính sang ngày hôm sau.
  let jd = jdFromDate(sd, sm, sy);
  if (isLateZi && lateZi === 'next_day') {
    jd += 1;
    notes.push('Sinh sau 23:00 (giờ Tý muộn): ngày âm được tính sang ngày hôm sau.');
  } else if (isLateZi) {
    notes.push('Sinh sau 23:00: giữ nguyên ngày, chỉ lấy giờ Tý.');
  }
  const [d2, m2, y2] = jdToDate(jd);
  const lunar = solarToLunar(d2, m2, y2);

  let chartMonth = lunar.month;
  if (lunar.leap) {
    const rule = input.leapMonthRule ?? 'split_15';
    if (rule === 'next' || (rule === 'split_15' && lunar.day > 15)) chartMonth = (lunar.month % 12) + 1;
    notes.push(
      `Sinh tháng ${lunar.month} nhuận — an sao theo tháng ${chartMonth} (` +
        (rule === 'split_15' ? 'nửa đầu tính tháng trước, nửa sau tính tháng sau' : rule === 'next' ? 'tính sang tháng sau' : 'tính theo tháng hiện tại') +
        ').',
    );
  }
  if (input.hour !== undefined && input.minute !== undefined) {
    // Ranh giới canh giờ rơi vào các giờ lẻ (23:00, 01:00, 03:00…).
    const off = (input.hour * 60 + input.minute + 60) % 120;
    if (off < 10 || off > 110) notes.push('Giờ sinh sát ranh giới hai canh giờ — nên đối chiếu thêm lá số giờ kề bên.');
  }
  return { solar, lunar, chartMonth, hourChi, jd, notes };
}

export function buildChart(input: BirthInput): Chart {
  const { solar, lunar, chartMonth, hourChi: h, jd, notes } = normalize(input);
  const yCan = (((lunar.year + 6) % 10) + 10) % 10;
  const yChi = mod12(lunar.year + 8);
  const m = chartMonth;
  const d = lunar.day;
  const isDuong = yCan % 2 === 0;
  const isNam = input.gender === 'nam';
  const isThuan = isDuong === isNam; // Dương Nam, Âm Nữ: thuận
  const dir = isThuan ? 1 : -1;

  // --- Mệnh, Thân, 12 cung ---
  const menh = mod12(2 + (m - 1) - h);
  const than = mod12(2 + (m - 1) + h);
  const palaceName = (i: number) => CUNG_CHUC[mod12(menh - i)];

  const menhCan = palaceCan(yCan, menh);
  const menhNapAm = napAm(menhCan, menh);
  const cucInfo = CUC_BY_HANH[menhNapAm.hanh];
  const cuc = { ...cucInfo, hanh: menhNapAm.hanh };
  const banMenh = napAm(yCan, yChi);

  const stars: Record<number, Star[]> = {};
  const starIndex: Record<string, number> = {};
  const put = (name: string, pos: number, kind?: StarKind) => {
    const i = mod12(pos);
    const k: StarKind = kind ?? (HUNG_TINH.has(name) ? 'hung' : 'cat');
    const star: Star = { name, kind: k, hanh: STAR_HANH[name] };
    if (k === 'chinh') star.brightness = CHINH_TINH_BRIGHTNESS[name][i];
    else if (PHU_TINH_BRIGHTNESS[name]) star.brightness = PHU_TINH_BRIGHTNESS[name][i];
    (stars[i] ??= []).push(star);
    if (k !== 'luu') starIndex[name] = i;
  };

  // --- 14 chính tinh ---
  const tv = tuViPosition(cuc.so, d);
  put('Tử Vi', tv, 'chinh');
  put('Thiên Cơ', tv - 1, 'chinh');
  put('Thái Dương', tv - 3, 'chinh');
  put('Vũ Khúc', tv - 4, 'chinh');
  put('Thiên Đồng', tv - 5, 'chinh');
  put('Liêm Trinh', tv - 8, 'chinh');
  const tp = mod12(4 - tv);
  put('Thiên Phủ', tp, 'chinh');
  put('Thái Âm', tp + 1, 'chinh');
  put('Tham Lang', tp + 2, 'chinh');
  put('Cự Môn', tp + 3, 'chinh');
  put('Thiên Tướng', tp + 4, 'chinh');
  put('Thiên Lương', tp + 5, 'chinh');
  put('Thất Sát', tp + 6, 'chinh');
  put('Phá Quân', tp + 10, 'chinh');

  // --- Sao theo Can năm ---
  const lt = LOC_TON[yCan];
  put('Lộc Tồn', lt);
  put('Kình Dương', lt + 1);
  put('Đà La', lt - 1);
  put('Quốc Ấn', lt + 8);
  put('Đường Phù', lt - 7);
  VONG_BAC_SI.forEach((n, k) => put(n, lt + dir * k));
  put('Thiên Khôi', THIEN_KHOI[yCan]);
  put('Thiên Việt', THIEN_VIET[yCan]);
  put('Thiên Quan', THIEN_QUAN[yCan]);
  put('Thiên Phúc', THIEN_PHUC[yCan]);
  put('Lưu Hà', LUU_HA[yCan]);
  put('Thiên Trù', THIEN_TRU[yCan]);
  put('Văn Tinh', VAN_TINH[yCan]);

  // --- Sao theo Chi năm ---
  const g = tamHopGroup(yChi);
  VONG_THAI_TUE.forEach((n, k) => put(n, yChi + k));
  put('Thiên Mã', THIEN_MA_BY_GROUP[g]);
  put('Đào Hoa', DAO_HOA_BY_GROUP[g]);
  put('Hoa Cái', HOA_CAI_BY_GROUP[g]);
  put('Kiếp Sát', KIEP_SAT_BY_GROUP[g]);
  put('Long Trì', 4 + yChi);
  put('Phượng Các', 10 - yChi);
  put('Giải Thần', 10 - yChi);
  put('Hồng Loan', 3 - yChi);
  put('Thiên Hỷ', 9 - yChi);
  put('Thiên Khốc', 6 - yChi);
  put('Thiên Hư', 6 + yChi);
  put('Thiên Đức', 9 + yChi);
  put('Nguyệt Đức', 5 + yChi);
  put('Thiên Không', yChi + 1);
  const coQua: [number, number] =
    [2, 3, 4].includes(yChi) ? [5, 1] : [5, 6, 7].includes(yChi) ? [8, 4] : [8, 9, 10].includes(yChi) ? [11, 7] : [2, 10];
  put('Cô Thần', coQua[0]);
  put('Quả Tú', coQua[1]);
  put('Phá Toái', [0, 6, 3, 9].includes(yChi) ? 5 : [2, 8, 5, 11].includes(yChi) ? 9 : 1);
  put('Thiên Tài', menh + yChi);
  put('Thiên Thọ', than + yChi);

  // Hỏa Tinh, Linh Tinh: lối Việt — Dương Nam/Âm Nữ Hỏa thuận Linh nghịch, ngược lại thì đảo.
  put('Hỏa Tinh', HOA_TINH_START[g] + dir * h);
  put('Linh Tinh', LINH_TINH_START[g] - dir * h);

  // --- Sao theo tháng ---
  const taPhu = 4 + (m - 1);
  const huuBat = 10 - (m - 1);
  put('Tả Phù', taPhu);
  put('Hữu Bật', huuBat);
  put('Thiên Hình', 9 + (m - 1));
  put('Thiên Riêu', 1 + (m - 1));
  put('Thiên Y', 1 + (m - 1));
  put('Thiên Giải', 8 + (m - 1));
  put('Địa Giải', 7 + (m - 1));

  // --- Sao theo giờ ---
  const vanXuong = 10 - h;
  const vanKhuc = 4 + h;
  put('Văn Xương', vanXuong);
  put('Văn Khúc', vanKhuc);
  put('Địa Không', 11 - h);
  put('Địa Kiếp', 11 + h);
  put('Thai Phụ', 6 + h);
  put('Phong Cáo', 2 + h);

  // --- Sao theo ngày ---
  put('Tam Thai', taPhu + (d - 1));
  put('Bát Tọa', huuBat - (d - 1));
  put('Ân Quang', vanXuong + (d - 1) - 1);
  put('Thiên Quý', vanKhuc - (d - 1) + 1);

  // --- Cố định / theo cung ---
  put('Thiên La', 4);
  put('Địa Võng', 10);
  put('Thiên Thương', menh - 7 + 12); // Nô Bộc
  put('Thiên Sứ', menh - 5 + 12); // Tật Ách
  put('Đẩu Quân', yChi - (m - 1) + h);

  // --- Tứ hóa sinh năm ---
  const attachHoa = (can: number) => {
    const res = {} as Record<HoaName, { star: string; index: number }>;
    TU_HOA[can].forEach((starName, k) => {
      res[HOA_NAMES[k]] = { star: starName, index: starIndex[starName] };
    });
    return res;
  };
  const tuHoa = attachHoa(yCan);
  for (const hoa of HOA_NAMES) {
    const { star, index } = tuHoa[hoa];
    const s = stars[index].find((x) => x.name === star);
    if (s) s.hoa = hoa;
    put(hoa, index, 'hoa');
  }

  // --- Tràng Sinh ---
  const tsStart = TRUONG_SINH_START[cuc.hanh];
  const truongSinh: string[] = Array(12);
  VONG_TRUONG_SINH.forEach((n, k) => (truongSinh[mod12(tsStart + dir * k)] = n));

  // --- Tuần, Triệt ---
  const tuanHead = mod12(yChi - yCan);
  const tuan = [mod12(tuanHead - 2), mod12(tuanHead - 1)];
  const trietStart = mod12(8 - 2 * (yCan % 5));
  const triet = [trietStart, mod12(trietStart + 1)];

  // --- Đại hạn, tiểu hạn ---
  const daiHan: { from: number; to: number }[] = Array(12);
  for (let k = 0; k < 12; k++) {
    const from = cuc.so + 10 * k;
    daiHan[mod12(menh + dir * k)] = { from, to: from + 9 };
  }
  const thStart = TIEU_HAN_START[g];
  const thDir = isNam ? 1 : -1;
  const tieuHanChi: string[] = Array(12);
  for (let k = 0; k < 12; k++) tieuHanChi[mod12(thStart + thDir * k)] = CHI[mod12(yChi + k)];

  // --- Năm xem (lưu niên) ---
  const viewYear = input.viewYear ?? currentLunarYear();
  const vCan = (((viewYear + 6) % 10) + 10) % 10;
  const vChi = mod12(viewYear + 8);
  const age = viewYear - lunar.year + 1;
  let daiHanIndex: number | null = null;
  for (let i = 0; i < 12; i++) if (age >= daiHan[i].from && age <= daiHan[i].to) daiHanIndex = i;
  const tieuHanIndex = mod12(thStart + thDir * mod12(vChi - yChi));
  const luuThaiTueIndex = vChi;

  const luu: Record<number, Star[]> = {};
  const putLuu = (name: string, pos: number) => (luu[mod12(pos)] ??= []).push({ name, kind: 'luu', hanh: STAR_HANH[name.replace('L. ', '')] });
  const vLt = LOC_TON[vCan];
  putLuu('L. Thái Tuế', vChi);
  putLuu('L. Tang Môn', vChi + 2);
  putLuu('L. Bạch Hổ', vChi + 8);
  putLuu('L. Thiên Khốc', 6 - vChi);
  putLuu('L. Thiên Hư', 6 + vChi);
  putLuu('L. Lộc Tồn', vLt);
  putLuu('L. Kình Dương', vLt + 1);
  putLuu('L. Đà La', vLt - 1);
  putLuu('L. Thiên Mã', THIEN_MA_BY_GROUP[tamHopGroup(vChi)]);
  const luuHoa = attachHoa(vCan);
  for (const hoa of HOA_NAMES) putLuu(`L. ${hoa}`, luuHoa[hoa].index);

  let daiHanHoa: Chart['view']['daiHanHoa'] = null;
  if (daiHanIndex !== null) daiHanHoa = attachHoa(palaceCan(yCan, daiHanIndex));

  // Nguyệt hạn: Đẩu Quân lưu niên = cung tháng Giêng, rồi thuận.
  const dqLuu = mod12(vChi - (m - 1) + h);
  const nguyetHan = Array.from({ length: 12 }, (_, k) => mod12(dqLuu + k));

  // --- Gom 12 cung ---
  const palaces: Palace[] = [];
  for (let i = 0; i < 12; i++) {
    const all = stars[i] ?? [];
    const canIdx = palaceCan(yCan, i);
    palaces.push({
      index: i,
      chi: CHI[i],
      can: CAN[canIdx],
      canIndex: canIdx,
      name: palaceName(i),
      isThan: i === than,
      chinhTinh: all.filter((s) => s.kind === 'chinh'),
      catTinh: all.filter((s) => s.kind === 'cat' || (s.kind === 'hoa' && s.name !== 'Hóa Kỵ')),
      hungTinh: all.filter((s) => s.kind === 'hung' || s.name === 'Hóa Kỵ'),
      luuTinh: luu[i] ?? [],
      truongSinh: truongSinh[i],
      daiHan: daiHan[i],
      tieuHanChi: tieuHanChi[i],
      tuan: tuan.includes(i),
      triet: triet.includes(i),
      isCurrentDaiHan: i === daiHanIndex,
      isTieuHan: i === tieuHanIndex,
      isLuuThaiTue: i === luuThaiTueIndex,
      daiHanName: daiHanIndex !== null ? 'Đ.' + CUNG_CHUC[mod12(daiHanIndex - i)] : undefined,
    });
  }

  // --- Can chi tháng / ngày / giờ ---
  const mCan = (yCan * 2 + 2 + (lunar.month - 1)) % 10;
  const mChi = mod12(lunar.month + 1);
  const dCan = (jd + 9) % 10;
  const dChi = (jd + 1) % 12;
  const hCan = ((dCan % 5) * 2 + h) % 10;

  const self = selfCheck(stars);
  if (self) throw new Error('Tự kiểm lá số thất bại: ' + self);

  const menhChiDuong = menh % 2 === 0;
  return {
    input,
    name: input.name?.trim() || 'Đương số',
    gender: input.gender,
    solar,
    lunar: { day: lunar.day, month: lunar.month, year: lunar.year, leap: lunar.leap, chartMonth },
    canChi: {
      year: `${CAN[yCan]} ${CHI[yChi]}`,
      month: `${CAN[mCan]} ${CHI[mChi]}`,
      day: `${CAN[dCan]} ${CHI[dChi]}`,
      hour: `${CAN[hCan]} ${CHI[h]}`,
    },
    yearCan: yCan,
    yearChi: yChi,
    hourChi: h,
    amDuong: `${isDuong ? 'Dương' : 'Âm'} ${isNam ? 'Nam' : 'Nữ'}`,
    isThuan,
    banMenh,
    cuc,
    menhIndex: menh,
    thanIndex: than,
    thanCu: palaceName(than),
    menhChu: MENH_CHU[yChi],
    thanChu: THAN_CHU[yChi],
    menhCucRelation: hanhRelation(banMenh.hanh, cuc.hanh),
    amDuongMenh: menhChiDuong === isDuong ? 'thuan' : 'nghich',
    palaces,
    starIndex,
    tuHoa,
    view: {
      year: viewYear,
      canChi: `${CAN[vCan]} ${CHI[vChi]}`,
      age,
      daiHanIndex,
      tieuHanIndex,
      luuThaiTueIndex,
      daiHanHoa,
      luuHoa,
      nguyetHan,
    },
    notes,
  };
}

/** Tự kiểm: đủ 14 chính tinh, không trùng; tổ hợp Tử Vi đồng cung hợp lệ. */
function selfCheck(stars: Record<number, Star[]>): string | null {
  const seen = new Map<string, number>();
  for (const [i, list] of Object.entries(stars))
    for (const s of list) if (s.kind === 'chinh') {
      if (seen.has(s.name)) return `${s.name} xuất hiện hai lần`;
      seen.set(s.name, Number(i));
    }
  if (seen.size !== 14) return 'thiếu chính tinh';
  const tv = seen.get('Tử Vi')!;
  const pairs: [string, number[]][] = [
    ['Thiên Phủ', [2, 8]], ['Tham Lang', [3, 9]], ['Thiên Tướng', [4, 10]], ['Thất Sát', [5, 11]], ['Phá Quân', [1, 7]],
  ];
  for (const [n, pos] of pairs) if (seen.get(n) === tv && !pos.includes(tv)) return `Tử Vi đồng cung ${n} sai vị trí`;
  return null;
}

/** Tam phương tứ chính của một cung: [bản cung, xung chiếu, tam hợp 1, tam hợp 2]. */
export function tamPhuongTuChinh(i: number): [number, number, number, number] {
  return [i, mod12(i + 6), mod12(i + 4), mod12(i + 8)];
}

export function findPalace(chart: Chart, name: string): Palace {
  return chart.palaces.find((p) => p.name === name)!;
}
