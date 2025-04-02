FROM node:20 AS build-env
WORKDIR /workspace
RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml tsconfig.json pnpm-workspace.yaml ./
COPY backend/jobs/ backend/jobs/.
COPY shared/ shared/.

RUN pnpm install
RUN pnpm run -r build
RUN pnpm deploy --legacy --filter="./backend/jobs" /tmp
RUN echo $(ls -1 /tmp)
RUN echo $(ls -1 /tmp/dist)
RUN echo $(ls -1 /tmp/node_modules)
RUN echo $(ls -1 /tmp/node_modules/shared/)
RUN echo $(ls -1 /tmp/node_modules/shared/dist/)

FROM node:20-slim
WORKDIR /app
COPY --from=build-env /tmp/dist ./dist
COPY --from=build-env /tmp/node_modules ./node_modules
RUN echo $(ls -1 /app)
RUN echo $(ls -1 /app/node_modules/shared/dist/)
RUN echo $(ls -1 /app/dist)
CMD ["dist/index.js"]
