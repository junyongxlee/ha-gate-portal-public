#!/bin/sh
set -e

HA_HOST="${HA_HOST:-host.docker.internal}"
HA_PORT="${HA_PORT:-8123}"
export HA_UPSTREAM="${HA_HOST}:${HA_PORT}"

envsubst '${HA_UPSTREAM}' < /etc/nginx/templates/default.conf.template \
  > /etc/nginx/conf.d/default.conf

exec nginx -g 'daemon off;'
