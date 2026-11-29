
(async () => {
  const THREE = await import(
    "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"
  );

  document.body.innerHTML = "";
  document.body.style.cssText =
    "margin:0;overflow:hidden;background:#b8c9d1;font-family:Arial;touch-action:none";

  const css = document.createElement("style");
  css.textContent = `
    #menu{position:absolute;inset:0;z-index:5;display:flex;
    flex-direction:column;justify-content:center;align-items:center;
    gap:14px;background:#0008;color:white}
    #menu h1{font-size:clamp(30px,7vw,55px)}
    button{border:0;border-radius:13px;padding:13px 20px;
    background:#e6b76c;font-weight:bold;font-size:16px}
    #hud{position:absolute;top:12px;left:12px;color:white;
    text-shadow:0 2px 4px black;font-weight:bold}
    #joystick{position:absolute;bottom:22px;left:20px;width:120px;
    height:120px;border-radius:50%;background:#ffffff55;
    border:2px solid white;touch-action:none}
    #stick{position:absolute;left:34px;top:34px;width:48px;
    height:48px;border-radius:50%;background:#fff}
    #eat{position:absolute;right:20px;bottom:35px;display:none;
    background:#80c75b}
    #cameraButton{position:absolute;right:15px;top:55px}
    #hint{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);
    color:white;text-shadow:0 2px 4px black;font-size:12px;white-space:nowrap}
  `;
  document.head.appendChild(css);

  const root = document.createElement("div");
  document.body.appendChild(root);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb8c9d1);
  scene.fog = new THREE.Fog(0xb8c9d1, 25, 55);

  const camera = new THREE.PerspectiveCamera(
    65, innerWidth / innerHeight, .1, 100
  );

  const renderer = new THREE.WebGLRenderer({antialias:true});
  renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
  renderer.shadowMap.enabled = true;
  root.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff,0x77705e,2));

  const sun = new THREE.DirectionalLight(0xffedcf,2.2);
  sun.position.set(-8,15,8);
  sun.castShadow = true;
  scene.add(sun);

  const mat = (color) => new THREE.MeshStandardMaterial({color});

  const M = {
    wall:mat(0xe9dfce),
    wood:mat(0x9b6338),
    lightWood:mat(0xc58b50),
    bedding:mat(0xc5a16d),
    grass:mat(0x6f9c50),
    metal:mat(0x777d80),
    black:mat(0x171719),
    white:mat(0xf2eee5),
    orange:mat(0xc77b36),
    pink:mat(0xd98c91),
    eye:mat(0x090909),
    cucumber:mat(0x4d9b37),
    bowl:mat(0x8eb4c2)
  };

  const solids = [];
  const tunnels = [];
  const cucumbers = [];

  function box(name,x,y,z,w,h,d,material,collide=true){
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w,h,d),material
    );
    m.name=name;
    m.position.set(x,y,z);
    m.castShadow=true;
    m.receiveShadow=true;
    scene.add(m);

    if(collide){
      solids.push({
        x1:x-w/2,x2:x+w/2,
        z1:z-d/2,z2:z+d/2,
        y1:y-h/2,y2:y+h/2
      });
    }
    return m;
  }

  function cylinder(x,y,z,r,h,material){
    const m=new THREE.Mesh(
      new THREE.CylinderGeometry(r,r,h,24),material
    );
    m.position.set(x,y,z);
    m.castShadow=true;
    scene.add(m);
    return m;
  }

  // POKÓJ
  box("podloga",0,-.15,0,30,.3,30,mat(0xb69b78),false);
  box("tylna sciana",0,3,-14.8,30,6,.35,M.wall,false);
  box("lewa sciana",-14.8,3,0,.35,6,30,M.wall,false);
  box("prawa sciana",14.8,3,0,.35,6,30,M.wall,false);

  // KLATKA
  box("podstawa klatki",-6,.18,-6,8,.36,6,M.wood);
  box("trociny",-6,.405,-6,7.65,.09,5.65,M.bedding,false);

  box("tyl klatki",-6,1.35,-8.92,8,1.9,.16,M.wood);
  box("lewa klatka",-9.92,1.2,-6,.16,1.65,5.85,M.wood);
  box("prawa klatka",-2.08,1.2,-6,.16,1.65,5.85,M.wood);

  box("przod lewy",-8.7,1.15,-3.08,2.6,1.6,.15,M.wood);
  box("przod prawy",-3.3,1.15,-3.08,2.6,1.6,.15,M.wood);
  box("przod gora",-6,1.95,-3.08,2.8,.12,.15,M.wood);

  for(let x=-9.5;x<=-2.5;x+=.32){
    if(x>-7.35 && x<-4.65)continue;
    cylinder(x,1,-3.08,.025,1.5,M.metal);
  }

  // DOMKI
  function hut(x,z){
    box("domek",x,.95,z,1.65,.95,1.35,M.wood);
    box("dach",x,1.48,z,1.8,.14,1.5,M.lightWood);
    box("wejscie",x,.48,z+.69,.58,.65,.025,M.black,false);
  }
  hut(-8,-7.2);
  hut(-4.1,-7.2);

  cylinder(-6,.54,-4.5,.48,.18,M.bowl);

