// Gop moi thu thanh mot file index.html. Chay: npm install roi node build.js
const fs = require('fs');
const rd = (f) => fs.readFileSync(__dirname + '/' + f, 'utf8');
const wk = require('esbuild').buildSync({ entryPoints: [__dirname + '/src/engine.worker.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false });
const out = require('esbuild').buildSync({ define: { __ENGINE__: JSON.stringify(wk.outputFiles[0].text) }, entryPoints: [__dirname + '/src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'none' });
const js = [rd('vendor/peerjs.min.js').replace(/\/\/# sourceMappingURL.*/g, ''), out.outputFiles[0].text].map((s) => '<script>' + s.replace(/<\/script/g, '<\\/script') + '</script>').join('\n');
fs.writeFileSync(__dirname + '/index.html', rd('src/page.html').replace('/*FONTS*/', () => rd('vendor/fonts/fonts.css')).replace('<!--SCRIPTS-->', () => js));
