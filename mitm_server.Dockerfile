FROM node:20 AS build-env
WORKDIR /workspace
RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml tsconfig.json pnpm-workspace.yaml ./
COPY backend/mitm_server/ backend/mitm_server/.
COPY shared/ shared/.

RUN pnpm install
RUN pnpm run -r build
RUN pnpm deploy --legacy --filter="./backend/mitm_server" /tmp

FROM gcr.io/distroless/nodejs20-debian12
WORKDIR /app
COPY --from=build-env /workspace/backend/mitm_server/healthcheck.js ./healthcheck.js
COPY --from=build-env /tmp/dist ./dist
COPY --from=build-env /tmp/node_modules ./node_modules
CMD ["dist/index.js"]
