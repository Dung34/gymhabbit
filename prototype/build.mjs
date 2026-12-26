// Ghép dữ liệu hình cơ thể vào index.src.html. Dùng: node build.mjs <thư mục assets>
import fs from 'fs';
const get=n=>{const s=fs.readFileSync(process.argv[2]+'/'+n,'utf8'),o={};for(const b of s.split(/slug: ?"/).slice(1)){const k=b.slice(0,b.indexOf('"'));o[k]=(o[k]||'')+[...b.matchAll(/"(M[^"]+)"/g)].map(m=>m[1]).join('')}return o};
fs.writeFileSync('index.html',fs.readFileSync('index.src.html','utf8').replace('/*BODY*/',()=>JSON.stringify({f:get('bodyFront.js'),b:get('bodyBack.js')})));
