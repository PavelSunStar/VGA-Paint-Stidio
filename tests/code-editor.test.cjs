'use strict';
const assert=require('node:assert/strict');
const E=require('../code-editor.js');
const s='uint8_t x = 1; // comment\nif(x<2) f("<script>");';
const color=E.highlight(s,'cpp');
for(const type of ['type','number','comment','keyword','function','string'])assert.ok(color.includes('vce-'+type));
assert.ok(!color.includes('<script>'));assert.ok(color.includes('&lt;script&gt;'));
assert.match(E.highlight('{"foo": true}','json'),/vce-key/);
assert.match(E.highlight('LDA $20 ; foo','asm'),/vce-keyword/);
assert.match(E.highlight('30 RIGHT+A','script'),/vce-keyword/);
assert.equal(E.lineCount('a\nb\n'),3);assert.equal(E.lineCount(''),1);
assert.ok(!E.highlight('<img src=x onerror=alert(1)>','cpp').includes('<img'));
assert.ok(E.highlight('x'.repeat(250001),'cpp').length===250001);
console.log('PASS code syntax, line counts, plain-text escaping and large input fallback');

const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');const html=fs.readFileSync(path.join(root,'VGA_Studio.html'),'utf8');assert.ok(html.includes(fs.readFileSync(path.join(root,'code-editor.js'),'utf8')));assert.ok(html.includes(fs.readFileSync(path.join(root,'code-editor.css'),'utf8')));assert.match(html,/VGACodeEditor\.addPreview/);console.log('PASS offline embedded editor matches shared source');
