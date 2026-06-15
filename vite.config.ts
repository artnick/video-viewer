import { defineConfig } from 'vite';

import { videoApiPlugin } from './server/plugins/videoApiPlugin';

export default defineConfig({
  plugins: [videoApiPlugin()],
});
