FROM node:20 AS build-env
WORKDIR /workspace
RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml tsconfig.json pnpm-workspace.yaml ./
COPY backend/jobs/ backend/jobs/.
COPY shared/ shared/.

RUN echo $(ls -1 /workspace)
RUN echo $(ls -1 /workspace/shared)
RUN echo $(ls -1 /workspace/backend/jobs)
RUN pnpm install
RUN cd  backend/jobs && npx tsc

FROM gcr.io/distroless/nodejs20-debian12
WORKDIR /app
COPY --from=build-env /workspace/backend/jobs/dist ./dist
COPY --from=build-env /workspace/backend/jobs/node_modules ./node_modules
CMD ["dist/index.js"]
