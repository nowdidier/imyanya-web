const path = require('path');
const TerserPlugin = require('terser-webpack-plugin');
const { whenProd } = require('@craco/craco');
const webpack = require('webpack');

const isEnabled = (value) => ['1', 'true', 'yes'].includes(String(value).toLowerCase());

const isDependencyBabelRule = (rule) =>
  rule &&
  typeof rule.loader === 'string' &&
  rule.loader.includes('babel-loader') &&
  Array.isArray(rule.options?.presets) &&
  rule.options.presets.some((preset) =>
    /babel-preset-react-app.*dependencies/.test(JSON.stringify(preset))
  );

const addDocxClassTransform = (webpackConfig) => {
  webpackConfig.module.rules.forEach((rule) => {
    if (!Array.isArray(rule.oneOf)) {
      return;
    }

    rule.oneOf.forEach((child) => {
      if (!isDependencyBabelRule(child)) {
        return;
      }

      child.options.overrides = [
        ...(child.options.overrides || []),
        {
          test: /node_modules[\\/]docx[\\/]/,
          plugins: [require.resolve('@babel/plugin-transform-classes')],
        },
      ];
    });
  });
};

class ProcessAssetsTracePlugin {
  apply(compiler) {
    compiler.hooks.emit.tap('ProcessAssetsTracePlugin', () => {
      console.log('[webpack-hook] emit');
    });
    compiler.hooks.afterCompile.tap('ProcessAssetsTracePlugin', () => {
      console.log('[webpack-hook] afterCompile');
    });
    compiler.hooks.shouldEmit.tap('ProcessAssetsTracePlugin', () => {
      console.log('[webpack-hook] shouldEmit');
      return true;
    });
    compiler.hooks.afterEmit.tap('ProcessAssetsTracePlugin', () => {
      console.log('[webpack-hook] afterEmit');
    });
    compiler.hooks.done.tap('ProcessAssetsTracePlugin', () => {
      console.log('[webpack-hook] done');
    });
    compiler.hooks.compilation.tap('ProcessAssetsTracePlugin', (compilation) => {
      compilation.hooks.afterSeal.intercept({
        register: (tap) => {
          const original = tap.fn;

          tap.fn = (...args) => {
            const label = `[afterSeal] ${tap.name}`;
            const start = Date.now();
            console.log(`${label} start`);

            const done = () => {
              console.log(`${label} done ${Date.now() - start}ms`);
            };

            try {
              const result = original(...args);

              if (result && typeof result.then === 'function') {
                return result.finally(done);
              }

              done();
              return result;
            } catch (error) {
              console.log(`${label} failed ${Date.now() - start}ms`);
              throw error;
            }
          };

          return tap;
        },
      });
      compilation.hooks.afterSeal.tap('ProcessAssetsTracePlugin', () => {
        console.log('[webpack-hook] afterSeal');
      });
      compilation.hooks.afterProcessAssets.tap('ProcessAssetsTracePlugin', () => {
        console.log('[webpack-hook] afterProcessAssets');
      });
      compilation.hooks.processAssets.intercept({
        register: (tap) => {
          const original = tap.fn;

          tap.fn = (...args) => {
            const label = `[processAssets] ${tap.name} stage=${tap.stage ?? 'default'}`;
            const start = Date.now();
            console.log(`${label} start`);

            const done = () => {
              console.log(`${label} done ${Date.now() - start}ms`);
            };

            try {
              const result = original(...args);

              if (result && typeof result.then === 'function') {
                return result.finally(done);
              }

              done();
              return result;
            } catch (error) {
              console.log(`${label} failed ${Date.now() - start}ms`);
              throw error;
            }
          };

          return tap;
        },
      });
    });
  }
}

const isAppBabelRule = (rule) =>
  rule &&
  typeof rule.loader === 'string' &&
  rule.loader.includes('babel-loader') &&
  !isDependencyBabelRule(rule);

