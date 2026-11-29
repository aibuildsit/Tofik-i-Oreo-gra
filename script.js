
(async () => {
  const THREE = await import(
    "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"
  );

  document.body.innerHTML = "";
  document.body.style.cssText =
    "margin:0;overflow:hidden;background:#d8d0c2;font-family:Arial;touch-action:none";

  const css = document.createElement("style");
  css.textContent = `
    #menu{position:absolute;inset:0;z-index:5;display:flex;
    flex-direction:column;justify-content:center;align-items:center;
    gap:14px;background:#0009;color:white}
    #menu h1{font-size:clamp(30px,7vw,55px);margin:0}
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
  scene.background = new THREE.Color(0xd8d0c2);
  scene.fog = new THREE.Fog(0xd8d0c2, 35, 75);

  const camera = new THREE.PerspectiveCamera(
    65, innerWidth / innerHeight, .1, 150
  );

  const renderer = new THREE.WebGLRenderer({antialias:true});
  renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.shadowMap.enabled = true;
  root.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff,0x77705e,2));

  const sun = new THREE.DirectionalLight(0xffedcf,2.1);
  sun.position.set(-8,18,10);
  sun.castShadow = true;
  scene.add(sun);

  const mat = color => new THREE.MeshStandardMaterial({color});

  const M = {
    floor:mat(0xb69b78),
    wall:mat(0xe9dfce),
    wood:mat(0x946039),
    lightWood:mat(0xc58b50),
    bedding:mat(0xc5a16d),
    grass:mat(0x719b50),
    metal:mat(0x292d30),
    black:mat(0x171719),
    white:mat(0xf2eee5),
    orange:mat(0xc77b36),
    pink:mat(0xd98c91),
    eye:mat(0x090909),
    cucumber:mat(0x4d9b37),
    bowl:mat(0x8eb4c2)
  };

  const solids = [];
  const cucumbers = [];

  // OBIEKTY I KOLIZJE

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
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(r,r,h,24),material
    );
    m.position.set(x,y,z);
    m.castShadow=true;
    scene.add(m);
    return m;
  }

  // POKÓJ

  box("podloga",0,-.2,0,40,.4,40,M.floor,false);
  box("tylna sciana",0,3,-19.8,40,6,.3,M.wall,false);
  box("lewa sciana",-19.8,3,0,.3,6,40,M.wall,false);
  box("prawa sciana",19.8,3,0,.3,6,40,M.wall,false);

  // MEBLE W POKOJU – WIĘKSZA SKALA

const furnitureWood = mat(0x80502f);
const sofaMat = mat(0x668b91);
const carpetMat = mat(0x9b7665);

// DUŻY DYWAN
box("duzy dywan",8,-.08,-5,9,.08,6,carpetMat,false);

// DUŻA SOFA
box("sofa siedzisko",8,.9,-7,5,.65,1.8,sofaMat);
box("sofa oparcie",8,1.75,-7.8,5,1.3,.3,sofaMat);
box("sofa bok lewy",5.55,1.15,-7, .4,1.0,1.8,sofaMat);
box("sofa bok prawy",10.45,1.15,-7,.4,1.0,1.8,sofaMat);

// DUŻY STOLIK
box("stolik blat",8,1.0,-3.5,3.5,.18,2,furnitureWood);
box("stolik noga",8,.5,-3.5,.35,1,.35,furnitureWood);

// SZAFKA RTV
box("szafka RTV",14,1.0,-10,4,.9,1.2,furnitureWood);

// TELEWIZOR
box("telewizor",14,2.7,-10.65,3.5,2,.15,M.black);

// REGAŁ
box("regal",15,2,-3,2.2,4,.8,furnitureWood);

for(let y of [.7,1.6,2.5,3.4]){
  box("polka",15,y,-2.55,2,.12,.65,M.lightWood);
}

// DUŻA ROŚLINA
cylinder(11,.5,-1,.6,1, furnitureWood);
sphere(scene,mat(0x398044),11,2,-1,.8,1.2,.8);
  // KLATKA

  const cageX=-5;
  const cageZ=-6;

  box("podstawa klatki",cageX,.22,cageZ,9,.44,6.5,M.wood,false);
  box("podloze klatki",cageX,.47,cageZ,8.7,.08,6.2,M.bedding,false);

  // ŚCIANY KLATKI

  box("tyl klatki",-5,1.45,-9.2,9,1.9,.15,M.wood);
  box("lewa klatka",-9.5,1.4,-6,.15,1.8,6.3,M.wood);
  box("prawa klatka",-.5,1.4,-6,.15,1.8,6.3,M.wood);

  // PRZÓD KLATKI – OTWÓR NA PRZEJŚCIE

  box("przod lewy",-8.1,1.3,-2.8,2.8,1.6,.15,M.wood);
  box("przod prawy",-1.9,1.3,-2.8,2.8,1.6,.15,M.wood);

  // GÓRNA LISTWA

  box("gorna listwa lewa",-8.1,2.15,-2.8,2.8,.12,.15,M.lightWood);
  box("gorna listwa prawa",-1.9,2.15,-2.8,2.8,.12,.15,M.lightWood);

  // PRĘTY KLATKI

  for(let x=-9.2;x<=-.8;x+=.32){
    if(x>-6.55 && x<-3.45)continue;
    cylinder(x,1.2,-2.8,.025,1.4,M.metal);
  }

  function hut(x,z){
  // ŚCIANY BOCZNE
  box("domek lewy bok",x-.8,1.0,z,.12,1.0,1.5,M.wood);
  box("domek prawy bok",x+.8,1.0,z,.12,1.0,1.5,M.wood);

  // TYLNA ŚCIANA
  box("domek tyl",x,1.0,z-.7,1.7,1.0,.12,M.wood);

  // PRZÓD – DWA KAWAŁKI Z SZEROKIM WEJŚCIEM
  box("domek przod lewy",x-.72,1.0,z+.7,.26,1.0,.12,M.wood);
  box("domek przod prawy",x+.72,1.0,z+.7,.26,1.0,.12,M.wood);

  // DACH
  box("dach",x,1.55,z,1.9,.16,1.7,M.lightWood,false);
  }

  // MISKA

  cylinder(-5,.59,-4.1,.42,.18,M.bowl);

  // WYBIEG

  const penX=-5;
  const penZ=4.8;

  box("trawa wybiegu",penX,-.02,penZ,13,.16,11,M.grass,false);

  function fence(x,z,w,d){
    box("ogrodzenie",x,.55,z,w,1.1,d,M.metal);
    box("gorna listwa",x,1.12,z,w+.08,.08,d+.08,M.black);
  }

  fence(-11.5,4.8,.13,11);
  fence(1.5,4.8,.13,11);
  fence(-5,10.3,13,.13);

  // TYŁ WYBIEGU – OTWÓR NA KLAPKĘ

  fence(-8.9,-.7,5.2,.13);
  fence(-1.1,-.7,5.2,.13);

  // KLAPKA / PRZEJŚCIE – WYPROSTOWANE

  const ramp = new THREE.Mesh(
    new THREE.BoxGeometry(3.1,.22,4.2),
    M.lightWood
  );

  ramp.position.set(-5,.28,-.7);
  ramp.rotation.set(0,0,0);
  ramp.castShadow=true;
  ramp.receiveShadow=true;
  scene.add(ramp);

  // BOCZNE KRAWĘDZIE PRZEJŚCIA

  box("rampa bok lewy",-6.6,.40,-.7,.12,.3,4.2,M.wood);
  box("rampa bok prawy",-3.4,.40,-.7,.12,.3,4.2,M.wood);

  // TUNELE

  function tunnel(x,z,length,rotation=0){
    const group=new THREE.Group();

    const outer=new THREE.Mesh(
      new THREE.CylinderGeometry(.72,.72,length,32,1,true),
      new THREE.MeshStandardMaterial({
        color:0x9b714d,side:THREE.DoubleSide
      })
    );
    outer.rotation.x=Math.PI/2;
    group.add(outer);

    for(const end of [-length/2,length/2]){
      const ring=new THREE.Mesh(
        new THREE.TorusGeometry(.72,.08,12,32),
        M.lightWood
      );
      ring.position.z=end;
      group.add(ring);
    }

    group.position.set(x,.72,z);
    group.rotation.y=rotation;
    scene.add(group);
  }

  tunnel(-9,3,2.5);
  tunnel(-1,5,2.5,Math.PI/2);

  // MOSTEK

  box("mostek",-8,.12,7,2.4,.18,1.1,M.wood,false);

  // DOMEK W WYBIEGU

  
function smallHut(x,z,color){
  box("domek bok lewy",x-.85,.55,z,.12,1.0,1.5,color);
  box("domek bok prawy",x+.85,.55,z,.12,1.0,1.5,color);

  box("domek tyl",x,.55,z-.7,1.8,1.0,.12,color);

  box("domek przod lewy",x-.75,.55,z+.7,.3,1.0,.12,color);
  box("domek przod prawy",x+.75,.55,z+.7,.3,1.0,.12,color);

  box("dach domku",x,1.1,z,1.95,.15,1.65,M.lightWood,false);
}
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

    g.position.set(x,.1,z);
    scene.add(g);
    cucumbers.push(g);
  }

  cucumber(-8,2);
  cucumber(-2,3);
  cucumber(-8,8);
  cucumber(-4,7);

  // WYSOKOŚĆ PODŁOŻA

  function groundAt(x,z){
    // Wnętrze klatki
    if(x>-9.35 && x<-.65 && z>-9.0 && z<-3.0)
      return .51;

    // PŁASKA KLAPKA – BEZ POCHYLENIA
    if(x>-6.45 && x<-3.55 && z>=-3.0 && z<1.4)
      return .28;

    return 0;
  }

  // KOLIZJE

  const pigRadius=.48;

  function isBlocked(x,z){
    const ground=groundAt(x,z);

    if(x < -18 || x > 18 || z < -18 || z > 18)
      return true;

    for(const s of solids){
      if(ground+.9<s.y1 || ground+.05>s.y2)continue;

      const cx=Math.max(s.x1,Math.min(x,s.x2));
      const cz=Math.max(s.z1,Math.min(z,s.z2));

      if((x-cx)**2+(z-cz)**2<pigRadius**2)
        return true;
    }

    return false;
  }

  // MODELE ŚWINEK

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

    // TOFIK JEST JAŚNIEJSZY, OREO CIEMNIEJSZY
    const coat=isTofik?M.white:M.black;

    // TUŁÓW
    sphere(g,coat,0,.48,0,.55,.42,.72);

    // GŁOWA
    sphere(g,coat,0,.58,.52,.43,.36,.43);

    if(isTofik){
      // JASNE FUTERKO I POMARAŃCZOWE ŁATKI
      sphere(g,M.orange,-.17,.77,.03,.23,.14,.43);
      sphere(g,M.orange,.23,.72,-.15,.22,.14,.35);
      sphere(g,M.white,0,.58,.88,.25,.19,.14);
      sphere(g,M.orange,-.22,.66,.56,.18,.16,.2);
    }else{
      // CIEMNE FUTERKO I JAŚNIEJSZE ŁATKI
      sphere(g,M.orange,-.2,.75,-.1,.22,.15,.37);
      sphere(g,M.white,.22,.75,.05,.22,.15,.35);
      sphere(g,M.white,.18,.62,.65,.2,.17,.19);
      sphere(g,M.orange,-.18,.62,.72,.18,.15,.15);
    }

    // NOS
    sphere(g,M.pink,0,.4,.94,.17,.12,.13);

    // OCZY
    sphere(g,M.eye,-.31,.68,.78,.045,.055,.035);
    sphere(g,M.eye,.31,.68,.78,.045,.055,.035);

    // USZY
    sphere(g,M.pink,-.34,.88,.47,.14,.17,.08);
    sphere(g,M.pink,.34,.88,.47,.14,.17,.08);

    // ŁAPKI
    for(const x of [-.34,.34]){
      for(const z of [-.42,.48]){
        sphere(g,M.orange,x,.16,z,.13,.14,.17);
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

  // SPAWNY

  const SPAWN={
    Tofik:{x:-7.1,z:-5.2},
    Oreo:{x:-2.9,z:-5.2}
  };

  function placePig(p,x,z){
    p.position.set(x,groundAt(x,z)+.01,z);
    p.rotation.set(0,0,0);
  }

  placePig(pigs.Tofik,SPAWN.Tofik.x,SPAWN.Tofik.z);
  placePig(pigs.Oreo,SPAWN.Oreo.x,SPAWN.Oreo.z);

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

    placePig(pigs.Tofik,SPAWN.Tofik.x,SPAWN.Tofik.z);
    placePig(pigs.Oreo,SPAWN.Oreo.x,SPAWN.Oreo.z);
  }

  document.getElementById("tofik").onclick=()=>startGame("Tofik");
  document.getElementById("oreo").onclick=()=>startGame("Oreo");

  // KLAWIATURA

  const keys={};

  addEventListener("keydown",e=>{
    keys[e.key.toLowerCase()]=true;
  });

  addEventListener("keyup",e=>{
    keys[e.key.toLowerCase()]=false;
  });

  // JOYSTICK

  let joyX=0,joyY=0,joyActive=false;

  function moveJoy(e){
    const r=joystick.getBoundingClientRect();
    let x=e.clientX-(r.left+r.width/2);
    let y=e.clientY-(r.top+r.height/2);
    const max=43;
    const len=Math.hypot(x,y);

    if(len>max){
      x=x/len*max;
      y=y/len*max;
    }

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

  // KAMERA 360

  let cameraMode="third";
  let cameraAngle=0;
  let cameraPitch=-.12;
  let cameraDistance=7;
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

  // JEDZENIE OGÓRKÓW

  function nearestCucumber(){
    let best=null,dist=Infinity;

    for(const c of cucumbers){
      if(!c.visible)continue;

      const d=Math.hypot(
        c.position.x-player.position.x,
        c.position.z-player.position.z
      );

      if(d<dist){
        dist=d;
        best=c;
      }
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

      if(len>1){
        forward/=len;
        side/=len;
      }

      const moveX=side*Math.cos(cameraAngle)-forward*Math.sin(cameraAngle);
const moveZ=forward*Math.cos(cameraAngle)+side*Math.sin(cameraAngle);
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
          player.position.y+.72,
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
          player.position.y+2.2+Math.sin(cameraPitch)*cameraDistance,
          player.position.z+Math.cos(cameraAngle)*cameraDistance*h
        );

        camera.position.lerp(
          cameraTarget,1-Math.exp(-7*dt)
        );

        camera.lookAt(
          player.position.x,
          player.position.y+.48,
          player.position.z
        );
      }
    }

    renderer.render(scene,camera);
  }

  camera.position.set(-1,7,9);
  camera.lookAt(-5,0,-6);
  animate();

  addEventListener("resize",()=>{
    camera.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight);
  });
})();
