// Imported only after a sleeve is opened. Match the positions of the real controls
// in CSS pixels, so switching from the 3D scene to the spread needs no reflow.
import {
  WebGLRenderer, Scene, PerspectiveCamera, CanvasTexture, Mesh,
  MeshBasicMaterial, PlaneGeometry, Group, SRGBColorSpace, DoubleSide
} from './vendor/three-0.186.1.js';

const limit = n => Math.max(0,Math.min(1,n));
const smooth = t => t*t*(3-2*t);
const pi = Math.PI;

// All four packs share one WebGL surface. Keep the camera, renderer and scene
// between openings, but release each set of prints when the buttons take over.
let stage;
function sharedStage(effect,context) {
  if (!stage) {
    const renderer=new WebGLRenderer({canvas:effect,context,antialias:true,alpha:true});
    stage={renderer,scene:new Scene(),camera:new PerspectiveCamera(38,1,1,5000)};
    renderer.setClearColor(0,0);
    window.addEventListener('pagehide',()=>{
      renderer.dispose();
      stage=null;
    },{once:true});
  }
  return stage;
}
export function openSleeve({context, effect, jacket, faces, cards, table, signal}) {
  if (context.isContextLost() || signal.aborted) return;
  // Measure the extended canvas while it is still transparent, before drawing.
  effect.hidden=false;
  const {width, height} = effect.getBoundingClientRect();
  const w = parseFloat(getComputedStyle(cards[0]).width), h = w*840/576;
  if (!width || !height || !w) return;
  const {renderer,scene,camera}=sharedStage(effect,context);
  const props=new Group();
  scene.add(props);
  const resources = new Set();
  let frame;
  const release = () => {
    cancelAnimationFrame(frame);
    resources.forEach(r=>r.dispose());
    scene.remove(props);
    renderer.renderLists.dispose();
  };
  return new Promise((resolve,reject) => {
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    camera.far=height*5;
    camera.updateProjectionMatrix();
    camera.position.z = height / (2*Math.tan(19*pi/180));
    const make = (image, ratio, offset, order) => {
      const texture = new CanvasTexture(image);
      texture.colorSpace = SRGBColorSpace;
      texture.repeat.y = ratio;
      texture.offset.y = offset;
      const geometry = new PlaneGeometry(w,h*ratio);
      const material = new MeshBasicMaterial({
        map:texture,transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true
      });
      const mesh = new Mesh(geometry,material);
      mesh.renderOrder=order;
      [geometry,material,texture].forEach(resource=>resources.add(resource));
      props.add(mesh);
      return mesh;
    };
    const seam = 110/840;
    const sleeve = make(jacket,1-seam,0,5);
    const flap = make(jacket,seam,1-seam,6);
    const hinge = new Group();
    hinge.add(flap);
    flap.position.y = h*seam/2;
    props.add(hinge);
    const spread = cards.map((card,i)=>{
      const style = getComputedStyle(card);
      const matrix = new DOMMatrixReadOnly(style.transform);
      const mesh = make(faces[i],1,0,Number(style.zIndex)||0);
      return {mesh, x:matrix.e+w/2, y:-matrix.f-h/2,
        angle:-Math.atan2(matrix.b,matrix.a), selected:card.getAttribute('aria-pressed')==='true'};
    });
    // The top seam hinges away. The sleeve drops as the prints rise out
    // of it, then travel towards the viewer before landing in a short fan.
    const peak=Math.min(h*.28,Math.max(0,(table.clientHeight-h)/2-7));
    function pose(ms) {
      const phase=(start,duration)=>smooth(limit((ms-start)/duration));
      const lid = phase(0,300);
      const fall = phase(240,510);
      const bob = Math.sin(pi*limit(ms/408))*h*.03;
      hinge.position.set(0,h*(.5-seam)+bob+lid*.18*h,0);
      hinge.rotation.x=-lid*2.78;
      flap.material.opacity=1-smooth(limit((lid-.57)/.43));
      sleeve.position.set(-fall*w*.07,-h*(seam*.5+fall*.94)+bob,-fall*h*.48);
      sleeve.rotation.set(-fall*.62,fall*.13,-fall*.12);
      sleeve.material.opacity=1-phase(465,212);
      spread.forEach(({mesh,x,y,angle,selected},i)=>{
        const side=i-(spread.length-1)/2;
        const arc=phase(475+i*33,602);
        const depth=Math.sin(pi*arc);
        const release=peak*phase(145,412)*(1-phase(557,516));
        const lift=selected ? h*.087*Math.sin(pi*phase(833,493)) : 0;
        mesh.position.set(x*arc, y*arc+release+lift+bob,
          h*(.16*depth-.026*(1-arc)));
        mesh.rotation.set(.21*depth,side*.46*depth,angle*arc-side*.17*depth);
        mesh.material.color.setScalar(.87+.13*arc);
      });
      renderer.render(scene,camera);
    }
    const stop=()=>resolve();
    effect.addEventListener('webglcontextlost',stop,{once:true,signal});
    signal.addEventListener('abort',stop,{once:true});
    pose(0);
    jacket.hidden=true;
    let start;
    const tick = time => {
      if (signal.aborted) return stop();
      start ??= time;
      try {
        pose(time-start);
        if (time-start>=1330) return stop();
        frame=requestAnimationFrame(tick);
      } catch (error) { reject(error); }
    };
    frame=requestAnimationFrame(tick);
  }).finally(release);
}
