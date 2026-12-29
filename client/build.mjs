// Compatibility entry for collaborators who previously used client/build.mjs.
// Vite owns the portable client build; no Muse SDK is required.
import { build } from 'vite';
await build({ configFile: new URL('../vite.config.ts', import.meta.url).pathname });
