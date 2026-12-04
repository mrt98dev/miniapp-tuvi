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
| POST | `/api/auth/host` `{token}` | đăng nhập bằng token app chủ (`HOST_VERIFY_URL`) → `{token, user, needOnboard}` |
| POST | `/api/auth/logout` | |
| GET / PATCH | `/api/auth/me` | đổi tên, đổi mật khẩu `{oldPassword, newPassword}` |
| GET / PUT | `/api/me/profiles` | hồ sơ bản thân + người thân |
| GET / PUT | `/api/me/chat` | cuộc hỏi đang mở ở trang Hỏi AI |
| GET | `/api/onboard/options` | chủ đề quan tâm, tình trạng cho luồng chào mừng |
| POST | `/api/onboard/preview` `{input}` | thẻ "Hồ sơ của bạn": tuổi, mệnh, số chủ đạo, cung phi |
| POST | `/api/me/onboard` `{profile, topics, relationship, hasChildren, consent}` | hoàn tất chào mừng: lưu hồ sơ "Bản thân" (đặt làm hồ sơ đang chọn) + sở thích (đưa vào ngữ cảnh Hỏi AI) |
| GET | `/api/me/home` | công cụ gợi ý trang chủ `{tools, custom, today}`; mặc định = dùng nhiều nhất tháng này, bù bằng `homeDefault` |
| PUT | `/api/me/home-tools` `{tools}` | lưu danh sách tự chọn (tối đa 8); `tools: null` = về mặc định |
| POST | `/api/me/usage` `{tool}` | ghi một lượt mở công cụ (mini-app gửi khi vào trang công cụ) |
| PUT | `/api/me/feedback` `{date, answer}` | "vận hôm nay có đúng không": `dung` / `mot-phan` / `chua` / `null`; chỉ hôm nay và 7 ngày trước |
| GET | `/api/me/tong-ket?m=YYYY-MM` | Tổng kết tháng theo hồ sơ đang chọn (`src/tongket.ts`): lịch điểm, thống kê, nhận xét khi đủ 7 câu trả lời, công cụ đã dùng, ngày đáng chú ý tháng sau |
| POST | `/api/tool/<key>` `{q, extra?}` | chạy công cụ với query của trang → `{data}` |
| POST | `/api/birth/check` `{input}` | kiểm tra ngày sinh có tồn tại |
| GET | `/api/today` | năm âm lịch hiện tại… |
| GET | `/api/catalog` | danh mục 10 nhóm / 55 công cụ hiển thị, kèm công cụ con đã gộp (`hidden`) (`src/catalog.ts`) + `homeDefault` (gợi ý mặc định khi chưa đăng nhập) |
| GET | `/api/icon/<tên>.svg` | icon màu của danh mục (Fluent Emoji Flat, MIT) |
| POST | `/api/ai/chat` `{tool, key?, q?, withFamily?, messages, stream}` | cần đăng nhập; backend tự tính ngữ cảnh |
| * | `/api/admin/*` | chỉ quản trị viên |

Công cụ: mỗi nhóm có `src/tools/<nhóm>/api.ts` xuất `handlers` (mã → `{run, context}`), gộp ở `src/tools/index.ts`. Mini-app chỉ `import type` từ đây để có kiểu dữ liệu.

Danh mục công cụ khai báo ở `src/catalog.ts` — mini-app và trang quản trị đều đọc từ đây, không cần đồng bộ.
Đổi trường `icon` thì chạy `npm run gen-icons` để sinh lại `src/icons.gen.json` (chỉ chứa icon đang dùng; test sẽ báo nếu quên).

Request cùng domain với API (mini-app sau nginx) luôn được phép; danh sách **Origin được gọi API** chỉ áp dụng cho domain khác.
