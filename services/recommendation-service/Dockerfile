FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && addgroup -S appgroup && adduser -S appuser -G appgroup
COPY src ./src
USER appuser
EXPOSE 3006
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:3006/health || exit 1
CMD ["node", "src/index.js"]
