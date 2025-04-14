FROM node:20 AS build-env
WORKDIR /workspace
RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml tsconfig.json pnpm-workspace.yaml ./
COPY backend/jobs/ backend/jobs/.
COPY shared/ shared/.

RUN pnpm install
RUN pnpm run -r build
RUN pnpm deploy --legacy --filter="./backend/jobs" /tmp

CMD [ "pnpm", "--filter=./backend/jobs", "run", "dev" ]