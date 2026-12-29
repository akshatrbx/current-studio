# Current. — Studio Website

Multi-page responsive website for **Current.** (`playcurrent.com`), a flagship Roblox game development studio founded by **Chrollo (`Chrollo_Blox`)** and **Tatlis**.

## Pages
- `index.html` — Luxury black & champagne gold cinema intro, animated hero, verified live stats (`1.19B+` BBZ visits, `1.1M` peak CCU, `40M+` MAU, `18.4M+` Roblox group members), featured games, core team preview, and latest `@Chrollomedias` YouTube drop.
- `games.html` — Filterable catalog (`All`, `Sports`, `Action & RPG`, `Live`, `Upcoming`) covering *Basketball: Zero*, *Soccer: Zero* (released May 2, 2026), *Tennis: Zero* (**Current x Blackstar**, `55.5M+` visits, `98%` rating), *A Bizarre Run* (`96.9M+` visits), *Dungeon Lootr* (`33.7M+` visits), *QUICKDRAW!* (`491.7K+` visits), and upcoming releases (*SNIPE* & unannounced titles).
- `team.html` — Featured founder spotlight for Chrollo (`@Chrollo_Blox` · `901K+` YT subscribers), interactive 3D flip cards for Tatlis, Jofu, RIFT, GIO (`@Xivaksa`), LEANDRE (`@Ieeandre`), and partners, plus a scroll-activated studio & awards timeline.
- `updates.html` — `@Chrollomedias` YouTube RSS feed with shimmer skeletons, category filters (`A Bizarre Run`, `Basketball: Zero`, `Soccer: Zero`, `Announcements`), and verified fallback posts in `data/game-posts.json`.
- `community.html` — Official Discord (`discord.gg/current` · `355K+`), Roblox Group (`18.4M+`), YouTube (`@Chrollomedias` · `901K+`), TikTok (`@chrollo_blox`), X (`@currentgamesrbx`), and *A Bizarre Run* Discord (`discord.gg/abizarrerun` · `267K+`).

## Local Preview
Open `index.html` directly, or serve locally so `data/game-posts.json` fetches over HTTP:
```bash
npx serve .
```

## Notes
- Built with semantic HTML5, modular CSS3 (custom properties, Grid/Flexbox, `prefers-reduced-motion` support), and vanilla JavaScript.
- Contains zero email addresses, contact forms, or `mailto:` links.
- Official game artwork and team avatars are stored locally under `assets/`.
