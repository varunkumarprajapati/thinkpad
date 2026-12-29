# Build stage
FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Production stage
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
# TemplateService reads EJS templates from dist/modules/email/templates relative to itself
COPY --from=builder /app/src/modules/email/templates ./dist/modules/email/templates

CMD ["node", "dist/index.js"]
