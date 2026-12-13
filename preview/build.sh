#!/bin/sh
# Build the read-only site and editor preview separately from the portable Hugo project.
set -eu
python3 tests/media.py
hugo --printI18nWarnings --panicOnWarning --cleanDestinationDir --baseURL "$1"
cd dist/admin
rm -f project.zip
(cd ../.. && zip -q -r dist/admin/project.zip content data i18n layouts static preview tests .github .gitignore hugo.toml netlify.toml README.md)
cp ../../preview/editor.js ../../preview/*.LICENSE.txt .
sed -i 's/name: git-gateway/name: preview/; /local_backend:/d; /branch: main/d' config.yml
cp ../../preview/login.html index.html
cp ../../preview/login.mjs ../../preview/unlock.mjs ../../preview/editor-key.json .
node ../../preview/seal.mjs
curl -fsSL --retry 2 https://cdn.jsdelivr.net/npm/fflate@0.8.2/umd/index.js -o zip.js
curl -fsSL --retry 2 https://cdn.jsdelivr.net/npm/decap-cms@3.19.0/dist/decap-cms.js -o decap.js
sha256sum -c <<'CHECKSUM'
3f9252c1f45ed0ec9d7dcffc1fd3bc9427f311ecb66276d88645928f20773137  decap.js
c3b34f2e9f5e74d4d7d64e01cac7a0c01954c6c406414d42185c7b53d6875ddf  zip.js
CHECKSUM