const optimizeDevCompilation = (webpackConfig) => {
  webpackConfig.devtool = false;
  webpackConfig.cache = false;
  webpackConfig.stats = 'errors-only';
  webpackConfig.watchOptions = {
    ignored: /node_modules/,
  };
  webpackConfig.resolve = {
    ...webpackConfig.resolve,
    symlinks: false,
  };
  webpackConfig.output = {
    ...webpackConfig.output,
    pathinfo: false,
  };
  webpackConfig.optimization = {
    ...webpackConfig.optimization,
    removeAvailableModules: false,
    removeEmptyChunks: false,
    splitChunks: false,
  };
  webpackConfig.plugins = (webpackConfig.plugins || []).filter(
    (plugin) =>
      plugin?.constructor?.name !== 'CaseSensitivePathsPlugin' &&
      plugin?.constructor?.name !== 'WebpackManifestPlugin'
  );

  (webpackConfig.module?.rules || []).forEach((rule) => {
    if (!Array.isArray(rule.oneOf)) {
      return;
    }

    rule.oneOf.forEach((child) => {
      if (isDependencyBabelRule(child)) {
        // Only run dependency Babel on docx (class transform) in dev instead of thousands of node_modules files.
        child.include = /node_modules[\\/]docx[\\/]/;
        child.options = {
          ...child.options,
          cacheDirectory: false,
          sourceMaps: false,
          inputSourceMap: false,
        };
        return;
      }

      if (isAppBabelRule(child)) {
        let hasEsbuild = false;
        try {
          require.resolve('esbuild');
          hasEsbuild = true;
        } catch {
          hasEsbuild = false;
        }

        if (hasEsbuild) {
          delete child.loader;
          delete child.options;
          child.use = [
            {
              loader: path.resolve(__dirname, 'scripts/esbuild-dev-loader.js'),
            },
          ];
        } else {
          const origLoader = child.loader;
          const origOptions = {
            ...child.options,
            cacheDirectory: false,
          };
          delete child.loader;
          delete child.options;
          child.use = [
            {
              loader: require.resolve('thread-loader'),
              options: {
                workers: 2,
                workerParallelJobs: 50,
                poolTimeout: 2000,
              },
            },
            {
              loader: origLoader,
              options: origOptions,
            },
          ];
        }
        return;
      }

      if (Array.isArray(child.use)) {
        child.use.forEach((useEntry) => {
          if (useEntry && typeof useEntry === 'object' && useEntry.options && 'sourceMap' in useEntry.options) {
            useEntry.options.sourceMap = false;
          }
        });
      }
    });
  });
};

const optimizeProdCompilation = (webpackConfig) => {
  webpackConfig.cache = false;

  (webpackConfig.module?.rules || []).forEach((rule) => {
    if (!Array.isArray(rule.oneOf)) {
      return;
    }

    rule.oneOf.forEach((child) => {
      if (isDependencyBabelRule(child)) {
        child.include = /node_modules[\\/]docx[\\/]/;
        child.options = {
          ...child.options,
          cacheDirectory: false,
        };
        return;
      }

      if (isAppBabelRule(child)) {
        child.options = {
          ...child.options,
          cacheDirectory: false,
        };
      }
    });
  });
};

module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      webpackConfig.parallelism = process.env.NODE_ENV === 'production' ? 2 : 16;
      addDocxClassTransform(webpackConfig);

      const moduleScopePlugin = webpackConfig.resolve?.plugins?.find(
        (plugin) => plugin?.constructor?.name === 'ModuleScopePlugin'
      );
      if (moduleScopePlugin?.allowedFiles) {
        moduleScopePlugin.allowedFiles.add(
          path.resolve(__dirname, 'firebase-applet-config.json')
        );
      }

      if (isEnabled(process.env.BUILD_PROGRESS)) {
        webpackConfig.plugins.push(
          new webpack.ProgressPlugin((percentage, message, ...details) => {
            const percent = Math.round(percentage * 100);
            console.log(`[webpack] ${percent}% ${message} ${details.join(' ')}`.trim());
          })
        );
      }

      if (isEnabled(process.env.TRACE_ASSETS)) {
        webpackConfig.plugins.push(new ProcessAssetsTracePlugin());
      }

      if (process.env.NODE_ENV === 'production') {
        optimizeProdCompilation(webpackConfig);
      } else {
        optimizeDevCompilation(webpackConfig);
      }

      whenProd(() => {
        if (isEnabled(process.env.DISABLE_MINIFY)) {
          webpackConfig.optimization = {
            ...webpackConfig.optimization,
            minimize: false,
          };

          return;
        }

        let hasEsbuild = false;
        try {
          require.resolve('esbuild');
          hasEsbuild = true;
        } catch {
          hasEsbuild = false;
        }

        webpackConfig.optimization = {
          ...webpackConfig.optimization,
          minimize: true,
          minimizer: [
            hasEsbuild
              ? new TerserPlugin({
                  minify: TerserPlugin.esbuildMinify,
                  terserOptions: {
                    drop: ['console'],
                  },
                })
              : new TerserPlugin({
                  parallel: 2,
                  terserOptions: {
                    compress: {
                      drop_console: true,
                    },
                  },
                }),
          ],
        };
      });

      return webpackConfig;
    },
  },
  eslint: {
    enable: !isEnabled(process.env.DISABLE_ESLINT_PLUGIN),
  },
  devServer: {
    host: '0.0.0.0',
    allowedHosts: 'all',
    historyApiFallback: true,
    hot: false,
    liveReload: false,
    static: {
      watch: false,
    },
    proxy: {
      '/api': {
        target: (() => {
          const candidate = String(process.env.REACT_APP_API_PROXY_TARGET || '').trim();
          if (candidate && /^https?:\/\//i.test(candidate)) {
            try {
              return new URL(candidate).origin;
            } catch {
              // ignore invalid URL and fall back
            }
          }
          return 'https://philosophical-ariel-novarwa-4fd2a870.koyeb.app';
        })(),
        changeOrigin: true,
        secure: true,
        ws: true,        // ← add this for WebSocket support (chat/notifications)
        // No pathRewrite — /api prefix is kept, matching your backend routes
      },
    },
  },
};
