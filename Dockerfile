FROM node:20-alpine

WORKDIR /app

COPY backend/package*.json ./backend/
COPY frontend/package*.json ./frontend/

RUN cd backend && npm ci --omit=dev
RUN cd frontend && npm ci

COPY backend ./backend
COPY frontend ./frontend

RUN cd frontend && npm run build

ENV NODE_ENV=production

EXPOSE 5000

WORKDIR /app/backend

CMD ["npm", "start"]
