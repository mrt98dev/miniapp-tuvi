import { describe, expect, it } from 'vitest';
import {
  ALL_MOLES, BODY_MOLES, FACE_MOLES, PALM_LINES, facePrompt, molePrompt, moleText, palmPrompt, signaturePrompt,
} from '../data';

describe('Xem bói qua ảnh — dữ liệu', () => {
  it('nốt ruồi: ~40 vị trí mặt, ~20 cơ thể, id không trùng, nằm trong khung hình', () => {
    expect(FACE_MOLES.length).toBeGreaterThanOrEqual(40);
    expect(BODY_MOLES.length).toBeGreaterThanOrEqual(20);
    expect(new Set(ALL_MOLES.map((m) => m.id)).size).toBe(ALL_MOLES.length);
    for (const m of FACE_MOLES) {
      expect(m.x).toBeGreaterThan(0);
      expect(m.x).toBeLessThan(200);
      expect(m.y).toBeGreaterThan(0);
      expect(m.y).toBeLessThan(260);
    }
  });
  it('vị trí đối xứng có cả trái và phải', () => {
    const ids = new Set(FACE_MOLES.map((m) => m.id));
    for (const m of FACE_MOLES.filter((m) => m.id.endsWith('-trai'))) {
      expect(ids.has(m.id.replace(/-trai$/, '-phai'))).toBe(true);
    }
  });
  it('nghĩa theo giới tính', () => {
    const m = FACE_MOLES.find((x) => x.id === 'dau-mui')!;
    expect(moleText(m, 'nu')).toContain('Với nữ');
    expect(moleText(m, 'nam')).not.toContain('Với nữ');
    expect(molePrompt([m], 'nam', true)).toContain('Có ảnh đính kèm');
    expect(molePrompt([], 'nu', false)).toContain('chưa chọn');
  });
  it('lời dặn AI cho ảnh', () => {
    expect(PALM_LINES.map((l) => l.title)).toEqual(['Đường Sinh đạo', 'Đường Trí đạo', 'Đường Tâm đạo', 'Đường Định mệnh']);
    expect(palmPrompt('trai')).toContain('TRÁI');
    expect(palmPrompt('phai')).toContain('KHÔNG ĐỌC ĐƯỢC');
    expect(facePrompt()).toContain('Tam đình');
    expect(signaturePrompt('An')).toContain('tên: An');
  });
});
