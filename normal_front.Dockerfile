FROM node:18-alpine
WORKDIR /workspace
RUN npm install -g pnpm
COPY package.json pnpm-lock.yaml tsconfig.json pnpm-workspace.yaml ./
COPY frontend/ frontend/.
COPY shared/ shared/.

RUN echo $(ls)
RUN pnpm install
RUN cd frontend && pnpm install

CMD ["pnpm", "--filter=./frontend", "run", "dev"]