// WYBIEG – PRZED KLATKĄ
box("trawa",-6,-.02,1.5,12,.16,9,M.grass,false);

function fence(x,z,w,d){
  box("ogrodzenie",x,.48,z,w,.96,d,M.lightWood);
  box("listwa",x,.99,z,w+.08,.12,d+.08,M.wood);
}

// TYLNA ŚCIANA – Z PRZERWĄ NA PRZEJŚCIE
fence(-9.1,-3,5.8,.16);
fence(-2.9,-3,5.8,.16);

// BOKI
fence(-12,1.5,.16,9);
fence(0,1.5,.16,9);

// PRZEDNIA ŚCIANA
fence(-6,6,12,.16);

  // PRZEJŚCIE Z KLATKI DO WYBIEGU
box("przejscie",-6,.23,-1.75,2.4,.12,2.5,M.lightWood,false);

box("bok przejscia",-7.25,.55,-1.75,.14,1.1,2.5,M.wood);
box("bok przejscia",-4.75,.55,-1.75,.14,1.1,2.5,M.wood);
  // POWIĘKSZONE TUNELE
  function tunnel(x,z,length,rotation=0){
    const group=new THREE.Group();

    const outer=new THREE.Mesh(
      new THREE.CylinderGeometry(.9,.9,length,32,1,true),
      new THREE.MeshStandardMaterial({
        color:0x9b714d,side:THREE.DoubleSide
      })
    );
    outer.rotation.x=Math.PI/2;
    group.add(outer);

    for(const end of [-length/2,length/2]){
      const ring=new THREE.Mesh(
        new THREE.TorusGeometry(.9,.09,12,32),
        M.lightWood
      );
      ring.position.z=end;
      group.add(ring);
    }

    group.position.set(x,.8,z);
    group.rotation.y=rotation;
    scene.add(group);

    tunnels.push({x,z,length,rotation,innerRadius:.72});
  }

  tunnel(-8,-5.1,2.4);
  tunnel(-4,-5.2,2.4);
  tunnel(1,-1.7,2.8,Math.PI/2);
  tunnel(5,3.8,2.8,Math.PI/2);

  // OGÓRKI
  function cucumber(x,z){
    const g=new THREE.Group();
    const m=new THREE.Mesh(
      new THREE.CylinderGeometry(.11,.11,.65,12),
      M.cucumber
    );
    m.rotation.z=Math.PI/2;
    m.position.y=.12;
    g.add(m);
    g.position.set(x,.5,z);
    scene.add(g);
    cucumbers.push(g);
  }

  cucumber(-8.8,-4.2);
  cucumber(-3.3,-4.4);
  cucumber(-6,-7.8);

  // WYSOKOŚĆ PODŁOŻA
  function groundAt(x,z){
    if(x>-9.7 && x<-2.3 && z>-8.7 && z<-3.2)
      return .45;

    if(x>-7.2 && x<-4.8 && z>=-3.2 && z<-.5){
  const t=(z+3.2)/2.7;
  return .45*(1-t);
    }
    return 0;
  }

  // KOLIZJE
  function isBlocked(x,z){
    const radius=.32;
    const ground=groundAt(x,z);

    if(x < -14 || x > 14 || z < -14 || z > 14)
      return true;

    for(const s of solids){
      if(ground+.75<s.y1 || ground>s.y2)continue;

      const cx=Math.max(s.x1,Math.min(x,s.x2));
      const cz=Math.max(s.z1,Math.min(z,s.z2));

      if((x-cx)**2+(z-cz)**2<radius**2)
        return true;
    }

    // Kolizje z bocznymi ściankami tuneli.
    // Wewnątrz tunelu pozostaje wolna przestrzeń.
    for(const t of tunnels){
      const dx=x-t.x;
      const dz=z-t.z;
      const c=Math.cos(t.rotation);
      const s=Math.sin(t.rotation);
      const lx=dx*c-dz*s;
      const lz=dx*s+dz*c;

      if(Math.abs(lz)>t.length/2+.32)continue;

      const centerY=ground+.39;
      const distance=Math.hypot(lx,centerY-.8);

      if(distance>t.innerRadius-.32 && distance<1.25)
        return true;
    }

    return false;
  }

  // ŚWINKI
  function sphere(parent,material,x,y,z,sx,sy,sz){
    const m=new THREE.Mesh(
      new THREE.SphereGeometry(1,24,18),material
    );
    m.position.set(x,y,z);
    m.scale.set(sx,sy,sz);
    m.castShadow=true;
    parent.add(m);
    return m;
  }

  function makePig(name){
    const g=new THREE.Group();
    const isTofik=name==="Tofik";
    const coat=isTofik?M.black:M.white;

    sphere(g,coat,0,.48,0,.48,.38,.67);
    sphere(g,coat,0,.55,.48,.39,.34,.4);

    if(isTofik){
      sphere(g,M.white,-.17,.73,.02,.2,.13,.4);
      sphere(g,M.orange,.22,.69,-.13,.19,.12,.32);
      sphere(g,M.white,0,.57,.72,.24,.2,.13);
      sphere(g,M.orange,-.2,.65,.53,.17,.15,.2);
    }else{
      sphere(g,M.orange,-.2,.72,-.12,.2,.14,.35);
      sphere(g,M.black,.2,.72,.08,.2,.14,.32);
      sphere(g,M.black,.18,.61,.55,.19,.16,.18);
      sphere(g,M.orange,-.18,.59,.63,.17,.14,.14);
    }

    sphere(g,M.pink,0,.39,.82,.16,.11,.13);
    sphere(g,M.eye,-.28,.65,.68,.045,.055,.035);
    sphere(g,M.eye,.28,.65,.68,.045,.055,.035);
    sphere(g,M.pink,-.31,.84,.42,.13,.16,.07);
    sphere(g,M.pink,.31,.84,.42,.13,.16,.07);

    for(const x of [-.3,.3]){
      for(const z of [-.35,.48]){
        sphere(g,M.orange,x,.16,z,.12,.13,.16);
      }
    }

    g.userData.name=name;
    scene.add(g);
    return g;
  }

  const pigs={
    Tofik:makePig("Tofik"),
    Oreo:makePig("Oreo")
  };

  function placePig(p,x,z){
    p.position.set(x,groundAt(x,z)+.01,z);
  }

  placePig(pigs.Tofik,-8.8,-5.2);
  placePig(pigs.Oreo,-3.2,-5.2);

  let player=pigs.Tofik;
  let playing=false;

  // MENU
  const menu=document.createElement("div");
  menu.id="menu";
  menu.innerHTML=`
    <h1>🐹 Tofik i Oreo</h1>
    <p>Wybierz swoją świnkę!</p>
    <button id="tofik">GRAJ TOFIKIEM</button>
    <button id="oreo">GRAJ OREO</button>
  `;
  root.appendChild(menu);

  const hud=document.createElement("div");
  hud.id="hud";
  hud.textContent="Tofik i Oreo Online";
  root.appendChild(hud);

  const controls=document.createElement("div");
  controls.innerHTML=`
    <div id="joystick"><div id="stick"></div></div>
    <button id="eat">ZJEDZ OGÓRKA</button>
    <button id="cameraButton">FIRST PERSON</button>
    <div id="hint">WASD / strzałki • przeciągnij ekran, aby obrócić kamerę</div>
  `;
  root.appendChild(controls);

  const joystick=document.getElementById("joystick");
  const stick=document.getElementById("stick");
  const eatButton=document.getElementById("eat");
  const cameraButton=document.getElementById("cameraButton");

  function startGame(name){
    player=pigs[name];
    playing=true;
    menu.style.display="none";
    hud.textContent="Grasz jako: "+name;
    placePig(pigs.Tofik,-8.8,-5.2);
    placePig(pigs.Oreo,-3.2,-5.2);
  }

  document.getElementById("tofik").onclick=()=>startGame("Tofik");
  document.getElementById("oreo").onclick=()=>startGame("Oreo");

  // STEROWANIE
  const keys={};
  addEventListener("keydown",e=>keys[e.key.toLowerCase()]=true);
  addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);

  let joyX=0,joyY=0,joyActive=false;

  function moveJoy(e){
    const r=joystick.getBoundingClientRect();
    let x=e.clientX-(r.left+r.width/2);
    let y=e.clientY-(r.top+r.height/2);
    const max=43;
    const len=Math.hypot(x,y);
    if(len>max){x=x/len*max;y=y/len*max}
    stick.style.transform=`translate(${x}px,${y}px)`;
    joyX=x/max;
    joyY=y/max;
  }

  joystick.addEventListener("pointerdown",e=>{
    joyActive=true;
    joystick.setPointerCapture(e.pointerId);
    moveJoy(e);
  });
  joystick.addEventListener("pointermove",e=>{
    if(joyActive)moveJoy(e);
  });

  function stopJoy(){
    joyActive=false;
    joyX=0;
    joyY=0;
    stick.style.transform="translate(0,0)";
  }
  joystick.addEventListener("pointerup",stopJoy);
  joystick.addEventListener("pointercancel",stopJoy);

  // KAMERA 360 I FIRST PERSON
  let cameraMode="third";
  let cameraAngle=0;
  let cameraPitch=-.12;
  let cameraDistance=6;
  let dragging=false,lastX=0,lastY=0;

  cameraButton.onclick=()=>{
    cameraMode=cameraMode==="third"?"first":"third";
    cameraButton.textContent=
      cameraMode==="first"?"KAMERA 360°":"FIRST PERSON";
  };

  renderer.domElement.addEventListener("pointerdown",e=>{
    dragging=true;
    lastX=e.clientX;
    lastY=e.clientY;
    renderer.domElement.setPointerCapture(e.pointerId);
  });

  renderer.domElement.addEventListener("pointermove",e=>{
    if(!dragging)return;
    cameraAngle-=(e.clientX-lastX)*.006;
    cameraPitch-=(e.clientY-lastY)*.005;
    cameraPitch=THREE.MathUtils.clamp(cameraPitch,-1.15,1.15);
    lastX=e.clientX;
    lastY=e.clientY;
  });

  renderer.domElement.addEventListener("pointerup",()=>dragging=false);
  renderer.domElement.addEventListener("pointercancel",()=>dragging=false);

  // JEDZENIE
  function nearestCucumber(){
    let best=null,dist=Infinity;
    for(const c of cucumbers){
      if(!c.visible)continue;
      const d=Math.hypot(
        c.position.x-player.position.x,
        c.position.z-player.position.z
      );
      if(d<dist){dist=d;best=c}
    }
    return dist<1.5?best:null;
  }

  function eat(){
    const c=nearestCucumber();
    if(!c)return;
    c.visible=false;
    hud.textContent="Mniam! "+player.userData.name+" zjadł ogórka!";
  }

  eatButton.onclick=eat;
  addEventListener("keydown",e=>{
    if(e.key.toLowerCase()==="e")eat();
  });

  // GŁÓWNA PĘTLA
  const clock=new THREE.Clock();
  const cameraTarget=new THREE.Vector3();

  function animate(){
    requestAnimationFrame(animate);
    const dt=Math.min(clock.getDelta(),.04);

    if(playing){
      let forward=0,side=0;

      if(keys.w||keys.arrowup)forward++;
      if(keys.s||keys.arrowdown)forward--;
      if(keys.a||keys.arrowleft)side--;
      if(keys.d||keys.arrowright)side++;

      forward-=joyY;
      side+=joyX;

      const len=Math.hypot(forward,side);
      if(len>1){forward/=len;side/=len}

      const moveX=side*Math.cos(cameraAngle)+forward*Math.sin(cameraAngle);
      const moveZ=-forward*Math.cos(cameraAngle)+side*Math.sin(cameraAngle);

      const dx=moveX*3.2*dt;
      const dz=moveZ*3.2*dt;

      const nx=player.position.x+dx;
      const nz=player.position.z+dz;

      if(!isBlocked(nx,player.position.z))
        player.position.x=nx;

      if(!isBlocked(player.position.x,nz))
        player.position.z=nz;

      const floor=groundAt(player.position.x,player.position.z);
      player.position.y=THREE.MathUtils.lerp(
        player.position.y,floor+.01,Math.min(1,dt*12)
      );

      if(len>.08){
        const target=Math.atan2(moveX,moveZ);
        let diff=target-player.rotation.y;
        diff=Math.atan2(Math.sin(diff),Math.cos(diff));
        player.rotation.y+=diff*Math.min(1,dt*10);
      }

      eatButton.style.display=nearestCucumber()?"block":"none";

      if(cameraMode==="first"){
        const eye=new THREE.Vector3(
          player.position.x,
          player.position.y+.68,
          player.position.z
        );
        const direction=new THREE.Vector3(
          Math.sin(cameraAngle)*Math.cos(cameraPitch),
          Math.sin(cameraPitch),
          -Math.cos(cameraAngle)*Math.cos(cameraPitch)
        );
        camera.position.copy(eye);
        camera.lookAt(eye.clone().add(direction));
      }else{
        const h=Math.cos(cameraPitch);
        cameraTarget.set(
          player.position.x+Math.sin(cameraAngle)*cameraDistance*h,
          player.position.y+2.1+Math.sin(cameraPitch)*cameraDistance,
          player.position.z+Math.cos(cameraAngle)*cameraDistance*h
        );
        camera.position.lerp(
          cameraTarget,1-Math.exp(-7*dt)
        );
        camera.lookAt(
          player.position.x,
          player.position.y+.45,
          player.position.z
        );
      }
    }

    renderer.render(scene,camera);
  }

  camera.position.set(-2,5,0);
  camera.lookAt(-6,0,-6);
  animate();

  addEventListener("resize",()=>{
    camera.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight);
  });
})();
