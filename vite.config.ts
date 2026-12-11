import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: {
        'dj-editor': resolve(__dirname, 'src/index.ts'),
        'web-component': resolve(__dirname, 'src/web-component/index.ts'),
        react: resolve(__dirname, 'src/react/index.ts'),
        angular: resolve(__dirname, 'src/angular/index.ts'),
      },
      formats: ['es', 'cjs'],
      fileName: (format, entryName) => {
        const ext = format === 'es' ? 'js' : 'cjs';
        return `${entryName}.${ext}`;
      },
    },
    rollupOptions: {
      external: ['react', 'react/jsx-runtime', '@angular/core', '@angular/forms'],
    },
    sourcemap: true,
    minify: false,
  },
});
