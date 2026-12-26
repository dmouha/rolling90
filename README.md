# Rolling 90

**Open the app: <https://dmouha.github.io/rolling90/>**

## Install it (free, no app store)

**iPhone and iPad (Safari)**
1. Open https://dmouha.github.io/rolling90/ in Safari.
2. Tap the Share button (in some versions it is inside the ••• menu).
3. Choose "Add to Home Screen", then "Add".

Install it before you add your trips: the Home Screen app keeps its own data, separate from Safari.

**Android (Chrome)**
1. Open the link in Chrome.
2. Open the ⋮ menu.
3. Choose "Add to Home screen" or "Install app".

**Computer (Chrome or Edge)**
Open the link and click the install icon in the address bar. You can also just use it in the browser.

Open it once while online. After that, it works offline.

A free, open-source counter for the Schengen 90 days in any 180 rule. No ads, no account, no tracking, no server: your trips stay on your device.

| Today | Trips |
|---|---|
| ![Today screen](docs/preuves/today.png) | ![Trips screen](docs/preuves/trips.png) |

- Days left today, the longest stay if you arrive today, and which days come back when
- Check a future trip before you book it
- Calendar, passport-control view, PDF travel record, calendar reminders (.ics)
- Backup and restore with a file (not encrypted)
- Works offline once opened; can be added to the Home Screen
- English, Turkish, Russian, Ukrainian, Spanish, Brazilian Portuguese, Arabic

The maximum-stay calculation is tested against 20 cases taken from the European Commission's calculator, in its planning mode (`test/eu.test.mjs`). This is a planning aid, not legal advice.

## Develop

```sh
npm ci
npm start          # development server
npm test && npm run typecheck
npm run build      # static site in dist/
```

The site is built for the `/rolling90/` path. To host a fork elsewhere, change it in `app.json`, `public/` and `scripts/pwa.mjs`.

## Support

Rolling 90 is free and stays free. If it helps you, you can [buy me a coffee](https://buymeacoffee.com/dmouha).

MIT licence. Flags: [flag-icons](https://github.com/lipis/flag-icons) (MIT). See [CONTRIBUTING.md](CONTRIBUTING.md).
