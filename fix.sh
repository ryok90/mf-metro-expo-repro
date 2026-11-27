#!/bin/sh
# Applies one of the proposed @module-federation/metro changes to the installed package of both
# apps: `./fix.sh 1` (require runtime) or `./fix.sh 2` (bundle loader). Restart both dev servers
# afterwards; `npm start` clears Metro's cache.
set -eu
cd "$(dirname "$0")"
patch_file=$(ls fixes/"$1"-*.patch)
for app in host remote; do
  patch -p1 -N -r - -d "$app/node_modules/@module-federation/metro" < "$patch_file"
done
