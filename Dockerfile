# ANJORA INDIA website: production image.
#   docker build -t anjora-web --build-arg PUBLIC_GA_MEASUREMENT_ID=G-XXXX .
#   docker run -p 4321:4321 --env-file .env anjora-web
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# PUBLIC_* values are baked into the pages at build time.
ARG PUBLIC_GA_MEASUREMENT_ID=""
ARG PUBLIC_META_PIXEL_ID=""
ARG PUBLIC_GSC_VERIFICATION=""
ARG PUBLIC_TURNSTILE_SITE_KEY=""
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/server.mjs ./
USER node
EXPOSE 4321
CMD ["node", "server.mjs"]
