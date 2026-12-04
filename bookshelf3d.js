
export async function mountLibrary(host,sections,labels,select,enter){
 const T=await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');
 if(!host.isConnected)return null;
 const {RoundedBoxGeometry}=await import('https://esm.sh/three@0.180.0/examples/jsm/geometries/RoundedBoxGeometry.js');
 if(document.fonts)await Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,1000))]);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene();scene.background=new T.Color(0x3a3026);const camera=new T.PerspectiveCamera(35,1,.1,100);
 scene.add(new T.HemisphereLight(0xffecd1,0x62594b,1.25));const key=new T.DirectionalLight(0xffe4ba,2.5);key.position.set(-5,8,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.025;key.shadow.radius=3;Object.assign(key.shadow.camera,{left:-8,right:8,top:6,bottom:-6,near:.5,far:25});key.shadow.bias=-.0005;scene.add(key);const fill=new T.DirectionalLight(0xc6d5e2,1.1);fill.position.set(5,4,-3);scene.add(fill);
 const palette=['#4d5d40','#75583e','#674941','#4c5662','#795c3d','#3e594f'];
 const depths=[.62,.76,.54,.68,.84,.5], W=2.05,H=3.15;
 const resources=new Set(), geometries=new Set(), mats=new Set();
 function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());resources.add(t);return t}
 function material(opts){const m=new T.MeshPhysicalMaterial(opts);mats.add(m);return m}
 function box(w,h,d,m,parent,x=0,y=0,z=0){const g=new RoundedBoxGeometry(w,h,d,3,Math.min(.055,w/4,h/4,d/4));geometries.add(g);const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
 const grain=tex(512,512,(c,w,h)=>{let seed=17;const im=c.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){seed=(seed*16807)%2147483647;const n=128+((seed%71)-35)+12*Math.sin(x*.7)*Math.sin(y*.9);const j=(y*w+x)*4;im.data[j]=im.data[j+1]=im.data[j+2]=n;im.data[j+3]=255}c.putImageData(im,0,0)});grain.colorSpace=T.NoColorSpace;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3,4);
 const envScene=new T.Scene();envScene.background=new T.Color(0x827361);for(const [x,y,z,w,h,c] of [[-4,5,3,5,4,0xffe3bc],[4,2,1,2,5,0xc2d4ea],[0,5,-4,5,2,0xfff0d0]]){const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));panel.position.set(x,y,z);panel.lookAt(0,0,0);envScene.add(panel)}const pmrem=new T.PMREMGenerator(renderer);const env=pmrem.fromScene(envScene,.05);scene.environment=env.texture;scene.environmentIntensity=.65;pmrem.dispose();envScene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
 function cloth(ctx,w,h,color){ctx.fillStyle=color;ctx.fillRect(0,0,w,h);let seed=97;for(let y=0;y<h;y+=2){seed=(seed*16807)%2147483647;ctx.fillStyle=seed%2?'rgba(255,240,210,.055)':'rgba(0,0,0,.07)';ctx.fillRect(0,y,w,1)}for(let x=0;x<w;x+=3){ctx.fillStyle='rgba(0,0,0,.045)';ctx.fillRect(x,0,1,h)}}
 function gold(ctx,w,h){ctx.strokeStyle='#c4a16a';ctx.lineWidth=3;ctx.strokeRect(28,28,w-56,h-56);ctx.lineWidth=1.5;ctx.strokeRect(42,42,w-84,h-84);ctx.strokeRect(51,51,w-102,h-102);for(const [x,y,sx,sy] of [[54,54,1,1],[w-54,54,-1,1],[54,h-54,1,-1],[w-54,h-54,-1,-1]]){ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);ctx.beginPath();ctx.moveTo(0,62);ctx.bezierCurveTo(48,48,12,6,62,0);ctx.stroke();ctx.restore()}}
 function text(ctx,t,x,y,font,color='#e9d4a6'){ctx.font=font;ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y)}
 const paper=tex(256,512,(c,w,h)=>{c.fillStyle='#dfd0ad';c.fillRect(0,0,w,h);for(let i=0;i<w;i+=3){c.fillStyle=i%9?'#b6a17b':'#f4e6c7';c.fillRect(i,0,1,h)}});const pageMat=material({map:paper,roughness:.95});const pageEnd=material({color:0xe9dbba,roughness:1});
 const wood=tex(1024,256,(c,w,h)=>{c.fillStyle='#59402b';c.fillRect(0,0,w,h);for(let i=0;i<140;i++){c.strokeStyle=i%3?'rgba(20,10,5,.16)':'rgba(220,168,103,.13)';c.beginPath();let y=i*1.9;c.moveTo(0,y);c.bezierCurveTo(w*.3,y+Math.sin(i)*9,w*.7,y-4,w,y+Math.cos(i)*5);c.stroke()}});const woodMat=material({map:wood,roughness:.83});
 box(14,.28,3.2,woodMat,scene,0,-.16,0);box(14,.14,.12,woodMat,scene,0,-.04,1.65);box(14,5,.18,woodMat,scene,0,2.3,-1.85);
 const marks=await Promise.all(sections.map(([k])=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>resolve(null);im.src='chapter-marks/'+k+'.png'})));
 if(!host.isConnected){renderer.dispose();return null}
 const models=[];
 sections.forEach(([k,name,desc,num],i)=>{
 const d=depths[i],group=new T.Group();scene.add(group);const coverTex=tex(768,1152,(c,w,h)=>{cloth(c,w,h,palette[i]);gold(c,w,h);text(c,'VOL. '+num,w/2,145,'32px Georgia');c.fillStyle='#e6d3a8';c.beginPath();c.arc(w/2,450,222,0,Math.PI*2);c.fill();c.strokeStyle='#b99a60';c.lineWidth=5;c.stroke();if(marks[i])c.drawImage(marks[i],w/2-200,250,400,400);text(c,name,w/2,755,'bold 77px "Noto Serif TC",serif');text(c,labels[k],w/2,850,'32px Georgia');text(c,'◇',w/2,1000,'36px Georgia')});
 const spineTex=tex(256,1024,(c,w,h)=>{cloth(c,w,h,palette[i]);c.strokeStyle='#c4a16a';c.lineWidth=3;c.strokeRect(13,15,w-26,h-30);for(const y of [125,150,870,895]){c.fillStyle='#bc9a63';c.fillRect(13,y,w-26,4)}text(c,num,w/2,76,'35px Georgia');[...name].forEach((ch,j)=>text(c,ch,w/2,290+j*110,'bold 75px "Noto Serif TC",serif'));text(c,'◇',w/2,950,'35px Georgia')});
 const clothMat=material({color:palette[i],roughness:.74,bumpMap:grain,bumpScale:.022,sheen:.4,sheenRoughness:.8});const frontMat=material({map:coverTex,roughness:.67,bumpMap:grain,bumpScale:.012,clearcoat:.12,clearcoatRoughness:.65});const spineMat=material({map:spineTex,roughness:.72,bumpMap:grain,bumpScale:.018});const foil=material({color:0xbda06a,metalness:.82,roughness:.38});
 box(W-.10,H-.13,d-.12,[pageMat,pageEnd,pageEnd,pageEnd,pageEnd,pageEnd],group,0,0,0);
 box(W,H,.065,clothMat,group,0,0,-d/2);box(.085,H,d+.07,[clothMat,spineMat,clothMat,clothMat,clothMat,clothMat],group,-W/2+.035,0,0);
 const hinge=new T.Group();hinge.position.set(-W/2,0,d/2);group.add(hinge);box(W,H,.065,[clothMat,clothMat,clothMat,clothMat,frontMat,clothMat],hinge,W/2,0,0);
 for(const y of [-1.17,-1.08,1.08,1.17])box(.12,.035,d+.09,foil,group,-W/2+.035,y,0);
 for(const inset of [.13,.19]){for(const y of [-H/2+inset,H/2-inset])box(W-2*inset,.012,.009,foil,hinge,W/2,y,.04);for(const x of [inset,W-inset])box(.012,H-2*inset,.009,foil,hinge,x,0,.04)}
 
 group.traverse(o=>{o.userData.book=i});models.push({group,hinge,d});
 });
 let active=0,opening=false,frame=0,disposed=false,last=0;let visible=true;const visibility=new IntersectionObserver(es=>{visible=es[0].isIntersecting});visibility.observe(host);const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function resize(){const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.set(0,3.45,Math.max(6.9,10.9/camera.aspect));camera.lookAt(0,1.55,.22);camera.updateProjectionMatrix()}
 const obs=new ResizeObserver(resize);obs.observe(host);host.append(renderer.domElement);resize();renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();host.closest('.codex-library')?.classList.remove('webgl-ready');dispose()},{once:true});
 function target(i){let total=0;const widths=models.map((m,j)=>j===active?2.48:m.d+.13);widths.forEach(w=>total+=w);let x=-total/2;for(let j=0;j<i;j++)x+=widths[j];return x+widths[i]/2}
 const ray=new T.Raycaster(),pointer=new T.Vector2();function hit(e){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObjects(models.map(m=>m.group),true)[0]?.object.userData.book}
 renderer.domElement.addEventListener('pointermove',e=>{renderer.domElement.style.cursor=Number.isInteger(hit(e))?'pointer':'default'});renderer.domElement.addEventListener('click',e=>{const i=hit(e);if(Number.isInteger(i)&&!opening){if(i===active)enter(i);else select(i)}});
 function tick(now=performance.now()){if(!host.isConnected){dispose();return}frame=requestAnimationFrame(tick);const dt=Math.min(.05,Math.max(.001,(now-last)/1000));last=now;if(!visible||document.hidden)return;const k=reduced?1:1-Math.exp(-7*dt);models.forEach((m,i)=>{const chosen=i===active;const x=target(i);m.group.position.x+=(x-m.group.position.x)*k;m.group.position.y+=(H/2+(chosen?.14:0)-m.group.position.y)*k;m.group.position.z+=((chosen?1.05:0)-m.group.position.z)*k;m.group.rotation.y+=((chosen?(opening?0:-.37):Math.PI/2)-m.group.rotation.y)*k;m.hinge.rotation.y+=((chosen&&opening?-2.65:0)-m.hinge.rotation.y)*k});renderer.render(scene,camera)}
 function dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(frame);obs.disconnect();visibility.disconnect();env.dispose();geometries.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());resources.forEach(t=>t.dispose());renderer.dispose();renderer.forceContextLoss()}
 models.forEach((m,i)=>{m.group.position.set(target(i),H/2,0);m.group.rotation.y=Math.PI/2});tick();return {select(i){active=i},open(){opening=true},dispose}
}
