import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxyTarget = env.VITE_DEV_PROXY_TARGET?.trim();
  const karavanProxyTarget = env.VITE_KARAVAN_PROXY_TARGET?.trim();

  const devProxy: Record<string, any> = {};
  if (proxyTarget) {
    devProxy['/api'] = {
      target: proxyTarget,
      changeOrigin: true,
      secure: false,
    };
    devProxy['/auth/v1'] = {
      target: proxyTarget,
      changeOrigin: true,
      secure: false,
    };
    devProxy['/oauth2'] = {
      target: proxyTarget,
      changeOrigin: true,
      secure: false,
    };
  }
  if (karavanProxyTarget) {
    devProxy['/karavan'] = {
      target: karavanProxyTarget,
      changeOrigin: true,
      secure: false,
      ws: true,
      rewrite: (reqPath: string) => reqPath.replace(/^\/karavan/, '') || '/',
    };
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      // Optional dev proxy for backend developers (set VITE_DEV_PROXY_TARGET / VITE_KARAVAN_PROXY_TARGET in .env.local).
      proxy: Object.keys(devProxy).length > 0 ? devProxy : undefined,
    },
  };
});
