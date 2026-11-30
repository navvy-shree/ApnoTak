# Frontend: build the React app, then serve it with nginx.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Build-time settings (Vite bakes them into the bundle). All have safe defaults.
ARG VITE_STT_ENGINE=wispr
ARG VITE_USE_MOCK=true
# Empty = same origin; nginx forwards /api to the backend container.
ARG VITE_API_URL=
ENV VITE_STT_ENGINE=$VITE_STT_ENGINE \
    VITE_USE_MOCK=$VITE_USE_MOCK \
    VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
