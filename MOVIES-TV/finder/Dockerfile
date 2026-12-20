# The movie finder of the MOVIES-TV templates (see README.md). Build with the TEMPLATES folder as the context:
#   docker build -f MOVIES-TV/finder/Dockerfile -t movie-finder .
#   docker run -d -p 8791:8791 -e FINDER_KEY=<long random> movie-finder
FROM node:22-alpine

WORKDIR /app
COPY kit/movie-providers.ts ./movie-providers.ts
COPY MOVIES-TV/finder/server.mjs ./server.mjs

# kit/movie-providers.ts is TypeScript and imports nothing: esbuild bundles it into providers.mjs (no node_modules needed).
RUN npx --yes esbuild@0.25.0 ./movie-providers.ts --bundle --format=esm --platform=node --outfile=providers.mjs \
    && rm -f ./movie-providers.ts

ENV PORT=8791
EXPOSE 8791
# The key is not baked in the image: give FINDER_KEY at run time (Railway variable / docker run -e).
# One replica is enough (an in-memory cache); several are safe too.
CMD ["node", "server.mjs"]
