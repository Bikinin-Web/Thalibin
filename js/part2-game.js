/* ============================================================
   PART 2 — GAMEPLAY: player, rig, NPC, needs, ekonomi, misi,
   sholat, kuis, properti, kendaraan, combat, sakit, sanksi
   ============================================================ */
'use strict';

/* ---------- RIG KARAKTER ---------- */
function makeRig(gender,rank){
  const g=new THREE.Group();const parts={};
  const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.75});
  const skin=mat(0xd9a878),baju=rank==='kyai'?mat(0xf6efe0):rank==='asatidz'?mat(0x14523f):mat(gender==='putra'?0xe9e2cf:0x2e6b52);
  const celana=mat(gender==='putra'?0x2a3a34:0x1c4a3a);
  const box=(w,h,d,m)=>{const x=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);x.castShadow=true;return x};
  const hips=new THREE.Group();hips.position.y=.95;g.add(hips);parts.hips=hips;
  const torso=box(.52,.62,.3,baju);torso.position.y=.31;hips.add(torso);parts.torso=torso;
  if(gender==='putri'){const rok=box(.6,.75,.42,celana);rok.position.y=-.32;hips.add(rok)}
  const headG=new THREE.Group();headG.position.y=.78;hips.add(headG);parts.head=headG;
  const head=box(.3,.3,.28,skin);head.position.y=.15;headG.add(head);
  const mata=box(.26,.05,.02,mat(0x1a1a1a));mata.position.set(0,.18,.15);headG.add(mata);
  if(gender==='putra'){const peci=box(.32,.14,.3,mat(rank==='kyai'?0xf6efe0:0x1a1a1a));peci.position.y=.34;headG.add(peci);
    if(rank==='kyai'){const sorban=box(.36,.1,.34,mat(0xd4a017));sorban.position.y=.28;headG.add(sorban)}}
  else{const hjb=box(.38,.4,.36,mat(rank==='kyai'?0xf6efe0:0x14523f));hjb.position.y=.12;headG.add(hjb);
    const hjb2=box(.44,.3,.1,mat(rank==='kyai'?0xf6efe0:0x14523f));hjb2.position.set(0,-.12,.14);headG.add(hjb2)}
  const arm=(side)=>{const s=new THREE.Group();s.position.set(side*.34,.55,0);hips.add(s);
    const up=box(.14,.34,.14,baju);up.position.y=-.17;s.add(up);
    const lo=new THREE.Group();lo.position.y=-.34;s.add(lo);
    const l=box(.12,.3,.12,skin);l.position.y=-.15;lo.add(l);
    return{root:s,lo}};
  parts.armL=arm(-1);parts.armR=arm(1);
  const leg=(side)=>{const s=new THREE.Group();s.position.set(side*.15,0,0);hips.add(s);
    const up=box(.17,.42,.17,celana);up.position.y=-.21;s.add(up);
    const lo=new THREE.Group();lo.position.y=-.42;s.add(lo);
    const l=box(.15,.4,.15,gender==='putra'?celana:mat(0x1c4a3a));l.position.y=-.2;lo.add(l);
    const ft=box(.16,.1,.26,mat(0x2a2a2a));ft.position.set(0,-.42,.05);lo.add(ft);
    return{root:s,lo}};
  parts.legL=leg(-1);parts.legR=leg(1);
  // nametag
  parts.rig=g;parts.parts=parts;
  g.userData.parts=parts;
  return g;
}
function rigPose(rig,pose,t){
  const p=rig.userData.parts;if(!p)return;
  const L=(o,ax,v)=>{o.rotation[ax]=U.lerp(o.rotation[ax],v,.25)};
  const reset=()=>{L(p.hips,'x',0);L(p.torso,'x',0);L(p.head,'x',0);
    L(p.armL.root,'x',0);L(p.armR.root,'x',0);L(p.armL.root,'z',.08);L(p.armR.root,'z',-.08);
    L(p.armL.lo,'x',0);L(p.armR.lo,'x',0);
    L(p.legL.root,'x',0);L(p.legR.root,'x',0);L(p.legL.lo,'x',0);L(p.legR.lo,'x',0);
    p.hips.position.y=U.lerp(p.hips.position.y,.95,.25);p.hips.rotation.y=U.lerp(p.hips.rotation.y,0,.25)};
  switch(pose){
    case'walk':{reset();const s=Math.sin(t*9),c=Math.cos(t*9);
      p.legL.root.rotation.x=s*.6;p.legR.root.rotation.x=-s*.6;
      p.legL.lo.rotation.x=Math.max(0,-s)*.7;p.legR.lo.rotation.x=Math.max(0,s)*.7;
      p.armL.root.rotation.x=-s*.5;p.armR.root.rotation.x=s*.5;break}
    case'run':{reset();const s=Math.sin(t*13);
      p.legL.root.rotation.x=s*.9;p.legR.root.rotation.x=-s*.9;
      p.legL.lo.rotation.x=Math.max(0,-s)*1.1;p.legR.lo.rotation.x=Math.max(0,s)*1.1;
      p.armL.root.rotation.x=-s*.8;p.armR.root.rotation.x=s*.8;p.torso.rotation.x=.15;break}
    case'sit':{reset();p.hips.position.y=U.lerp(p.hips.position.y,.55,.25);
      p.legL.root.rotation.x=-1.5;p.legR.root.rotation.x=-1.5;p.legL.lo.rotation.x=1.5;p.legR.lo.rotation.x=1.5;break}
    case'qiyam':{reset();p.armL.root.rotation.x=-.5;p.armR.root.rotation.x=-.5;p.armL.lo.rotation.x=-.5;p.armR.lo.rotation.x=-.5;p.head.rotation.x=.12;break}
    case'rukuk':{reset();p.torso.rotation.x=1.35;p.head.rotation.x=-.5;
      p.armL.root.rotation.x=-1.4;p.armR.root.rotation.x=-1.4;p.legL.lo.rotation.x=.1;p.legR.lo.rotation.x=.1;break}
    case'itidal':{reset();p.armL.root.rotation.z=.25;p.armR.root.rotation.z=-.25;break}
    case'sujud':{reset();p.hips.position.y=U.lerp(p.hips.position.y,.42,.3);p.torso.rotation.x=2.2;
      p.legL.root.rotation.x=1.5;p.legR.root.rotation.x=1.5;p.legL.lo.rotation.x=1.4;p.legR.lo.rotation.x=1.4;
      p.armL.root.rotation.x=-2.6;p.armR.root.rotation.x=-2.6;break}
    case'duduk':{reset();p.hips.position.y=U.lerp(p.hips.position.y,.5,.25);
      p.legL.root.rotation.x=-1.4;p.legR.root.rotation.x=-1.5;p.legL.lo.rotation.x=1.6;p.legR.lo.rotation.x=1.5;break}
    case'salam':{reset();p.head.rotation.y=.6;break}
    case'sleep':{reset();p.hips.position.y=U.lerp(p.hips.position.y,.62,.2);p.hips.rotation.x=-Math.PI/2;break}
    case'eat':{reset();p.armR.root.rotation.x=-1.8;p.armR.lo.rotation.x=-1.2;p.head.rotation.x=.15+Math.sin(t*6)*.08;break}
    case'wudhu':{reset();p.torso.rotation.x=.5;const s=Math.sin(t*5);
      p.armL.root.rotation.x=-1+s*.3;p.armR.root.rotation.x=-1-s*.3;p.armL.lo.rotation.x=-.6;p.armR.lo.rotation.x=-.6;break}
    case'ngaji':{reset();p.hips.position.y=U.lerp(p.hips.position.y,.5,.25);
      p.legL.root.rotation.x=-1.5;p.legR.root.rotation.x=-1.5;p.legL.lo.rotation.x=1.6;p.legR.lo.rotation.x=1.6;
      p.armL.root.rotation.x=-.9;p.armR.root.rotation.x=-.9;p.armL.root.rotation.z=.3;p.armR.root.rotation.z=-.3;p.head.rotation.x=.35;break}
    case'salim':{reset();p.torso.rotation.x=.35;p.armR.root.rotation.x=-1.1;p.head.rotation.x=.3;break}
    case'sapa':{reset();p.armR.root.rotation.x=-2.4;p.armR.root.rotation.z=-.3;p.armR.lo.rotation.z=Math.sin(t*8)*.4;break}
    case'punch':{reset();p.armR.root.rotation.x=-1.5;p.armR.lo.rotation.x=0;p.torso.rotation.y=-.4;break}
    case'ride':{reset();p.hips.position.y=U.lerp(p.hips.position.y,.75,.25);
      p.legL.root.rotation.x=-1.2;p.legR.root.rotation.x=-1.2;p.legL.lo.rotation.x=1.2;p.legR.lo.rotation.x=1.2;
      p.armL.root.rotation.x=-.9;p.armR.root.rotation.x=-.9;break}
    default:reset();
  }
}
function makeNameTag(text,color){
  const c=document.createElement('canvas');c.width=256;c.height=56;const x=c.getContext('2d');
  x.fillStyle='rgba(10,32,25,.75)';W.roundRect(x,8,8,240,40,12);x.fill();
  x.fillStyle=color||'#f2c14e';x.font='bold 22px "Plus Jakarta Sans",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text.slice(0,18),128,28);
  const t=new THREE.CanvasTexture(c);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));
  s.scale.set(2.6,.57,1);s.position.y=2.35;return s;
}
function makeBubble(rig,text){
  if(rig.userData.bubble){rig.remove(rig.userData.bubble);rig.userData.bubble.material.map.dispose()}
  const c=document.createElement('canvas');c.width=320;c.height=72;const x=c.getContext('2d');
  x.fillStyle='rgba(246,239,224,.95)';W.roundRect(x,4,4,312,56,14);x.fill();
  x.fillStyle='#12211b';x.font='16px "Plus Jakarta Sans",sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.fillText(text.slice(0,34),160,32);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));
  s.scale.set(3.4,.77,1);s.position.y=2.95;rig.add(s);rig.userData.bubble=s;rig.userData.bubbleT=6;
}

