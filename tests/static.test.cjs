'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('app.js','utf8');
test('all scripts parse',()=>{for(const p of ['app.js','pdf.js','features-v13.js','qr-v13.js','service-worker.js','vendor/qrcode.js','vendor/jsQR.js'])new vm.Script(fs.readFileSync(p,'utf8'),{filename:p})});
test('offline cache includes every runtime script',()=>{const html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('service-worker.js','utf8');for(const m of html.matchAll(/<script[^>]+src="([^"]+)"/g)){assert.ok(fs.existsSync(m[1]));assert.ok(sw.includes("'./"+m[1]+"'"))}});
test('empty default assets and validation',()=>{const start=source.indexOf('const validAssets'),end=source.indexOf('const cleanAssets');const check=vm.runInNewContext(source.slice(start,end)+';validAssets');const a={id:'TEST01',floor:'Test',name:'Synthetic'};assert.ok(check([a]));assert.equal(check([a,a]),false);assert.equal(check([{...a,id:'__proto__'}]),false);assert.equal(check([{...a,name:''}]),false);assert.ok(source.includes('archive:[],assets:[]'))});
test('QR decoder is local and exports function',()=>{assert.equal(typeof require('../vendor/jsQR.js'),'function')});
