// Import required modules
const path = require("path");
const TerserPlugin = require("terser-webpack-plugin");
const nodeExternals = require("webpack-node-externals");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const ForkTsCheckerWebpackPlugin = require("fork-ts-checker-webpack-plugin");

// Load environment variables
const dotenv = require("dotenv");
dotenv.config();

// Export webpack config
module.exports = (env, argv) => {
  // Get environment
  const nodeEnv = process.env.NODE_ENV || argv.mode || "development";
  const isProduction = nodeEnv === "production";

  // Return webpack config
  return {
    entry: "./src/index.ts",
    mode: isProduction ? "production" : "development",
    target: "node",
    node: {
      __dirname: false,
      __filename: false,
    },

    output: {
      path: path.resolve(__dirname, "dist"),
      filename: "index.js",
      clean: false, // Keep output directory in all environments
    },
    optimization: {
      minimize: isProduction,
      minimizer: isProduction
        ? [
            new TerserPlugin({
              terserOptions: {
                compress: {
                  drop_console: false, // Keep console logs in all environments
                  drop_debugger: false, // Keep debugger in all environments
                  pure_funcs: [], // Keep console functions in all environments
                },
                format: {
                  comments: false, // Remove comments in production
                },
              },
              extractComments: false,
            }),
          ]
        : [],
    },
    resolve: {
      extensions: [".ts", ".js"],
      alias: {
        "@src": path.resolve(__dirname, "src"),
      },
      // Improve module resolution
      symlinks: false,
    },
    module: {
      rules: [
        {
          test: /\.ts$/,
          exclude: /node_modules/,
          use: [
            {
              loader: "ts-loader",
              options: {
                transpileOnly: true,
                // Enable caching for faster rebuilds
                experimentalWatchApi: true,
              },
            },
          ],
        },
      ],
    },
    externals: [
      nodeExternals({
        // Allow bundling of certain packages
        allowlist: [],
      }),
    ],
    watchOptions: {
      ignored: /node_modules/,
      poll: 1000, // Enable polling for better watch performance
      aggregateTimeout: 300, // Delay before rebuilding
    },
    // Enable caching for faster builds
    cache: {
      type: "filesystem",
      buildDependencies: {
        config: [__filename],
      },
    },
    plugins: [
      new ForkTsCheckerWebpackPlugin({
        typescript: {
          diagnosticOptions: {
            semantic: true,
            syntactic: true,
          },
          mode: "write-references",
        },
      }),
      new CopyWebpackPlugin({
        patterns: [
          {
            from: "templates",
            to: "templates",
            noErrorOnMissing: true, // Don't fail if templates directory doesn't exist
          },
        ],
      }),
    ],
    devtool: isProduction ? false : "eval-cheap-module-source-map", // Faster source maps in development
    // Performance hints
    performance: {
      hints: isProduction ? "warning" : false,
      maxEntrypointSize: 512000,
      maxAssetSize: 512000,
    },
    // Ignore warnings for certain modules
    ignoreWarnings: [
      {
        module: /node_modules/,
      },
    ],
  };
};