/* ============================================================
   GAME STATE
   ============================================================ */
const G = {
  me:null,playing:false,speed:1,extraTime:0,baseReal:Date.now(),
  player:null,npcs:[],others:{},inside:null,riding:null,
  keys:{},joy:{x:0,y:0},cam:{yaw:Math.PI,pitch:.42,dist:9},
  pray:null,emote:null,sleeping:false,mission:null,missionSkip:'',
  eventDone:'',absenDone:'',quizActive:null,quizSubs:[],customMissions:[],
  props:{},myVeh:null,ball:null,ballV:{x:0,y:0,z:0},
  lastSave:0,lastSync:0,lastMin:0,lastHud:0,lastMap:0,lastChatPoll:0,lastAnn:0,annSeen:0,
  interactTarget:null,punchCd:0,hits:0,warned:0,stepT:0,
  photos:[],chatRoom:null,chatOpen:false,npcChatT:0,
  audioSlots:[],audioPlayed:{},lastAudioDay:'',
  menuAngle:0,dead:false,

  worldNow(){return G.baseReal+(Date.now()-G.baseReal)+G.extraTime},
  wd(){return new Date(G.worldNow())},
  setSpeed(s){G.speed=s;document.getElementById('speedSel').value=String(s)},

  init(){
    // bola
    const ball=new THREE.Mesh(new THREE.SphereGeometry(.35,14,10),new THREE.MeshStandardMaterial({color:0xf6efe0,roughness:.4}));
    ball.castShadow=true;ball.position.set(W.field.x,.35,W.field.z);W.scene.add(ball);G.ball=ball;
    G.makeNPCs();
  },

  makeNPCs(){
    const names=[['putra','Fahri'],['putra','Zaki'],['putra','Ilham'],['putra','Rizky'],['putra','Hanif'],['putra','Salman'],['putra','Bilal'],['putra','Yusuf'],['putra','Faris'],['putra','Dimas'],['putra','Arif'],['putra','Umar'],['putri','Nadia'],['putri','Salsa'],['putri','Zahra'],['putri','Maryam'],['putri','Khadijah'],['putri','Fatimah'],['putri','Hana'],['putri','Laila'],['putri','Salma'],['putri','Intan'],['putri','Alya'],['putri','Ruqayyah']];
    const R=U.rng(202);
    names.forEach(([g,n],i)=>{
      const rig=makeRig(g,'santri');
      const side=g==='putra'?-1:1;
      const x=side*(100+R()*160),z=-200+R()*400;
      rig.position.set(x,0,z);
      rig.add(makeNameTag(n+' • Santri',g==='putra'?'#f2c14e':'#c9b0ff'));
      W.scene.add(rig);
      G.npcs.push({id:'npc'+i,nama:n,gender:g,rig,x,z,tx:x,tz:z,state:'wander',pose:'idle',t:R()*10,speed:1.5+R()*.6,chatT:10+R()*40,health:100,flee:0,zone:g});
    });
  },

  async startSession(profile){
    G.me=profile;Net.meId=profile.id;
    G.extraTime=profile.extra_time||0;G.baseReal=Date.now();
    G.playing=true;G.dead=false;G.sleeping=false;G.pray=null;G.emote=null;G.inside=null;G.riding=null;
    G.props=await Net.props();G.quizSubs=await Net.mySubs(profile.id);
    G.audioSlots=await Net.audio();
    try{G.photos=JSON.parse(localStorage.getItem('pat_photos_'+profile.id))||[]}catch(e){G.photos=[]}
    // rig player
    if(G.player)W.scene.remove(G.player);
    G.player=makeRig(profile.gender,profile.rank);
    G.player.add(makeNameTag(profile.nama,'#f2c14e'));
    const px=profile.pos_x||0,pz=profile.pos_z||270;
    G.player.position.set(px,0,pz);W.scene.add(G.player);
    G.cam.yaw=Math.PI;
    // cek status
    const now=G.worldNow();
    if(profile.ban_until&&profile.ban_until>now){UI.showBan();return}
    if(profile.status==='sakit'&&profile.sick_until>now){UI.showSick();return}
    if(profile.status==='sakit'&&profile.sick_until<=now){G.me.status='normal';G.me.health=60;UI.toast('Alhamdulillah, Anda sembuh dari UKS!','ok')}
    G.monthlyTick();
    G.refreshMission(true);
    UI.enterGame();
    UI.toast(`Assalamu’alaikum, ${profile.nama}! Selamat datang di Pesantren Alam Thalibin 🕌`,'ok');
    setTimeout(()=>UI.toast('Ikuti misi jadwal (opsional) untuk naik tingkat: Santri 1–12 → Asatidz 1–7 → Kyai.','info'),2500);
    setTimeout(()=>UI.toast('Tekan H untuk panduan. Jaga wudhu & kiblat saat sholat!','info'),5500);
    const ann=await Net.lastAnnounce();if(ann)G.annSeen=ann.id||ann.ts||0;
  },

  logout(){
    if(G.me)G.saveNow();
    G.playing=false;G.me=null;
    if(G.player){W.scene.remove(G.player);G.player=null}
    W.disposeInterior();W.setWaypoint(null);AudioSys.stopSlot();
    UI.exitGame();
  },

  saveNow(){
    if(!G.me)return;
    const p=G.me;
    if(G.player&&!G.inside){p.pos_x=G.player.position.x;p.pos_z=G.player.position.z}
    p.extra_time=G.extraTime;
    Net.save(p);
  },

  /* ---------- EKONOMI ---------- */
  total(p){return p.dinar*10+p.dirham},
  pay(amountDirham,note){ // amount dalam dirham
    if(G.total(G.me)<amountDirham){UI.toast('Dinar/dirham tidak cukup!','bad');AudioSys.sfx('error');return false}
    let t=G.total(G.me)-amountDirham;
    G.me.dinar=Math.floor(t/10);G.me.dirham=t%10;
    Net.tx(G.me.id,'keluar',-amountDirham,note);AudioSys.sfx('coin');return true;
  },
  earn(amountDirham,note){
    let t=G.total(G.me)+amountDirham;
    G.me.dinar=Math.floor(t/10);G.me.dirham=t%10;
    Net.tx(G.me.id,'masuk',amountDirham,note);AudioSys.sfx('coin');
  },
  monthlyTick(){
    const d=G.wd();const key=d.getFullYear()+'-'+d.getMonth();
    if(d.getDate()>=1&&G.me.last_stipend!==key){
      G.me.last_stipend=key;
      const R=Math.random;let stipend=0,spp=0,label='';
      if(G.me.rank==='santri'){stipend=R()<.15?0:10+Math.floor(R()*6);spp=1+Math.floor(R()*3);label='SPP santri'}
      else if(G.me.rank==='asatidz'){stipend=60+Math.floor(R()*31);spp=5+Math.floor(R()*4);label='Biaya hidup asatidz'}
      else if(G.me.rank==='kyai'){stipend=150+Math.floor(R()*151);spp=0;label=''}
      if(G.me.role==='admin'){stipend=0;spp=0}
      if(stipend>0){G.earn(stipend*10,'Gaji bulanan '+G.me.rank);UI.toast(`🪙 Gaji bulanan tiba: ${stipend} dinar!`,'ok')}
      else if(G.me.rank==='santri')UI.toast('Bulan ini Anda tidak mendapat kiriman dinar — bersabar & tetap semangat!','warn');
      if(spp>0){
        if(G.total(G.me)>=spp*10){G.pay(spp*10,label);UI.toast(`📋 ${label} dibayar: ${spp} dinar.`,'info')}
        else UI.toast(`⚠️ ${label} ${spp} dinar belum terbayar — tabung dari misi!`,'warn');
      }
      // properti sewa kedaluwarsa
      Object.entries(G.props).forEach(([id,pr])=>{
        if(pr.mode==='sewa'&&pr.expires&&pr.expires<G.worldNow()){
          delete G.props[id];Net.setProp(id,{owner_id:'',owner_nama:'',mode:'',expires:0,price:0,listed:false,list_price:0});
          if(pr.owner_id===G.me.id)UI.toast('Masa sewa kamar Anda telah habis.','warn');
        }});
      G.saveNow();
    }
  },

  /* ---------- XP & TINGKAT ---------- */
  xpNeed(){const p=G.me;
    if(p.rank==='santri')return 100+80*p.level;
    if(p.rank==='asatidz')return 800+400*p.level;
    return 5000;},
  addXP(n,silent){
    const p=G.me;if(p.role==='admin')return;
    p.xp+=n;
    if(!silent)UI.toast(`+${n} XP ✨`,'ok');
    while(p.xp>=G.xpNeed()){
      p.xp-=G.xpNeed();
      if(p.rank==='santri'){
        if(p.level>=12){p.rank='asatidz';p.level=1;UI.levelUp('🎓 Masyaallah! Anda diangkat menjadi ASATIDZ Tingkat 1','Kini Anda mengajar dan menerima 60–90 dinar/bulan. Biaya hidup 5–8 dinar/bulan. Terus berkhidmah!');G.rebuildRig()}
        else{p.level++;UI.levelUp(`⬆️ Santri Tingkat ${p.level}`,'Istiqamah sedikit demi sedikit lebih dicintai daripada amal besar yang terputus.')}
      }else if(p.rank==='asatidz'){
        if(p.level>=7){p.rank='kyai';p.level=1;p.kyai_since=G.worldNow();UI.levelUp('👳 KYAI — Masa Khidmah 5 Tahun','Anda kini kyai: hidup bebas seperti kyai, gaji 150–300 dinar/bulan, tanpa SPP. Namun tetap bukan admin. Masa khidmah 5 tahun dimulai.');G.rebuildRig()}
        else{p.level++;UI.levelUp(`⬆️ Asatidz Tingkat ${p.level}`,'Ilmu yang diamalkan adalah cahaya.')}
      }else{UI.levelUp('🌟 Kyai — Keberkahan Bertambah','Lima tahun khidmah: mendidik dengan kasih sayang dan keteladanan.')}
      AudioSys.sfx('level');
    }
  },
  rebuildRig(){
    const pos=G.player.position.clone(),rot=G.player.rotation.y;
    W.scene.remove(G.player);
    G.player=makeRig(G.me.gender,G.me.rank);
    G.player.add(makeNameTag(G.me.nama,'#f2c14e'));
    G.player.position.copy(pos);G.player.rotation.y=rot;W.scene.add(G.player);
  },

  /* ---------- MISI ---------- */
  locTarget(loc){
    const g=G.me.gender;const near=(type,zone)=>{
      const list=W.buildings.filter(b=>b.type===type&&(!zone||b.zone===zone||b.zone==='umum'));
      if(!list.length)return null;
      const p=G.player.position;
      return list.sort((a,b)=>U.dist(p.x,p.z,a.x,a.z)-U.dist(p.x,p.z,b.x,b.z))[0];
    };
    switch(loc){
      case'masjid':return near('masjid');
      case'kelas':return near('kelas',g);
      case'dapur':return near('dapur');
      case'kamar':{const owned=Object.entries(G.props).find(([id,pr])=>pr.owner_id===G.me.id);
        if(owned)return W.buildings.find(b=>b.id===owned[0]);return near('asrama',g)}
      case'halaqah':return near('perpus')||near('musholla',g);
      case'aula':return W.buildings.find(b=>b.type==='aula'&&b.zone==='umum');
      case'lapangan':return{x:W.field.x,z:W.field.z,name:'Lapangan Bola',w:W.field.w,d:W.field.d};
      default:return near('aula');
    }
  },
  refreshMission(force){
    const d=G.wd();
    if(CAL.isPerpulangan(d)){G.mission=null;if(force)UI.toast('🏡 Masa perpulangan — tidak ada misi. Bebas eksplorasi, HP aktif!','ok');return}
    const ev=CAL.eventToday(d);
    if(ev&&G.eventDone!==CAL.dkey(d)){
      const t=G.locTarget(ev.loc);
      G.mission={key:'ev_'+ev.date,title:'🎉 '+ev.name,desc:`Hadiri acara di ${t.name} selama ${ev.hours} jam (waktu dunia). Hadir lalu tetap di lokasi.`,loc:t,type:'event',needMs:ev.hours*3600000,acc:0,xp:ev.xp||100,checked:false};
      return;
    }
    const cm=G.customMissions.find(m=>{const t=U.hhmm(d);return t>=m.start&&t<=m.end});
    if(cm&&G.missionSkip!==cm.id){
      const t=G.locTarget(cm.lokasi)||{x:0,z:62,name:'Aula'};
      G.mission={key:cm.id,title:'📌 '+cm.judul,desc:'Misi khusus dari pengasuh. Hadir di lokasi hingga waktu selesai.',loc:t,type:'custom',needMs:(cm.durasi||30)*60000,acc:0,xp:cm.xp||50,checked:false};
      return;
    }
    const s=SCHED.current(d);
    const key=CAL.dkey(d)+'_'+s.key;
    if(G.missionSkip===key){G.mission=null;return}
    if(G.mission&&G.mission.key===key&&!force)return;
    const t=G.locTarget(s.loc)||{x:0,z:0,name:'Masjid Agung'};
    G.mission={key,title:s.title,desc:s.desc,loc:t,type:s.type,rakaat:s.rakaat,xp:s.xp,needMs:s.type==='event'?3600000:0,acc:0,checked:false,done:false};
  },
  missionUpdate(dt){
    const m=G.mission;if(!m||m.done)return;
    const p=G.player.position;const t=m.loc;
    const inZone=G.inside?(G.inside.id===t.id)||(t.type==='lapangan'):U.dist(p.x,p.z,t.x,t.z)<Math.max(t.w||10,t.d||10)/2+6;
    m.inZone=inZone;
    if(m.type==='event'||m.type==='custom'){
      if(inZone){
        if(!m.checked){m.checked=true;UI.toast('✅ Anda tercatat hadir di '+t.name+'. Tetap di lokasi hingga selesai.','ok');Net.attend(G.me.id,G.me.nama,t.name,m.key)}
        m.acc+=dt*1000*G.speed;
        if(m.acc>=m.needMs){m.done=true;G.addXP(m.xp);G.earn(50,'Bonus misi '+m.title);
          if(m.key.startsWith('ev_'))G.eventDone=CAL.dkey(G.wd());
          UI.toast('🎉 Misi selesai: '+m.title+'! +'+m.xp+' XP, +5 dirham','ok');AudioSys.sfx('goal');
          setTimeout(()=>G.refreshMission(true),1500);}
      }
    }
  },
  missionCredit(type,rakaat){
    const m=G.mission;if(!m||m.done)return;
    if(m.type==='sholat'&&type==='sholat'&&(!m.rakaat||m.rakaat===rakaat)&&m.inZone){G.completeSimple()}
    else if(m.type===type&&m.inZone){G.completeSimple()}
    else if(m.type==='kelas'&&type==='absen'){G.completeSimple()}
    else if(m.type==='makan'&&type==='makan'){G.completeSimple()}
    else if(m.type==='tidur'&&type==='sleep'){G.completeSimple()}
    else if(m.type==='ngaji'&&type==='ngaji'){G.completeSimple()}
  },
  completeSimple(){
    const m=G.mission;m.done=true;G.addXP(m.xp);
    UI.toast('✅ Misi selesai: '+m.title,'ok');AudioSys.sfx('ok');
    setTimeout(()=>G.refreshMission(true),1200);
  },

  /* ---------- NEEDS & KESEHATAN ---------- */
  needsUpdate(dtWorld){
    const p=G.me;if(p.role==='admin')return;
    const mins=dtWorld/60000;const d=G.wd();const h=d.getHours()+d.getMinutes()/60;
    const puasaActive=p.puasa&&CAL.isRamadhan(d)&&h>=4.3&&h<17.9;
    if(!puasaActive){p.hunger=U.clamp(p.hunger-mins*(100/(16*60)),0,100);p.thirst=U.clamp(p.thirst-mins*(100/(10*60)),0,100)}
    if(G.sleeping){p.energy=U.clamp(p.energy+mins*(100/(6*60)),0,100);p.health=U.clamp(p.health+mins*.8,0,100)}
    else p.energy=U.clamp(p.energy-mins*(100/(18*60)),0,100);
    // begadang 22:00–03:45
    const begadang=(h>=22||h<3.75)&&!G.sleeping;
    if(begadang){p.health=U.clamp(p.health-mins*.9,0,100);p.energy=U.clamp(p.energy-mins*.5,0,100);
      if(Math.random()<mins*.15)UI.toast('🌙 Sudah larut malam — kesehatan turun karena begadang. Tidurlah!','warn')}
    if(p.hunger<=0)p.health=U.clamp(p.health-mins*.6,0,100);
    if(p.thirst<=0)p.health=U.clamp(p.health-mins*.8,0,100);
    if(p.energy<=0)p.health=U.clamp(p.health-mins*.4,0,100);
    if(p.hunger>50&&p.thirst>50&&p.energy>40&&!begadang)p.health=U.clamp(p.health+mins*.35,0,100);
    if(p.health<25&&p.status==='normal')G.fallSick();
  },
  fallSick(){
    const p=G.me;const sev=U.clamp(Math.ceil((25-p.health)/1.4)+Math.floor(Math.random()*4),1,20);
    p.status='sakit';p.sick_until=G.worldNow()+sev*86400000;p.sick_days=sev;
    G.sleeping=false;G.pray=null;
    // teleport visual ke UKS
    const uks=W.buildings.find(b=>b.type==='uks');
    if(uks&&G.player){G.player.position.set(uks.x,0,uks.z+uks.d/2+2);p.pos_x=uks.x;p.pos_z=uks.z+uks.d/2+2}
    G.saveNow();AudioSys.sfx('error');
    UI.showSick();
  },
  buyMed(kind){
    const p=G.me;const now=G.worldNow();
    const meds={ringan:{cost:5,heal:20,days:1,label:'Obat ringan'},kuat:{cost:20,heal:50,days:3,label:'Obat kuat'},vitamin:{cost:10,heal:10,days:1,label:'Vitamin',energy:40}};
    const m=meds[kind];if(!m)return;
    if(!G.pay(m.cost,m.label))return;
    p.health=U.clamp(p.health+m.heal,0,100);
    if(m.energy)p.energy=U.clamp(p.energy+m.energy,0,100);
    if(p.status==='sakit'&&p.sick_until>now){
      p.sick_until-=m.days*86400000;
      if(p.sick_until<=now){p.status='normal';p.health=Math.max(p.health,60);UI.hideSick();UI.toast('Alhamdulillah, sembuh berkat obat & izin Allah!','ok');G.saveNow();UI.enterGame()}
      else UI.toast(`💊 ${m.label} diminum. Sisa perawatan berkurang ${m.days} hari.`,'ok');
    }else UI.toast(`💊 ${m.label} diminum. Kesehatan +${m.heal}.`,'ok');
    G.saveNow();UI.refreshSick();
  },

  /* ---------- COMBAT & SANKSI ---------- */
  punch(){
    if(G.punchCd>0||G.pray||G.sleeping)return;
    G.punchCd=.6;G.emote={name:'punch',t:0,dur:.4};AudioSys.sfx('punch');
    G.me.wudhu=false;
    const p=G.player.position;const dir=new THREE.Vector3(Math.sin(G.player.rotation.y),0,Math.cos(G.player.rotation.y));
    // NPC target
    let hit=null;
    G.npcs.forEach(n=>{if(U.dist(p.x,p.z,n.x,n.z)<2.2){const to=new THREE.Vector3(n.x-p.x,0,n.z-p.z).normalize();if(to.dot(dir)>.3)hit=n}});
    const otherList=Object.values(G.others);
    let hitPlayer=null;
    otherList.forEach(o=>{if(o.rig&&U.dist(p.x,p.z,o.rig.position.x,o.rig.position.z)<2.2)hitPlayer=o});
    if(hit){
      hit.health-=15;hit.flee=4;makeBubble(hit.rig,'Aduh! Astaghfirullah! 😣');
      G.hits++;
      if(hit.health<=0){G.killSantri(hit.nama);hit.health=100;hit.flee=8}
      else if(G.hits>=3){G.hits=0;G.applySanction('fine',2+Math.floor(Math.random()*4),'Memukul santri berulang kali')}
      else UI.toast('⚠️ Memukul sesama santri adalah kezaliman! Hentikan atau kena ta’zir.','warn');
    }else if(hitPlayer){
      const nh=Math.max(0,(hitPlayer.health||100)-15);
      Net.hitPlayer(hitPlayer.id,nh);G.hits++;
      if(nh<=0)G.killSantri(hitPlayer.nama);
      else if(G.hits>=3){G.hits=0;G.applySanction('fine',2+Math.floor(Math.random()*4),'Memukul pemain berulang kali')}
      else UI.toast('⚠️ Anda memukul pemain lain! Ini tercatat.','warn');
    }
  },
  killSantri(nama){
    const ban=Math.random()<.45;
    if(ban){const days=7+Math.floor(Math.random()*11);G.applySanction('ban',days,'Menyakiti berat santri '+nama)}
    else G.applySanction('fine',5+Math.floor(Math.random()*11),'Menyakiti berat santri '+nama);
  },
  applySanction(kind,val,reason){
    const p=G.me;const now=G.worldNow();
    if(kind==='ban'){
      p.ban_until=now+val*86400000;p.status='ban';
      Net.sanctionPlayer(p.id,'ban',p.ban_until,0,reason);
      G.saveNow();UI.showBan(reason,val);
    }else{
      const fine=val*10;
      if(G.total(p)>=fine){G.pay(fine,'Denda ta’zir: '+reason);UI.toast(`⚖️ Ta’zir: denda ${val} dinar karena ${reason}.`,'bad')}
      else{p.ban_until=now+7*86400000;p.status='ban';Net.sanctionPlayer(p.id,'ban',p.ban_until,0,reason+' (denda tak terbayar)');G.saveNow();UI.showBan(reason+' — denda tak terbayar, larangan 7 hari',7)}
      AudioSys.sfx('error');
    }
  },

  /* ---------- EMOTES & IBADAH ---------- */
  nearTap(){
    const p=G.player.position;
    if(G.inside&&G.inside.type==='toilet')return true;
    return W.buildings.some(b=>b.type==='wudhu'&&U.dist(p.x,p.z,b.x,b.z)<Math.max(b.w,b.d)/2+3);
  },
  inMasjid(){return G.inside&&(G.inside.type==='masjid'||G.inside.type==='musholla')},
  facingQibla(){
    const deg=((G.player.rotation.y*180/Math.PI)%360+360)%360;
    // rig menghadap +z lokal; arah dunia = yaw. kiblat 295°
    let diff=Math.abs(deg-CFG.QIBLA_DEG);if(diff>180)diff=360-diff;
    return diff<30;
  },
  emote(name){
    if(G.pray||G.sleeping||G.dead)return;
    if(name==='wudhu'){
      if(!G.nearTap()){UI.toast('🚰 Wudhu harus dekat kran air — cari Tempat Wudhu di peta (M).','warn');return}
      G.emote={name:'wudhu',t:0,dur:8,steps:['Niat & basuh telapak tangan','Membasuh wajah','Membasuh tangan hingga siku','Mengusap sebagian kepala','Membasuh kaki hingga mata kaki','Tertib — sempurna']};
      UI.toast('Berwudu… ikuti urutan fardu wudu Syafi‘i.','info');
    }
    else if(name==='sholat'){UI.openPrayer()}
    else if(name==='ngaji'){
      G.emote={name:'ngaji',t:0,dur:20};UI.toast('📖 Tilawah… tetaplah bersama Al-Qur’an.','info');
    }
    else if(name==='salim'||name==='sapa'){
      const p=G.player.position;
      let target=null;
      G.npcs.forEach(n=>{if(U.dist(p.x,p.z,n.x,n.z)<2.6)target=n});
      if(!target){UI.toast('Tidak ada santri lain di dekat Anda untuk '+(name==='salim'?'salim':'disapa')+'.','warn');return}
      G.emote={name,t:0,dur:2};
      if(name==='salim'){makeBubble(target.rig,'Wa’alaikumussalam 🤝');G.addXP(5,true);UI.toast('🤝 Salim & salam — adab kepada sesama (+5 XP).','ok');AudioSys.sfx('salam')}
      else{makeBubble(target.rig,'Wa’alaikumussalam, '+G.me.nama+'!');UI.toast('👋 Assalamu’alaikum!','ok');AudioSys.sfx('salam')}
      target.state='idle';target.chatT=20;
    }
  },
  emoteUpdate(dt){
    const e=G.emote;if(!e)return;
    e.t+=dt;
    if(e.name==='wudhu'){const step=Math.floor(e.t/e.dur*e.steps.length);
      if(step!==e.lastStep){e.lastStep=step;if(e.steps[step])UI.toast('💧 '+e.steps[step],'info')}}
    if(e.name==='ngaji'&&Math.floor(e.t)%5===0&&Math.floor(e.t)!==e.lastTick){e.lastTick=Math.floor(e.t);G.addXP(2,true)}
    if(e.t>=e.dur){
      if(e.name==='wudhu'){G.me.wudhu=true;UI.toast('✅ Wudhu sempurna — siap sholat!','ok');AudioSys.sfx('ok')}
      if(e.name==='ngaji'){G.missionCredit('ngaji');UI.toast('📖 Tilawah selesai.','ok')}
      G.emote=null;
    }
  },

  /* ---------- SHOLAT ---------- */
  prayStart(rakaatSel){
    const p=G.me;
    if(!p.wudhu){UI.toast('❌ Belum berwudu! “Suci dari hadas” adalah syarat sah salat. Cari kran 🚰.','bad');AudioSys.sfx('error');return}
    if(!G.facingQibla()){UI.toast('🧭 Belum menghadap kiblat (±295°). Putar badan Anda — lihat kompas di panel.','bad');AudioSys.sfx('error');return}
    let rakaat=2,mode='fardu';
    if(rakaatSel==='t2'){rakaat=2;mode='tarawih'}
    else if(rakaatSel==='w1'){rakaat=1;mode='witir'}
    else if(rakaatSel==='w3'){rakaat=3;mode='witir'}
    else rakaat=parseInt(rakaatSel);
    G.pray={rakaat,mode,r:1,phase:0,t:0,phases:[
      {n:'Qiyam — Al-Fatihah',pose:'qiyam',dur:6,txt:'بِسْمِ اللَّهِ الرَّحْمٰنِ الرَّحِيْمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِيْنَ'},
      {n:'Rukuk',pose:'rukuk',dur:3.5,txt:'سُبْحَانَ رَبِّيَ الْعَظِيْمِ وَبِحَمْدِهِ'},
      {n:'I’tidal',pose:'itidal',dur:2.5,txt:'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ'},
      {n:'Sujud',pose:'sujud',dur:3.5,txt:'سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ'},
      {n:'Duduk antara dua sujud',pose:'duduk',dur:2.5,txt:'رَبِّ اغْفِرْ لِي وَارْحَمْنِي وَاجْبُرْنِي'},
      {n:'Sujud',pose:'sujud',dur:3.5,txt:'سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ'}
    ]};
    UI.closeAll();UI.prayHUD(true);AudioSys.sfx('click');
    if(G.emote)G.emote=null;
  },
  prayUpdate(dt){
    const pr=G.pray;if(!pr)return;
    pr.t+=dt;
    const ph=pr.phases[pr.phase];
    const isLast=pr.r===pr.rakaat&&pr.phase>=pr.phases.length-1;
    if(pr.t>=ph.dur){
      pr.t=0;pr.phase++;
      if(pr.phase>=pr.phases.length){
        pr.phase=0;pr.r++;
        if(pr.r>pr.rakaat){
          // tasyahud & salam
          G.pray=null;UI.prayHUD(false);
          const d=G.wd();const h=d.getHours()+d.getMinutes()/60;
          let label='sunnah';
          if(pr.mode==='fardu'){
            if(pr.rakaat===2&&h>=4&&h<6)label='Subuh';
            else if(pr.rakaat===3&&h>=17.5&&h<19)label='Maghrib';
            else if(pr.rakaat===4&&h>=11.5&&h<13.5)label='Dzuhur';
            else if(pr.rakaat===4&&h>=15&&h<17)label='Ashar';
            else if(pr.rakaat===4&&h>=19&&h<21)label='Isya';
          }else if(pr.mode==='tarawih'){label='Tarawih';G.me.tarawih=(G.me.tarawih||0)+2;
            if(G.me.tarawih>=20){UI.toast('🌙 Tarawih 20 rakaat sempurna (amalan masyhur Syafi‘i)! Lanjutkan witir.','ok');G.me.tarawih=0;G.addXP(30,true)}
          }else if(pr.mode==='witir')label='Witir';
          G.addXP(20);UI.toast(`🕌 Sholat ${label} ${pr.rakaat} rakaat selesai. Semoga diterima Allah 🤲`,'ok');
          AudioSys.sfx('salam');
          G.missionCredit('sholat',pr.rakaat);
          return;
        }
      }
    }
    const cur=pr.phases[pr.phase];
    UI.prayHUDUpdate(cur,pr);
  },

  /* ---------- INTERAKSI ---------- */
  findInteract(){
    const p=G.player.position;let best=null,bd=2.6;
    const consider=(x,z,label,fn,data)=>{const d=U.dist(p.x,p.z,x,z);if(d<bd){bd=d;best={label,fn,data,x,z}}};
    if(G.inside){
      const b=G.inside;const c=Math.cos(b.rot),s=Math.sin(b.rot);
      W.interior.items.forEach(it=>{
        const wx=b.x+it.x*c-it.z*s,wz=b.z+it.x*s+it.z*c;
        let label=it.label;
        if(it.type==='shop'&&it.shop==='kantin')label='🏪 Kantin — beli makan/minum';
        if(it.type==='kitchen'){const meal=SCHED.mealNow(G.wd());label=meal?`🍲 Makan gratis — ${meal.name}`:'🍲 Dapur — tunggu jam makan (06:00 / 11:30 / 17:30)'}
        if(it.type==='pharmacy')label='💊 Apotek UKS — beli obat';
        if(it.type==='bed')label='🛏️ Tidur di kasur';
        if(it.type==='chair')label='🪑 Duduk';
        if(it.type==='board')label='📋 Papan kelas — absen & kuis';
        if(it.type==='exit')label='🚪 Keluar bangunan';
        consider(wx,wz,label,()=>G.doInteract(it),it);
      });
    }else{
      // pintu
      W.buildings.forEach(b=>{
        if(!b.enter)return;
        const c=Math.cos(b.rot),s=Math.sin(b.rot);
        const dx=b.x+(0)*c-(b.d/2+1)*s,dz=b.z+(0)*s+(b.d/2+1)*c;
        const d=U.dist(p.x,p.z,dx,dz);
        if(d<bd){bd=d;best={label:`🚪 ${b.name} — masuk`,fn:()=>G.enterBuilding(b),x:dx,z:dz}}
        // papan properti
        if(b.price&&d<4){const pr=G.props[b.id];
          if(!pr||!pr.owner_id)best.label=`🏠 ${b.name} — DIJUAL ${b.price} dinar (E)`;
          else if(pr.owner_id===G.me.id)best.label=`🏠 ${b.name} — milik Anda (E untuk kelola)`;}
      });
      // wudhu luar
      W.buildings.forEach(b=>{if(b.type==='wudhu'){const d=U.dist(p.x,p.z,b.x,b.z);if(d<Math.max(b.w,b.d)/2+2&&d<bd+2){bd=Math.min(bd,d);best={label:'🚰 Berwudu di kran (E)',fn:()=>G.emote('wudhu'),x:b.x,z:b.z}}}});
      // gazebo duduk
      W.buildings.forEach(b=>{if(b.type==='gazebo'&&U.dist(p.x,p.z,b.x,b.z)<3){const d=U.dist(p.x,p.z,b.x,b.z);if(d<bd){bd=d;best={label:'🪑 Duduk di gazebo',fn:()=>G.sitOutside(),x:b.x,z:b.z}}}});
      // kios
      W.buildings.forEach(b=>{if(b.type==='kios'&&U.dist(p.x,p.z,b.x,b.z)<3){const d=U.dist(p.x,p.z,b.x,b.z);if(d<bd){bd=d;best={label:'🏪 Kios — beli makanan/minuman',fn:()=>UI.openShop('kantin'),x:b.x,z:b.z}}}});
      // dealer
      if(U.dist(p.x,p.z,W.dealerPos.x,W.dealerPos.z)<4)best={label:'🛵 Dealer kendaraan listrik',fn:()=>UI.openVehicles(),x:W.dealerPos.x,z:W.dealerPos.z};
      // bola
      if(U.dist(p.x,p.z,G.ball.position.x,G.ball.position.z)<2)best={label:'⚽ Tendang bola!',fn:()=>G.kickBall(),x:G.ball.position.x,z:G.ball.position.z};
      // NPC
      G.npcs.forEach(n=>{const d=U.dist(p.x,p.z,n.x,n.z);if(d<2.4&&d<bd){bd=d;best={label:`🤝 Salim & sapa ${n.nama}`,fn:()=>G.emote('salim'),x:n.x,z:n.z}}});
      // kendaraan sendiri
      if(G.myVeh&&G.vehMesh&&U.dist(p.x,p.z,G.vehMesh.position.x,G.vehMesh.position.z)<2.5)best={label:'🛵 Naik kendaraan (E)',fn:()=>G.mount(),x:G.vehMesh.position.x,z:G.vehMesh.position.z};
      if(G.riding)best={label:'🛵 Turun kendaraan (E)',fn:()=>G.dismount(),x:p.x,z:p.z};
    }
    G.interactTarget=best;
    UI.setPrompt(best?best.label:null);
  },
  interact(){if(G.interactTarget){AudioSys.sfx('click');G.interactTarget.fn()}},
  doInteract(it){
    switch(it.type){
      case'exit':G.exitBuilding();break;
      case'bed':G.sleep();break;
      case'chair':G.sitOutside();break;
      case'shop':UI.openShop(it.shop);break;
      case'pharmacy':UI.openShop('uks');break;
      case'kitchen':{
        const meal=SCHED.mealNow(G.wd());
        const d=G.wd();const h=d.getHours()+d.getMinutes()/60;
        if(G.me.puasa&&CAL.isRamadhan(d)&&h>=4.3&&h<17.9){UI.toast('❌ Anda berpuasa! Makan siang membatalkan puasa.','bad');G.me.puasa=false;return}
        if(!meal){UI.toast('Belum jam makan. Jadwal dapur: 06:00–07:00, 11:30–13:00, 17:30–18:40.','warn');return}
        G.eat(60,25,'Makan bersama di dapur ('+meal.name+')');G.missionCredit('makan');break}
      case'board':G.absenCheck(true);break;
      case'niat':{const h=G.wd().getHours();if(h>=20||h<4){G.me.puasa=true;UI.toast('🌙 Niat puasa Ramadan untuk besok — tabayyun niat di malam hari (Syafi‘i).','ok');G.addXP(10,true)}else UI.toast('Niat puasa dilakukan malam hari (20:00–04:00).','warn');break}
      case'toiletUse':G.me.wudhu=false;UI.toast('🚽 Buang hajat — wudhu batal. Berwudu lagi sebelum sholat.','info');break;
      case'garden':G.addXP(8,true);UI.toast('🌱 Merawat tanaman — tafakur alam (+8 XP).','ok');break;
      case'ngajiSpot':G.emote('ngaji');break;
      case'mihrab':UI.toast('🧭 Mihrab menandai arah kiblat ±295°. Hadapkan badan ke sini saat sholat.','info');break;
      case'stage':if(G.mission&&G.mission.type==='event')UI.toast('Anda di panggung acara — tetap hadir hingga waktu selesai.','info');break;
      case'praySpot':UI.openPrayer();break;
    }
  },
  enterBuilding(b){
    if(b.zone!=='umum'&&b.zone!==G.me.gender&&G.me.role!=='admin'){UI.toast('🚫 Kawasan '+(b.zone==='putra'?'ikhwan':'akhwat')+' — tidak boleh dimasuki lawan jenis.','bad');return}
    const pr=G.props[b.id];
    if(pr&&pr.owner_id&&pr.owner_id!==G.me.id&&b.type==='kamar'){UI.toast('🔒 Kamar ini milik '+pr.owner_nama+'.','warn');return}
    if(b.doorIdx!=null)W.doorToggle(b.doorIdx,true);
    AudioSys.sfx('door');
    setTimeout(()=>{
      W.buildInterior(b);G.inside=b;
      const c=Math.cos(b.rot),s=Math.sin(b.rot);
      const lz=b.d/2-2;
      G.player.position.set(b.x-lz*s* -1*0+ (0*c-lz*s)*-1*0 + (0)*c - lz*s, 0, b.z + lz*c);
      // posisi lokal (0, lz) → dunia
      G.player.position.set(b.x + (0*c - lz*s)*-1, 0, b.z + (0*s + lz*c));
      G.player.position.set(b.x - lz*Math.sin(b.rot), 0, b.z + lz*Math.cos(b.rot));
      G.player.rotation.y=b.rot+Math.PI;
      if(b.type==='kelas')G.absenCheck();
      if(b.price)UI.propertyHint(b);
    },450);
  },
  exitBuilding(){
    const b=G.inside;if(!b)return;
    AudioSys.sfx('door');
    const c=Math.cos(b.rot),s=Math.sin(b.rot);const lz=b.d/2+2;
    G.player.position.set(b.x-lz*s,0,b.z+lz*c);
    if(b.doorIdx!=null)setTimeout(()=>W.doorToggle(b.doorIdx,false),800);
    W.disposeInterior();G.inside=null;
  },
  sitOutside(){G.emote={name:'sit',t:0,dur:9999};UI.toast('🪑 Duduk — tekan E/gerak untuk berdiri.','info')},
  sleep(){
    G.sleeping=true;G.emote=null;UI.sleep(true);
    G.missionCredit('sleep');
    G.me.wudhu=false; // tidur membatalkan wudhu (rincian mazhab dipelajari bersama guru)
    AudioSys.sfx('click');
  },
  wake(){G.sleeping=false;UI.sleep(false);UI.toast('☀️ Alhamdulillah, bangun dengan segar!','ok')},
  eat(h,t,note){
    G.emote={name:'eat',t:0,dur:2.5};
    G.me.hunger=U.clamp(G.me.hunger+h,0,100);G.me.thirst=U.clamp(G.me.thirst+t,0,100);
    AudioSys.sfx('eat');UI.toast('🍚 '+note,'ok');
  },
  drink(t,note){G.me.thirst=U.clamp(G.me.thirst+t,0,100);AudioSys.sfx('drink');UI.toast('💧 '+note,'ok')},

  /* ---------- ABSEN & KUIS ---------- */
  async absenCheck(manual){
    const d=G.wd();const sess=SCHED.classNow(d);
    const b=G.inside;if(!b||b.type!=='kelas'){if(manual)UI.toast('Papan ini untuk absen saat jam kelas.','info');return}
    if(!sess){if(manual)UI.toast('Di luar jam kelas (07:00–11:30, 13:15–15:05, 19:30–20:50).','warn');return}
    const key=CAL.dkey(d)+'_'+sess.from+'_'+b.id;
    if(G.absenDone===key){if(manual)UI.toast('Anda sudah absen di sesi ini.','info');G.checkQuiz();return}
    UI.absenModal(b,sess,key);
  },
  async absenSend(key){
    G.absenDone=key;
    await Net.attend(G.me.id,G.me.nama,G.inside?G.inside.name:'Kelas',key);
    UI.toast('📋 Absen tercatat: HADIR. Semoga ilmu berkah!','ok');AudioSys.sfx('ok');
    G.missionCredit('absen');
    UI.closeAll();G.checkQuiz();
  },
  async checkQuiz(){
    const qs=await Net.quizzes();const d=G.wd();const t=U.hhmm(d);
    const q=qs.find(q=>t>=q.start_min&&t<=q.end_min&&!G.quizSubs.includes(q.id));
    if(q){G.quizActive=q;UI.startQuiz(q)}
  },

  /* ---------- PROPERTI ---------- */
  async buyProperty(b){
    const pr=G.props[b.id];
    if(pr&&pr.owner_id){UI.toast('Sudah dimiliki orang lain.','warn');return}
    if(!G.pay(b.price*10,'Beli '+b.name))return;
    const row={owner_id:G.me.id,owner_nama:G.me.nama,mode:b.mode,expires:b.mode==='sewa'?G.worldNow()+30*86400000:0,price:b.price,listed:false,list_price:0};
    G.props[b.id]=row;await Net.setProp(b.id,row);
    UI.toast(`🏠 Selamat! ${b.name} kini ${b.mode==='sewa'?'Anda sewa 30 hari':'milik Anda'} — bisa dijual ke pemain lain.`,'ok');
    AudioSys.sfx('level');UI.closeAll();
  },
  async listProperty(id,price){
    const pr=G.props[id];if(!pr||pr.owner_id!==G.me.id)return;
    pr.listed=true;pr.list_price=price;await Net.setProp(id,pr);
    UI.toast('🏷️ Properti dipasang dijual: '+price+' dinar.','ok');UI.closeAll();
  },
  async buyListed(id){
    const pr=G.props[id];if(!pr||!pr.listed)return;
    const b=W.buildings.find(x=>x.id===id);
    if(!G.pay(pr.list_price*10,'Beli properti dari '+pr.owner_nama))return;
    // bayar penjual (cloud: update saldo penjual)
    if(Net.mode==='cloud'){const seller=await Net.refreshMe(pr.owner_id);if(seller){const t=seller.dinar*10+seller.dirham+pr.list_price*10;await Net.adminUpdate(pr.owner_id,{dinar:Math.floor(t/10),dirham:t%10})}}
    else{const d=Net.db();const sp=d.players.find(x=>x.id===pr.owner_id);if(sp){const t=sp.dinar*10+sp.dirham+pr.list_price*10;sp.dinar=Math.floor(t/10);sp.dirham=t%10;Net.saveDb(d)}}
    const row={owner_id:G.me.id,owner_nama:G.me.nama,mode:pr.mode,expires:pr.mode==='sewa'?G.worldNow()+30*86400000:0,price:pr.list_price,listed:false,list_price:0};
    G.props[id]=row;await Net.setProp(id,row);
    UI.toast('🤝 Jual beli sah! '+(b?b.name:id)+' kini milik Anda.','ok');UI.closeAll();
  },

  /* ---------- KENDARAAN ---------- */
  async buyVehicle(kind){
    const price=kind==='sepeda'?25:120;
    if(G.myVeh){UI.toast('Anda sudah punya kendaraan. Jual dulu di dealer.','warn');return}
    if(!G.pay(price*10,'Beli kendaraan '+kind))return;
    G.myVeh={kind,battery:100};
    localStorage.setItem('pat_veh_'+G.me.id,JSON.stringify(G.myVeh));
    UI.toast(kind==='sepeda'?'🛵 Sepeda listrik dibeli! Tekan tombol Kendaraan untuk memanggil.':'🚗 Mobil listrik dibeli! Tekan tombol Kendaraan untuk memanggil.','ok');
    AudioSys.sfx('level');UI.closeAll();
  },
  summonVehicle(){
    if(!G.myVeh){UI.openVehicles();return}
    if(G.vehMesh){W.scene.remove(G.vehMesh);G.vehMesh=null;G.dismount(true);UI.toast('Kendaraan disimpan.','info');return}
    const g=new THREE.Group();
    const m=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:.3});
    if(G.myVeh.kind==='sepeda'){
      const deck=new THREE.Mesh(new THREE.BoxGeometry(.5,.1,1.6),m(0x14523f));deck.position.y=.35;
      const stem=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1,8),m(0x2a3a34));stem.position.set(0,.85,.7);stem.rotation.x=.2;
      const bar=new THREE.Mesh(new THREE.BoxGeometry(.6,.06,.06),m(0x2a3a34));bar.position.set(0,1.3,.78);
      const w1=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.1,14),m(0x1a1a1a));w1.rotation.z=Math.PI/2;w1.position.set(0,.25,.75);
      const w2=w1.clone();w2.position.z=-.75;
      g.add(deck,stem,bar,w1,w2);
    }else{
      const body=new THREE.Mesh(new THREE.BoxGeometry(1.7,.7,3.4),m(0xf6efe0));body.position.y=.65;
      const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.5,.6,1.8),m(0x9fc8e8));cabin.position.set(0,1.25,-.2);
      const hl=new THREE.Mesh(new THREE.BoxGeometry(1.5,.15,.1),new THREE.MeshStandardMaterial({color:0xffe2b0,emissive:0xffc46b,emissiveIntensity:1}));hl.position.set(0,.7,1.72);
      g.add(body,cabin,hl);
      for(const[lx,lz]of[[-.85,1.1],[.85,1.1],[-.85,-1.1],[.85,-1.1]]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.2,14),m(0x1a1a1a));w.rotation.z=Math.PI/2;w.position.set(lx,.34,lz);g.add(w)}
    }
    g.traverse(o=>o.castShadow=true);
    const p=G.player.position;g.position.set(p.x+2,0,p.z);
    W.scene.add(g);G.vehMesh=g;
    UI.toast('Kendaraan dipanggil — dekati lalu tekan E untuk naik. Baterai: '+Math.round(G.myVeh.battery)+'%','info');
  },
  mount(){
    if(!G.vehMesh)return;
    if(G.myVeh.battery<=0){UI.toast('🔋 Baterai habis! Cas gratis di dealer (parkir selatan).','warn');return}
    G.riding=G.vehMesh;G.emote=null;UI.toast('🛵 Mengendarai — WASD jalan, E turun.','info');
  },
  dismount(silent){
    if(!G.riding)return;
    G.player.position.set(G.riding.position.x+1.5,0,G.riding.position.z);
    G.riding=null;if(!silent)UI.toast('Turun dari kendaraan.','info');
  },

  /* ---------- BOLA ---------- */
  kickBall(){
    const p=G.player.position;const b=G.ball.position;
    const dx=b.x-p.x,dz=b.z-p.z;const l=Math.hypot(dx,dz)||1;
    G.ballV.x=dx/l*14;G.ballV.z=dz/l*14;G.ballV.y=4;
    AudioSys.sfx('kick');
  },
  ballUpdate(dt){
    const b=G.ball.position,v=G.ballV;
    b.x+=v.x*dt;b.z+=v.z*dt;b.y+=v.y*dt;v.y-=22*dt;
    if(b.y<.35){b.y=.35;v.y=Math.abs(v.y)*.45;if(Math.abs(v.y)<1)v.y=0;v.x*=.96;v.z*=.96}
    v.x*=.995;v.z*=.995;
    // player menendang saat menabrak
    if(G.player&&U.dist(G.player.position.x,G.player.position.z,b.x,b.z)<.9&&(Math.abs(v.x)+Math.abs(v.z)<2)){
      const dx=b.x-G.player.position.x,dz=b.z-G.player.position.z;const l=Math.hypot(dx,dz)||1;
      v.x=dx/l*8;v.z=dz/l*8;v.y=2;AudioSys.sfx('kick');
    }
    // gol
    W.goals.forEach(gl=>{
      if(Math.abs(b.x-gl.x)<1&&Math.abs(b.z-gl.z)<3.6&&b.y<2.4&&(Math.abs(v.x)>3)){
        UI.toast('⚽ GOOOL! Masyaallah, tendangan mantap! (+5 XP)','ok');AudioSys.sfx('goal');G.addXP(5,true);
        setTimeout(()=>{G.ball.position.set(W.field.x,.35,W.field.z);G.ballV={x:0,y:0,z:0}},1200);
        v.x=0;v.z=0;
      }});
    if(Math.abs(b.x)>310||Math.abs(b.z)>310){b.set(W.field.x,.35,W.field.z);v.x=v.y=v.z=0}
    G.ball.rotation.x+=v.z*dt*2;G.ball.rotation.z-=v.x*dt*2;
  },

  /* ---------- NPC ---------- */
  npcUpdate(dt){
    const d=G.wd();const h=d.getHours()+d.getMinutes()/60;
    const sched=SCHED.current(d);
    const libur=CAL.isPerpulangan(d);
    G.npcs.forEach((n,i)=>{
      if(libur&&i%2===0){n.rig.visible=false;return}else n.rig.visible=true;
      n.t+=dt;
      if(n.flee>0){n.flee-=dt;const p=G.player.position;const dx=n.x-p.x,dz=n.z-p.z;const l=Math.hypot(dx,dz)||1;n.tx=n.x+dx/l*20;n.tz=n.z+dz/l*20;n.speed=4}
      else{
        n.speed=1.6;
        if(n.state==='wander'||U.dist(n.x,n.z,n.tx,n.tz)<2){
          let target=null;
          if(sched.type==='sholat')target=W.buildings.find(b=>b.type==='masjid'&&b.zone==='umum');
          else if(sched.type==='kelas')target=W.buildings.filter(b=>b.type==='kelas'&&b.zone===n.zone)[i%6];
          else if(sched.type==='makan')target=W.buildings.filter(b=>b.type==='dapur'&&b.zone!==(n.zone==='putra'?'putri':'putra'))[i%2];
          if(target){const off=(i%5-2)*3;n.tx=target.x+off;n.tz=target.z+target.d/2+3+(i%3)*2;n.state='go';
            if(sched.type==='sholat'&&U.dist(n.x,n.z,n.tx,n.tz)<4){n.pose='pray';n.tx=n.x;n.tz=n.z}}
          else{const side=n.zone==='putra'?-1:1;n.tx=side*(80+Math.random()*200);n.tz=-260+Math.random()*520;n.state='wander';n.pose='idle'}
        }
      }
      const dx=n.tx-n.x,dz=n.tz-n.z;const l=Math.hypot(dx,dz);
      if(l>1){
        const sp=n.speed*dt;let nx=n.x+dx/l*sp,nz=n.z+dz/l*sp;
        const res=W.collide(nx,nz,.4,null);n.x=res.x;n.z=res.z;
        n.rig.rotation.y=Math.atan2(dx,dz);
        rigPose(n.rig,'walk',n.t);
      }else{
        if(n.pose==='pray'){const ph=Math.floor(n.t/4)%6;rigPose(n.rig,['qiyam','rukuk','itidal','sujud','duduk','sujud'][ph],n.t)}
        else rigPose(n.rig,'idle',n.t);
      }
      n.rig.position.set(n.x,0,n.z);
      // bubble update
      if(n.rig.userData.bubble){n.rig.userData.bubbleT-=dt;if(n.rig.userData.bubbleT<=0){n.rig.remove(n.rig.userData.bubble);n.rig.userData.bubble=null}}
      n.chatT-=dt;
      if(n.chatT<=0){n.chatT=25+Math.random()*50;
        const lines=['Assalamu’alaikum!','Jangan lupa sholat berjamaah 🕌','Ayo ngaji bareng 📖','Jaga kebersihan ya!','Sudah wudhu belum?','Masyaallah, cuaca indah','Sabar itu ilmu tingkat tinggi','Yuk piket kebun 🌱','Istighfar dulu…','Kantin buka, lapar nih'];
        if(Math.random()<.5)makeBubble(n.rig,lines[Math.floor(Math.random()*lines.length)]);
        if(Net.mode==='local'&&Math.random()<.25&&G.chatOpen)Net.send(n.zone,'npc',n.nama,lines[Math.floor(Math.random()*lines.length)]);
      }
    });
  },

  /* ---------- PLAYER UPDATE ---------- */
  update(dt){
    if(!G.playing||!G.me)return;
    const now=G.worldNow();
    // waktu demo
    if(G.speed>1)G.extraTime+=dt*1000*(G.speed-1);
    const d=G.wd();
    // layar status
    if(G.me.ban_until&&G.me.ban_until>now){UI.showBan();return}
    if(G.me.status==='sakit'){if(G.me.sick_until>now){UI.refreshSick();return}else{G.me.status='normal';G.me.health=60;UI.hideSick();UI.enterGame();UI.toast('Alhamdulillah, Anda sembuh!','ok')}}
    G.punchCd=Math.max(0,G.punchCd-dt);
    G.needsUpdate(dt*1000*G.speed);
    G.missionUpdate(dt);
    G.emoteUpdate(dt);
    G.prayUpdate(dt);
    G.npcUpdate(dt);
    G.ballUpdate(dt);
    W.updateDoors(dt);
    W.updateSky(d.getHours()+d.getMinutes()/60+d.getSeconds()/3600);
    AudioSys.ambience(d.getHours()+d.getMinutes()/60);
    G.audioScheduler(d);
    // gerak
    const p=G.player;
    let mx=0,mz=0;
    if(!G.pray&&!G.sleeping&&!(G.emote&&['sit','ngaji','wudhu','eat','salim','sapa'].includes(G.emote.name))){
      if(G.keys['KeyW']||G.keys['ArrowUp'])mz-=1;if(G.keys['KeyS']||G.keys['ArrowDown'])mz+=1;
      if(G.keys['KeyA']||G.keys['ArrowLeft'])mx-=1;if(G.keys['KeyD']||G.keys['ArrowRight'])mx+=1;
      mx+=G.joy.x;mz+=G.joy.y;
    }else if(G.emote&&G.emote.name==='sit'&&(mx||mz)){G.emote=null}
    const moving=Math.hypot(mx,mz)>.1;
    if(moving&&G.emote&&G.emote.name==='sit')G.emote=null;
    const run=G.keys['ShiftLeft']||G.keys['ShiftRight'];
    let speed=G.riding?(G.myVeh.kind==='sepeda'?8:14):(run?6.2:3.4);
    if(G.riding){G.myVeh.battery=Math.max(0,G.myVeh.battery-dt*(moving?.8:.1));if(G.myVeh.battery<=0){G.dismount();UI.toast('🔋 Baterai habis — cas di dealer!','warn')}}
    if(moving){
      const ang=Math.atan2(mx,mz)+G.cam.yaw+Math.PI;
      const dx=Math.sin(ang)*speed*dt,dz=Math.cos(ang)*speed*dt;
      let nx=p.position.x+dx,nz=p.position.z+dz;
      // batas zona gender
      if(G.me.role!=='admin'){
        if(G.me.gender==='putra'&&nx>56){nx=56;if(Math.random()<.05)UI.toast('🚫 Kawasan akhwat — santri putra tidak diperkenankan masuk.','warn')}
        if(G.me.gender==='putri'&&nx<-56){nx=-56;if(Math.random()<.05)UI.toast('🚫 Kawasan ikhwan — santri putri tidak diperkenankan masuk.','warn')}
      }
      let res;
      if(G.inside)res=W.interiorCollide(nx,nz,.45,G.inside);
      else res=W.collide(nx,nz,.45,null);
      p.position.x=res.x;p.position.z=res.z;
      p.rotation.y=U.lerp(p.rotation.y,ang,.3);
      // langkah
      G.stepT+=dt*(run?2:1.3);
      if(Math.floor(G.stepT*3)!==G.lastStep){G.lastStep=Math.floor(G.stepT*3);if(!G.riding)AudioSys.sfx('step')}
    }
    // pose
    let pose='idle';
    if(G.pray)pose=G.pray.phases[G.pray.phase].pose;
    else if(G.sleeping)pose='sleep';
    else if(G.emote)pose=G.emote.name==='sapa'?'sapa':G.emote.name;
    else if(G.riding)pose='ride';
    else if(moving)pose=run?'run':'walk';
    rigPose(p,pose,performance.now()/1000);
    if(G.riding){G.riding.position.set(p.position.x,0,p.position.z);G.riding.rotation.y=p.rotation.y;p.position.y=G.myVeh.kind==='sepeda'?.3:.5}else p.position.y=0;
    if(G.sleeping)p.position.y=.4;
    // kamera
    const cam=G.cam;
    const cx=p.position.x+Math.sin(cam.yaw)*Math.cos(cam.pitch)*cam.dist;
    const cz=p.position.z+Math.cos(cam.yaw)*Math.cos(cam.pitch)*cam.dist;
    const cy=p.position.y+1.4+Math.sin(cam.pitch)*cam.dist;
    W.camera.position.lerp(new THREE.Vector3(cx,Math.max(cy,.6),cz),.12);
    W.camera.lookAt(p.position.x,p.position.y+1.5,p.position.z);
    W.followSun(p.position.x,p.position.z);
    W.sky.position.copy(W.camera.position);
    // waypoint & clouds drift
    if(W.waypoint.visible){W.waypoint.rotation.y+=dt;W.waypoint.children[1].position.y=.3+Math.sin(performance.now()/400)*.15}
    W.clouds.forEach((c,i)=>{c.position.x+=dt*(1+i*.2);if(c.position.x>500)c.position.x=-500});
    if(W.fireflies.material.opacity>0){W.fireflies.rotation.y+=dt*.02}
    // interaksi
    G.findInteract();
    // misi refresh per menit dunia
    const minKey=Math.floor(now/60000);
    if(minKey!==G.lastMin){G.lastMin=minKey;G.refreshMission();G.monthlyTick();
      if(G.inside&&G.inside.type==='kelas')G.checkQuiz();
      // puasa batal otomatis saat maghrib
      const h=d.getHours()+d.getMinutes()/60;
      if(G.me.puasa&&h>=17.95){G.me.puasa=false;G.addXP(25,true);UI.toast('🌇 Waktu berbuka! Puasa hari ini selesai — silakan makan & minum.','ok')}
    }
    // sinkron & simpan
    const t=performance.now();
    if(t-G.lastSave>10000){G.lastSave=t;G.saveNow()}
    if(t-G.lastSync>4000){G.lastSync=t;G.syncOthers();G.pollAnnounce()}
    if(t-G.lastHud>250){G.lastHud=t;UI.refreshHUD(d)}
    if(t-G.lastMap>400){G.lastMap=t;UI.drawMinimap()}
    if(G.chatOpen&&t-G.lastChatPoll>3500){G.lastChatPoll=t;UI.pollChat()}
  },

  async syncOthers(){
    const list=await Net.others();
    const seen={};
    list.forEach(o=>{
      seen[o.id]=true;
      if(!G.others[o.id]){
        const rig=makeRig(o.gender,o.rank);rig.add(makeNameTag(o.nama,'#7fd8ff'));
        rig.position.set(o.pos_x||0,0,o.pos_z||0);W.scene.add(rig);
        G.others[o.id]={...o,rig};
      }else{const e=G.others[o.id];e.tx=o.pos_x;e.tz=o.pos_z;e.health=o.health;e.nama=o.nama}
    });
    Object.keys(G.others).forEach(id=>{if(!seen[id]){W.scene.remove(G.others[id].rig);delete G.others[id]}});
    // interpolasi
    Object.values(G.others).forEach(o=>{
      if(o.tx!=null){const dx=o.tx-o.rig.position.x,dz=o.tz-o.rig.position.z;
        if(Math.hypot(dx,dz)>.2){o.rig.position.x+=dx*.1;o.rig.position.z+=dz*.1;o.rig.rotation.y=Math.atan2(dx,dz);rigPose(o.rig,'walk',performance.now()/1000)}
        else rigPose(o.rig,'idle',performance.now()/1000)}
    });
    // refresh status saya dari cloud (pvp)
    if(Net.mode==='cloud'){const fresh=await Net.refreshMe(G.me.id);
      if(fresh){if(fresh.health<G.me.health)G.me.health=fresh.health;
        if(fresh.ban_until>G.worldNow()&&(!G.me.ban_until||fresh.ban_until>G.me.ban_until)){G.me.ban_until=fresh.ban_until;G.me.status='ban';UI.showBan('Sanksi dari kejadian PvP')}}}
  },
  async pollAnnounce(){
    const a=await Net.lastAnnounce();if(!a)return;
    const id=a.id||new Date(a.ts).getTime()||a.ts;
    if(id&&id!==G.annSeen&&G.annSeen!==0){G.annSeen=id;UI.toast('📢 Pengasuh: '+a.text,'info',9000);AudioSys.sfx('ok')}
    else if(G.annSeen===0)G.annSeen=id;
  },

  /* ---------- AUDIO TERJADWAL (admin) ---------- */
  audioScheduler(d){
    const hhmm=U.hhmm(d);const day=CAL.dkey(d);
    if(day!==G.lastAudioDay){G.lastAudioDay=day;G.audioPlayed={}}
    const slots=[['subuh','04:20'],['dzuhur','11:55'],['ashar','15:10'],['maghrib','17:55'],['isya','19:10'],['bangun','03:45'],['sore','16:00'],['malam','20:00']];
    slots.forEach(([slot,time])=>{
      if(hhmm===time&&!G.audioPlayed[slot]){
        G.audioPlayed[slot]=true;
        const custom=G.audioSlots.find(a=>a.slot===slot&&a.enabled&&a.data_url);
        if(custom){AudioSys.playSlot(custom.data_url,slot==='sore'||slot==='malam');UI.toast('🔊 Audio terjadwal: '+slot,'info')}
        else if(['subuh','dzuhur','ashar','maghrib','isya'].includes(slot)){AudioSys.sfx('bedug');setTimeout(()=>AudioSys.sfx('adzan'),1200);UI.toast('🕌 Waktu '+slot+' telah tiba — hayya ‘alas shalah!','info')}
        else if(slot==='bangun'){AudioSys.sfx('bedug');UI.toast('⏰ Bangun! Qiyamul lail & Subuh menanti.','info')}
      }});
  },
  async reloadAudio(){G.audioSlots=await Net.audio()},

  /* ---------- HP ---------- */
  canHP(){const d=G.wd();return CAL.isLibur(d)||d.getDay()===0},
  takePhoto(){
    try{
      W.renderer.render(W.scene,W.camera);
      const url=W.renderer.domElement.toDataURL('image/png');
      G.photos.unshift({url,ts:G.worldNow()});if(G.photos.length>12)G.photos.pop();
      localStorage.setItem('pat_photos_'+G.me.id,JSON.stringify(G.photos));
      AudioSys.sfx('click');UI.toast('📸 Foto tersimpan di galeri HP!','ok');
      UI.renderGallery();
    }catch(e){UI.toast('Kamera gagal: '+e.message,'bad')}
  }
};
