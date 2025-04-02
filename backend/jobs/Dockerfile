FROM node:20 AS build-env
WORKDIR /app
RUN npm install -g pnpm
COPY package.json tsconfig.json ./
RUN pnpm install --prod
COPY src ./src
RUN npx tsc

FROM gcr.io/distroless/nodejs20-debian12
WORKDIR /app
COPY --from=build-env /app/dist ./dist
COPY --from=build-env /app/node_modules ./node_modules
CMD ["dist/index.js"]
