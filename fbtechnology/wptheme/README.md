# WordPress theme

The installable WordPress theme ZIP for this website belongs in this folder.

From the repository root, build the static website first and then export the theme:

```bash
npm run build:fbtechnology
npm run wp:fbtechnology
```

- `*-wordpress-theme.zip` — installable WordPress theme archive.
- `build/` — generated theme workspace. It is ignored by Git and recreated by the exporter; do not hand-edit it.
