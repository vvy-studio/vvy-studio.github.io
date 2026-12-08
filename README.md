# vvy-studio.github.io

The developer page for vvy studio's apps, served by GitHub Pages (the account was StretchCat-app until 2026-11-22):

- `app-ads.txt`: the apps' authorized ad sellers (AdMob), read at the domain's root
- `index.html`: the studio's page: a tile per app, a phone that runs each app's tiny demo, and its store screenshots
- `studio/`: that page's style, scripts, fonts (Pretendard, cut to the page's characters; OFL), screenshots, and the studio's logo (`logo.svg`, `mark.svg`, the tab icons, and `og.png` for link previews)
- `stretch-cat/`: Stretch Cat's support page and privacy policy (개인정보 처리방침)
- `ondo/`: 그날의 온도's support page and privacy policy

Generated from each app's own policy text; edit there, not here:

- root, `studio/` and `stretch-cat/`: `vvy-studio/make_site.ts` (run from `vvy-studio/` with `../site`); the studio page's sources (style, scripts, logo, fonts) are in `vvy-studio/studio/`
- `ondo/`: `geuttaena/scripts/make-site.ts` (run from `geuttaena/` with `../site`)
