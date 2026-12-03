import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildChart, tuViPosition } from '../chart';
import { solarToLunar, lunarToSolar } from '../lunar';
import { CHI } from '../constants';

// 120 lá số mẫu sinh bởi thư viện iztro@2.6.2 (lấy từ repo FANzR-arch/Numerologist_skills).
// iztro dùng lịch Trung Quốc (UTC+8); ca nào ngày âm lệch với lịch Việt (UTC+7) thì bỏ qua.
const fixture = JSON.parse(readFileSync(join(__dirname, 'iztro_cases.json'), 'utf8'));

const ZH_BRANCH = '子丑寅卯辰巳午未申酉戌亥';
const ZH_STEM = '甲乙丙丁戊己庚辛壬癸';
const VI_STEM = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const STAR_MAP: Record<string, string> = {
  紫微: 'Tử Vi', 天机: 'Thiên Cơ', 太阳: 'Thái Dương', 武曲: 'Vũ Khúc', 天同: 'Thiên Đồng', 廉贞: 'Liêm Trinh',
  天府: 'Thiên Phủ', 太阴: 'Thái Âm', 贪狼: 'Tham Lang', 巨门: 'Cự Môn', 天相: 'Thiên Tướng', 天梁: 'Thiên Lương',
  七杀: 'Thất Sát', 破军: 'Phá Quân', 文昌: 'Văn Xương', 文曲: 'Văn Khúc', 左辅: 'Tả Phù', 右弼: 'Hữu Bật',
  天魁: 'Thiên Khôi', 天钺: 'Thiên Việt', 禄存: 'Lộc Tồn', 擎羊: 'Kình Dương', 陀罗: 'Đà La', 火星: 'Hỏa Tinh',
  铃星: 'Linh Tinh', 地空: 'Địa Không', 地劫: 'Địa Kiếp', 天马: 'Thiên Mã', 天刑: 'Thiên Hình', 天姚: 'Thiên Riêu',
  红鸾: 'Hồng Loan', 天喜: 'Thiên Hỷ', 天哭: 'Thiên Khốc', 天虚: 'Thiên Hư',
};
const JU: Record<string, number> = { 水二局: 2, 木三局: 3, 金四局: 4, 土五局: 5, 火六局: 6 };
const HUA: Record<string, string> = { 禄: 'Hóa Lộc', 权: 'Hóa Quyền', 科: 'Hóa Khoa', 忌: 'Hóa Kỵ' };

function parseZhLunar(s: string) {
  const digits = '〇一二三四五六七八九';
  const m = s.match(/^(.+)年(闰?)(.+)月(.+)$/)!;
  const year = Number([...m[1]].map((c) => digits.indexOf(c)).join(''));
  const months = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
  const monthAlt: Record<string, number> = { 十一: 11, 十二: 12 };
  const month = monthAlt[m[3]] ?? months.indexOf(m[3]) + 1;
  const d = m[4];
  const num = (c: string) => '一二三四五六七八九十'.indexOf(c) + 1;
  let day: number;
  if (d.startsWith('初')) day = num(d[1]);
  else if (d === '二十') day = 20;
  else if (d === '三十') day = 30;
  else if (d.startsWith('廿')) day = 20 + num(d[1]);
  else if (d.startsWith('十')) day = 10 + num(d[1]);
  else throw new Error('ngày âm lạ: ' + d);
  return { year, month, day, leap: m[2] === '闰' };
}

