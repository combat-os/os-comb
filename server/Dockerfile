FROM node:22-alpine AS base
WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY ./prisma/schema.prisma ./prisma/schema.prisma
COPY ./prisma/seed.js ./prisma/seed.js
RUN npx prisma generate
COPY src ./src
COPY scripts ./scripts
COPY start.sh ./start.sh
COPY .env.example ./.env.example

RUN mkdir -p /app/backups && chmod +x /app/start.sh /app/scripts/backup-db.sh

EXPOSE 4000
CMD ["/app/start.sh"]
