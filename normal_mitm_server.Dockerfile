FROM node:20 AS build-env
WORKDIR /workspace
RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml tsconfig.json pnpm-workspace.yaml ./
COPY backend/mitm_server/ backend/mitm_server/.
COPY shared/ shared/.

RUN pnpm install
RUN pnpm run -r build
RUN pnpm deploy --legacy --filter="./backend/mitm_server" /tmp

CMD [ "pnpm", "--filter=./backend/mitm_server", "run", "dev" ]