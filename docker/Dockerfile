FROM node:20-alpine AS base

RUN apk add --no-cache libc6-compat

WORKDIR /app

COPY package.json package-lock.json* ./
COPY shared/package.json ./shared/
COPY server/package.json ./server/
COPY client/package.json ./client/

RUN npm install --legacy-peer-deps

COPY . .

RUN cd shared && npm run build

RUN cd client && npm run build

EXPOSE 3000 3001

CMD ["npm", "run", "start"]