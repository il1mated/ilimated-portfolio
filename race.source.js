import * as T from 'three';

const stage = document.querySelector('.race-stage');
const canvas = stage.querySelector('canvas');
const control = stage.querySelector('button');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
try {
  renderer = new T.WebGLRenderer({ canvas, alpha:true, antialias:true, powerPreference:'low-power',
    preserveDrawingBuffer: location.hostname==='127.0.0.1' && new URLSearchParams(location.search).has('poster') });
} catch {
  stage.classList.add('is-static');
}

if (renderer) {
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.33;

  const scene = new T.Scene();
  const camera = new T.OrthographicCamera();
  camera.position.set(5.5, 5.1, 8.1);
  camera.lookAt(0,.52,0);
  const car = new T.Group();
  scene.add(car);

  const mat = (color, roughness=.35, metalness=.35) => new T.MeshStandardMaterial({color,roughness,metalness});
  const silver=mat(0xc9d5de,.31,.58), dark=mat(0x222732,.33,.38), carbon=mat(0x10151d,.54,.19);
  const rubber=mat(0x202128,.81,.03), shoulder=mat(0x1f2228,.65,.02), alloy=mat(0x7c8c9d,.28,.65);
  const stripe=mat(0x36edcf,.31,.35), glass=mat(0x264054,.23,.37), yellow=mat(0xe8cc57,.48,.1);
  const label=mat(0xf4faff,.55,.03);

  function mesh(geo, m, x=0,y=0,z=0,parent=car) {
    const obj=new T.Mesh(geo,m);
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  function box(x,y,z,w,h,l,m, parent=car) {
    return mesh(new T.BoxGeometry(w,h,l),m,x,y,z,parent);
  }
  function tube(points, radius, m, parent=car) {
    const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    return mesh(new T.TubeGeometry(line,14,radius,7,false),m,0,0,0,parent);
  }
  function arm(a,b,r,m) {
    const v=new T.Vector3(...a), w=new T.Vector3(...b), d=w.clone().sub(v);
    const o=mesh(new T.CylinderGeometry(r,r*.8,d.length(),8),m);
    o.position.copy(v).addScaledVector(d,.5);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  }

  // Sections: [fore/aft, half width, lower edge, crown]. Rounded trapezoid.
  function hull(sections,m,x=0, xSign=1) {
    const coords=[], idx=[];
    const profile=[[-.80,0],[.80,0],[1,.19],[.95,.64],[.63,.89],[0,1],[-.63,.89],[-.95,.64],[-1,.19]];
    for(const [z,w,lo,hi] of sections)
      for(const [u,v] of profile) coords.push(x+xSign*u*w,lo+(hi-lo)*v,z);
    const n=profile.length;
    for(let k=0;k<sections.length-1;k++) for(let j=0;j<n;j++){
      const a=k*n+j,b=k*n+(j+1)%n,c=a+n,d=b+n;
      idx.push(a,b,c,b,d,c);
    }
    for(let j=1;j<n-1;j++){
      idx.push(0,j+1,j);
      const q=(sections.length-1)*n;
      idx.push(q,q+j,q+j+1);
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    geom.setIndex(xSign>0?idx:idx.flatMap((v,i)=>i%3===0?[v,idx[i+2],idx[i+1]]:[]));
    geom.computeVertexNormals();
    return mesh(geom,m);
  }

  hull([[-2.50,.41,.20,.24],[-1.87,.73,.15,.26],[-1.5,.99,.13,.25],[.63,1.04,.14,.24],
    [1.23,.65,.17,.25],[1.61,.23,.19,.25]],carbon);
  hull([[-2.57,.21,.24,.44],[-2.08,.31,.25,.63],[-1.64,.42,.25,.86],[-1.14,.43,.28,1.12],
    [-.77,.50,.28,1.15],[-.38,.51,.29,.95],[.28,.49,.28,.84],[.66,.40,.29,.78],
    [1.12,.28,.29,.73],[1.65,.17,.29,.61],[2.18,.15,.23,.49],[2.71,.12,.17,.32],[2.89,.075,.17,.24]],silver);
  hull([[-1.98,.02,.54,.61],[-1.55,.045,.72,.91],[-1.12,.054,.94,1.30],[-.80,.083,1.00,1.44],
    [-.59,.094,1.03,1.45],[-.52,.08,1.06,1.34]],dark);
  const inlet=mesh(new T.SphereGeometry(1,20,12),carbon,0,1.37,-.53);
  inlet.scale.set(.103,.059,.037);
  const pit=mesh(new T.SphereGeometry(1,28,16),carbon,0,.893,-.08);
  pit.scale.set(.29,.085,.53);
  const seat=mesh(new T.SphereGeometry(1,20,12),dark,0,.93,-.28);
  seat.scale.set(.231,.125,.19);
  const visor=mesh(new T.SphereGeometry(1,20,12),glass,0,.951,.17);
  visor.scale.set(.15,.07,.13);

  for(const s of [-1,1]) {
    hull([[-1.67,.15,.26,.37],[-1.2,.23,.25,.49],[-.53,.32,.28,.63],[.03,.37,.31,.66],
      [.42,.37,.32,.65],[.72,.31,.37,.59],[.82,.23,.39,.53]],silver,s*.55,s);
    const vent=mesh(new T.SphereGeometry(1,24,12),carbon,s*.56,.496,.785);
    vent.scale.set(.235,.075,.033);
    tube([[s*.78,.48,-1.31],[s*.87,.60,-.68],[s*.88,.653,-.13],[s*.86,.65,.40],[s*.79,.58,.72]],.026,stripe);
    tube([[s*.94,.22,-1.37],[s*.995,.22,-.60],[s*1.005,.23,.25],[s*.99,.23,.59]],.017,stripe);
    tube([[s*.34,.896,-.70],[s*.39,.992,-.40],[s*.32,1.029,.22],[s*.232,1.023,.49],[0,1.011,.57]],.043,silver);
    arm([0,.76,.68],[0,1.015,.57],.033,dark);
    arm([s*.37,.72,.50],[s*.61,.81,.55],.022,carbon);
    box(s*.615,.825,.55,.20,.058,.094,dark);
    box(s*.617,.825,.595,.133,.043,.008,alloy);
  }

  function wing(z,y,l,m) {
    const o=box(0,y,z,2.20,.041,l,m);
    o.rotation.x=-.12;
    return o;
  }
  wing(2.80,.16,.41,carbon);
  wing(2.68,.207,.27,silver);
  wing(2.60,.254,.14,stripe);
  wing(2.52,.284,.075,dark);
  for (const s of [-1,1]) {
    box(s*1.119,.245,2.65,.048,.27,.50,carbon).rotation.y=s*.05;
    box(s*1.125,.366,2.65,.057,.021,.40,stripe);
    box(s*.15,.222,2.40,.042,.155,.24,carbon);
    box(s*.905,.915,-2.55,.065,.55,.59,carbon);
    box(s*.912,1.162,-2.54,.085,.023,.51,stripe);
    box(s*.32,.75,-2.54,.065,.50,.126,carbon).rotation.x=.22;
  }
  box(0,1.13,-2.59,1.80,.06,.385,silver).rotation.x=-.10;
  box(0,1.019,-2.46,1.78,.072,.285,dark).rotation.x=-.22;
  box(0,1.153,-2.73,1.79,.023,.09,stripe);
  box(0,.33,-2.57,.19,.10,.085,mat(0xbf2541,.25,0));
  for(const x of [-.50,-.26,0,.26,.50])box(x,.23,-2.26,.023,.19,.38,carbon).rotation.x=.18;

  const tireProfile=(r,w)=>[[r*.59,-w*.50],[r*.83,-w*.50],[r*.96,-w*.43],[r,-w*.27],
    [r,w*.27],[r*.96,w*.43],[r*.83,w*.50],[r*.59,w*.50],[r*.57,w*.40],[r*.57,-w*.4],[r*.59,-w*.50]].map(a=>new T.Vector2(...a));
  for(const [z,r,w] of [[1.86,.438,.39],[-1.83,.478,.49]]) for(const s of [-1,1]){
    const x=s*1.055,y=r+.061;
    mesh(new T.LatheGeometry(tireProfile(r,w),44),rubber,x,y,z).rotation.z=Math.PI/2;
    const out=x+s*(w*.5+.005);
    const face=mesh(new T.CylinderGeometry(r*.60,r*.60,w+.006,36),carbon,x,y,z);
    face.rotation.z=Math.PI/2;
    const groove=mesh(new T.TorusGeometry(r*.746,.009,8,44),yellow,out,y,z);
    groove.rotation.y=Math.PI/2;
    const rim=mesh(new T.TorusGeometry(r*.53,.024,8,32),alloy,out+s*.009,y,z);
    rim.rotation.y=Math.PI/2;
    const hub=mesh(new T.CylinderGeometry(r*.145,r*.16,.044,12),alloy,out+s*.019,y,z);
    hub.rotation.z=Math.PI/2;
    for(let i=0;i<10;i++){
      const spoke=box(out+s*.014,y,z,.021,r*.31,.033,shoulder);
      const a=i*Math.PI/5;
      spoke.position.y+=Math.cos(a)*r*.301;
      spoke.position.z+=Math.sin(a)*r*.301;
      spoke.rotation.x=a;
    }
    for(const off of [-.31,.26]) {
      arm([s*.23,.33,z+off],[x-s*.15,y-.071,z],.029,carbon);
      arm([s*.24,.65,z+off],[x-s*.16,y+.113,z],.022,dark);
    }
    arm([s*.19,.60,z],[x-s*.15,y-.09,z],.017,alloy);
  }

  const badge=document.createElement('canvas');badge.width=128;badge.height=128;
  const bctx=badge.getContext('2d');
  bctx.fillStyle='#071019';bctx.fillRect(16,8,96,112);
  bctx.fillStyle='#54ffe2';bctx.fillRect(16,9,96,6);
  bctx.textAlign='center';bctx.textBaseline='middle';bctx.fillStyle='#fff';
  bctx.font='italic 900 66px Arial';bctx.fillText('63',64,68);
  const sticker=new T.CanvasTexture(badge);sticker.colorSpace=T.SRGBColorSpace;
  const decal=mesh(new T.PlaneGeometry(.255,.30),new T.MeshBasicMaterial({map:sticker,transparent:true}),0,.646,1.63);
  decal.rotation.x=-Math.PI/2+.17;

  function light(color,intensity,pos) {
    const l=new T.DirectionalLight(color,intensity);l.position.set(...pos);scene.add(l);return l;
  }
  scene.add(new T.HemisphereLight(0xe6f5ff,0x66687e,2.4));
  light(0xf4fbff,4.1,[3,6,5]);
  const rim=light(0x51f9df,2.5,[-4,2,1]);
  light(0x9cadff,2.7,[1,3,-6]);

  const sc=document.createElement('canvas');sc.width=sc.height=128;
  const ctx=sc.getContext('2d'), grad=ctx.createRadialGradient(64,64,2,64,64,62);
  grad.addColorStop(0,'rgba(0,0,0,.92)');grad.addColorStop(.46,'rgba(0,0,0,.58)');grad.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  const shadow=mesh(new T.PlaneGeometry(4.6,7.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false}),0,.015,0,car);
  shadow.rotation.x=-Math.PI/2;

  let frame=0, last=0, visible=true, paused=false;
  car.rotation.y=-.65;
  function render() { renderer.render(scene,camera); }
  function tick(t) {
    frame=0;
    if(!visible||paused||motion.matches||document.hidden)return;
    car.rotation.y+=last?Math.min(42,t-last)*.00041:0;
    last=t;render();frame=requestAnimationFrame(tick);
  }
  function sync() {
    const active=visible&&!paused&&!motion.matches&&!document.hidden;
    if (!active&&frame){cancelAnimationFrame(frame);frame=0;}
    if (active&&!frame){last=0;frame=requestAnimationFrame(tick);}
    control.hidden=motion.matches;
    render();
  }
  function resize() {
    const rect=stage.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
    renderer.setSize(rect.width,rect.height,false);
    const w=7.2, h=w*rect.height/rect.width;
    Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2,near:.1,far:60});
    camera.updateProjectionMatrix();render();
  }
  function palette() {
    const c=({ice:0x8fe4ff,rose:0xff6f9c})[document.documentElement.dataset.palette]??0x36edcf;
    stripe.color.setHex(c);rim.color.setHex(c);render();
  }
  new MutationObserver(palette).observe(document.documentElement,{attributes:true,attributeFilter:['data-palette']});
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{rootMargin:'36px'}).observe(stage);
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  control.addEventListener('click',()=>{
    paused=!paused;control.textContent=paused?'Вращать':'Пауза';
    control.setAttribute('aria-pressed',String(paused));sync();
  });
  canvas.addEventListener('webglcontextlost',(ev)=>{
    ev.preventDefault();stage.classList.remove('is-live');stage.classList.add('is-static');
    visible=false; if(frame)cancelAnimationFrame(frame);frame=0;
  });
  resize();palette();sync();
  stage.classList.add('is-live');
}
