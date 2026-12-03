# Backend Tử Vi — build context: thư mục gốc dự án (xem docker-compose.yml)
FROM node:22-alpine AS build
WORKDIR /src/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci
# Chép từng phần cần thiết (không chép node_modules/dist/data của máy dev, kể cả khi thiếu .dockerignore).
COPY backend/tsconfig.json ./
COPY backend/scripts ./scripts
COPY backend/src ./src
RUN npm run build

# Bản chạy: chỉ cần Node + 2 file đã gói (backend không có dependency lúc chạy)
FROM node:22-alpine
ENV NODE_ENV=production \
    PORT=8787 \
    DATA_DIR=/data \
    TZ=Asia/Ho_Chi_Minh
WORKDIR /app
COPY --from=build /src/backend/dist ./dist
RUN mkdir -p /data && chown node:node /data
USER node
VOLUME ["/data"]
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT}/api/health >/dev/null || exit 1
CMD ["node", "dist/server.js"]
