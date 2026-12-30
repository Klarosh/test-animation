import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const cinemaLights=new T.DirectionalLight(0xa2c5ff,.46);
cinemaLights.position.set(3,3,-1);
const cinemaGeometry=new Map();
const cinemaCaptionPlans=new Map();
let canvasGrain, canvasWood, cinemaRender;

function initCinema(){
 r.toneMapping=T.NeutralToneMapping;
 r.toneMappingExposure=1.08;
 r.shadowMap.type=T.PCFShadowMap;
 key.shadow.mapSize.set(2048,2048);
 key.shadow.camera.left=-5.0;
 key.shadow.camera.right=5.0;
 key.shadow.camera.top=4.4;
 key.shadow.camera.bottom=-4.4;
 key.shadow.camera.near=.3;
 key.shadow.camera.far=23;
 key.shadow.camera.updateProjectionMatrix();
 key.shadow.normalBias=.024;
 key.shadow.bias=-.00013;
 key.shadow.radius=2.8;
 key.target.position.set(0,.4,-.7);
 scene.add(key.target,cinemaLights);

 const target=new T.WebGLRenderTarget(W,H,{
  type:T.HalfFloatType,
  depthTexture:new T.DepthTexture(W,H,T.UnsignedIntType),
  samples:2,
 });
 const post=new T.Scene();
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const uniforms={
  image:{value:target.texture},depth:{value:target.depthTexture},
  size:{value:new T.Vector2(W,H)},focus:{value:4},amount:{value:1.0}
 };
 const shader=new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:`
   varying vec2 uv0;
   void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,
  fragmentShader:`
   uniform sampler2D image;
   uniform sampler2D depth;
   uniform vec2 size;
   uniform float focus;
   uniform float amount;
   varying vec2 uv0;
   float distanceAt(vec2 uv){
    return .04*75.0/(75.0-texture2D(depth,uv).x*74.96);
   }
   void main(){
    float d=distanceAt(uv0);
    float spread=min(4.3,abs(d-focus)*1.6)*amount;
    vec3 center=texture2D(image,uv0).rgb;
    vec3 c=center*2.5;
    float sum=2.5;
    for(int i=0;i<7;i++){
     float a=float(i)*.8975979;
     vec2 uv=clamp(uv0+vec2(cos(a),sin(a))*spread/size,vec2(0.002),vec2(0.998));
     float weight=distanceAt(uv)<d-.45?.12:1.0;
     c+=texture2D(image,uv).rgb*weight;
     sum+=weight;
    }
    c/=sum;
    float gray=dot(c,vec3(.2126,.7152,.0722));
    float isShadow=1.0-smoothstep(.14,.72,gray);
    c=mix(vec3(gray),c,0.94);
    c*=mix(vec3(1.035,1.012,.956),vec3(.92,.99,1.07),isShadow);
    float radius=length((uv0-.5)*vec2(1.08,.78));
    c*=1.0-.15*smoothstep(.19,.63,radius);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `,
 });
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),shader));
 cinemaRender=(focus,dof)=>{
  uniforms.focus.value=focus;
  uniforms.amount.value=dof*W/1080;
  r.shadowMap.needsUpdate=true;
  r.setRenderTarget(target);
  r.render(scene,cam);
  r.setRenderTarget(null);
  r.render(post,camera);
 };
}

function studioLighting(place){
 const rig={
  kitchen:{sky:0xb8d9f0,ground:0xd9ab79,key:0xffe6c0,rim:0xffb570,
   k:2.65,f:.98,r:.61,pos:[-3.7,5.6,3.15]},
  canteen:{sky:0xcfe5ff,ground:0xe2ba82,key:0xffedcc,rim:0x73b5fa,
   k:2.85,f:.90,r:.51,pos:[-4.4,5.42,3.3]},
  school:{sky:0xb6d4ef,ground:0xd4a977,key:0xffe5bc,rim:0xb5d2ed,
   k:2.47,f:.93,r:.46,pos:[-4.5,4.6,2.8]},
 }[place];
 fill.color.setHex(rig.sky);
 fill.groundColor.setHex(rig.ground);
 fill.intensity=rig.f;
 rim.color.setHex(rig.rim);
 rim.intensity=rig.r;
 key.color.setHex(rig.key);
 key.intensity=rig.k;
 key.position.set(...rig.pos);
}

function surfaceTexture(wood){
 if(wood?canvasWood:canvasGrain)return wood?canvasWood:canvasGrain;
 const a=document.createElement('canvas');
 a.width=a.height=256;
 const c=a.getContext('2d');
 const pixels=c.createImageData(256,256);
 let seed=42;
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  seed=16807*seed%2147483647;
  const noise=(seed/2147483647-.5);
  const waves=wood?Math.sin(y*.34+.33*Math.sin(x*.024)+.14*Math.sin(x*.06+y*.08))*7+
   Math.sin(y*.091+x*.0065)*7:0;
  const n=Math.round((wood?226:241)+noise*(wood?12:19)+waves);
  const k=(y*256+x)*4;
  pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=n;
  pixels.data[k+3]=255;
 }
 c.putImageData(pixels,0,0);
 const map=new T.CanvasTexture(a);
 map.colorSpace=T.SRGBColorSpace;
 map.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());
 if(wood)canvasWood=map;else canvasGrain=map;
 return map;
}

function surface(x,y,z,w,h,d,color,wood=false){
 const key='set:'+color+(wood?'/wood':'/paint');
 if(!cache.has(key))cache.set(key,new T.MeshStandardMaterial({
  color,map:surfaceTexture(wood),roughness:wood?.50:.80,metalness:0,
 }));
 const mesh=obj(x,y,z,w,h,d,cache.get(key));
 const size=[w,h,d].join('/');
 if(!cinemaGeometry.has(size)){
  cinemaGeometry.set(size,new RoundedBoxGeometry(w,h,d,2,Math.min(.027,w*.17,h*.17,d*.17)));
 }
 mesh.geometry=cinemaGeometry.get(size);
 mesh.scale.setScalar(1);
 return mesh;
}

function cinemaKitchen(){
 surface(-.53,2.08,-2.35,.92,.87,.10,'#8e5938',true);
 surface(-.53,2.08,-2.286,.83,.78,.047,'#c89558',true);
 surface(-.53,2.08,-2.249,.055,.75,.032,'#77472c',true);
 for(const x of [-.69,-.42])ball(x,1.95,-2.205,.064,.064,.064,'#d5a95f');
 surface(.60,1.72,-2.35,1.14,.082,.35,'#865236',true);
 for(let i=0;i<4;i++){
  const x=.2+i*.26;
  tube(x,1.91,-2.26,.155,.27,['#c39f59','#dce5b2','#d58048','#8da58a'][i]);
  tube(x,2.065,-2.26,.164,.051,'#523c35');
 }
 surface(1.58,.97,-1.70,.45,.074,.41,'#a86b4b',true);
 const kettle=ball(1.58,1.10,-1.70,.31,.25,.28,'#618e85');
 kettle.material.roughness=.35;
 tube(1.58,1.24,-1.7,.15,.032,'#c3ac7a');
 surface(-.30,.776,.69,2.85,.045,.89,'#b56b43',true);
 for(let i=-1;i<=1;i++)obj(-.86+i*.18,.805,1.01,.11,.012,.10,'#f2ce94');
 const cup=outsideCup(-.83,.8,.68,'#e4ac4e');
 cup.rotation.z=.03;
}

function outsideCup(x,y,z,col){
 const cup=tube(x,y+.102,z,.17,.20,col);
 tube(x,y+.209,z,.18,.031,'#e9e4cb');
 tube(x,y+.225,z,.143,.012,'#534037');
 const ring=obj(x+.10,y+.10,z,.116,.15,.066,col,'ring');
 ring.castShadow=false;
 return cup;
}

function cinemaCanteen(){
 surface(.08,.927,-.39,3.99,.055,.75,'#d09454',true);
 surface(.07,1.49,-2.01,2.86,.075,.27,'#694834',true);
 for(let j=0;j<6;j++){
  const x=-1.2+j*.47;
  if(j%2===0){
   tube(x,1.665,-1.91,.17,.29,j===0?'#a94236':'#c79b47');
   tube(x,1.833,-1.91,.075,.062,'#e9ce9d');
  }else{
   surface(x,1.65,-1.90,.21,.27,.16,'#a1b78b');
   surface(x,1.68,-1.81,.18,.11,.014,'#d8dfbc');
  }
 }
 for(let j=0;j<8;j++)surface(-1.68+j*.5,.39,-.014,.028,.70,.04,'#145c54');
 for(let i=0;i<3;i++)surface(-1.45-.07*i,.966+i*.025,-.28,.41,.023,.42,'#926745',true);
 outsideCup(1.44,.955,-.36,'#c78549');
 obj(2.36,1.61,-2.13,.54,1.81,.08,'#5b8a90');
 obj(2.37,2.33,-2.07,.60,.22,.032,'#c3a173');
}
function cleanSiomaiStack(){
 const start=12.80,gap=.25;
 let top=.969;
 for(let i=0;i<5;i++){
  const placed=tw(start+i*gap,start+i*gap+.17);
  if(placed<=0)break;
  const y=.970+i*.097+.15*(1-placed);
  const x=1.22+(i%2===0?.011:-.011);
  surface(x,y,-.012,.49,.074,.37,'#e4ded0');
  surface(x,y+.047,-.012,.514,.025,.39,'#f5ead4');
  top=y+.070;
 }
 if(clock>=start+gap*3.9)bowl(1.22,top,-.012);
}

function cinemaSchool(){
 for(const x of [-1.80,-1.53])surface(x,.45,-2.30,.21,.80,.12,'#65968b');
 surface(1.83,1.75,-2.24,.51,.81,.10,'#a1663f',true);
 surface(1.83,1.75,-2.179,.44,.74,.024,'#b9884e');
 for(const [x,y,c] of [[1.72,1.91,'#f4dfa2'],[1.94,1.86,'#add2c1'],[1.79,1.63,'#e9c6a1']]){
  const note=surface(x,y,-2.164,.155,.23,.015,c);note.rotation.z=.14*sin(x*24);
  ball(x,y+.091,-2.149,.016,.018,.014,'#a74332');
 }
 for(let i=0;i<3;i++)obj(.32+i*.15,1.205,-2.11,.106,.021,.026,i===1?'#e5ca6e':'#e4e5d3');
 outsideCup(1.47,.82,-.68,'#4a91a2');
 const ruler=surface(-.58,.837,1.08,.34,.022,.06,'#f3c46b');
 ruler.rotation.y=.12;
}

function banknote(x,y,z,spin=0){
 const note=surface(x,y,z,.29,.018,.16,'#81a97a');
 note.rotation.y=spin;
 const inkNote=surface(x,y+.014,z,.245,.006,.116,'#a8bf83');
 inkNote.rotation.y=spin;
 tube(x-.061,y+.018,z,.058,.008,'#507b68');
}

function walletCinema(balance){
 const empty=balance===0;
 const x=164,y=85,w=212,h=61;
 panel(x,y+4,w,h,'#080b1258',15);
 panel(x,y,w,h,empty?'#451d2c':'#122638',15);
 panel(x+10,y+10,58,h-20,empty?'#76334b':'#294356',10);
 paint('BAON',x+39,y+31,14,'#fff7dc',52,0);
 paint(pesos(balance),x+135,y+33,37,empty?'#ff8793':'#ffe1a0',124,0);
 if(__RETENTION__){
  panel(x+32,y+h+6,148,29,'#15283a',8);
  paint(pesos(retentionEdit.pricePerWord)+' / SALITA',270,y+h+21,17,'#fff4d5',131,0);
 }
}
function wordDebit(word,age){
 if(age>=.34)return;
 g.save();
 g.globalAlpha=cl((.34-age)*9);
 const y=196-18*ease(age/.34);
 panel(185,y,170,49,'#351e39',11);
 paint('−'+pesos(retentionEdit.pricePerWord),236,y+26,30,'#ff8391',86,0);
 paint(word.toUpperCase(),308,y+26,15,'#fff5d9',74,0);
 g.restore();
}
function tickCaption(q,frame){
 const words=q.captions.map(caption=>caption[1]).join(' ').split(' ');
 const index=wordTickEdit.cueFrames[q.id].findLastIndex(at=>at<=frame);
 g.save();
 g.font='40px Archivo';
 const widths=words.map(word=>g.measureText(word).width);
 const space=g.measureText(' ').width+2;
 const total=widths.reduce((sum,w)=>sum+w,space*(words.length-1));
 g.translate(270,701);g.scale(Math.min(1,448/total),1);
 let x=-total/2;
 words.forEach((word,i)=>{
  paint(word,x+widths[i]/2,0,40,i===index?gold:'white',492,8);
  x+=widths[i]+space;
 });
 g.restore();
}

function wordCaption(q,age){
 let plan=cinemaCaptionPlans.get(q.id);
 if(!plan){
  const parts=q.captions.flatMap(([start,text],i)=>{
   const end=q.captions[i+1]?.[0]??q.dur;
   const words=text.split(' ');
   const weights=words.map(word=>Math.max(2,word.replace(/[^\p{L}\p{N}]/gu,'').length)+2);
   const total=weights.reduce((a,b)=>a+b,0);
   let pos=start;
   return words.map((word,j)=>{
    let time=pos;
    if(j){
     const estimate=Math.round(time*30),reach=Math.min(4,Math.round((end-start)*30/words.length/3));
     let best=Infinity;
     for(let frame=estimate-reach;frame<=estimate+reach;frame++){
      if(frame/30<start+.14||frame/30>end-.12)continue;
      const cost=(q.lip[frame]??1)+.095*Math.abs(frame-estimate);
      if(cost<best){best=cost;time=frame/30;}
     }
    }
    pos+=(end-start)*weights[j]/total;
    return {word,time};
   });
  });
  plan=parts.sort((a,b)=>a.time-b.time);
  cinemaCaptionPlans.set(q.id,plan);
 }
 const cue=plan.findLast(c=>c.time<=age)??plan[0];
 if(!cue)return;
 const hit=/singkwenta|grabe|lima|lakasan|baon/i.test(cue.word);
 const bounce=1+.10*Math.exp(-Math.max(0,age-cue.time)*14);
 g.save();g.translate(270,701);g.scale(bounce,bounce);
 paint(cue.word.toUpperCase(),0,0,48,hit?'#ffc053':'#fffaf0',474,8);
 g.restore();
}
const writingStrokes=[
 [[.115,.72],[.19,.24],[.266,.72]],[[.145,.53],[.24,.53]],
 [[.326,.74],[.326,.24],[.407,.54],[.483,.24],[.483,.74]],
 [[.674,.25],[.56,.25],[.56,.73],[.68,.73]],[[.56,.49],[.644,.49]],
 [[.737,.73],[.737,.24],[.863,.73],[.863,.24]],
];
const writingStage={x:-.50,y:.94,z:1.32,w:.78,h:.46};
let paperPlane,heldPaper;
function writeAmen(u,onDesk=true){
 if(!paperPlane){
  const paper=document.createElement('canvas');
  paper.width=768;paper.height=444;
  const texture=new T.CanvasTexture(paper);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());
  const mat=new T.MeshStandardMaterial({map:texture,color:0xfffaf1,roughness:.81});
  const {x,y,z,w,h}=writingStage;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);
  mesh.position.set(x,y+.014,z);
  mesh.rotation.set(-pi/2,0,pi);
  mesh.receiveShadow=true;
  paperPlane={paper,context:paper.getContext('2d'),texture,mesh,progress:-1};
 }
 const {paper,context:c,texture,mesh}=paperPlane;
 c.fillStyle='#fff3d3';c.fillRect(0,0,paper.width,paper.height);
 c.lineWidth=1.4;c.strokeStyle='#b9c6b5';
 for(let y=83;y<paper.height;y+=58){
  c.beginPath();c.moveTo(19,y);c.lineTo(paper.width-20,y);c.stroke();
 }
 c.lineWidth=3;c.strokeStyle='#dca896';
 c.beginPath();c.moveTo(47,14);c.lineTo(47,paper.height-14);c.stroke();

 const segmentLengths=writingStrokes.flatMap(points=>points.slice(1).map((b,i)=>{
  const a=points[i];
  return Math.hypot((b[0]-a[0])*paper.width,(b[1]-a[1])*paper.height);
 }));
 let remaining=cl(u)*segmentLengths.reduce((sum,n)=>sum+n,0);
 let index=0,tip=writingStrokes[0][0];
 c.strokeStyle='#2e2832';c.lineWidth=10;c.lineCap='round';c.lineJoin='round';
 for(const points of writingStrokes){
  if(remaining<=0)break;
  c.beginPath();c.moveTo(points[0][0]*paper.width,points[0][1]*paper.height);
  for(let i=1;i<points.length&&remaining>0;i++){
   const a=points[i-1],b=points[i],length=segmentLengths[index++];
   const fraction=Math.min(1,remaining/length);
   tip=[a[0]+(b[0]-a[0])*fraction,a[1]+(b[1]-a[1])*fraction];
   c.lineTo(tip[0]*paper.width,tip[1]*paper.height);
   remaining-=length;
  }
  c.stroke();
 }
 texture.needsUpdate=true;
 paperPlane.progress=u;
 const {x,y,z,w,h}=writingStage;
 if(onDesk){
  root.add(mesh);
  surface(x,y-.011,z,w+.067,.043,h+.071,'#a5754d',true);
  surface(x+.23,y+.017,z+.237,.19,.046,.043,'#677884');
 }
 return [x-(tip[0]-.5)*w,y+.017,z-(tip[1]-.5)*h];
}
function heldAmen(x,y,z,w,h){
 if(paperPlane?.progress!==1)writeAmen(1,false);
 if(!heldPaper)heldPaper=new T.Mesh(new T.PlaneGeometry(1,1),paperPlane.mesh.material);
 heldPaper.position.set(x,y,z);
 heldPaper.scale.set(w,h,1);
 root.add(heldPaper);
}

function writingMarker(tip,palm){
 const nib=new T.Vector3(...tip);
 const direction=palm.clone().sub(nib).normalize();
 const handDistance=Math.max(.088,nib.distanceTo(palm));
 const orientation=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),direction);
 const section=(from,to,width,color)=>{
  const center=nib.clone().addScaledVector(direction,(from+to)/2);
  const piece=tube(center.x,center.y,center.z,width,to-from,color);
  piece.quaternion.copy(orientation);
 };
 section(.002,.031,.019,'#182027');
 section(.027,.064,.040,'#2d343a');
 section(.061,handDistance+.083,.055,'#1d2632');
 section(handDistance+.034,handDistance+.076,.056,'#f0e7d1');
 section(handDistance+.077,handDistance+.102,.059,'#148680');
 section(handDistance+.099,handDistance+.133,.061,'#1e2834');
}


