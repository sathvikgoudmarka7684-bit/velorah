import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

const VIRTUAL_FRAMES_ID = 'virtual:frames-manifest';
const RESOLVED_VIRTUAL_FRAMES_ID = '\0' + VIRTUAL_FRAMES_ID;

function getFrameFiles(framesDir: string): string[] {
  if (!fs.existsSync(framesDir)) {
    return [];
  }
  return fs
    .readdirSync(framesDir)
    .filter((file) => /\.(jpe?g|png|webp)$/i.test(file))
    .sort((a, b) => a.localeCompare(b, undefined, {numeric: true}));
}

function framesSequencePlugin(): Plugin {
  const framesDir = path.resolve(__dirname, 'frames');

  const createMiddleware = () => {
    return (
      req: {url?: string},
      res: {
        statusCode: number;
        setHeader: (name: string, value: string) => void;
        end: (data?: Buffer | string) => void;
      },
      next: () => void,
    ) => {
      const reqPath = req.url?.split('?')[0];
      if (!reqPath || !reqPath.startsWith('/frames/')) {
        next();
        return;
      }

      const fileName = decodeURIComponent(reqPath.slice('/frames/'.length));
      const resolvedPath = path.resolve(framesDir, fileName);
      if (!resolvedPath.startsWith(framesDir + path.sep)) {
        res.statusCode = 403;
        res.end('Forbidden');
        return;
      }

      if (!fs.existsSync(resolvedPath) || !fs.statSync(resolvedPath).isFile()) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }

      const ext = path.extname(resolvedPath).toLowerCase();
      const contentType =
        ext === '.png'
          ? 'image/png'
          : ext === '.webp'
            ? 'image/webp'
            : 'image/jpeg';

      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      fs.createReadStream(resolvedPath).pipe(
        res as unknown as NodeJS.WritableStream,
      );
    };
  };

  return {
    name: 'velorah-frames-sequence',
    resolveId(id) {
      if (id === VIRTUAL_FRAMES_ID) {
        return RESOLVED_VIRTUAL_FRAMES_ID;
      }
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_FRAMES_ID) {
        const files = getFrameFiles(framesDir).map((f) => `/frames/${f}`);
        return `export const frameUrls = ${JSON.stringify(files)};`;
      }
    },
    configureServer(server) {
      server.middlewares.use(createMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(createMiddleware());
    },
    closeBundle(error?: Error) {
      if (error) {
        return;
      }
      const distDir = path.resolve(__dirname, 'dist');
      const distFrames = path.resolve(distDir, 'frames');
      if (fs.existsSync(distDir) && fs.existsSync(framesDir)) {
        fs.cpSync(framesDir, distFrames, {recursive: true, force: true});
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      framesSequencePlugin(),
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
    resolve: {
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
    },
  };
});
