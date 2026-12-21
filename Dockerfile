FROM node:24-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund --ignore-scripts
COPY dist/ dist/
COPY src/model.js src/model.js
COPY server.mjs ./
ENV HOST=0.0.0.0 PORT=4173
EXPOSE 4173
USER node
CMD ["node", "server.mjs"]