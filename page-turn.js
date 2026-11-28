const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function dragProgress(startX,x,width,direction='next'){
  return clamp((direction==='next'?startX-x:x-startX)/Math.max(1,width*.88),0,1);
}
export function shouldComplete(progress,velocity=0,tap=false){return tap||progress>=.38||(progress>=.08&&velocity>.55);}
export function leafGeometry(progress,direction='next',dy=0,height=700){
  const p=clamp(progress,0,1),arc=Math.sin(Math.PI*p);
  return {angle:(direction==='next'?-1:1)*180*p,lift:arc*24,tilt:clamp(dy/height,-.3,.3)*12*arc,shadow:arc*.38,curve:arc*(direction==='next'?28:-28)};
}
// Integrate a curved sheet from its bound edge to its free edge. Each strip
// stays attached to its neighbour instead of rotating as a rigid card.
export function paperSegments(progress,width,direction='next',count=14){
  const p=clamp(progress,0,1),arc=Math.sin(Math.PI*p),step=width/count;
  let x=0,z=0;
  return Array.from({length:count},(_,i)=>{
    const t=(i+.5)/count,theta=Math.PI*p+arc*(Math.pow(t,1.7)-.24)*1.08;
    const dx=Math.cos(theta)*step,dz=Math.sin(theta)*step;
    const segment={index:direction==='next'?i:count-1-i,x:direction==='next'?x:width-x-dx,z:direction==='next'?z:z+dz,angle:(direction==='next'?-1:1)*theta*180/Math.PI,shade:arc*(.08+.2*t)};
    x+=dx;z+=dz;return segment;
  });
}
function clonePage(source){
  const clone=source.cloneNode(true);
  clone.removeAttribute('id');clone.removeAttribute('hidden');clone.removeAttribute('aria-labelledby');
  clone.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
  clone.querySelectorAll('[data-turn]').forEach(e=>e.remove());
  clone.classList.add('turn-page-copy');clone.inert=true;clone.setAttribute('aria-hidden','true');
  const a=source.querySelectorAll('input,select,textarea'),b=clone.querySelectorAll('input,select,textarea');
  a.forEach((e,i)=>{if(b[i]){b[i].value=e.value;if('checked' in e)b[i].checked=e.checked;}});
  return {node:clone,scrollTop:source.scrollTop};
}
export class PageTurner{
  constructor(){this.active=null;this.ignoreClicksUntil=0;}
  get busy(){return !!this.active;}
  begin({host,front,direction='next',spread=false,stationaryPage=null,prepare,commit,rollback,pointer=null,layerParent=document.body}){
    if(this.busy||!host||!front)return false;
    const rect=host.getBoundingClientRect();
    if(rect.width<1||rect.height<1)return false;
    const stationary=spread?clonePage(stationaryPage||(direction==='next'?host.querySelector('.story-page'):host.querySelector('.puzzle-page'))):null;
    let destination;
    try{destination=prepare();}catch(error){rollback?.();throw error;}
    const scene=document.createElement('div');scene.className='page-turn-scene '+direction+(spread?' spread-turn':' single-turn');
    scene.setAttribute('aria-hidden','true');
    Object.assign(scene.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
    const underShadow=document.createElement('div');underShadow.className='turn-under-shadow';
    const leaf=document.createElement('div');leaf.className='turn-leaf';
    const leafLeft=spread?(direction==='next'?rect.width/2:0):0;
    Object.assign(leaf.style,{left:leafLeft+'px',width:(spread?rect.width/2:rect.width)+'px',height:rect.height+'px'});
    const width=spread?rect.width/2:rect.width,count=14,stripWidth=width/count,strips=[];
    for(let i=0;i<count;i++){
      const strip=document.createElement('div');strip.className='paper-segment';strip.style.width=(stripWidth+.65)+'px';
      const face=document.createElement('div');face.className='turn-face turn-front';
      const frontContent=document.createElement('div');frontContent.className='turn-segment-content';Object.assign(frontContent.style,{width:width+'px',left:(-i*stripWidth)+'px'});
      const copy=clonePage(front);frontContent.append(copy.node);face.append(frontContent);
      const back=document.createElement('div');back.className='turn-face turn-back';
      const backContent=document.createElement('div');backContent.className='turn-segment-content';Object.assign(backContent.style,{width:width+'px',left:(-(count-1-i)*stripWidth)+'px'});
      const source=spread&&destination?.back?destination.back:null;
      const reverse=source?clonePage(source):null;
      if(reverse)backContent.append(reverse.node);else backContent.innerHTML='<div class="turn-paper-back"><span>MY BOOK</span><i>des histoires à ouvrir</i></div>';
      back.append(backContent);strip.append(face,back);leaf.append(strip);strips[i]={strip,copy,reverse};
    }
    if(stationary){const still=document.createElement('div');still.className='turn-stationary';Object.assign(still.style,{left:(direction==='next'?0:rect.width/2)+'px',width:rect.width/2+'px'});still.append(stationary.node);scene.append(still);}
    scene.append(underShadow,leaf);layerParent.append(scene);
    strips.forEach(({copy,reverse})=>{copy.node.scrollTop=copy.scrollTop;if(reverse)reverse.node.scrollTop=reverse.scrollTop;});if(stationary)stationary.node.scrollTop=stationary.scrollTop;
    document.documentElement.classList.add('turning-paper');
    const animation={scene,leaf,strips,underShadow,progress:0,dy:0,direction,rect,leafWidth:width,commit,rollback,frame:0,startX:pointer?.clientX,startY:pointer?.clientY,lastX:pointer?.clientX,lastTime:pointer?.timeStamp,velocity:0,moved:0,finishing:false};
    this.active=animation;this.paint(0);
    if(pointer){
      try{scene.setPointerCapture(pointer.pointerId);}catch{}
      const move=e=>{
        if(e.pointerId!==pointer.pointerId||this.active!==animation||animation.finishing)return;
        e.preventDefault();const dt=Math.max(1,e.timeStamp-animation.lastTime),sign=direction==='next'?-1:1;
        animation.velocity=sign*(e.clientX-animation.lastX)/dt;animation.lastX=e.clientX;animation.lastTime=e.timeStamp;
        animation.dy=e.clientY-animation.startY;animation.moved=Math.max(animation.moved,Math.abs(e.clientX-animation.startX));
        this.paint(dragProgress(animation.startX,e.clientX,animation.leafWidth,direction));
      };
      const end=e=>{
        if(e.pointerId!==pointer.pointerId||this.active!==animation)return;
        cleanup();this.ignoreClicksUntil=Date.now()+700;
        const velocity=e.timeStamp-animation.lastTime>130?0:animation.velocity;
        this.finish(e.type!=='pointercancel'&&shouldComplete(animation.progress,velocity,animation.moved<7));
      };
      const cleanup=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);};
      animation.cleanup=cleanup;window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
    }else this.finish(true,1050);
    return true;
  }
  paint(p){
    const a=this.active;if(!a)return;a.progress=p;const g=leafGeometry(p,a.direction,a.dy,a.rect.height);
    a.leaf.style.transform=`translateZ(${g.lift}px) rotateX(${g.tilt}deg)`;
    for(const s of paperSegments(p,a.leafWidth,a.direction,a.strips.length)){
      const node=a.strips[s.index].strip;node.style.transform=`translate3d(${s.x}px,0,${s.z}px) rotateY(${s.angle}deg)`;node.style.setProperty('--paper-shade',s.shade);
    }
    a.underShadow.style.opacity=g.shadow;a.scene.dataset.progress=p.toFixed(3);
    const still=a.scene.querySelector('.turn-stationary');if(still)still.style.opacity=p>.52?'0':'1';
  }
  finish(complete,duration){
    const a=this.active;if(!a||a.finishing)return;a.finishing=true;a.cleanup?.();
    const from=a.progress,target=complete?1:0,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const ms=reduce?100:(duration??Math.max(320,Math.abs(target-from)*950)),start=performance.now();
    const frame=now=>{if(this.active!==a)return;const t=clamp((now-start)/ms,0,1),ease=1-Math.pow(1-t,3);this.paint(from+(target-from)*ease);
      if(t<1)a.frame=requestAnimationFrame(frame);else{a.scene.remove();document.documentElement.classList.remove('turning-paper');this.active=null;(complete?a.commit:a.rollback)?.();}
    };
    a.frame=requestAnimationFrame(frame);
  }
  cancel(){const a=this.active;if(!a)return;a.cleanup?.();cancelAnimationFrame(a.frame);a.scene.remove();document.documentElement.classList.remove('turning-paper');this.active=null;a.rollback?.();}
}
