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

ARG VITE_API_URL=""
ENV VITE_API_URL=${VITE_API_URL}

RUN npm run build

FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint-wrapper.sh

RUN chmod +x /usr/local/bin/docker-entrypoint-wrapper.sh

EXPOSE 80

ENTRYPOINT ["/usr/local/bin/docker-entrypoint-wrapper.sh"]
CMD ["nginx", "-g", "daemon off;"]
