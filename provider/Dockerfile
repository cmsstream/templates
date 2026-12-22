# The unified provider service of the websites (movies, series, anime). Build with the TEMPLATES folder as the context:
#   docker build -f provider/Dockerfile -t cms-provider .
#   docker run -d -p 8792:8792 -e PROVIDER_KEY=<long random> -e KITSUNE_URL=http://kitsune:3000 cms-provider
FROM node:22-alpine

WORKDIR /app
COPY kit/movie-providers.ts ./movie-providers.ts
COPY provider/ ./provider/

# kit/movie-providers.ts is TypeScript and imports nothing: esbuild bundles it into provider/providers.mjs (no node_modules needed).
RUN npx --yes esbuild@0.25.0 ./movie-providers.ts --bundle --format=esm --platform=node --outfile=./provider/providers.mjs \
    && rm -f ./movie-providers.ts

ENV PORT=8792
EXPOSE 8792
# The key is not baked in the image: give PROVIDER_KEY at run time (VPS env / docker run -e).
CMD ["node", "provider/server.mjs"]
