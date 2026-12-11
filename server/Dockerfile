FROM node:20-alpine

WORKDIR /app

# Install OpenSSL for Prisma on Alpine
RUN apk add --no-cache openssl

COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci --omit=dev
RUN npx prisma generate

COPY src ./src/

RUN mkdir -p uploads

EXPOSE 5000

CMD ["node", "src/server.js"]
