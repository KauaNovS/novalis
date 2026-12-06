# ============================================
# BUILD STAGE
# ============================================
FROM node:22-alpine AS builder

WORKDIR /app

# Install build dependencies
RUN apk add --no-cache python3 make g++

# Copy package files
COPY backend/package*.json ./backend/
COPY backend/tsconfig.json ./backend/
COPY prisma ./prisma

# Install dependencies
RUN npm ci --prefix backend

# Copy source
COPY backend/src ./backend/src

# Build
RUN npm run build --prefix backend

# ============================================
# RUNTIME STAGE
# ============================================
FROM node:20-alpine

WORKDIR /app/backend

# Install runtime dependencies
RUN apk add --no-cache curl tini

# Copy package files
COPY backend/package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

# Copy prisma schema
COPY --from=builder /app/backend/generated ./generated

# Copy built app from builder
COPY --from=builder /app/backend/dist ./dist

# Create non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
USER nodejs

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:5000/health || exit 1

# Entrypoint
ENTRYPOINT ["/sbin/tini", "--"]

# Start app
CMD ["node", "dist/index.js"]

# Metadata
LABEL org.opencontainers.image.title="Novalis Backend"
LABEL org.opencontainers.image.description="Backend API para Novalis - Sistema de Inteligência Imobiliária"
LABEL org.opencontainers.image.version="1.0.0"
LABEL org.opencontainers.image.authors="Kauã Santos Novaes"
