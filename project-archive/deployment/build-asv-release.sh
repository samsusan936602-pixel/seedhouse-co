#!/bin/bash
set -euo pipefail
release=/srv/ericmavora/releases/20261012-asv-01
mkdir -p "$release"
tar -xzf /tmp/ericmavora-payments-source.tar.gz -C "$release"
chown -R ericmavora:ericmavora "$release"
runuser -u ericmavora -- env PATH="/opt/ericmavora/runtime/current/bin:$PATH" NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS=--max-old-space-size=1024 bash -c 'set -eu; cd /srv/ericmavora/releases/20261012-asv-01; npm ci --no-fund; node --test tests/payments.test.mjs tests/payment-failure.test.mjs tests/scan-origin.test.mjs tests/local-account.test.mjs; npm run build; cp -r public .next/standalone/; cp -r .next/static .next/standalone/.next/'
