FROM node:18-alpine

WORKDIR /app
COPY frontend/package*.json ./
RUN echo $(ls)
RUN npm install
COPY frontend/. .
RUN echo $(ls)

CMD ["npm", "start"]