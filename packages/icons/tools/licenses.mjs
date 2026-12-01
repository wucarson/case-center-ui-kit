import path from 'node:path';
import {prepareLicenseBundle} from './license-bundle.mjs';
const manifest=prepareLicenseBundle(path.resolve(import.meta.dirname,'..'));
console.error('License bundle ready: '+manifest.packages.length+' runtime dependencies; '+manifest.files.length+' complete documents.');
