// Tóm tắt dữ liệu đã tính sẵn để AI trả lời theo hồ sơ người dùng.
import { CAN, CHI, CON_GIAP, napAm } from '../engine/constants';
import { dayCanChi, hasHour, resolveBirth } from '../engine/birth';
import { buildChart, type BirthInput } from '../engine/chart';
import { jdFromDate, solarToLunar } from '../engine/lunar';
import { lifePath } from '../tools/vanmenh/engine';
import { profileToBirthInput, type Profile } from './profile';

export function todayContext(now = new Date()): string {
  const [d, m, y] = [now.getDate(), now.getMonth() + 1, now.getFullYear()];
  const l = solarToLunar(d, m, y);
  const dc = dayCanChi(jdFromDate(d, m, y));
  return `Hôm nay: ${d}/${m}/${y} dương lịch, ${l.day}/${l.month}${l.leap ? ' nhuận' : ''} âm lịch, ngày ${CAN[dc.can]} ${CHI[dc.chi]}, năm ${CAN[(l.year + 6) % 10]} ${CHI[(l.year + 8) % 12]}.`;
}

export function birthContext(input: BirthInput, label = 'Người hỏi'): string {
  const b = resolveBirth(input);
  const na = napAm(b.yearCan, b.yearChi);
  const lines = [
    `${label}: ${input.name || 'không tên'}, ${input.gender === 'nam' ? 'nam' : 'nữ'}.`,
    `Sinh ${b.solar.day}/${b.solar.month}/${b.solar.year} dương lịch (${b.lunar.day}/${b.lunar.month}${b.lunar.leap ? ' nhuận' : ''}/${b.lunar.year} âm lịch).`,
    `Tứ trụ: năm ${b.canChi.year}, tháng ${b.canChi.month}, ngày ${b.canChi.day}${b.canChi.hour ? `, giờ ${b.canChi.hour}` : ' (không rõ giờ)'}.`,
    `Tuổi ${CON_GIAP[b.yearChi]}, mệnh ${na.name} (hành ${na.hanh}). Số chủ đạo: ${lifePath(b.solar.year, b.solar.month, b.solar.day)}.`,
  ];
  if (hasHour(input)) {
    try {
      const c = buildChart(input);
      lines.push(`Lá số tử vi: ${c.amDuong}, ${c.cuc.ten}, Mệnh tại ${c.palaces[c.menhIndex].chi}, Thân cư ${c.thanCu}.`);
      lines.push(
        'Chính tinh 12 cung: ' +
          c.palaces
            .map((p) => `${p.name}(${p.chi}): ${p.chinhTinh.map((s) => s.name + (s.hoa ? ` ${s.hoa}` : '')).join(', ') || 'vô chính diệu'}`)
            .join('; ') + '.',
      );
    } catch { /* lá số lỗi thì bỏ qua phần này */ }
  }
  return lines.join('\n');
}

export function profileContext(p: Profile | undefined, others: Profile[] = []): string {
  const parts = [todayContext()];
  if (p) parts.push(birthContext(profileToBirthInput(p)));
  for (const o of others) {
    try {
      parts.push(birthContext(profileToBirthInput(o), `Người thân (${o.relation ?? 'khác'})`));
    } catch { /* hồ sơ lỗi */ }
  }
  return parts.join('\n\n');
}
