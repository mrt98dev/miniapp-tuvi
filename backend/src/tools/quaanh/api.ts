// API nhóm "Xem bói qua ảnh": kiến thức tham khảo để hiện trên trang, và lời dặn AI (ngữ cảnh) cho từng công cụ.
// Ảnh do client gửi kèm tin nhắn AI; handler chỉ dựng phần chữ.
import { handler, type ToolReq } from '../types';
import {
  ALL_MOLES, BODY_MOLES, FACE_KNOWLEDGE, FACE_MOLES, MOLE_NOTES, PALM_LINES, PALM_MOUNTS, PALM_SHAPES, SIGNATURE_TIPS, TONE_LABEL,
  facePrompt, molePrompt, palmPrompt, signaturePrompt,
} from './data';

const qGender = (q: URLSearchParams): 'nam' | 'nu' => (q.get('g') === 'nu' ? 'nu' : 'nam');

/** Các vị trí nốt ruồi đã chọn: q `ids=a,b,c` (bỏ id không tồn tại). */
function pickedMoles(req: ToolReq) {
  const ids = new Set((req.q.get('ids') ?? '').split(',').filter(Boolean));
  return ALL_MOLES.filter((m) => ids.has(m.id));
}

export const handlers = {
  /** q: hand=trai|phai. */
  'chi-tay': handler({
    run: () => ({ lines: PALM_LINES, shapes: PALM_SHAPES, mounts: PALM_MOUNTS }),
    context: (_r, req) => palmPrompt(req.q.get('hand') === 'phai' ? 'phai' : 'trai'),
  }),
  'nhan-tuong': handler({
    run: () => ({ knowledge: FACE_KNOWLEDGE }),
    context: () => facePrompt(),
  }),
  /** q: g=nam|nu, ids=<id,...>, img=1 khi có ảnh. */
  'xem-not-ruoi': handler({
    run: () => ({
      face: FACE_MOLES.map((m) => ({ ...m, toneLabel: TONE_LABEL[m.tone] })),
      body: BODY_MOLES.map((m) => ({ ...m, toneLabel: TONE_LABEL[m.tone] })),
      /** Mọi vị trí (tên vị trí cơ thể có hậu tố "(cơ thể)"), để hiện phần ý nghĩa. */
      all: ALL_MOLES.map((m) => ({ ...m, toneLabel: TONE_LABEL[m.tone] })),
      notes: MOLE_NOTES,
    }),
    context: (_r, req) => molePrompt(pickedMoles(req), qGender(req.q), req.q.get('img') === '1'),
  }),
  /** q: ten=<họ tên, không bắt buộc>. */
  'xem-chu-ky': handler({
    run: () => ({ tips: SIGNATURE_TIPS }),
    context: (_r, req) => signaturePrompt((req.q.get('ten') ?? '').trim().slice(0, 80)),
  }),
};
