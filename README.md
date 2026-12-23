# Personality auction

A live party game. The host puts personalities up for auction, and players bid from their phones for the spouse they could actually live with.

1. The host opens the site, picks how many of the 200 personalities to use, and gets a QR code and a 6-digit game code.
2. Players scan or type the code, pick a name and an identity, and receive their coins.
3. New players see a short "How to play" guide that uses the host's real settings. The host can also show it on the big screen.
4. Personalities come up one after another. Players bid, and can gift coins to each other.
5. Players can chat with everyone or privately with one player, and change their name or identity at any time. The host can remove public messages, mute a player, or limit or turn off chat.
6. Winners can share or save a picture of each card they won.
7. The results show who went home with whom. The host can start another round with the same players and code. Personalities that already came up are gone until a new game code is made.

## Running it on Vercel

The game needs one small database: **Upstash for Redis**, added from the project's **Storage** tab on Vercel. Connect it to the project, then redeploy. The app finds the settings by itself (`KV_REST_API_URL` and `KV_REST_API_TOKEN`). Games are deleted 24 hours after their last change.

## Changing the personalities

Edit `public/personalities.js`. Each line is one personality: title, suit, emblem and traits.

## Working on it

- `lib/engine.js` holds the rules, `lib/store.js` the database, `api/game.js` the server, `public/` the screens (`chat.js` is the chat).
- `npm test` checks the rules.
- `npm run dev` runs it at http://localhost:3000, with `redis-server` running locally.
