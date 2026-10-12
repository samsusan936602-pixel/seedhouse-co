set -eu
mkdir -p /opt/ericmavora/runtime /srv/ericmavora/releases /var/www/ericmavora-acme
id ericmavora >/dev/null 2>&1 || useradd --system --home-dir /srv/ericmavora --shell /sbin/nologin ericmavora
cd /opt/ericmavora/runtime
curl --fail --silent --show-error https://nodejs.org/dist/latest-v22.x/SHASUMS256.txt -o SHASUMS256.txt
node_archive=$(awk '/linux-x64.tar.xz$/ {print $2}' SHASUMS256.txt)
curl --fail --silent --show-error "https://nodejs.org/dist/latest-v22.x/$node_archive" -o "$node_archive"
grep " $node_archive$" SHASUMS256.txt | sha256sum -c -
tar -xf "$node_archive"
ln -sfn "${node_archive%.tar.xz}" current
/opt/ericmavora/runtime/current/bin/node --version
dnf install -y certbot
