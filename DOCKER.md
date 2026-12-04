# Chạy Tử Vi Mini bằng Docker

Hệ thống gồm 2 container:

| Service | Image | Vai trò |
|---|---|---|
| `backend` | Node 22 (alpine) | Toàn bộ logic: lịch âm, lá số, bát tự, thần số học, xem ngày, Tarot, gieo quẻ, danh mục công cụ, tài khoản, gọi AI. Dữ liệu lưu ở volume `tuvi-data` (`/data`). Không mở cổng ra ngoài. |
| `web` | nginx (alpine) | Phục vụ mini-app đã build (chỉ hiển thị) và chuyển `/api/*` sang `backend:8787`. Mở cổng `8080`. |

```
Trình duyệt ──► web (nginx :80 → máy :8080) ──/api/*──► backend (:8787) ──► volume tuvi-data
                     └── file tĩnh mini-app
```

## Yêu cầu

- Docker 24+ có Docker Compose v2 (`docker compose version`).
- Lần build đầu cần mạng để tải image Node/nginx và gói npm.

## Chạy nhanh

Tại thư mục gốc dự án:

```bash
cp .env.example .env
```

```bash
docker compose up -d --build
```

Mở http://localhost:8080. Kiểm tra backend:

```bash
curl http://localhost:8080/api/health
```

Kết quả `{"ok":true,"configured":false}` — `configured: false` nghĩa là chưa nhập khóa AI (các công cụ tính toán vẫn chạy bình thường).

## Thiết lập lần đầu

1. **Tạo quản trị viên**: tài khoản đăng ký đầu tiên tự là quản trị viên. Hoặc đặt sẵn `ADMIN_ACCOUNTS=email@cua.ban` trong `.env` trước khi chạy.
2. **Kết nối AI**: đăng nhập bằng tài khoản quản trị → tab **Quản trị → Kết nối AI**, nhập URL (chuẩn OpenAI-compatible), API key, model. Cấu hình lưu trong volume, không cần khởi động lại.

## Biến môi trường (`.env` ở thư mục gốc)

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `WEB_PORT` | `8080` | Cổng mở trên máy chủ. |
| `ADMIN_ACCOUNTS` | trống | Email/SĐT tự được cấp quyền quản trị, cách nhau dấu phẩy. |
| `SESSION_DAYS` | `30` | Số ngày giữ phiên đăng nhập. |
| `HOST_VERIFY_URL` … `HOST_PHONE_FIELD` | trống | Đăng nhập bằng token của app chủ — xem mục dưới. |
| `VITE_API_BASE` | trống | Chỉ đặt khi backend ở domain riêng (xem dưới). Đổi biến này phải build lại: `docker compose up -d --build web`. |

Backend chạy với `TZ=Asia/Ho_Chi_Minh` và `TRUST_PROXY=1` (lấy IP thật từ nginx cho giới hạn tần suất đăng nhập).

## Đăng nhập từ app chủ (`?token=`)

App chủ mở mini-app bằng link `https://domain-mini-app/?token=<token của app chủ>` (cũng nhận `#/...?token=`). Khi mở:

1. Mini-app lấy token khỏi thanh địa chỉ và gửi `POST /api/auth/host {token}` cho backend.
2. Backend gọi `HOST_VERIFY_URL` của app chủ để xác thực. Lần đầu sẽ tạo tài khoản (mã `host:<id>`, không có mật khẩu), rồi cấp phiên của mini-app.
3. Nếu tài khoản **đã có hồ sơ** thì mở trang chủ, **chưa có** thì vào luồng chào mừng 4 bước (ngày sinh → giờ sinh → quan tâm → xác nhận). "Để sau" chỉ bỏ qua trong phiên đó.
4. Token sai hoặc hết hạn: báo lỗi và đăng xuất phiên cũ trên máy.

