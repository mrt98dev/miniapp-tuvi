# Tử Vi Mini

| Thư mục | Nội dung |
|---|---|
| [`backend/`](backend/README.md) | Node 22 + TypeScript — toàn bộ logic, danh mục công cụ, tài khoản, AI |
| [`app/`](app/README.md) | React + Vite — mini-app chỉ hiển thị dữ liệu từ backend |
| [`flutter_app/`](flutter_app/README.md) | Flutter (Android/iOS) độc lập — cùng tính năng, tự tính mọi thứ trên máy (engine Dart port từ backend), AI qua Firebase, có AdMob |

Chạy bằng Docker (khuyến nghị): xem **[DOCKER.md](DOCKER.md)**.

```bash
cp .env.example .env && docker compose up -d --build   # http://localhost:8080
```
