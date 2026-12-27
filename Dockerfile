FROM node:24-slim
ENV NODE_ENV=production HOST=0.0.0.0
WORKDIR /app
COPY package.json package-lock.json ./
COPY vendor vendor
RUN npm ci --omit=dev
COPY server.ts ./
COPY lib lib
COPY public public
USER node
EXPOSE 4195
CMD ["node", "server.ts"]
