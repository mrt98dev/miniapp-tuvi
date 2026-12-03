# Tử Vi backend

Node 22 + TypeScript (`node:http`, không framework). Mọi phép tính (lịch âm, lá số, bát tự, thần số học, xem ngày, Tarot, gieo quẻ…) và danh mục công cụ nằm ở đây; mini-app chỉ hiển thị dữ liệu trả về.

Chạy bằng Docker: xem [`../DOCKER.md`](../DOCKER.md).

## Chạy

```bash
npm install
cp .env.example .env    # sửa ADMIN_ACCOUNTS nếu muốn
npm run dev             # http://localhost:8787
```

Mini-app (`../app`, `npm run dev`) chuyển `/api` sang backend qua proxy của Vite. Khi triển khai tách domain, đặt `VITE_API_BASE=https://api.example.com` lúc build mini-app và thêm origin của mini-app vào **Quản trị → Kết nối AI → Origin được gọi API**.

Bản chạy thật: `npm run build && npm start` (esbuild gói `src/` thành `dist/server.js` và `dist/make-admin.js`; lúc chạy không cần `node_modules`).

## Tài khoản & quản trị

- Đăng ký bằng email hoặc số điện thoại Việt Nam; mật khẩu ≥ 8 ký tự, có chữ và số, băm bằng scrypt.
- Phiên đăng nhập là token Bearer ngẫu nhiên, chỉ lưu bản băm SHA-256, hết hạn sau `SESSION_DAYS` ngày (mặc định 30).
- Quyền quản trị:
  - Tài khoản **đăng ký đầu tiên** của hệ thống tự là quản trị viên.
  - Email/SĐT trong `ADMIN_ACCOUNTS` được cấp quyền khi đăng ký/đăng nhập.
  - `npm run make-admin -- <email|sđt> [--remove]` (chạy khi backend đang tắt).
- Quản trị viên thấy tab **Quản trị** trong mini-app: kết nối AI (URL, key, model…), prompt theo công cụ/nhóm, thử prompt, nhật ký gọi AI, quản lý người dùng (cấp/bỏ quyền, khóa, đặt lại mật khẩu, xóa).
- Dữ liệu ở `DATA_DIR`: `db.json` (tài khoản, phiên, hồ sơ, cuộc hỏi AI), `config.json` (cấu hình AI), `logs.jsonl` — đều quyền 600. Kho JSON giữ trong bộ nhớ, đủ cho vài nghìn tài khoản; lớn hơn thì thay `src/db.ts` bằng CSDL thật.

## API

| Phương thức | Đường dẫn | Ghi chú |
|---|---|---|
| POST | `/api/auth/register` `{name, identifier, password}` | → `{token, user}` |
| POST | `/api/auth/login` `{identifier, password}` | → `{token, user}` |
| POST | `/api/auth/logout` | |
| GET / PATCH | `/api/auth/me` | đổi tên, đổi mật khẩu `{oldPassword, newPassword}` |
| GET / PUT | `/api/me/profiles` | hồ sơ bản thân + người thân |
| GET / PUT | `/api/me/chat` | cuộc hỏi đang mở ở trang Hỏi AI |
| POST | `/api/tool/<key>` `{q, extra?}` | chạy công cụ với query của trang → `{data}` |
| POST | `/api/birth/check` `{input}` | kiểm tra ngày sinh có tồn tại |
| GET | `/api/today` | năm âm lịch hiện tại… |
| GET | `/api/catalog` | danh mục 13 nhóm / 86 công cụ (`src/catalog.ts`) |
| GET | `/api/icon/<tên>.svg` | icon màu của danh mục (Fluent Emoji Flat, MIT) |
| POST | `/api/ai/chat` `{tool, key?, q?, withFamily?, messages, stream}` | cần đăng nhập; backend tự tính ngữ cảnh |
| * | `/api/admin/*` | chỉ quản trị viên |

Công cụ: mỗi nhóm có `src/tools/<nhóm>/api.ts` xuất `handlers` (mã → `{run, context}`), gộp ở `src/tools/index.ts`. Mini-app chỉ `import type` từ đây để có kiểu dữ liệu.

Danh mục công cụ khai báo ở `src/catalog.ts` — mini-app và trang quản trị đều đọc từ đây, không cần đồng bộ.
Đổi trường `icon` thì chạy `npm run gen-icons` để sinh lại `src/icons.gen.json` (chỉ chứa icon đang dùng; test sẽ báo nếu quên).

Request cùng domain với API (mini-app sau nginx) luôn được phép; danh sách **Origin được gọi API** chỉ áp dụng cho domain khác.
