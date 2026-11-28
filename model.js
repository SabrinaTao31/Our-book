export function validateBook(x){
 if(!x||x.schema!==1||!Array.isArray(x.chapters)||x.chapters.length<1||x.chapters.length>40)throw Error('Le fichier doit contenir entre 1 et 40 chapitres My Book.');
 const str=(v,max=200)=>String(v??'').slice(0,max),ids=new Set(),photos=new Set();
 const result={schema:1,title:str(x.title,80)||'Mon livre',subtitle:str(x.subtitle),dedication:str(x.dedication),edition:str(x.edition),period:str(x.period),color:/^#[0-9a-f]{6}$/i.test(x.color)?x.color:'#652b36',chapters:x.chapters.map((c,i)=>{
 const id=str(c.id,80)||'chapter-'+i;if(ids.has(id))throw Error('Chaque chapitre doit avoir un identifiant unique.');ids.add(id);
 const type=['text','choice','order','none'].includes(c.type)?c.type:'text';
 const choices=Array.isArray(c.choices)?c.choices.map(v=>str(v,200)).filter(Boolean).slice(0,8):[];
 if(['choice','order'].includes(type)&&(choices.length<2||new Set(choices).size!==choices.length))throw Error('Prévois 2 à 8 propositions différentes pour chaque choix ou classement.');
 const answer=str(c.answer,800);if(type==='choice'&&!choices.includes(answer))throw Error('La bonne réponse doit figurer parmi les propositions.');
 if(type==='order'){const order=answer.split('|').map(v=>v.trim());if(order.length!==choices.length||new Set(order).size!==order.length||!order.every(v=>choices.includes(v)))throw Error('L’ordre attendu doit contenir chaque proposition une seule fois, séparée par |.');}
 if(type!=='none'&&!answer.trim())throw Error('Chaque énigme doit avoir une réponse.');
 return {id,title:str(c.title,120)||'Nouveau chapitre',date:str(c.date,100),story:str(c.story,12000),question:str(c.question,1500),type,answer,choices,hint:str(c.hint,1000),explanation:str(c.explanation,3000),bonus:!!c.bonus,photos:(Array.isArray(c.photos)?c.photos:[]).slice(0,8).map((p,j)=>{
 const pid=str(p.id,100)||id+'-photo-'+j;if(photos.has(pid))throw Error('Chaque photo doit avoir un identifiant unique.');photos.add(pid);
 const src=str(p.src,6000000);if(!/^(assets\/scene-[1-4]\.svg|data:image\/(?:jpeg|png|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+|https:\/\/[^\s<>"']+)$/i.test(src))throw Error('Une photo utilise un format ou une adresse non pris en charge.');
 return {id:pid,src,caption:str(p.caption,160),date:/^\d{4}-\d{2}-\d{2}$/.test(p.date)?p.date:'',note:str(p.note,2000)};
 })};})};return result;
}
