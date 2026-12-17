import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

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

async function start() {
  if (!renderer) return;
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.13;

  const scene = new T.Scene();
  const camera = new T.OrthographicCamera();
  camera.position.set(5.2, 4.6, 7.7);
  camera.lookAt(0,.52,0);
  const car = new T.Group();
  scene.add(car);


  const pmrem = new T.PMREMGenerator(renderer);
  const studio = new RoomEnvironment();
  scene.environment = pmrem.fromScene(studio,.045,.1,100,{size:128}).texture;
  scene.environmentIntensity = .86;
  studio.dispose();
  pmrem.dispose();

  const gltf = await new GLTFLoader().loadAsync("assets/ilm63.glb");
  if (!gltf.scene?.children.length) throw new Error("Model loaded without parts");
  const livery = new Set();
  const mergedByPaint = new Map();
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((object) => {
    if (!object.isMesh) return;
    const base = object.material;
    const name = base.name;
    let batch = mergedByPaint.get(name);
    if (!batch) {
      let material = base;
      if (/Titanium|Graphite/i.test(name)) {
        material = new T.MeshPhysicalMaterial({
          color:base.color,metalness:base.metalness,roughness:base.roughness,
          clearcoat:.70,clearcoatRoughness:.26,envMapIntensity:1.08
        });
      }
      if (/Ilimated_Aqua/i.test(name)) livery.add(material);
      batch = {material,geometries:[]};
      mergedByPaint.set(name,batch);
    }
    const mesh = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
    mesh.applyMatrix4(object.matrixWorld);
    for (const key of Object.keys(mesh.attributes)) {
      if (key !== "position" && key !== "normal") mesh.deleteAttribute(key);
    }
    if (!mesh.getAttribute("normal")) mesh.computeVertexNormals();
    mesh.clearGroups();
    batch.geometries.push(mesh);
  });
  for (const {material,geometries} of mergedByPaint.values()) {
    const geometry = mergeGeometries(geometries);
    if (!geometry) throw new Error("Could not prepare model paint group");
    car.add(new T.Mesh(geometry,material));
    for (const mesh of geometries) mesh.dispose();
  }

  function vinyl(text, x,y,z, width,height, rotationX, rotationY=0, rotationZ=0) {
    const label=document.createElement("canvas");
    label.width=512;label.height=256;
    const ctx=label.getContext("2d");
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.font=text.length===2?"italic 900 224px Arial":"italic 900 135px Arial";
    ctx.lineJoin="round";ctx.lineWidth=13;ctx.strokeStyle="#13272f";ctx.fillStyle="#e4fffb";
    ctx.strokeText(text,256,145,492);ctx.fillText(text,256,145,492);
    const map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace;
    const ink=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
    ink.position.set(x,y,z);ink.rotation.set(rotationX,rotationY,rotationZ,"YXZ");car.add(ink);
  }
  vinyl("63",0,.677,.93,.35,.235,-Math.PI/2+.245);
  vinyl("ILM63",.603,.690,-.039,.27,.15,-Math.PI/2+.12,Math.PI/2);
  vinyl("ILM63",-.603,.690,-.039,.27,.15,-Math.PI/2+.12,-Math.PI/2);

  function mesh(geometry,material,x=0,y=0,z=0,parent=car) {
    const object=new T.Mesh(geometry,material);
    object.position.set(x,y,z);parent.add(object);return object;
  }


  function light(color,intensity,pos) {
    const l=new T.DirectionalLight(color,intensity);l.position.set(...pos);scene.add(l);return l;
  }
  scene.add(new T.HemisphereLight(0xe6f5ff,0x555a70,1.3));
  light(0xf4fbff,2.35,[3,6,5]);
  const rim=light(0x51f9df,1.9,[-4,2,1]);
  light(0x9cadff,2.2,[1,3,-6]);

  const sc=document.createElement('canvas');sc.width=sc.height=128;
  const ctx=sc.getContext('2d'), grad=ctx.createRadialGradient(64,64,2,64,64,62);
  grad.addColorStop(0,'rgba(0,0,0,.92)');grad.addColorStop(.46,'rgba(0,0,0,.58)');grad.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  const shadow=mesh(new T.PlaneGeometry(4.6,7.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false}),0,.015,0,car);
  shadow.rotation.x=-Math.PI/2;

  let frame=0, last=0, visible=true, paused=false;
  car.rotation.y=-.48;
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
    for (const material of livery) material.color.setHex(c);rim.color.setHex(c);render();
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
start().catch((error)=>{stage.classList.add("is-static"); console.warn("3D renderer fallback",error);});
