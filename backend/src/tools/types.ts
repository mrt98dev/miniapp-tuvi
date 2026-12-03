// Khung chung cho API công cụ: mini-app gửi query của trang (#/cc/<id>?...) và nhận dữ liệu đã tính.
import type { BirthInput } from '../engine/chart';
import type { Profile } from '../lib/profile';

export interface ToolReq {
  /** Query string của trang (sau dấu ? trong hash). */
  q: URLSearchParams;
  /** Ngày sinh giải từ q (d, g, t, gio, …) nếu có. */
  input: BirthInput | null;
  /** Hồ sơ đang dùng của người dùng (nếu có). */
  profile: Profile | null;
  /** Mọi hồ sơ (bản thân + người thân). */
  profiles: Profile[];
  /** Dữ liệu thêm do client gửi (vd. sự kiện tự thêm của đếm ngược). Phải tự kiểm tra. */
  extra: Record<string, unknown>;
}

export interface ToolHandler<R = unknown> {
  /** Tính kết quả. Ném ToolInputError khi tham số sai. Kết quả phải tuần tự hóa được JSON. */
  run(req: ToolReq): R;
  /** Văn bản ngữ cảnh gửi AI; mặc định chuyển kết quả thành dạng dòng chữ. */
  context?(result: R, req: ToolReq): string;
}

/** Giữ kiểu kết quả để client suy ra kiểu dữ liệu. */
export const handler = <R>(h: ToolHandler<R>): ToolHandler<R> => h;

export class ToolInputError extends Error {}

/** Lấy ngày sinh bắt buộc. */
export function needInput(req: ToolReq): BirthInput {
  if (!req.input) throw new ToolInputError('Thiếu thông tin ngày sinh.');
  return req.input;
}

export const qNum = (q: URLSearchParams, k: string): number | undefined => {
  const v = q.get(k);
  if (v === null || v.trim() === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};

export const qInt = (q: URLSearchParams, k: string, min: number, max: number): number | undefined => {
  const n = qNum(q, k);
  return n !== undefined && Number.isInteger(n) && n >= min && n <= max ? n : undefined;
};

/** Kiểu dữ liệu sau khi qua JSON (Date → string, bỏ hàm). Client dùng kiểu này. */
export type Json<T> = T extends Date
  ? string
  : T extends (...a: never[]) => unknown
    ? never
    : T extends readonly (infer U)[]
      ? Json<U>[]
      : T extends object
        ? { [K in keyof T as T[K] extends (...a: never[]) => unknown ? never : K]: Json<T[K]> }
        : T;

/** Kiểu kết quả của một handler, dùng ở client: ToolData<typeof handlers, 'id'>. */
export type ToolData<H, K extends keyof H> = H[K] extends ToolHandler<infer R> ? Json<R> : never;
