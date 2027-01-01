#!/bin/sh
# Joins the 3D code of version 4 and the three.js library into one file. Only needed after a change in src/v4/*.js
# First time: npm install --prefix /tmp/v4 three@0.188.0 esbuild
cd "$(dirname "$0")" && NODE_PATH="${V4_MODULES:-/tmp/v4/node_modules}" "${V4_MODULES:-/tmp/v4/node_modules}/.bin/esbuild" main.js --bundle --minify --format=esm --target=es2022 --legal-comments=none --banner:js="/* Acclence 3D world. Uses three.js r188, MIT License, Copyright 2010-2026 three.js authors */" --outfile=../../docs/assets/js/v4-world.js
