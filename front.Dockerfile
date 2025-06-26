FROM node:18-alpine
WORKDIR /workspace

ARG DOMAIN
ARG MITM_WS_PORT

ENV NEXT_PUBLIC_DOMAIN=${DOMAIN}
ENV NEXT_PUBLIC_MITM_WS_PORT=${MITM_WS_PORT}
ENV NEXT_PUBLIC_ENV=${ENV}

RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml tsconfig.json pnpm-workspace.yaml ./
COPY frontend/ frontend/.
COPY shared/ shared/.

RUN pnpm install
RUN cd frontend && pnpm install

CMD ["pnpm", "--filter=./frontend", "run", "dev"]