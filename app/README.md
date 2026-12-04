# Tử Vi Mini — giao diện

Mini app xem bói gồm **55 công cụ trong 10 nhóm** (bố cục theo trang Công cụ của app boingay.com).
React + TypeScript + Vite, giao diện mobile-first, có thể đóng gói thành Zalo Mini App / WebView.

**Mini-app chỉ hiển thị.** Mọi phép tính (lịch âm, lá số, bát tự, thần số học, xem ngày, Tarot, gieo quẻ…),
danh mục công cụ, tài khoản và AI đều nằm ở [`../backend`](../backend/README.md). Client gọi:

- `GET /api/catalog` — danh mục nhóm/công cụ (tải trước khi hiển thị ứng dụng),
- `POST /api/tool/<key>` — kết quả từng công cụ,
- `/api/auth/*`, `/api/me/*`, `/api/ai/chat`, `/api/admin/*`.

Test `src/__tests__/no-client-logic.test.ts` bảo đảm client chỉ `import type` từ backend (alias `@be`
chỉ có trong TypeScript, Vite không có — lỡ import logic thì build lỗi).

## Chạy khi phát triển

Cần backend chạy ở `http://localhost:8787` (xem `../backend/README.md`). Vite chuyển `/api` sang đó.

```bash
npm install
npm run dev      # http://localhost:5173
npm test
npm run build
```

Chạy cả hệ thống bằng Docker: xem [`../DOCKER.md`](../DOCKER.md).

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `src/lib/api.ts` | Gọi API (`VITE_API_BASE` nếu backend ở domain khác) |
| `src/lib/useTool.ts` | Hook lấy kết quả công cụ từ backend |
| `src/tools/registry.ts` | Bản danh mục tải từ `GET /api/catalog` (dữ liệu gốc: `backend/src/catalog.ts`) |
| `src/tools/index.tsx` | Ánh xạ id công cụ → component hiển thị (tải lười) |
| `src/tools/<nhóm>/` | Component hiển thị kết quả từng công cụ |
| `src/components/` | Trang chủ (vận 7 ngày, công cụ gợi ý sửa được, câu hỏi buổi tối), Tổng kết tháng, danh mục, form, khung công cụ, lá số 12 cung, Hỏi AI, Quản trị |

Icon công cụ/nhóm: trường `icon` trong danh mục là tên icon màu [Fluent Emoji Flat](https://icon-sets.iconify.design/fluent-emoji-flat/)
(vd. `compass`). Backend phục vụ ảnh ở `GET /api/icon/<tên>.svg`, mini-app hiển thị qua `src/components/ToolIcon.tsx`.
Icon giao diện (tabbar, nút quay lại, mũi tên) dùng `lucide-react`.

Thêm công cụ mới: viết handler ở `backend/src/tools/<nhóm>/api.ts`, khai báo trong `backend/src/catalog.ts`
(`ready: true`, `icon` là tên Fluent Emoji Flat, rồi chạy `npm run gen-icons` trong `backend/`), rồi tạo component trong `src/tools/<nhóm>/` và đăng ký trong `src/tools/index.tsx`.
