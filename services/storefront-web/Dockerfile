FROM node:20-alpine

ENV PORT=8080
ENV APP_VERSION=1.0.0
ENV ORDERS_API_URL=http://orders-api:8000

WORKDIR /app

COPY package.json .
COPY server.js .
COPY public ./public

EXPOSE 8080

CMD ["node", "server.js"]

