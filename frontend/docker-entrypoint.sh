#!/bin/sh
set -e

# Generate runtime config.js from environment variables
cat > /usr/share/nginx/html/config.js <<EOF
window.APP_CONFIG = {
  API_BASE_URL: '${VITE_API_URL:-}'
};
EOF

echo "Generated config.js with API_BASE_URL: ${VITE_API_URL:-}"

# Execute the original nginx entrypoint
exec /docker-entrypoint.sh "$@"
