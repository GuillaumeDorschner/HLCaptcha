FROM node:20 AS build-env
WORKDIR /workspace
RUN npm install -g pnpm

# copy
COPY ../../. .
RUN echo $(ls -1 /workspace)
RUN pnpm install --prod
COPY src ./src
RUN npx tsc

FROM gcr.io/distroless/nodejs20-debian12
WORKDIR /app
COPY --from=build-env /workspace/backend/jobs/dist ./dist
COPY --from=build-env /workspace/backend/jobs/node_modules ./node_modules
CMD ["dist/index.js"]
