# Current. — Studio Website

Multi-page responsive website for **Current.** (`playcurrent.com`), a flagship Roblox game development studio founded by **Chrollo (`Chrollo_Blox`)** and **Tatlis**.

## Pages
- `index.html` — Animated hero, marquee ticker, verified stats strip (`1.2B+` visits, `1.1M` peak CCU, `40M+` MAU, `16.7M+` community), featured games, core team preview, and latest YouTube drop.
- `games.html` — Filterable catalog (`All`, `Sports`, `Action & RPG`, `Live`, `Upcoming`) covering *Basketball: Zero*, *Soccer: Zero*, *A Bizarre Run*, *Dungeon Lootr*, *QUICKDRAW!*, and upcoming releases (*SNIPE* & unannounced titles).
- `team.html` — Featured founder spotlight for Chrollo, interactive 3D flip cards for Tatlis, Jofu, RIFT, GIO, LEANDRE, and partners, plus a scroll-activated studio & awards timeline.
- `updates.html` — `@Chrollomedias` YouTube RSS feed with shimmer skeletons, category filters, and graceful fallback to `data/game-posts.json`.
- `community.html` — Official Discord (`discord.gg/current`), Roblox Group, YouTube (`@Chrollomedias`), X (`@currentgamesrbx`), and *A Bizarre Run* Discord (`discord.gg/abizarrerun`).

## Local Preview
Open `index.html` directly, or serve locally so `data/game-posts.json` fetches over HTTP:
```bash
npx serve .
```

## Notes
- Built with semantic HTML5, modular CSS3 (custom properties, Grid/Flexbox, `prefers-reduced-motion` support), and vanilla JavaScript.
- Contains zero email addresses, contact forms, or `mailto:` links.
- Official game artwork and team avatars are stored locally under `assets/`.