describe('Lịch âm (Hồ Ngọc Đức, UTC+7)', () => {
  it('đổi một số ngày đã biết', () => {
    expect(solarToLunar(10, 2, 2024)).toMatchObject({ day: 1, month: 1, year: 2024, leap: false }); // Tết Giáp Thìn
    expect(solarToLunar(29, 1, 2025)).toMatchObject({ day: 1, month: 1, year: 2025 }); // Tết Ất Tỵ
    expect(solarToLunar(17, 2, 2026)).toMatchObject({ day: 1, month: 1, year: 2026 }); // Tết Bính Ngọ
    expect(solarToLunar(23, 6, 2023)).toMatchObject({ day: 6, month: 5, year: 2023 });
    // Tết Mậu Thân 1968 ở VN sớm hơn Trung Quốc 1 ngày (do múi giờ +7)
    expect(solarToLunar(29, 1, 1968)).toMatchObject({ day: 1, month: 1, year: 1968 });
    // 2020 có tháng 4 nhuận
    expect(solarToLunar(23, 5, 2020)).toMatchObject({ day: 1, month: 4, leap: true });
  });
  it('đổi xuôi ngược khớp nhau', () => {
    for (let y = 1930; y <= 2040; y += 7)
      for (const [d, m] of [[1, 1], [15, 4], [28, 8], [31, 12]]) {
        const l = solarToLunar(d, m, y);
        expect(lunarToSolar(l.day, l.month, l.year, l.leap)).toEqual([d, m, y]);
      }
  });
});

describe('An sao Tử Vi theo cục', () => {
  it('Thổ ngũ cục mùng 1 → Ngọ; Hỏa lục cục mùng 1 → Dậu', () => {
    expect(CHI[tuViPosition(5, 1)]).toBe('Ngọ');
    expect(CHI[tuViPosition(6, 1)]).toBe('Dậu');
    expect(CHI[tuViPosition(2, 1)]).toBe('Sửu');
    expect(CHI[tuViPosition(3, 1)]).toBe('Thìn');
    expect(CHI[tuViPosition(4, 1)]).toBe('Hợi');
  });
});

describe('Đối chiếu 120 lá số mẫu iztro', () => {
  let compared = 0;
  for (const c of fixture.cases) {
    const [date, time] = c.input.birth_time.split(' ');
    const [y, mo, d] = date.split('-').map(Number);
    const hour = Number(time.split(':')[0]);
    const z = c.iztro;
    const exp = parseZhLunar(z.lunar);
    const mine = solarToLunar(d, mo, y);
    const sameLunar = mine.day === exp.day && mine.month === exp.month && mine.year === exp.year && mine.leap === exp.leap;
    if (!sameLunar) continue;
    compared++;
    it(`${c.input.birth_time} ${c.input.gender}`, () => {
      const ch = buildChart({ calendar: 'solar', year: y, month: mo, day: d, hour, gender: c.input.gender === '男' ? 'nam' : 'nu' });
      expect(CHI[ch.menhIndex]).toBe(CHI[ZH_BRANCH.indexOf(z.ming)]);
      expect(CHI[ch.thanIndex]).toBe(CHI[ZH_BRANCH.indexOf(z.shen)]);
      expect(ch.cuc.so).toBe(JU[z.ju]);
      for (const [zh, vi] of Object.entries(STAR_MAP)) {
        if (vi === 'Linh Tinh') continue; // lối Việt: Linh Tinh đi ngược chiều Hỏa Tinh
        if (vi === 'Hỏa Tinh' && !ch.isThuan) continue; // Âm Nam/Dương Nữ: Hỏa Tinh đi nghịch
        expect(`${vi}@${CHI[ch.starIndex[vi]]}`).toBe(`${vi}@${CHI[ZH_BRANCH.indexOf(z.stars[zh])]}`);
      }
      // Can 12 cung
      const stems = [...z.stems].map((s: string) => VI_STEM[ZH_STEM.indexOf(s)]);
      expect(ch.palaces.map((p) => p.can)).toEqual(stems);
      // Đại hạn
      expect(ch.palaces.map((p) => p.daiHan.from)).toEqual(z.decadal_starts);
      // Tứ hóa (trừ Khoa năm Nhâm: sách Việt dùng Thiên Phủ, iztro dùng Tả Phù)
      for (const [zh, h] of Object.entries(z.sihua as Record<string, string>)) {
        if (ch.yearCan === 8 && HUA[h] === 'Hóa Khoa') continue;
        expect(ch.tuHoa[HUA[h] as 'Hóa Lộc'].star).toBe(STAR_MAP[zh]);
      }
    });
  }
  it('có đủ ca để so', () => expect(compared).toBeGreaterThan(100));
});
