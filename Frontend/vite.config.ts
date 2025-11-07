import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'optimal-select': path.resolve(__dirname, 'node_modules/optimal-select/lib/index.js')
    }
  },
  build: {
    outDir: path.resolve(__dirname, '../src/Adage.Engage.Inspector/App_Plugins/EngageInspector'),
    emptyOutDir: false, // Don't delete other plugin files (package.manifest, dashboards, etc.)
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name].[ext]'
      }
    },
    // Target modern browsers for smaller bundle size
    target: 'es2020',
    // Generate sourcemaps for debugging
    sourcemap: true,
    // Optimize bundle size
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: false, // Keep console logs for debugging
        drop_debugger: true
      }
    }
  },
  server: {
    port: 5173,
    strictPort: false
  }
});
