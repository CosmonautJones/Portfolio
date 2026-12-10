#!/usr/bin/env bash
# Copy a Voxel Front build into public/voxel-front, with three.js r160 served from the site
# instead of the CDN (the site's CSP allows scripts from 'self' only).
# Usage: scripts/ship-voxel-front.sh <voxel-front checkout> <three@0.160.0 package dir>
set -euo pipefail
SRC=${1:?voxel-front checkout}; THREE=${2:?three@0.160.0 package dir}
DEST="$(cd "$(dirname "$0")/.." && pwd)/public/voxel-front"
rm -rf "$DEST"; mkdir -p "$DEST/vendor/three/addons/postprocessing" "$DEST/vendor/three/addons/shaders"
cp -r "$SRC/index.html" "$SRC/js" "$SRC/snd" "$DEST/"
cp "$THREE/build/three.module.js" "$THREE/LICENSE" "$DEST/vendor/three/"
for f in EffectComposer RenderPass UnrealBloomPass OutputPass ShaderPass Pass MaskPass; do
  cp "$THREE/examples/jsm/postprocessing/$f.js" "$DEST/vendor/three/addons/postprocessing/"; done
for f in CopyShader LuminosityHighPassShader OutputShader; do
  cp "$THREE/examples/jsm/shaders/$f.js" "$DEST/vendor/three/addons/shaders/"; done
sed -i 's#https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js#./vendor/three/three.module.js#; s#https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/#./vendor/three/addons/#' "$DEST/index.html"
echo "Shipped $(grep -o 'v[0-9.]*</i>' "$DEST/index.html" | tr -d '</i>') to $DEST"
