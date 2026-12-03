import { describe, expect, it } from 'vitest';
import { CUNG, STAR_ORDER, cungPhi, dirFromHeading, directions, kuaNumber } from '../battrach';
import { PRESETS, RULERS, goodRanges, measure } from '../loban';
import { QUE80, analyzeNumber, normalizePhone, notablePairs, nut, parsePlate, patterns, que80, relation } from '../numbers';
import { analyzeName, hanhByInitial, wordInfo } from '../names';

describe('Bát trạch — cung phi', () => {
  // Bảng cung phi phổ biến.
  const cases: [number, 'nam' | 'nu', string][] = [
    [1990, 'nam', 'Khảm'], [1990, 'nu', 'Cấn'],
    [1998, 'nam', 'Khôn'], [1998, 'nu', 'Tốn'],
    [2000, 'nam', 'Ly'], [2000, 'nu', 'Càn'],
    [1985, 'nam', 'Càn'], [1985, 'nu', 'Ly'],
    [1986, 'nam', 'Khôn'], [1986, 'nu', 'Khảm'],
    [1993, 'nam', 'Đoài'], [1993, 'nu', 'Cấn'],
    [2005, 'nam', 'Tốn'], [2005, 'nu', 'Khôn'],
  ];
  for (const [y, g, name] of cases) it(`${g} ${y} → ${name}`, () => expect(cungPhi(y, g).name).toBe(name));

  it('kua 5 ký gửi', () => {
    expect(kuaNumber(1986, 'nam')).toBe(5);
    expect(cungPhi(1986, 'nam').name).toBe('Khôn');
    expect(kuaNumber(1990, 'nu')).toBe(5);
    expect(cungPhi(1990, 'nu').name).toBe('Cấn');
  });

  it('mỗi cung có 8 hướng khác nhau, nhóm Đông/Tây đúng', () => {
    for (const c of Object.values(CUNG)) {
      expect(new Set(c.stars).size).toBe(8);
      const good = directions(c).filter((d) => STAR_ORDER.indexOf(d.star) < 4).map((d) => d.dir).sort();
      const east = ['Bắc', 'Nam', 'Đông', 'Đông Nam'].sort();
      expect(good).toEqual(c.group === 'Đông tứ mệnh' ? east : ['Tây', 'Tây Bắc', 'Tây Nam', 'Đông Bắc'].sort());
    }
  });

  it('hướng từ độ la bàn', () => {
    expect(dirFromHeading(0)).toBe('Bắc');
    expect(dirFromHeading(350)).toBe('Bắc');
    expect(dirFromHeading(100)).toBe('Đông');
    expect(dirFromHeading(225)).toBe('Tây Nam');
  });
});

describe('Thước Lỗ Ban', () => {
  it('52,2: 127 cm Thiên Tài, 110 cm Quý Nhân', () => {
    expect(measure(127, '52.2').cung.name).toBe('Thiên Tài');
    expect(measure(110, '52.2').cung.name).toBe('Quý Nhân');
    expect(measure(0, '52.2').cung.name).toBe('Quý Nhân');
  });
  it('38,8: bàn thờ 127 cm cung Vượng (tốt)', () => {
    const r = measure(127, '38.8');
    expect(r.cung.name).toBe('Vượng');
    expect(r.cung.good).toBe(true);
  });
  it('42,9: cung nhỏ', () => {
    const r = measure(1, '42.9');
    expect(r.cung.name).toBe('Tài');
    expect(r.sub).toBe('Tài đức');
    expect(measure(42.9, '42.9').cung.name).toBe('Tài');
  });
  it('khoảng tốt nằm trọn trong cung tốt', () => {
    for (const id of ['52.2', '42.9', '38.8'] as const) {
      for (const g of goodRanges(150, id)) {
        expect(measure(g.from, id).cung.good).toBe(true);
        expect(measure(g.to, id).cung.good).toBe(true);
      }
    }
  });
  it('kích thước mẫu đều rơi vào cung tốt', () => {
    for (const p of PRESETS) expect(measure(p.cm, p.ruler).cung.good, p.label).toBe(true);
  });
  it('số cung con đúng', () => {
    expect(RULERS['52.2'].cung.every((c) => c.subs.length === 5)).toBe(true);
    expect(RULERS['38.8'].cung).toHaveLength(10);
  });
});

