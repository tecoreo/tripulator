import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const h264Web = fileURLToPath(new URL('./node_modules/h264-mp4-encoder/embuild/dist/h264-mp4-encoder.web.js', import.meta.url));

export default defineConfig({
  base: './',
  resolve: {
    alias: {
      'h264-mp4-encoder': h264Web,
    },
  },
  plugins: [
    {
      name: 'h264-web-default-export',
      transform(code, id) {
        const file = id.split('?')[0].replaceAll('\\', '/');
        if (!file.endsWith('h264-mp4-encoder.web.js')) return null;
        if (code.includes('export default HME')) return null;
        return { code: `${code}\nexport default HME;\n`, map: null };
      },
    },
  ],
  build: {
    target: 'es2022',
    rollupOptions: {
      external: [/^@ffmpeg\//],
    },
  },
});
