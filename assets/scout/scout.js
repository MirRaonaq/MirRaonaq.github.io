(() => {
  const script = document.currentScript;
  const url = new URL('scout.webp', script.src).href;
  const home = new URL('../../', script.src);
  const surpriseStops = ['#prayertime', '#moodplayer', '#running-apps', '#intentional-forgetting'];
  const rows = {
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
      .pet{display:block;cursor:grab;border:0;padding:0;border-radius:16px;background:transparent center no-repeat;background-size:800% 1100%;width:min(var(--scout-size,112px),28vw);aspect-ratio:192/208;touch-action:none;user-select:none;-webkit-user-select:none}
      .pet.dragging{cursor:grabbing}
      :focus-visible{outline:2px solid var(--accent,#19766b);outline-offset:2px}
      nav{box-sizing:border-box;position:absolute;bottom:calc(100% + 8px);left:var(--guide-left,0px);width:min(224px,calc(100vw - 40px));max-height:var(--guide-height);overflow:auto;padding:10px;border:1px solid var(--border,#d8d8d8);border-radius:14px;background:var(--bg,#fff);color:var(--text,#222);box-shadow:0 6px 24px #0003;font-size:15px;line-height:1.35}
      nav.below{top:calc(100% + 8px);bottom:auto}
      nav p{margin:4px 8px;font-weight:700}
      nav a,nav button{box-sizing:border-box;display:flex;align-items:center;width:100%;min-height:44px;padding:4px 8px;border:0;border-radius:6px;background:none;color:var(--accent,#2856d9);font:inherit;text-align:left;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
      nav a:hover,nav button:hover{background:var(--accent-soft,#e8eefc)}
      [hidden]{display:none}
      @media(max-width:640px){
        :host{--scout-size:52px}
        .pet{cursor:pointer;touch-action:manipulation}
        .pet[aria-expanded="true"]{--scout-size:96px}
      }
    </style>
    <button class="pet" type="button" aria-label="Explore with Scout" aria-expanded="false" aria-controls="scout-guide" title="Explore with Scout"></button>
    <nav id="scout-guide" aria-label="Explore with Scout" hidden>
      <p>Explore with Scout</p>
      <a class="case-study">Local Transcribe case study</a>
      <a class="research">Design &amp; research</a>
      <button class="surprise" type="button">Surprise me</button>
    </nav>`;
    const pet=root.querySelector('.pet');
    const guide=root.querySelector('nav');
    const caseStudy=root.querySelector('.case-study');
    const research=root.querySelector('.research');
    const design=document.getElementById('design');
    const caseStudyUrl=new URL('projects/local-transcribe.html',home);
    caseStudy.href=caseStudyUrl.href;
    caseStudy.hidden=location.pathname===caseStudyUrl.pathname;
    research.href=design?'#design':new URL('#design',home).href;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const mobile=matchMedia('(max-width: 640px)');
    let timer, busy=false, drag=null, suppressClick=false, running='';
    let highlighted, highlightTimer;
    function positionGuide(){
      if(guide.hidden) return;
      const {left,top,bottom}=pet.getBoundingClientRect();
      const maxLeft=document.documentElement.clientWidth-guide.offsetWidth-12;
      const above=top-20, below=document.documentElement.clientHeight-bottom-20;
      const dockBelow=above<guide.scrollHeight && below>above;
      guide.classList.toggle('below',dockBelow);
      guide.style.setProperty('--guide-left',Math.max(12,Math.min(left,maxLeft))-left+'px');
      guide.style.setProperty('--guide-height',Math.max(0,dockBelow?below:above)+'px');
    }
    function setGuide(open,returnFocus=false){
      guide.hidden=!open;
      pet.setAttribute('aria-expanded',String(open));
      if(open) positionGuide();
      if(returnFocus) pet.focus({preventScroll:true});
    }
    function onMobileChange(){
      if(mobile.matches){
        host.style.removeProperty('left');
        host.style.removeProperty('top');
        host.style.removeProperty('right');
        host.style.removeProperty('bottom');
      }
      keepInView();
      play();
    }
    function pose(row,col){
      pet.style.backgroundPosition=(col*100/7)+'% '+(row*10)+'%';
    }
    function play(name='idle',loop=false){
      if(name!=='idle' && !Object.hasOwn(rows,name)) return;
      clearTimeout(timer);
      if(name==='idle' || reduced.matches || document.hidden){
        pose(0,0); busy=false; return;
      }
      const [row,...times]=rows[name];
      busy=true;
      function step(i){
        pose(row,i);
        timer=setTimeout(()=>{
          if(i+1<times.length) step(i+1);
          else if(!loop) play();
          else step(0);
        },times[i]);
      }
      step(0);
    }
    function reset(){if(!busy) play('idle')}
    function look(e){
      if(mobile.matches || !guide.hidden || drag || busy || reduced.matches || e.pointerType==='touch') return;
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
      const x=Math.max(0,Math.min(left,document.documentElement.clientWidth-b.width));
      const y=Math.max(0,Math.min(top,document.documentElement.clientHeight-b.height));
      host.style.left=x+'px'; host.style.top=y+'px';
      host.style.right='auto'; host.style.bottom='auto';
    }
    function keepInView(){
      if(host.style.left){
        const b=pet.getBoundingClientRect();
        placeAt(b.left,b.top);
      }
      positionGuide();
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
        if(!guide.hidden) setGuide(false,true);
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
    pet.addEventListener('click',e=>{
      const dragged=suppressClick && e.detail!==0;
      suppressClick=false;
      if(dragged) return;
      setGuide(guide.hidden);
      play(guide.hidden?'idle':'wave');
    });
    function closeOutside(e){
      if(!guide.hidden && e.target!==host) setGuide(false);
    }
    host.addEventListener('keydown',e=>{
      if(e.key==='Escape' && !guide.hidden){
        e.preventDefault();
        setGuide(false,true);
        play();
      }
    });
    research.addEventListener('click',e=>{
      setGuide(false,true);
      if(!design || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      location.hash='design';
      design.focus({preventScroll:true});
    });
    caseStudy.addEventListener('click',()=>setGuide(false,true));
    root.querySelector('.surprise').addEventListener('click',()=>{
      const choices=surpriseStops.filter(stop=>stop!==location.hash);
      const stop=choices[Math.floor(Math.random()*choices.length)];
      const target=document.getElementById(stop.slice(1));
      setGuide(false,true);
      if(!target){
        location.href=new URL(stop,home).href;
        return;
      }
      location.hash=stop;
      target.focus({preventScroll:true});
      clearTimeout(highlightTimer);
      highlighted?.classList.remove('scout-highlight');
      highlighted=target;
      target.classList.add('scout-highlight');
      highlightTimer=setTimeout(()=>target.classList.remove('scout-highlight'),1800);
      play('jump');
    });
    document.addEventListener('pointerdown',closeOutside);
    document.addEventListener('focusin',closeOutside);
    mobile.addEventListener('change',onMobileChange);
    host.addEventListener('scout-play',e=>play(e.detail));
    const restart=()=>play();
    window.addEventListener('pointermove',look,{passive:true});
    window.addEventListener('resize',keepInView);
    document.addEventListener('visibilitychange',restart);
    reduced.addEventListener('change',restart);
    host.addEventListener('scout-remove',()=>{
      clearTimeout(timer);
      clearTimeout(highlightTimer);
      highlighted?.classList.remove('scout-highlight');
      document.removeEventListener('pointerdown',closeOutside);
      document.removeEventListener('focusin',closeOutside);
      window.removeEventListener('pointermove',look);
      window.removeEventListener('resize',keepInView);
      document.removeEventListener('visibilitychange',restart);
      reduced.removeEventListener('change',restart);
      mobile.removeEventListener('change',onMobileChange);
      host.remove();
    });
    pet.style.backgroundImage='url("'+url+'")';
    document.body.append(host);
    play();
  }
  if(document.body) mount();
  else document.addEventListener('DOMContentLoaded',mount,{once:true});
})();
