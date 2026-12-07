# ---- build ----
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# ---- runtime ----
FROM node:24-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/package*.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
# La sesión de WhatsApp vive en un volumen montado en /app/auth_info
RUN mkdir -p /app/auth_info && chown node:node /app/auth_info
USER node
EXPOSE 3001
CMD ["node", "dist/index.js"]
