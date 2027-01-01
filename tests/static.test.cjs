'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('app.js','utf8');
test('all scripts parse',()=>{for(const p of ['app.js','pdf.js','features-v13.js','qr-v13.js','service-worker.js','vendor/qrcode.js','vendor/jsQR.js'])new vm.Script(fs.readFileSync(p,'utf8'),{filename:p})});
test('offline cache includes every runtime script',()=>{const html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('service-worker.js','utf8');for(const m of html.matchAll(/<script[^>]+src="([^"]+)"/g)){assert.ok(fs.existsSync(m[1]));assert.ok(sw.includes("'./"+m[1]+"'"))}});
test('empty default assets and validation',()=>{const start=source.indexOf('const validAssets'),end=source.indexOf('const cleanAssets');const check=vm.runInNewContext(source.slice(start,end)+';validAssets');const a={id:'TEST01',floor:'Test',name:'Synthetic'};assert.ok(check([a]));assert.equal(check([a,a]),false);assert.equal(check([{...a,id:'__proto__'}]),false);assert.equal(check([{...a,name:''}]),false);assert.ok(source.includes('archive:[],assets:[]'))});
test('QR decoder is local and exports function',()=>{assert.equal(typeof require('../vendor/jsQR.js'),'function')});

test('QR measurement transition reuses open dialog',()=>{
 const qr=fs.readFileSync('qr-v13.js','utf8');
 const show=source.slice(source.indexOf('function show('),source.indexOf('function close('));
 const open=qr.slice(qr.indexOf('function qrOpenAsset('),qr.indexOf('function qrScan('));
 const ctx=vm.createContext({});
 vm.runInContext(`let calls=[],draft=true,modal={open:true,innerHTML:'QR',showModal(){calls.push('show');this.open=true}};
 const state={draft:{}};function qrResolve(id){return {id,name:'Synthetic'}}function qrStop(){calls.push('stop')}function close(){calls.push('close');modal.open=false}function current(){return draft}function navigate(p){calls.push(p)}function measure(id){calls.push('measure');show('measurement')}function toast(){}
 `+show+open,ctx);
 assert.equal(vm.runInContext("qrOpenAsset('TEST01');calls.join(',')",ctx),'stop,overview,measure');
 assert.equal(vm.runInContext("modal.open&&modal.innerHTML==='measurement'",ctx),true);
 assert.equal(vm.runInContext("calls=[];draft=false;qrOpenAsset('TEST01');calls.join(',')",ctx),'stop,close,home');
});
test('stale close event cannot invalidate active measurement',()=>{
 const handler=source.slice(source.indexOf('function onMeasurementClose()'),source.indexOf("modal.addEventListener('close',onMeasurementClose)"));
 const ctx=vm.createContext({});
 vm.runInContext("let closed=false,identity={},interrupt=()=>{},activeMeasurementInterrupt=interrupt,removed=false;let modal={open:true,removeEventListener(){removed=true}};function $(id){return identity}"+handler,ctx);
 assert.equal(vm.runInContext('onMeasurementClose();closed',ctx),false);
 assert.equal(vm.runInContext('modal.open=false;onMeasurementClose();closed&&removed&&activeMeasurementInterrupt===null',ctx),true);
});
