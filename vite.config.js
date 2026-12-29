import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// 12-15-2026: 1.1.3 was published from a shell with NODE_ENV=development, so its dist called jsxDEV and broke every
// redlightcam.co page. A build is always a production build.
export default defineConfig(({ command }) => {
  if (command === 'build') process.env.NODE_ENV = 'production';
  return {
  // Classic: JSX becomes React.createElement, so there is no jsx-runtime. Bundled, React 18's crashes on React 19;
  // external, webpack 5 and Node ESM cannot resolve it on React 17.
  plugins: [react({ jsxRuntime: 'classic' })],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.js'),
      name: 'SiteSearchChat',
      fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs'),
    },
    rollupOptions: {
      external: ['react', 'react-dom'],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
        },
      },
    },
    sourcemap: true,
  },
};
});
