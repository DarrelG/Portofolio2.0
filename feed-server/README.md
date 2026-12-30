# Feed server

API and database behind the **Feed** page (`src/app/Feed`). It runs on the home server
(`yescake-server` in `~/.ssh/config`) in its own Docker stack in `~/portfolio-feed`, separate from
Yescake: its own Postgres, volumes, network and Cloudflare tunnel.

```
visitor ──https──> portfolio-feed.darrelg.workers.dev   (Worker, worker/; free, no domain needed)
                     └─ Workers VPC service "api:8787" ──tunnel──> feed-tunnel ──> feed-api :8787 ──> feed-db (Postgres 17)
                                                                                     └── uploads volume (pictures, .webp)
```

The Worker is deployed with `cd worker && npx wrangler deploy`. The tunnel has no public
hostname: the only way in is the Worker, which always sets `x-feed-client-ip` to the visitor's address.

- **Sign-in:** GitHub or Google (OAuth with PKCE). The site gets a session token in the URL
  fragment and sends it as `Authorization: Bearer`. The API stores only a SHA-256 hash of each token.
  Tokens are only handed to pages on sites listed in `ALLOWED_ORIGINS`.
- **Posts:** up to 500 characters and 4 pictures (each 5 MB at most). Pictures are re-encoded to WebP,
  with metadata such as GPS location removed.
- **Limits:** one post per 15 seconds and 30 per hour for each user, 60 per hour for each IP, and 120 likes per minute.
- **Moderation:** people listed in `ADMIN_USERS` can delete any post and ban users. A ban hides
  the user's posts and signs them out.

## Deploy

```bash
./deploy.sh        # copies the code, builds, (re)starts; creates .env on the first run
```

Settings and secrets are in `~/portfolio-feed/.env` on the server (see `env.example`). After
editing it, run `./deploy.sh` again (or `docker compose up -d` on the server).

## Endpoints

| Method | Path | |
| --- | --- | --- |
| GET | `/health` | database reachable |
| GET | `/auth/providers` | which sign-in options are configured |
| GET | `/auth/{github,google}/start?return_to=` | begin sign-in |
| GET | `/auth/me` · POST `/auth/logout` | current user · sign out |
| GET | `/posts?before=&user=` | feed, newest first |
| GET | `/posts/:id` | post, its parent, its replies |
| POST | `/posts` | multipart: `body`, `parent_id?`, `images` |
| DELETE | `/posts/:id` | author or admin |
| POST/DELETE | `/posts/:id/like` | like / unlike |
| POST | `/admin/users/:id/ban` | admin only |
| GET | `/media/:file` | pictures |

## Handy commands (on the server)

```bash
cd ~/portfolio-feed
docker compose logs -f api                          # watch the API
docker exec -it feed-db psql -U feed -d feed        # SQL shell
docker exec feed-db pg_dump -U feed feed > feed-$(date +%F).sql   # backup
```
