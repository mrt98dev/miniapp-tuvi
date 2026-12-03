import { describe, expect, it } from 'vitest';
import { CAN, CHI, napAm } from '../../../engine/constants';
import { birthdayNumber, chiRelations, lifePath, luanVanMenh, reduceNumber } from '../engine';
import { CAN_INFO, CON_GIAP_INFO, NAP_AM_INFO, NUMBER_INFO } from '../data';

describe('Thần số học', () => {
  it('số chủ đạo', () => {
    expect(lifePath(1990, 5, 15)).toBe(3);
    expect(lifePath(1987, 11, 29)).toBe(11);
    expect(lifePath(2000, 1, 1)).toBe(4);
    expect(reduceNumber(22)).toBe(22);
    expect(reduceNumber(33)).toBe(33);
    expect(reduceNumber(44)).toBe(8);
  });
  it('số ngày sinh', () => {
    expect(birthdayNumber(29)).toBe(11);
    expect(birthdayNumber(22)).toBe(22);
    expect(birthdayNumber(18)).toBe(9);
    expect(birthdayNumber(31)).toBe(4);
  });
  it('có nghĩa cho mọi số', () => {
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33]) expect(NUMBER_INFO[n]).toBeTruthy();
  });
});

describe('Dữ liệu', () => {
  it('đủ 30 nạp âm, 12 con giáp, 10 can', () => {
    for (let can = 0; can < 10; can++)
      for (let chi = can % 2; chi < 12; chi += 2) expect(NAP_AM_INFO[napAm(can, chi).name], `${CAN[can]} ${CHI[chi]}`).toBeTruthy();
    expect(Object.keys(NAP_AM_INFO)).toHaveLength(30);
    expect(CON_GIAP_INFO).toHaveLength(12);
    expect(CAN_INFO).toHaveLength(10);
  });
  it('quan hệ địa chi', () => {
    const r = chiRelations(0); // Tý
    expect(r.tamHop.map((c) => CHI[c]).sort()).toEqual(['Thân', 'Thìn']);
    expect(CHI[r.lucHop]).toBe('Sửu');
    expect(CHI[r.xung]).toBe('Ngọ');
    expect(CHI[chiRelations(2).lucHop]).toBe('Hợi');
  });
});

describe('Luận vận mệnh', () => {
  it('ví dụ 15/5/1990: Canh Ngọ, Lộ Bàng Thổ, số 3', () => {
    const r = luanVanMenh({ calendar: 'solar', year: 1990, month: 5, day: 15, gender: 'nam' });
    expect(r.napAm.name).toBe('Lộ Bàng Thổ');
    expect(r.pillars[0].canChi).toBe('Canh Ngọ');
    expect(r.lifePath).toBe(3);
    expect(Object.values(r.tally).reduce((a, b) => a + b, 0)).toBe(6);
    expect(r.synthesis.length).toBeGreaterThanOrEqual(4);
    expect(r.synthesis.length).toBeLessThanOrEqual(6);
  });
  it('không sinh chuỗi lỗi trên nhiều ngày sinh', () => {
    for (let y = 1930; y <= 2025; y += 3)
      for (let m = 1; m <= 12; m += 2) {
        const r = luanVanMenh({ calendar: 'solar', year: y, month: m, day: ((y + m) % 28) + 1, gender: 'nu' });
        expect(JSON.stringify(r)).not.toMatch(/undefined|NaN/);
        expect(NUMBER_INFO[r.birthday]).toBeTruthy();
      }
  });
});
