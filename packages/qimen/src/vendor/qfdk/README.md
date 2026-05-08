# qfdk/qimen Vendor Core

Source: https://github.com/qfdk/qimen

Upstream commit:

```text
ce7208db9ab73f10a8d4e81c580d0745df4c5608
```

Copied files:

- `bamen.js`
- `bashen.js`
- `constants.js`
- `dipan.js`
- `jiuxing.js`
- `qimen.js`

Not copied:

- `app.js`
- `views/`
- `public/`
- `Dockerfile`
- upstream lockfiles
- Express/EJS web layer

License note:

- GitHub identifies the repository license as MIT.
- Upstream `package.json` says ISC.
- Both are permissive licenses. This repository records the mismatch in
  `THIRD_PARTY_NOTICES.md`.

Local modifications:

- `qimen.js`: added a small JieQi name compatibility helper so 月家 can run
  against the current `lunar-javascript` API, where `getJieQiList()` returns
  strings instead of objects with `getName()`.
- This directory includes a local `package.json` only to force CommonJS loading
  inside this ESM repository.
