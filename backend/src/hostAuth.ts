// Đăng nhập bằng token của app chủ (mini-app mở qua link `domain/?token=...`).
// Backend gọi API xác thực của app chủ để biết token thuộc người dùng nào, rồi cấp phiên của mình.
//
// Cấu hình bằng biến môi trường:
//   HOST_VERIFY_URL     URL xác thực của app chủ. Có thể chứa {token} (được mã hóa URL).
//   HOST_VERIFY_METHOD  GET (mặc định) hoặc POST. GET gửi token ở header Authorization: Bearer;
//                       POST gửi thêm JSON {"token": "..."}.
//   HOST_API_KEY        Khóa (nếu app chủ yêu cầu), gửi ở header HOST_API_KEY_HEADER (mặc định X-Api-Key).
//   HOST_ID_FIELD       Đường dẫn trường id trong JSON trả về (mặc định "id"; tìm ở gốc, rồi trong "data", "user", "data.user").
//   HOST_NAME_FIELD     Trường tên (mặc định "name").
//   HOST_PHONE_FIELD    Trường số điện thoại (mặc định "phone", không bắt buộc).

export interface HostIdentity {
  id: string;
  name: string;
  phone?: string;
}

export class HostAuthError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const hostConfigured = () => !!process.env.HOST_VERIFY_URL;

function pick(obj: unknown, path: string): unknown {
  let cur: unknown = obj;
  for (const k of path.split('.')) {
    if (!cur || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[k];
  }
  return cur;
}

/** Tìm trường ở gốc, rồi ở các vỏ bọc phổ biến (data, user, data.user, result). */
function field(body: unknown, path: string): unknown {
  for (const prefix of ['', 'data.', 'user.', 'data.user.', 'result.']) {
    const v = pick(body, prefix + path);
    if (v !== undefined && v !== null && v !== '') return v;
  }
  return undefined;
}

const str = (v: unknown) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '');

export async function verifyHostToken(token: string, fetchImpl: typeof fetch = fetch): Promise<HostIdentity> {
  const url = process.env.HOST_VERIFY_URL;
  if (!url) throw new HostAuthError(503, 'Chưa cấu hình đăng nhập qua app chủ.');
  if (!token || token.length > 4096 || /\s/.test(token)) throw new HostAuthError(400, 'Token không hợp lệ.');
  const method = (process.env.HOST_VERIFY_METHOD ?? 'GET').toUpperCase() === 'POST' ? 'POST' : 'GET';
  const headers: Record<string, string> = { accept: 'application/json', authorization: `Bearer ${token}` };
  if (process.env.HOST_API_KEY) headers[(process.env.HOST_API_KEY_HEADER ?? 'X-Api-Key').toLowerCase()] = process.env.HOST_API_KEY;
  if (method === 'POST') headers['content-type'] = 'application/json';

  let res: Response;
  try {
    res = await fetchImpl(url.replaceAll('{token}', encodeURIComponent(token)), {
      method,
      headers,
      body: method === 'POST' ? JSON.stringify({ token }) : undefined,
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
    });
  } catch {
    throw new HostAuthError(502, 'Không kết nối được app chủ để xác thực, vui lòng thử lại.');
  }
  if (res.status === 401 || res.status === 403 || res.status === 404) throw new HostAuthError(401, 'Phiên đăng nhập từ app chủ đã hết hạn, vui lòng mở lại mini-app.');
  if (!res.ok) throw new HostAuthError(502, 'App chủ xác thực không thành công, vui lòng thử lại.');
  const body = await res.json().catch(() => null);
  const id = str(field(body, process.env.HOST_ID_FIELD ?? 'id')).slice(0, 128);
  if (!id) throw new HostAuthError(502, 'App chủ không trả về mã người dùng.');
  const name = str(field(body, process.env.HOST_NAME_FIELD ?? 'name')).slice(0, 60);
  const phone = str(field(body, process.env.HOST_PHONE_FIELD ?? 'phone')).slice(0, 20);
  return { id, name, ...(phone ? { phone } : {}) };
}
