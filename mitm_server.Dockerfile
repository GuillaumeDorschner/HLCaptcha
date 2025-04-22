# TODO: optimize the build for runner
FROM node:20 AS build-env
WORKDIR /workspace
RUN npm install -g pnpm

COPY . .
RUN pnpm install
RUN pnpm run -r build

RUN pnpm config set loglevel warn \
 && pnpm deploy --legacy --prod --filter="./backend/mitm_server" /tmp

FROM gcr.io/distroless/nodejs20-debian12
WORKDIR /app
COPY --from=build-env /tmp/dist ./dist
COPY --from=build-env /workspace/backend/mitm_server/healthcheck.js ./healthcheck.js
COPY --from=build-env /tmp/node_modules ./node_modules
CMD ["dist/index.js"]
