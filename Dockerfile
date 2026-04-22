# Stage 1: Build
FROM node:18-alpine AS builder

WORKDIR /app

# Copy dependency manifests first for better layer caching.
# No package-lock.json exists, so only package.json is copied.
COPY package.json ./

RUN npm install

# Copy the rest of the source code and build the Vite app
COPY . .

RUN npm run build

# Stage 2: Production
FROM node:18-alpine

WORKDIR /app

# Copy built assets and the node_modules needed to run vite preview
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/vite.config.ts ./vite.config.ts

ENV PORT=8080
EXPOSE 8080

# vite preview serves the production build; --host binds to all interfaces
# so Railway's proxy can reach the container
CMD ["sh", "-c", "npx vite preview --host 0.0.0.0 --port ${PORT:-8080}"]
