import { packager } from '@electron/packager';
const [out] = await packager({
  dir: '.', name: 'Buddy Ride', platform: 'win32', arch: 'x64', icon: 'assets/icon.ico', out: 'dist', overwrite: true,
  asar: { unpack: '**/media.ps1' }, ignore: [/^\/(test|dist|docs|tools|node_modules)(\/|$)/, /^\/garage\/(preview|README)/, /^\/build\.mjs$/],
});
console.log('built', out);
