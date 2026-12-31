FROM node:22-alpine

WORKDIR /app/apps/api

COPY apps/api/package*.json ./
RUN npm ci

COPY apps/api ./
COPY packages /app/packages
RUN npx prisma generate --schema prisma/noduenest/schema.prisma && npx prisma generate --schema prisma/noduebot/schema.prisma
RUN npx tsc --noEmit
ENV NODE_ENV=production

EXPOSE 3001

CMD ["node", "-r", "ts-node/register", "src/index.ts"]
