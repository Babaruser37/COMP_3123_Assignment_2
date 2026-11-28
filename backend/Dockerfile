FROM node:24-bookworm-slim

WORKDIR /app
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --chown=node:node . .
RUN mkdir -p /app/uploads /app/logs && chown -R node:node /app/uploads /app/logs

USER node
EXPOSE 3000
CMD ["node", "server.js"]
