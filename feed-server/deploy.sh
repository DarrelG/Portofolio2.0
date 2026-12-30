#!/usr/bin/env bash
# Ships feed-server/ to the home server and (re)starts it.
#   ./deploy.sh            # uses the "yescake-server" entry in ~/.ssh/config
#   HOST=other ./deploy.sh
set -euo pipefail
HOST="${HOST:-yescake-server}"
DIR="portfolio-feed"
cd "$(dirname "$0")"

echo "==> copying code to $HOST:~/$DIR"
tar --exclude=node_modules --exclude=.env -czf - Dockerfile .dockerignore docker-compose.yml env.example package.json package-lock.json src |
  ssh "$HOST" "mkdir -p ~/$DIR && tar -xzf - -C ~/$DIR"

ssh "$HOST" "DIR=$DIR bash -s" <<'REMOTE'
set -euo pipefail
cd ~/"$DIR"
if [ ! -f .env ]; then
  echo "==> first run: creating .env with a random database password"
  umask 077
  sed "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$(head -c 32 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 40)|" env.example > .env
fi
chmod 600 .env

echo "==> building and starting database + api"
docker compose build --pull api
docker compose up -d db api

if grep -qE '^TUNNEL_TOKEN=.+' .env; then
  echo "==> starting tunnel"
  docker compose up -d tunnel
else
  echo "==> no TUNNEL_TOKEN in ~/$DIR/.env yet: tunnel not started"
fi

echo "==> waiting for the api"
for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:8787/health >/dev/null 2>&1; then echo "api is healthy"; break; fi
  sleep 2
  [ "$i" = 30 ] && { echo "api did not become healthy"; docker compose logs --tail 40 api; exit 1; }
done
docker compose ps
REMOTE
