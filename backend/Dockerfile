FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json ./

RUN --mount=type=secret,id=npm-token \
    if [ -f /run/secrets/npm-token ]; then \
      npm config set registry https://artifactory.eng.sentinelone.tech/artifactory/api/npm/npm-all/ && \
      npm config set //artifactory.eng.sentinelone.tech/artifactory/api/npm/npm-all/:_authToken=$(cat /run/secrets/npm-token); \
    fi && \
    npm install

COPY . .

RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./

EXPOSE 3001

CMD ["node", "dist/index.js"]
