#!/bin/bash
set -euo pipefail
release="/srv/ericmavora/releases/20260923-01"
mkdir -p "$release"
tar -xzf /tmp/ericmavora-source.tar.gz -C "$release"
chown -R ericmavora:ericmavora /srv/ericmavora
runuser -u ericmavora -- env PATH="/opt/ericmavora/runtime/current/bin:$PATH" NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS=--max-old-space-size=1024 bash -c 'set -eu; cd /srv/ericmavora/releases/20260923-01; npm ci --no-fund; npm run build; cp -r public .next/standalone/; cp -r .next/static .next/standalone/.next/'
ln -sfn "$release" /srv/ericmavora/current
