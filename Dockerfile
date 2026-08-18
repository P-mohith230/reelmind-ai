# ==============================================================================
# Google ReelMind — Multi-Stage Production Dockerfile (Google Cloud Run Ready)
# ==============================================================================

# Stage 1: Build Angular Client
FROM node:22-alpine AS client-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build --configuration=production

# Stage 2: Build Server TypeScript
FROM node:22-alpine AS server-builder
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci
COPY server/ ./
RUN npm run build

# Stage 3: Production Runtime (Slim Alpine Image)
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

# Install production dependencies only
COPY server/package*.json ./server/
WORKDIR /app/server
RUN npm ci --only=production && npm cache clean --force

# Copy built server from Stage 2
COPY --from=server-builder /app/server/dist ./dist

# Copy built client SPA from Stage 1 into server's static directory
COPY --from=client-builder /app/client/dist/client/browser ./client/dist/client/browser

# Google Cloud Run default port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:8080/api/health || exit 1

# Start the Express server
CMD ["node", "dist/server.js"]
