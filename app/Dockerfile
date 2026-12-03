# Mini-app (giao diện) — build context: thư mục gốc dự án (xem docker-compose.yml).
# Cần cả backend/src vì app import KIỂU dữ liệu từ backend khi kiểm tra TypeScript.
FROM node:22-alpine AS build
WORKDIR /src/app
COPY app/package.json app/package-lock.json ./
RUN npm ci
COPY backend/src /src/backend/src
# Chép từng phần cần thiết (không chép node_modules/dist của máy dev, kể cả khi thiếu .dockerignore).
COPY app/index.html app/vite.config.ts app/tsconfig.json app/tsconfig.app.json app/tsconfig.node.json ./
COPY app/public ./public
COPY app/src ./src
# Để trống = gọi API cùng domain (/api do nginx chuyển sang backend).
ARG VITE_API_BASE=
ENV VITE_API_BASE=${VITE_API_BASE}
RUN npm run build

FROM nginx:1.27-alpine
COPY app/nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /src/app/dist /usr/share/nginx/html
ENV BACKEND_URL=http://backend:8787
EXPOSE 80
