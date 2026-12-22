# The provider service of the websites: movie_finder, anime_finder, hentai_finder and manga_finder in ONE container.
# Build with the TEMPLATES folder as the context:
#   docker build -f provider/Dockerfile -t cms-provider .
#   docker run -d -p 8792:8792 -e PROVIDER_KEY=<long random> -e MANGA_MEDIA_KEY=<long random> -v provider-data:/data cms-provider
FROM node:22-bookworm-slim

ENV NODE_ENV=production \
    PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

WORKDIR /app

# The npm dependencies: wreq-js (Chrome TLS of the anime sources and of the manga pictures), playwright + Chromium
# (the clearance cookie of the manga API). Installed before the code: the layer stays when only the modules change.
COPY provider/package.json ./package.json
RUN npm install --omit=dev && npx playwright install --with-deps chromium

COPY provider/ ./provider/

# movie_finder/providers.ts is TypeScript and imports nothing: esbuild bundles it into providers.mjs.
RUN npx --yes esbuild@0.25.0 ./provider/movie_finder/providers.ts --bundle --format=esm --platform=node --outfile=./provider/movie_finder/providers.mjs

ENV PORT=8792 \
    CACHE_DIR=/data/cache
EXPOSE 8792
VOLUME /data
# The keys are not baked in the image: give PROVIDER_KEY and MANGA_MEDIA_KEY at run time (compose env_file).
CMD ["node", "provider/server.mjs"]
