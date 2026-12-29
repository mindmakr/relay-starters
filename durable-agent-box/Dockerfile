FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY dist ./dist
VOLUME ["/data/runs"]
ENV RELAY_RUNS_DIR=/data/runs
CMD ["node", "dist/index.js"]
