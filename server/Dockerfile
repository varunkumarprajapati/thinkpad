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
# TemplateService reads EJS templates from src/modules/email/templates relative to process.cwd()
COPY --from=builder /app/src/modules/email/templates ./src/modules/email/templates

USER node

EXPOSE 8080

CMD ["node", "dist/index.js"]
