#!/bin/sh
# Write runtime env vars into a JS file served as /env-config.js
cat > /usr/share/nginx/html/env-config.js << JSEOF
window.__ENV__ = {
  VITE_API_BASE_URL: "${VITE_API_BASE_URL:-http://localhost:4000}"
};
JSEOF
exec "$@"
