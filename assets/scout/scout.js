(() => {
  const script = document.currentScript;
  const url = new URL('scout.webp', script.src).href;
  const rows = {
    idle:[0,280,110,110,140,140,320],
    right:[1,120,120,120,120,120,120,120,220],
    left:[2,120,120,120,120,120,120,120,220],
    wave:[3,140,140,140,280],
    jump:[4,140,140,140,140,280],
    sad:[5,140,140,140,140,140,140,140,240],
    wait:[6,150,150,150,150,150,260],
    work:[7,120,120,120,120,120,220],
    review:[8,150,150,150,150,150,280]
  };
  function mount(){
    if(document.getElementById('scout-buddy')) return;
    const host = document.createElement('div');
    host.id='scout-buddy';
    const root=host.attachShadow({mode:'open'});
    root.innerHTML=`<style>
      :host{position:fixed;right:var(--scout-right,16px);bottom:var(--scout-bottom,16px);z-index:var(--scout-layer,100);display:block}
      button{display:block;cursor:grab;border:0;padding:0;border-radius:16px;background:transparent center no-repeat;background-size:800% 1100%;width:min(var(--scout-size,112px),28vw);aspect-ratio:192/208;touch-action:none;user-select:none;-webkit-user-select:none}
      button.dragging{cursor:grabbing}
      button:focus-visible{outline:3px solid #19766b}
      @media(max-width:640px){
        :host{--scout-size:52px}
        button{cursor:pointer;touch-action:manipulation;transition:width .2s ease}
        button.expanded{--scout-size:96px}
      }
      @media(prefers-reduced-motion:reduce){button{transition:none}}
    </style><button type="button" aria-label="Play with Scout the meerkat. Drag to move."></button>`;
    const pet=root.querySelector('button');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const mobile=matchMedia('(max-width: 640px)');
    let timer, busy=false, drag=null, suppressClick=false, running='';
    function updateMobileState(){
      if(mobile.matches){
        pet.setAttribute('aria-expanded',String(pet.classList.contains('expanded')));
        pet.setAttribute('aria-label',pet.classList.contains('expanded')?'Hide Scout':'Show Scout');
      }else{
        pet.removeAttribute('aria-expanded');
        pet.setAttribute('aria-label','Play with Scout the meerkat. Drag to move.');
      }
    }
    function onMobileChange(){
      pet.classList.remove('expanded');
      if(mobile.matches){
        host.style.removeProperty('left');
        host.style.removeProperty('top');
        host.style.removeProperty('right');
        host.style.removeProperty('bottom');
      }
      updateMobileState();
      play();
    }
    function pose(row,col){
      pet.style.backgroundPosition=(col*100/7)+'% '+(row*10)+'%';
    }
    function play(name='idle',loop=false){
      if(!Object.hasOwn(rows,name)) return;
      clearTimeout(timer);
      const [row,...times]=rows[name];
      busy=name!=='idle';
      if(reduced.matches || document.hidden){
        pose(0,0); busy=false; return;
      }
      function step(i){
        pose(row,i);
        timer=setTimeout(()=>{
          if(i+1<times.length) step(i+1);
          else if(busy && !loop) play('idle');
          else step(0);
        },times[i]);
      }
      step(0);
    }
    function reset(){if(!busy) play('idle')}
    function look(e){
      if(mobile.matches || drag || busy || reduced.matches || e.pointerType==='touch') return;
      const b=pet.getBoundingClientRect();
      const x=e.clientX-b.left-b.width/2, y=e.clientY-b.top-b.height*.23;
      if(Math.hypot(x,y)<6) return;
      clearTimeout(timer);
      const n=(Math.round(Math.atan2(x,-y)*8/Math.PI)+16)%16;
      pose(9+Math.floor(n/8),n%8);
      timer=setTimeout(reset,1300);
    }
    function placeAt(left,top){
      const b=pet.getBoundingClientRect();
      const x=Math.min(Math.max(0,left),innerWidth-b.width);
      const y=Math.min(Math.max(0,top),innerHeight-b.height);
      host.style.left=x+'px'; host.style.top=y+'px';
      host.style.right='auto'; host.style.bottom='auto';
    }
    function keepInView(){
      if(!host.style.left) return;
      const b=pet.getBoundingClientRect();
      placeAt(b.left,b.top);
    }
    pet.addEventListener('pointerdown',e=>{
      if(mobile.matches || e.button!==0) return;
      suppressClick=false;
      const b=pet.getBoundingClientRect();
      drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,offX:e.clientX-b.left,offY:e.clientY-b.top,moved:false};
      pet.setPointerCapture(e.pointerId);
    });
    pet.addEventListener('pointermove',e=>{
      if(!drag || e.pointerId!==drag.id) return;
      if(!drag.moved){
        if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<6) return;
        drag.moved=true; running=''; pet.classList.add('dragging');
      }
      const dx=e.clientX-drag.lastX;
      if(Math.abs(dx)>1){
        const dir=dx>0?'right':'left';
        if(dir!==running){running=dir; play(dir,true)}
        drag.lastX=e.clientX;
      }
      placeAt(e.clientX-drag.offX,e.clientY-drag.offY);
    });
    function endDrag(e){
      if(!drag || e.pointerId!==drag.id) return;
      const moved=drag.moved;
      drag=null; running=''; pet.classList.remove('dragging');
      if(moved){suppressClick=true; play('jump')}
    }
    pet.addEventListener('pointerup',endDrag);
    pet.addEventListener('pointercancel',endDrag);
    pet.addEventListener('click',()=>{
      if(suppressClick){suppressClick=false; return}
      if(mobile.matches){
        pet.classList.toggle('expanded');
        updateMobileState();
        play(pet.classList.contains('expanded')?'wave':'idle');
        return;
      }
      play('wave');
    });
    mobile.addEventListener('change',onMobileChange);
    host.addEventListener('scout-play',e=>play(e.detail));
    const restart=()=>play();
    window.addEventListener('pointermove',look,{passive:true});
    window.addEventListener('resize',keepInView);
    document.addEventListener('visibilitychange',restart);
    reduced.addEventListener('change',restart);
    host.addEventListener('scout-remove',()=>{
      clearTimeout(timer);
      window.removeEventListener('pointermove',look);
      window.removeEventListener('resize',keepInView);
      document.removeEventListener('visibilitychange',restart);
      reduced.removeEventListener('change',restart);
      mobile.removeEventListener('change',onMobileChange);
      host.remove();
    });
    pet.style.backgroundImage='url("'+url+'")';
    document.body.append(host);
    updateMobileState();
    play();
  }
  if(document.body) mount();
  else document.addEventListener('DOMContentLoaded',mount,{once:true});
})();