describe('Bói số', () => {
  it('bảng đủ 80 số', () => expect(QUE80).toHaveLength(80));
  it('quẻ 80: 4 số cuối chia 80 lấy dư', () => {
    expect(que80('0912345678')).toBe(5678 % 80);
    expect(que80('0900000080')).toBe(80);
    expect(que80('0912345678')).toBe(78);
  });
  it('nút', () => {
    expect(nut('0912345678')).toBe(5);
    expect(nut('19')).toBe(10);
  });
  it('cặp số và kiểu số', () => {
    expect(notablePairs('0903686879').map((p) => p.text)).toEqual(['68', '86', '79']);
    expect(patterns('0909888')).toContain('Tam hoa 888');
    expect(patterns('0905678')).toContain('Sảnh tiến 5678');
    expect(patterns('09066666')).toContain('Ngũ quý 66666');
  });
  it('quan hệ ngũ hành', () => {
    expect(relation('Thủy', 'Mộc')).toBe('sinh-menh');
    expect(relation('Kim', 'Mộc')).toBe('khac-menh');
    expect(relation('Mộc', 'Mộc')).toBe('binh-hoa');
  });
  it('điểm trong thang 10', () => {
    const r = analyzeNumber('0912345678', 1990);
    expect(r.score).toBeGreaterThan(0);
    expect(r.score).toBeLessThanOrEqual(10);
    expect(r.menh?.hanh).toBe('Thổ'); // Canh Ngọ — Lộ Bàng Thổ
  });
  it('chuẩn hóa số điện thoại', () => {
    expect(normalizePhone('+84 912 345 678')).toBe('0912345678');
    expect(normalizePhone('123')).toBeNull();
  });
  it('tách biển số', () => {
    expect(parsePlate('30A-123.45')).toMatchObject({ code: '30', province: 'Hà Nội', series: 'A', number: '12345' });
    expect(parsePlate('29B1-234.56')).toMatchObject({ code: '29', series: 'B1', number: '23456' });
    expect(parsePlate('51G 1234')).toMatchObject({ province: 'TP. Hồ Chí Minh', number: '1234' });
    expect(parsePlate('30A12345')).toMatchObject({ series: 'A', number: '12345' });
    expect(parsePlate('29B123456')).toMatchObject({ series: 'B1', number: '23456' });
    expect(parsePlate('ab')).toBeNull();
  });
});

describe('Giải mã tên', () => {
  it('tra bảng Hán-Việt', () => {
    expect(wordInfo('Minh')).toMatchObject({ hanh: 'Hỏa', source: 'han-viet' });
    expect(wordInfo('NGỌC').hanh).toBe('Thổ');
  });
  it('dự phòng theo phụ âm đầu', () => {
    expect(hanhByInitial('Xoan')).toBe('Kim');
    expect(hanhByInitial('Óng')).toBe('Thổ');
    expect(hanhByInitial('Nghé')).toBe('Mộc');
    expect(hanhByInitial('Nhím')).toBe('Hỏa');
  });
  it('phân tích họ tên', () => {
    const r = analyzeName('Nguyễn Minh Anh', 1995)!;
    expect(r.words.map((w) => w.hanh)).toEqual(['Mộc', 'Hỏa', 'Thổ']);
    expect(r.links.map((l) => l.link)).toEqual(['sinh', 'sinh']);
    expect(r.menh).toBeDefined();
    expect(r.score).toBeGreaterThan(5);
    expect(analyzeName('   ')).toBeNull();
  });
});
