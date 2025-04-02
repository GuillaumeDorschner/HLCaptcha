FROM node:20 AS build-env
WORKDIR /app
COPY package.json tsconfig.json ./
RUN npm ci --omit=dev
COPY src ./src
RUN npx tsc

FROM gcr.io/distroless/nodejs20-debian12
WORKDIR /app
COPY --from=build-env /app/dist ./dist
COPY --from=build-env /app/node_modules ./node_modules
COPY --from=build-env /app/package.json ./package.json
CMD ["dist/index.js"]