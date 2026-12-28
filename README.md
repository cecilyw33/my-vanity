# My Vanity

A small offline web app for tracking makeup, gel polish and nail pigments. Everything you enter is stored on your own device.

- `catalog.js`: the product types, their fields and the color families
- `palettes.js`: ready-made palettes and single items that fill in the form
- `app.js`: the app
- `sw.js`: offline support. Change `VERSION` whenever any app file changes, and `APP` in `app.js` to match.

The app was first called Glam Stash. Storage names and the backup label keep that name so saved data and old backups still work.

Storage names start with `glam-` (`glam-stash` database, `glam-stash-` caches, `glam-` settings) because other apps can share the same web address.
