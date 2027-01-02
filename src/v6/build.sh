#!/bin/sh
# Joins the 3D code of version 6 and the three.js library into one file. Only needed after a change in src/v6/*.js
# First time: npm install --prefix /tmp/v5 three@0.188.0 esbuild
cd "$(dirname "$0")" && NODE_PATH="${V4_MODULES:-/tmp/v5/node_modules}" "${V4_MODULES:-/tmp/v5/node_modules}/.bin/esbuild" main.js --bundle --minify --format=esm --target=es2022 --legal-comments=none --banner:js="/* Acclence bay and marble run. Uses three.js r188, MIT License, Copyright 2010-2026 three.js authors */" --outfile=../../docs/assets/js/v6-world.js
