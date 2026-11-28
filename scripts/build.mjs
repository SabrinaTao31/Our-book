import {mkdir,cp,rm} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});await mkdir('dist');
for(const path of ['index.html','style.css','turn.css','app.js','config.js','model.js','page-turn.js','assets'])await cp(path,'dist/'+path,{recursive:true});
console.log('My Book : site statique prêt dans dist/');
