# 1. create directories for logs & pids (if not present)
mkdir -p pm2-logs pm2-pids

# 2. start server
pm2 start ecosystem.config.js

# 3. persist process list across reboots
pm2 save

# 4. generate startup script for system (example: systemd)
pm2 startup systemd