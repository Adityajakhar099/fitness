import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import serverApp from './server/server.js';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'api-server-middleware',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url && req.url.startsWith('/api')) {
            return serverApp(req, res, next);
          }
          next();
        });
      },
    },
    {
      name: 'video-range-server',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const rawUrl = req.url || '';
          if (rawUrl.startsWith('/video/') || rawUrl.startsWith('/videos/')) {
            const cleanUrl = rawUrl.startsWith('/videos/') ? rawUrl.replace('/videos/', '/public/videos/') : rawUrl;
            const decodedPath = decodeURIComponent(cleanUrl.split('?')[0]);
            const filePath = path.join(process.cwd(), decodedPath);

            if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
              const stat = fs.statSync(filePath);
              const fileSize = stat.size;
              const range = req.headers.range;

              let contentType = 'application/octet-stream';
              if (filePath.endsWith('.mp4')) contentType = 'video/mp4';
              else if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) contentType = 'image/jpeg';
              else if (filePath.endsWith('.png')) contentType = 'image/png';
              else if (filePath.endsWith('.webp')) contentType = 'image/webp';

              // Set cache & CORS headers
              res.setHeader('Access-Control-Allow-Origin', '*');
              res.setHeader('Accept-Ranges', 'bytes');

              if (range) {
                const parts = range.replace(/bytes=/, '').split('-');
                const start = parseInt(parts[0], 10);
                const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

                if (start >= fileSize || end >= fileSize || start > end) {
                  res.writeHead(416, {
                    'Content-Range': `bytes */${fileSize}`,
                  });
                  return res.end();
                }

                const chunksize = end - start + 1;
                const file = fs.createReadStream(filePath, { start, end });
                res.writeHead(206, {
                  'Content-Range': `bytes ${start}-${end}/${fileSize}`,
                  'Accept-Ranges': 'bytes',
                  'Content-Length': chunksize,
                  'Content-Type': contentType,
                });
                file.pipe(res);
                return;
              } else {
                res.writeHead(200, {
                  'Content-Length': fileSize,
                  'Content-Type': contentType,
                  'Accept-Ranges': 'bytes',
                });
                fs.createReadStream(filePath).pipe(res);
                return;
              }
            }
          }
          next();
        });
      },
    },
  ],
  server: {
    port: 5173,
    host: true,
    watch: {
      ignored: ['**/video/**', '**/public/videos/**', '**/node_modules/**', '**/*.mp4'],
    },
  },
});
