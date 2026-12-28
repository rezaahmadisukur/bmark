FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

# Install dependencies first for better layer caching
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY packages/ ./packages/
RUN pnpm install

# Build the application
COPY . .
RUN pnpm build --filter=@bmark/api

# Production image
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nestjs
USER nestjs

# Copy necessary artifacts
COPY --from=base --chown=nestjs:nodejs /app/apps/api/dist ./dist
COPY --from=base --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=base --chown=nestjs:nodejs /app/packages ./packages
COPY --from=base --chown=nestjs:nodejs /app/package.json ./

EXPOSE 4000
CMD ["node", "dist/main.js"]
