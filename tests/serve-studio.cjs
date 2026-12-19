'use strict';
// Serve the real split application: HTML and its own JavaScript, not HTML for every URL.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
module.exports=()=>http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const files={'/':'VGA_Studio.html','/VGA_Studio.html':'VGA_Studio.html','/vga-link.js':'vga-link.js','/vga-link-ui.js':'vga-link-ui.js'};
 const file=files[pathname];if(!file){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':file.endsWith('.js')?'application/javascript; charset=UTF-8':'text/html; charset=UTF-8'});res.end(fs.readFileSync(path.join(root,file)));
});
