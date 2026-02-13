# 1. stop server
pm2 stop server

# 2. delete process list
pm2 delete server

# 3. delete logs
rm -rf logs

# 4. delete pids
rm -rf pids

# 5. start server
pm2 start ecosystem.config.js