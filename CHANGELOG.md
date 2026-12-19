# Changelog

One heading per published version, newest first. The gate refuses a version with no entry here.

## 1.1.5
- `repository` in package.json points to the public source, github.com/TheRiseCollection/controller-chat, so npm links to it.

## 1.1.4 (12-15-2026)

- Fixed: 1.1.3 shipped a development build that called `jsxDEV`, which breaks production React apps. The build is now always a production build.

## 1.1.3
- README in the same format as the other RISE packages: banner (loaded from jsDelivr, so `assets/social-preview.png` now ships in the package), one install block, no badge row. Shorter package description. `files` lists what is published.

## 1.1.2
- npm page: homepage is the package's therisecollection.co page (or its npm page), issues go to contact@therisecollection.co, and the repository link is gone: the source now lives in a private repo.

## 1.1.1
- Current npm release. The repo now matches npm (it was still at 1.1.0); the published files were identical apart from the version.
- Earlier versions: see the git history.
