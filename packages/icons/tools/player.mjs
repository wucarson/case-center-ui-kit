import { build } from 'esbuild';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
await build({entryPoints:[path.join(root,'src/player.ts')],outfile:path.join(root,'dist/player.js'),bundle:true,format:'esm',platform:'browser',target:'es2022',external:['motion'],banner:{js:'/*! PulsoIcon core DOM player, ISC CityPulso. Full notices: THIRD_PARTY_NOTICES. */'}});