Cấu hình trong `.env`:

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `HOST_VERIFY_URL` | trống (tắt) | URL xác thực của app chủ. Có thể chứa `{token}`. |
| `HOST_VERIFY_METHOD` | `GET` | `GET`: gửi `Authorization: Bearer <token>`. `POST`: gửi thêm JSON `{"token": "..."}`. |
| `HOST_API_KEY` / `HOST_API_KEY_HEADER` | trống / `X-Api-Key` | Khóa riêng nếu app chủ yêu cầu. |
| `HOST_ID_FIELD` | `id` | Trường mã người dùng trong JSON trả về (tìm ở gốc, rồi `data`, `user`, `data.user`, `result`; hỗ trợ dạng `a.b`). |
| `HOST_NAME_FIELD` | `name` | Trường tên hiển thị. |
| `HOST_PHONE_FIELD` | `phone` | Trường số điện thoại (không bắt buộc). Số có trong `ADMIN_ACCOUNTS` sẽ được cấp quyền quản trị. |

App chủ trả HTTP 401/403/404 nghĩa là token không hợp lệ. Ví dụ phản hồi hợp lệ: `{"data": {"id": 123, "name": "Lan", "phone": "0901234567"}}`.

Sau khi sửa `.env`: `docker compose up -d backend`.

## Lệnh thường dùng

Xem log:

```bash
docker compose logs -f backend
```

Cập nhật sau khi sửa mã:

```bash
docker compose up -d --build
```

Dừng (giữ dữ liệu):

```bash
docker compose down
```

Cấp quyền quản trị cho tài khoản đã đăng ký (backend giữ dữ liệu trong bộ nhớ nên phải dừng trước):

```bash
docker compose stop backend
```

```bash
docker compose run --rm --no-deps backend node dist/make-admin.js email@cua.ban
```

```bash
docker compose start backend
```

Thêm `--remove` sau email/SĐT để bỏ quyền.

## Sao lưu & khôi phục dữ liệu

Dữ liệu (`db.json` – tài khoản, hồ sơ, công cụ gợi ý, lượt dùng, câu trả lời Tổng kết; `config.json` – cấu hình AI; `logs.jsonl` – nhật ký) nằm trong volume `<tên-thư-mục>_tuvi-data`.

Sao lưu ra `backup.tgz`:

```bash
docker compose run --rm --no-deps -u root -v "$PWD":/backup backend tar czf /backup/backup.tgz -C /data .
```

Khôi phục (dừng backend trước):

```bash
docker compose stop backend && docker compose run --rm --no-deps -v "$PWD":/backup backend tar xzf /backup/backup.tgz -C /data && docker compose start backend
```

Xóa toàn bộ dữ liệu (không hoàn tác được):

```bash
docker compose down -v
```

## Triển khai thật

- **HTTPS**: đặt reverse proxy (Caddy, Traefik, nginx của máy chủ, Cloudflare Tunnel…) trước cổng `WEB_PORT`. Proxy cần chuyển header `Host` và tắt buffer cho `/api/ai/chat` (trả lời AI dạng stream).
- **Cùng domain (khuyến nghị)**: giữ `VITE_API_BASE` trống — mini-app gọi `/api` cùng domain, không cần CORS.
- **Backend ở domain riêng**: đặt `VITE_API_BASE=https://api.example.com`, build lại `web`, mở cổng backend (thêm `ports: ["8787:8787"]` cho service `backend`) và thêm origin của mini-app vào **Quản trị → Kết nối AI → Origin được gọi API**.
- Kho dữ liệu là file JSON trong bộ nhớ — chỉ chạy **1 bản sao** backend.

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| `npm ci` lỗi khi build | Thường do mạng; chạy lại `docker compose build`. |
| Trang báo "Không kết nối được máy chủ" | `docker compose ps` xem `backend` có `healthy`; xem `docker compose logs backend`. |
| `web` không khởi động | Nó chờ `backend` healthy; sửa lỗi backend trước. |
| Cổng 8080 bị chiếm | Đổi `WEB_PORT` trong `.env`, chạy lại `docker compose up -d`. |
| Lỗi 403 "Nguồn gọi không được phép" | Mini-app ở domain khác backend: thêm origin trong trang quản trị (xem trên). |
