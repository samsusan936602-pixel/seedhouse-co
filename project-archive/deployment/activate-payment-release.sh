#!/bin/bash
set -euo pipefail
backup=/srv/ericmavora/backups/20261009-payments
release=/srv/ericmavora/releases/20261009-payments-01
rollback() {
  systemctl stop ericmavora-payment-worker.timer || true
  ln -sfn "$(cat "$backup/previous-release.txt")" /srv/ericmavora/current
  cp -a "$backup/ericmavora.service" /etc/systemd/system/ericmavora.service
  cp -a "$backup/ericmavora.conf" /etc/nginx/conf.d/ericmavora.conf
  systemctl daemon-reload
  systemctl restart ericmavora
  nginx -t && systemctl reload nginx
}
trap rollback ERR
nginx -t
ln -sfn "$release" /srv/ericmavora/current
systemctl daemon-reload
systemctl restart ericmavora
for attempt in 1 2 3 4 5; do
  if curl --fail -s http://127.0.0.1:3210/api/health; then break; fi
  if [ "$attempt" = 5 ]; then false; fi
  sleep 1
done
systemctl reload nginx
systemctl enable --now ericmavora-payment-worker.timer
systemctl start ericmavora-payment-worker.service
systemctl stop ericmavora-payment-verify.service
systemctl is-active ericmavora nginx ericmavora-payment-worker.timer
trap - ERR
