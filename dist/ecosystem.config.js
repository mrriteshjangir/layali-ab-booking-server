// ecosystem.config.js
module.exports = {
  apps: [
    {
      name: "server",
      script: "index.js",

      // Cluster mode: "max" uses one instance per CPU core.
      instances: "max",
      exec_mode: "cluster",

      // Node flags: set V8 max old space
      node_args: "--max-old-space-size=512",

      // Restart when memory exceeds X (string with units)
      max_memory_restart: "512M",

      // Autorestart & behavior
      autorestart: true,
      watch: false,
      restart_delay: 5000, // wait 5s before restarting
      max_restarts: 5, // limit flapping restarts

      // Logging
      merge_logs: true,
      log_date_format: "YYYY-MM-DD HH:mm Z",
      error_file: "./pm2-logs/server-error.log",
      out_file: "./pm2-logs/server-out.log",
      pid_file: "./pm2-logs/server.pid",
    },
  ],
};
