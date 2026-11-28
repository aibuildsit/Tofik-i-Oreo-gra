
(async () => {
  // TOFIK I OREO ONLINE — LOBBY BETA 1.1
  // JavaScript + Three.js

  const THREE = await import(
    "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"
  );

  document.body.innerHTML = "";
  document.body.style.cssText = `
    margin:0; overflow:hidden; background:#b9c9d1;
    font-family:Arial,sans-serif; touch-action:none;
  `;

  const style = document.createElement("style");
  style.textContent = `
    *{box-sizing:border-box}
    #game{position:fixed;inset:0}
    canvas{display:block;width:100%;height:100%}
    #menu{
      position:absolute;inset:0;display:flex;flex-direction:column;
      justify-content:center;align-items:center;gap:14px;
      background:linear-gradient(#0005,#0009);
      color:white;text-align:center;z-index:5;
    }
    #menu h1{font-size:clamp(30px,7vw,58px);margin:0;text-shadow:0 3px 8px #000}
    #menu p{margin:0 15px 12px}
    button{
      border:0;border-radius:14px;padding:13px 25px;
      font-size:17px;font-weight:bold;background:#e6b76c;color:#392512;
      box-shadow:0 4px 0 #9c713b;cursor:pointer;
    }
    button:active{transform:translateY(3px);box-shadow:0 1px 0 #9c713b}
    #hud{position:absolute;top:12px;left:12px;color:white;
      text-shadow:0 2px 4px #000;font-weight:bold;pointer-events:none}
    #controls{position:absolute;inset:0;pointer-events:none}
    #joystick{
      position:absolute;left:22px;bottom:25px;width:120px;height:120px;
      border-radius:50%;background:#ffffff55;border:2px solid #fff9;
      pointer-events:auto;touch-action:none;
    }
    #stick{position:absolute;width:48px;height:48px;left:34px;top:34px;
      border-radius:50%;background:#fff9}
    #eat{
      position:absolute;right:22px;bottom:35px;pointer-events:auto;
      display:none;background:#80c75b;color:#18320e;
    }
    #hint{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);
      color:white;text-shadow:0 2px 4px black;font-size:12px;
      white-space:nowrap;pointer-events:none}
  `;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "game";
  document.body.appendChild(root);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb8c9d1);
  scene.fog = new THREE.Fog(0xb8c9d1, 25, 55);

  const camera = new THREE.PerspectiveCamera(
    65, innerWidth / innerHeight, 0.1, 100
  );

  const renderer = new THREE.WebGLRenderer({ antialias:true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  root.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x77705e, 2));

  const sun = new THREE.DirectionalLight(0xffedcf, 2.2);
  sun.position.set(-8, 15, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024,1024);
  scene.add(sun);

  const mats = {
    wall: new THREE.MeshStandardMaterial({color:0xe9dfce}),
    wood: new THREE.MeshStandardMaterial({color:0x9b6338}),
    woodLight: new THREE.MeshStandardMaterial({color:0xc58b50}),
    bedding: new THREE.MeshStandardMaterial({color:0xc5a16d}),
    grass: new THREE.MeshStandardMaterial({color:0x6f9c50}),
    metal: new THREE.MeshStandardMaterial({color:0x777d80,metalness:.65,roughness:.35}),
    black: new THREE.MeshStandardMaterial({color:0x171719}),
    white: new THREE.MeshStandardMaterial({color:0xf2eee5}),
    orange: new THREE.MeshStandardMaterial({color:0xc77b36}),
    pink: new THREE.MeshStandardMaterial({color:0xd98c91}),
    eye: new THREE.MeshStandardMaterial({color:0x090909}),
    cucumber: new THREE.MeshStandardMaterial({color:0x4d9b37}),
    bowl: new THREE.MeshStandardMaterial({color:0x8eb4c2,metalness:.3,roughness:.35})
  };

  const solids = [];

  function box(name,x,y,z,w,h,d,mat,collide=true) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w,h,d), mat
    );
    mesh.name = name;
    mesh.position.set(x,y,z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);

    if(collide){
      solids.push({
        x1:x-w/2, x2:x+w/2,
        z1:z-d/2, z2:z+d/2,
        y1:y-h/2, y2:y+h/2
      });
    }
    return mesh;
  }

  function cylinder(x,y,z,r1,r2,h,mat) {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(r1,r2,h,24),mat
    );
    m.position.set(x,y,z);
    m.castShadow=true;
    m.receiveShadow=true;
    scene.add(m);
    return m;
  }

  // POKÓJ
  box("podloga pokoju",0,-.15,0,30,.3,30,
      new THREE.MeshStandardMaterial({color:0xb69b78}),false);

  box("tylna sciana",0,3,-14.8,30,6,.35,mats.wall,false);
  box("lewa sciana",-14.8,3,0,.35,6,30,mats.wall,false);
  box("prawa sciana",14.8,3,0,.35,6,30,mats.wall,false);

  // KLATKA
  const cage = {x:-6,z:-6,w:8,d:6};
  const cageLeft=-10, cageRight=-2;
  const cageBack=-9, cageFront=-3;

  box("podstawa klatki",-6,.18,-6,8,.36,6,mats.wood);
  box("trociny",-6,.405,-6,7.65,.09,5.65,mats.bedding,false);

  // Tylna i boczne ściany klatki
  box("tylna rama",-6,1.35,-8.92,8,1.9,.16,mats.wood);
  box("lewa rama",-9.92,1.2,-6,.16,1.65,5.85,mats.wood);
  box("prawa rama",-2.08,1.2,-6,.16,1.65,5.85,mats.wood);

  // Przednia ściana z wejściem na środku
  box("przod lewy",-8.7,1.15,-3.08,2.6,1.6,.15,mats.wood);
  box("przod prawy",-3.3,1.15,-3.08,2.6,1.6,.15,mats.wood);
  box("przod gora",-6,1.95,-3.08,2.8,.12,.15,mats.wood);

  // Pręty klatki
  for(let x=-9.5;x<=-2.5;x+=.32){
    if(x>-7.35 && x<-4.65) continue;
    const rod=cylinder(x,.98,-3.08,.025,.025,1.5,mats.metal);
    rod.rotation.z=Math.PI/2;
  }
  for(let z=-8.5;z<=-3.5;z+=.32){
    for(const x of [-9.92,-2.08]){
      const rod=cylinder(x,1.15,z,.023,.023,1.55,mats.metal);
    }
  }

  // DREWNIANE DOMKI
  function hut(x,z,w,d){
    const h=.95;
    box("domek",x,.47+h/2,z,w,h,d,mats.wood);
    box("dach domku",x,1.48,z,w+.12,.14,d+.12,mats.woodLight);
    // wejście
    box("ciemne wejscie",x,.37,z+d/2+.012,.58,.65,.025,mats.black,false);
    // Usunięcie kolizji z wnętrza domku przez otwór jest uproszczone.
  }

  hut(-8,-7.2,1.65,1.35);
  hut(-4.1,-7.2,1.65,1.35);

  // MISKA
  cylinder(-6,.54,-4.5,.48,.38,.18,mats.bowl);

  // OGÓRKI
  const cucumbers=[];
  function cucumber(x,z){
    const g=new THREE.Group();
    const body=new THREE.Mesh(
      new THREE.CylinderGeometry(.11,.11,.65,12),
      mats.cucumber
    );
    body.rotation.z=Math.PI/2;
    body.position.y=.12;
    g.add(body);
    g.position.set(x,.5,z);
    scene.add(g);
    cucumbers.push(g);
  }
  cucumber(-8.8,-4.2);
  cucumber(-3.3,-4.4);
  cucumber(-6,-7.8);

  // WYBIEG — POŁĄCZONY Z KLATKĄ
  box("podloga wybiegu",2,-.02,1.5,12,.16,13,mats.grass,false);

  // Ogrodzenie wybiegu
  const fenceMat=mats.woodLight;
  function fence(x,z,w,d){
    box("ogrodzenie",x,.48,z,w,.96,d,fenceMat,true);
    box("gorna listwa",x,.99,z,w+.08,.12,d+.08,mats.wood,true);
  }

  fence(2,-5,12,.16);
  fence(8,1.5,.16,13);
  fence(2,8,12,.16);

  // Lewa strona z przejściem do łącznika
  fence(-4,-3.9,.16,2.2);
  fence(-4,4.7,.16,6.6);

  // ŁĄCZNIK — przejście z klatki na wybieg
  const rampGeo=new THREE.PlaneGeometry(3.2,2.5,1,1);
  const rampMat=new THREE.MeshStandardMaterial({
    color:0xb18a5c,side:THREE.DoubleSide
  });
  const ramp=new THREE.Mesh(rampGeo,rampMat);
  ramp.rotation.x=-Math.PI/2;
  ramp.position.set(-5.6,.25,-2);
  ramp.receiveShadow=true;
  scene.add(ramp);

  box("bok lacznika lewy",-7.25,.55,-2, .14,1.1,2.5,mats.wood);
  box("bok lacznika prawy",-4,.55,-2,.14,1.1,2.5,mats.wood);

  // TUNELE
  function tunnel(x,z,length,rotation=0){
    const group=new THREE.Group();
    const outer=new THREE.Mesh(
      new THREE.CylinderGeometry(.62,.62,length,32,1,true),
      new THREE.MeshStandardMaterial({
        color:0x9b714d,side:THREE.DoubleSide
      })
    );
    outer.rotation.x=Math.PI/2;
    group.add(outer);

    const ringMat=mats.woodLight;
    for(const end of [-length/2,length/2]){
      const ring=new THREE.Mesh(
        new THREE.TorusGeometry(.62,.07,10,32),
        ringMat
      );
      ring.position.z=end;
      group.add(ring);
    }
    group.position.set(x,.65,z);
    group.rotation.y=rotation;
    scene.add(group);
    return group;
  }

  tunnel(-8,-5.1,1.8);
  tunnel(-4,-5.2,1.8);
  tunnel(1,-1.7,2.2,Math.PI/2);
  tunnel(5,3.8,2.2,Math.PI/2);

  // KOLIZJE — przeszkody, ściany, ogrodzenie i domki
  function isBlocked(x,z,pig){
    const radius=.32;
    const ground=groundAt(x,z);
    const bottom=ground;
    const top=ground+.75;

    if(x < -14 || x > 14 || z < -14 || z > 14) return true;

    for(const s of solids){
      if(top < s.y1 || bottom > s.y2) continue;

      const closestX=Math.max(s.x1,Math.min(x,s.x2));
      const closestZ=Math.max(s.z1,Math.min(z,s.z2));
      const dx=x-closestX;
      const dz=z-closestZ;

      if(dx*dx+dz*dz < radius*radius) return true;
    }

    return false;
  }

  // Wysokość podłoża
  function groundAt(x,z){
    // Trociny w klatce
    if(x>-9.7 && x<-2.3 && z>-8.7 && z<-3.2) return .45;

    // Łącznik: łagodne zejście z poziomu trocin
    if(x>-7.2 && x<-4.05 && z>=-3.2 && z<-.75){
      const t=(z+3.2)/2.45;
      return .45*(1-t);
    }

    return 0;
  }

  // MODELE ŚWINEK
  function sphere(parent,mat,x,y,z,sx,sy,sz){
    const m=new THREE.Mesh(
      new THREE.SphereGeometry(1,24,18),mat
    );
    m.position.set(x,y,z);
    m.scale.set(sx,sy,sz);
    m.castShadow=true;
    m.receiveShadow=true;
    parent.add(m);
    return m;
  }

  function makePig(name,kind){
    const group=new THREE.Group();

    const coat=kind==="Tofik"?mats.black:mats.white;
    sphere(group,coat,0,.48,0,.48,.38,.67);

    // Głowa
    sphere(group,coat,0,.55,.48,.39,.34,.4);

    // Łaty na grzbiecie i głowie
    if(kind==="Tofik"){
      sphere(group,mats.white,-.17,.73,.02,.2,.13,.4);
      sphere(group,mats.orange,.22,.69,-.13,.19,.12,.32);
      sphere(group,mats.white,0,.57,.72,.24,.2,.13);
      sphere(group,mats.orange,-.2,.65,.53,.17,.15,.2);
    }else{
      sphere(group,mats.orange,-.2,.72,-.12,.2,.14,.35);
      sphere(group,mats.black,.2,.72,.08,.2,.14,.32);
      sphere(group,mats.black,.18,.61,.55,.19,.16,.18);
      sphere(group,mats.orange,-.18,.59,.63,.17,.14,.14);
    }

    // Pyszczek
    sphere(group,mats.pink,0,.39,.82,.16,.11,.13);

    // Oczy
    sphere(group,mats.eye,-.28,.65,.68,.045,.055,.035);
    sphere(group,mats.eye,.28,.65,.68,.045,.055,.035);

    // Uszy
    sphere(group,mats.pink,-.31,.84,.42,.13,.16,.07);
    sphere(group,mats.pink,.31,.84,.42,.13,.16,.07);

    // Łapki
    for(const x of [-.3,.3]){
      for(const z of [-.35,.48]){
        sphere(group,mats.orange,x,.16,z,.12,.13,.16);
      }
    }

    group.userData.name=name;
    group.userData.speed=0;
    scene.add(group);
    return group;
  }

  const pigs={
    Tofik:makePig("Tofik","Tofik"),
    Oreo:makePig("Oreo","Oreo")
  };

  let player=pigs.Tofik;
  let playing=false;

  function placePig(pig,x,z){
    pig.position.set(x,groundAt(x,z)+.01,z);
  }

  placePig(pigs.Tofik,-8.8,-5.2);
  placePig(pigs.Oreo,-3.2,-5.2);

  // MENU
  const menu=document.createElement("div");
  menu.id="menu";
  menu.innerHTML=`
    <h1>🐹 Tofik i Oreo</h1>
    <p>Wybierz świnkę i rozpocznij przygodę!</p>
    <button id="chooseTofik">GRAJ TOFIKIEM</button>
    <button id="chooseOreo">GRAJ OREO</button>
  `;
  root.appendChild(menu);

  const hud=document.createElement("div");
  hud.id="hud";
  hud.textContent="Tofik i Oreo Online";
  root.appendChild(hud);

  const controls=document.createElement("div");
  controls.id="controls";
  controls.innerHTML=`
    <div id="joystick"><div id="stick"></div></div>
    <button id="eat">ZJEDZ OGÓRKA</button>
    <div id="hint">WASD / strzałki — ruch • przeciągnij ekran — obrót kamery</div>
  `;
  root.appendChild(controls);

  const joystick=document.getElementById("joystick");
  const stick=document.getElementById("stick");
  const eatButton=document.getElementById("eat");

  document.getElementById("chooseTofik").onclick=()=>{
    player=pigs.Tofik;
    startGame();
  };
  document.getElementById("chooseOreo").onclick=()=>{
    player=pigs.Oreo;
    startGame();
  };

  function startGame(){
    playing=true;
    menu.style.display="none";
    hud.textContent="Grasz jako: "+player.userData.name;
    cameraAngle=0;
    cameraDistance=6;
  }

  // STEROWANIE
  const keys={};
  addEventListener("keydown",e=>keys[e.key.toLowerCase()]=true);
  addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);

  let joyX=0,joyY=0,joyActive=false;

  function moveJoy(e){
    const rect=joystick.getBoundingClientRect();
    let x=e.clientX-(rect.left+rect.width/2);
    let y=e.clientY-(rect.top+rect.height/2);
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
    joyActive=false;joyX=0;joyY=0;
    stick.style.transform="translate(0,0)";
  }
  joystick.addEventListener("pointerup",stopJoy);
  joystick.addEventListener("pointercancel",stopJoy);

  // KAMERA — przeciąganie palcem lub myszką
  let cameraAngle=0;
  let cameraDistance=6;
  let dragging=false,lastX=0,lastY=0;

  renderer.domElement.addEventListener("pointerdown",e=>{
    dragging=true;
    lastX=e.clientX;
    lastY=e.clientY;
    renderer.domElement.setPointerCapture(e.pointerId);
  });
  renderer.domElement.addEventListener("pointermove",e=>{
    if(!dragging)return;
    cameraAngle-=(e.clientX-lastX)*.006;
    cameraDistance=Math.max(3.5,Math.min(10,
      cameraDistance+(e.clientY-lastY)*.015));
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
    setTimeout(()=>{
      if(playing)hud.textContent="Grasz jako: "+player.userData.name;
    },1500);
  }

  eatButton.onclick=eat;
  addEventListener("keydown",e=>{
    if(e.key.toLowerCase()==="e")eat();
  });

  
  // LEPSZY SYSTEM CHODZENIA
  const clock = new THREE.Clock();
  const cameraTarget = new THREE.Vector3();

  const WALK_SPEED = 3.2;
  const TURN_SPEED = 10;

  function animate() {
    requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.04);

    if (playing) {
      let forward = 0;
      let side = 0;

      if (keys.w || keys.arrowup) forward += 1;
      if (keys.s || keys.arrowdown) forward -= 1;
      if (keys.a || keys.arrowleft) side -= 1;
      if (keys.d || keys.arrowright) side += 1;

      forward -= joyY;
      side += joyX;

      const inputLength = Math.hypot(forward, side);

      if (inputLength > 1) {
        forward /= inputLength;
        side /= inputLength;
      }

      // Kierunek względem kamery
      const moveX =
        side * Math.cos(cameraAngle) +
        forward * Math.sin(cameraAngle);

      const moveZ =
        -forward * Math.cos(cameraAngle) +
        side * Math.sin(cameraAngle);

      const dx = moveX * WALK_SPEED * dt;
      const dz = moveZ * WALK_SPEED * dt;

      // Oddzielne sprawdzanie kolizji X i Z
      const nextX = player.position.x + dx;
      const nextZ = player.position.z + dz;

      if (!isBlocked(nextX, player.position.z, player)) {
        player.position.x = nextX;
      }

      if (!isBlocked(player.position.x, nextZ, player)) {
        player.position.z = nextZ;
      }

      // Dopasowanie wysokości do podłoża
      const floor = groundAt(
        player.position.x,
        player.position.z
      );

      player.position.y = THREE.MathUtils.lerp(
        player.position.y,
        floor + 0.01,
        Math.min(1, dt * 12)
      );

      // Obracanie świnki w kierunku ruchu
      if (inputLength > 0.08) {
        const targetRotation = Math.atan2(moveX, moveZ);

        let difference =
          targetRotation - player.rotation.y;

        difference = Math.atan2(
          Math.sin(difference),
          Math.cos(difference)
        );

        player.rotation.y += difference *
          Math.min(1, dt * TURN_SPEED);
      }

      // Animacja lekkiego podskakiwania podczas chodzenia
      const moving = inputLength > 0.08;
      player.userData.speed = moving ? 1 : 0;

      const bounce = moving
        ? Math.abs(Math.sin(performance.now() * 0.012)) * 0.035
        : 0;

      player.position.y += bounce;

      // Kamera podąża za graczem
      cameraTarget.set(
        player.position.x +
          Math.sin(cameraAngle) * cameraDistance,
        player.position.y + 2.6,
        player.position.z +
          Math.cos(cameraAngle) * cameraDistance
      );

      camera.position.lerp(cameraTarget, 1 - Math.exp(-7 * dt));
      camera.lookAt(
        player.position.x,
        player.position.y + 0.45,
        player.position.z
      );

      // Przycisk jedzenia
      eatButton.style.display =
        nearestCucumber() ? "block" : "none";
    }

    renderer.render(scene, camera);
  }

  camera.position.set(-2, 5, 0);
  camera.lookAt(-6, 0, -6);
  animate();
