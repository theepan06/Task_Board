# --- Build stage ---
FROM node:20-alpine AS build
WORKDIR /app

# Install dependencies with cache awareness
COPY package*.json ./
RUN npm ci

# Copy application code and build
COPY . .
RUN npm run build -- --configuration production

# --- Production Run stage ---
FROM nginx:1.27-alpine
WORKDIR /usr/share/nginx/html

# Install curl for healthcheck
RUN apk add --no-cache curl

# Clean default Nginx assets
RUN rm -rf ./*

# Copy built browser bundle and custom Nginx config
COPY --from=build /app/dist/kanban-frontend/browser .
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

# Healthcheck for orchestration
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost/index.html || exit 1

CMD ["nginx", "-g", "daemon off;"]
