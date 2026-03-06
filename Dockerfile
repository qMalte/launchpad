# Stage 1: Build Frontend
FROM node:20-alpine AS frontend-build
WORKDIR /app
COPY package*.json tsconfig.base.json ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/sdk/package.json ./packages/sdk/
COPY packages/frontend/package.json ./packages/frontend/
COPY packages/backend/package.json ./packages/backend/
RUN npm ci
COPY . .
RUN npm run build:shared && npm run build:sdk && npm run build:frontend

# Stage 2: Build Backend
FROM node:20-alpine AS backend-build
WORKDIR /app
COPY package*.json tsconfig.base.json ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/backend/package.json ./packages/backend/
RUN npm ci
COPY packages/shared ./packages/shared
COPY packages/backend ./packages/backend
RUN npm run build:shared && npm run build:backend

# Stage 3: Production Dependencies
FROM node:20-alpine AS prod-deps
WORKDIR /app
COPY package*.json ./
COPY packages/shared/package.json ./packages/shared/
COPY packages/backend/package.json ./packages/backend/
RUN npm ci --omit=dev

# Stage 4: Production
FROM node:20-alpine AS production
WORKDIR /app

# Copy production dependencies
COPY --from=prod-deps /app/node_modules ./node_modules

# Copy backend build
COPY --from=backend-build /app/packages/backend/dist ./packages/backend/dist
COPY --from=backend-build /app/packages/shared/dist ./packages/shared/dist
COPY --from=backend-build /app/packages/backend/package.json ./packages/backend/
COPY --from=backend-build /app/packages/shared/package.json ./packages/shared/

# Copy frontend build
COPY --from=frontend-build /app/packages/frontend/dist/frontend/browser ./public

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "packages/backend/dist/index.js"]
