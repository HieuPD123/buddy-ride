import { packager } from '@electron/packager';
const [out] = await packager({
  dir: '.', name: 'Buddy Ride', platform: 'win32', arch: 'x64', icon: 'assets/icon.ico', out: 'dist', overwrite: true,
  asar: { unpack: '**/media.ps1' }, ignore: [/^\/(test|dist|docs|tools)(\/|$)/, /^\/build\.mjs$/,
    // of the model runtime only the plain WebAssembly build is used
    /^\/node_modules\/onnxruntime-web\/(?!package\.json$|dist$|dist\/ort\.wasm\.min\.js$|dist\/ort-wasm-simd-threaded\.(mjs|wasm)$)/, /^\/node_modules\/(?!onnxruntime-web(\/|$))/],
});
console.log('built', out);
