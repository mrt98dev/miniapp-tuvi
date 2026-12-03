// API Luận vận mệnh: nạp âm, con giáp, ba trụ, thần số học và tổng hợp.
import { CAN, CHI } from '../../engine/constants';
import { handler, needInput } from '../types';
import { HANH_LIST, luanVanMenh } from './engine';
import { CAN_INFO, CON_GIAP_INFO, HANH_INFO, NAP_AM_INFO, NUMBER_INFO } from './data';

const chiNames = (xs: number[]) => xs.map((c) => CHI[c]).join(', ');

export const handlers = {
  'luan-van-menh': handler({
    run(req) {
      const r = luanVanMenh(needInput(req));
      const na = NAP_AM_INFO[r.napAm.name];
      const hi = HANH_INFO[r.napAm.hanh];
      const gi = CON_GIAP_INFO[r.yearChi];
      const lp = NUMBER_INFO[r.lifePath];
      const bd = NUMBER_INFO[r.birthday];
      const max = Math.max(1, ...HANH_LIST.map((h) => r.tally[h]));
      return {
        solar: r.solar,
        yearLabel: `Năm ${CAN[r.yearCan]} ${CHI[r.yearChi]} (${r.lunarYear} âm lịch)`,
        napAm: {
          name: r.napAm.name,
          hanh: r.napAm.hanh,
          image: na?.image ?? '',
          meaning: na?.meaning ?? '',
        },
        hanh: {
          traits: hi.traits,
          colors: hi.colors.join(', '),
          numbers: hi.numbers.join(', '),
          directions: hi.directions.join(', '),
          careers: hi.careers,
        },
        hanhSinh: r.hanhSinh,
        conGiap: {
          chiName: CHI[r.yearChi],
          animal: r.conGiap,
          personality: gi.personality,
          strengths: gi.strengths,
          weaknesses: gi.weaknesses,
        },
        relations: {
          tamHop: chiNames(r.relations.tamHop),
          lucHop: CHI[r.relations.lucHop],
          xung: CHI[r.relations.xung],
          tuHanhXung: chiNames(r.relations.tuHanhXung),
        },
        pillars: r.pillars.map((p) => ({
          label: p.label,
          canName: CAN[p.can],
          chiName: CHI[p.chi],
          canHanh: p.canHanh,
          chiHanh: p.chiHanh,
        })),
        bars: HANH_LIST.map((h) => ({ h, count: r.tally[h], width: (r.tally[h] / max) * 100 })),
        strong: r.strong,
        missing: r.missing,
        dayCan: { name: CAN[r.dayCan], info: CAN_INFO[r.dayCan] },
        lifePath: { value: r.lifePath, ...lp },
        birthday: { value: r.birthday, title: bd.title, summary: bd.summary },
        synthesis: r.synthesis,
        notes: r.notes,
      };
    },
    context: (r) => [
      `Mệnh nạp âm: ${r.napAm.name} (${r.napAm.image}, hành ${r.napAm.hanh}), ${r.yearLabel}. ${r.napAm.meaning}`,
      `Đặc tính hành ${r.napAm.hanh}: ${r.hanh.traits}`,
      `Được sinh bởi ${r.hanhSinh.duocSinh}, sinh ra ${r.hanhSinh.sinhCho}, bị khắc bởi ${r.hanhSinh.biKhac}, khắc chế ${r.hanhSinh.khacLai}. Màu hợp: ${r.hanh.colors}; số hợp: ${r.hanh.numbers}; hướng hợp: ${r.hanh.directions}; nghề: ${r.hanh.careers.join(', ')}.`,
      `Tuổi ${r.conGiap.chiName} (con ${r.conGiap.animal}): ${r.conGiap.personality} Điểm mạnh: ${r.conGiap.strengths.join(', ')}. Cần lưu ý: ${r.conGiap.weaknesses.join(', ')}.`,
      `Tam hợp ${r.relations.tamHop}; lục hợp ${r.relations.lucHop}; xung ${r.relations.xung}; tứ hành xung ${r.relations.tuHanhXung}.`,
      `Ba trụ: ${r.pillars.map((p) => `${p.label} ${p.canName} ${p.chiName}`).join(', ')}. Ngũ hành: ${r.bars.map((b) => `${b.h} ${b.count}/6`).join(', ')}.`,
      `Can ngày ${r.dayCan.name}: ${r.dayCan.info}`,
      `Số chủ đạo ${r.lifePath.value} (${r.lifePath.title}): ${r.lifePath.summary} Sự nghiệp: ${r.lifePath.career} Tình cảm: ${r.lifePath.love} Thử thách: ${r.lifePath.challenge}`,
      `Số ngày sinh ${r.birthday.value} (${r.birthday.title}): ${r.birthday.summary}`,
      'Tổng hợp:',
      ...r.synthesis.map((s) => `- ${s}`),
    ].join('\n'),
  }),
};
