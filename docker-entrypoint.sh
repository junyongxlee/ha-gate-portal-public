#!/bin/sh
set -e

HA_HOST="${HA_HOST:-host.docker.internal}"
HA_PORT="${HA_PORT:-8123}"
HA_SCHEME="${HA_SCHEME:-http}"

# Host header HA expects (Settings → System → Network → internal URL hostname).
# IP addresses often cause 400; try homeassistant.local or homeassistant.
HA_HOST_HEADER="${HA_HOST_HEADER:-$HA_HOST}"

export HA_PROXY_PASS="${HA_SCHEME}://${HA_HOST}:${HA_PORT}"
export HA_HOST_HEADER
export HA_FORWARDED_PROTO="${HA_SCHEME}"

if [ "$HA_SCHEME" = "https" ]; then
  export HA_PROXY_SSL="proxy_ssl_verify off;
        proxy_ssl_server_name on;"
else
  export HA_PROXY_SSL="# http upstream"
fi

envsubst '${HA_PROXY_PASS} ${HA_HOST_HEADER} ${HA_FORWARDED_PROTO} ${HA_PROXY_SSL}' \
  < /etc/nginx/templates/default.conf.template \
  > /etc/nginx/conf.d/default.conf

echo "Gate Portal: proxying /api/gate_portal/ -> ${HA_PROXY_PASS}"
echo "Gate Portal: Host header sent to HA -> ${HA_HOST_HEADER}"

exec nginx -g 'daemon off;'
