FROM node:20 AS build-env
WORKDIR /workspace
RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml tsconfig.json pnpm-workspace.yaml ./
COPY backend/jobs/ backend/jobs/.
COPY shared/ shared/.

RUN pnpm install
RUN pnpm run -r build
RUN pnpm deploy --legacy --filter="./backend/jobs" /tmp

FROM gcr.io/distroless/nodejs20-debian12
WORKDIR /app
COPY --from=build-env /tmp/dist ./dist
COPY --from=build-env /tmp/node_modules ./node_modules
CMD ["dist/index.js"]
