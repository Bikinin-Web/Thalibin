/* ============================================================
   PART 3 — UI: auth, HUD, panel, chat, admin, HP, boot loop
   ============================================================ */
'use strict';
const $=id=>document.getElementById(id);
const UI = {
  regMode:false,chatRoom:'putra',lastMsgCount:0,quizIdx:0,quizScore:0,quizAnswered:false,
  toastN:0,dragging:false,lastX:0,lastY:0,lookTouch:null,

  toast(text,kind,dur){
    const t=document.createElement('div');t.className='toast '+(kind||'');t.innerHTML=text;
    $('toasts').appendChild(t);
    setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),350)},dur||4200);
    while($('toasts').children.length>5)$('toasts').firstChild.remove();
  },
  setPrompt(text){
    const el=$('interactPrompt');
    if(text){el.style.display='block';$('interactText').textContent=text.replace(/\(E\)/,'')}
    else el.style.display='none';
  },
  closeAll(){document.querySelectorAll('.overlay.open').forEach(o=>o.classList.remove('open'))},
  open(id){UI.closeAll();$(id).classList.add('open');AudioSys.sfx('click')},

  /* ---------- AUTH ---------- */
  showAuth(){
    $('loading').classList.add('hidden');$('auth').classList.remove('hidden');
    $('topbar').classList.add('hidden');$('hudLeft').classList.add('hidden');$('hudRight').classList.add('hidden');$('hotbar').classList.add('hidden');
    $('screenSick').classList.remove('open');$('screenBan').classList.remove('open');$('screenSleep').classList.remove('open');
    const badge=Net.mode==='cloud'?'<span class="badge cloud">☁️ Supabase Cloud</span>':'<span class="badge local">💾 Mode Lokal</span>';
    $('authMode').outerHTML='<span id="authMode">'+badge+'</span>';
    $('authDemo').style.display=Net.mode==='local'?'block':'none';
  },
  async doAuth(){
    const u=$('authUser').value,p=$('authPass').value;
    $('authErr').textContent='';
    $('authBtn').disabled=true;$('authBtn').textContent='Memproses…';
    try{
      let profile;
      if(UI.regMode){profile=await Net.register(u,p,$('authNama').value.trim()||u,$('authGender').value)}
      else profile=await Net.login(u,p);
      AudioSys.ensure();AudioSys.sfx('ok');
      $('auth').classList.add('hidden');
      await G.startSession(profile);
    }catch(e){$('authErr').textContent=e.message;AudioSys.sfx('error')}
    $('authBtn').disabled=false;$('authBtn').textContent=UI.regMode?'🌱 Daftar & Masuk':'🕌 Masuk Pesantren';
  },
  enterGame(){
    $('auth').classList.add('hidden');
    ['topbar','hudLeft','hudRight','hotbar'].forEach(id=>$(id).classList.remove('hidden'));
    $('adminBtn').classList.toggle('hidden',G.me.role!=='admin');
    $('pAvatar').textContent=G.me.gender==='putra'?(G.me.rank==='kyai'?'👳':'🧑'):'🧕';
    $('pName').textContent=G.me.nama;
    $('netBadge').textContent=Net.mode==='cloud'?'Cloud':'Lokal';
    $('netBadge').className='badge '+(Net.mode==='cloud'?'cloud':'local');
    UI.chatRoom=G.me.gender;UI.renderChatTabs();
    const v=localStorage.getItem('pat_veh_'+G.me.id);if(v)try{G.myVeh=JSON.parse(v)}catch(e){}
    UI.refreshHUD(G.wd());UI.renderCalendar();
  },
  exitGame(){UI.closeAll();$('chatPanel').style.display='none';$('phoneUI').style.display='none';UI.showAuth()},

  /* ---------- HUD ---------- */
  rankLabel(p){
    if(p.role==='admin')return '🛡️ Admin Pengasuh';
    if(p.rank==='santri')return `Santri • Tingkat ${p.level}/12`;
    if(p.rank==='asatidz')return `Asatidz • Tingkat ${p.level}/7`;
    const yrs=((G.worldNow()-(p.kyai_since||G.worldNow()))/(365*86400000)).toFixed(1);
    return `👳 Kyai • Khidmah ${yrs}/5 th`;
  },
  refreshHUD(d){
    const p=G.me;if(!p)return;
    $('clockTime').textContent=U.hhmm(d);
    $('clockDate').textContent=d.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'short',year:'numeric'});
    const hj=U.hijri(d);$('clockHijri').textContent=`${hj.d} ${hj.mName} ${hj.y} H ±`;
    $('pRank').textContent=UI.rankLabel(p);
    const need=G.xpNeed();
    $('xpBar').style.width=U.clamp(p.xp/need*100,0,100)+'%';
    $('xpText').textContent=p.role==='admin'?'Mode pengasuh':`${Math.floor(p.xp)} / ${need} XP`;
    const set=(id,v)=>{const el=$(id);el.querySelector('.fl').style.width=U.clamp(v,0,100)+'%';el.querySelector('.vl').textContent=Math.round(v);
      el.querySelector('.fl').style.filter=v<25?'saturate(2) brightness(1.2)':''};
    set('needHunger',p.hunger);set('needThirst',p.thirst);set('needEnergy',p.energy);set('needHealth',p.health);
    $('walletD').textContent=p.dinar;$('walletR').textContent=p.dirham;
    const chips=[];
    if(p.wudhu)chips.push('<span class="chip wudhu">💧 Berwudu</span>');
    if(p.puasa)chips.push('<span class="chip puasa">🌙 Puasa</span>');
    if(CAL.isLibur(d))chips.push('<span class="chip libur">🏡 Libur — HP aktif</span>');
    if(G.riding)chips.push('<span class="chip wudhu">🛵 '+Math.round(G.myVeh.battery)+'%</span>');
    $('chips').innerHTML=chips.join('');
    $('phoneBtn').style.opacity=G.canHP()?1:.4;
    // misi
    const m=G.mission;const perp=CAL.isPerpulangan(d);
    if(perp){$('mKicker').textContent='MASA PERPULANGAN';$('mTitle').textContent='🏡 Bebas Eksplorasi';
      $('mDesc').textContent='Tidak ada misi & jadwal pelajaran. HP aktif. Nikmati komplek pesantren!';
      $('mLoc').textContent='';$('mTimer').textContent='';$('mBtn').style.display='none';$('mSkip').style.display='none';
      $('eventBanner').style.display='block';$('eventBanner').innerHTML='🏡 <b>Masa Perpulangan</b> — bebas eksplorasi, HP aktif, tanpa misi';}
    else if(m){
      $('mKicker').textContent=m.type==='event'?'MISI EVENT KHUSUS':'MISI SAAT INI (OPSIONAL)';
      $('mTitle').textContent=m.title;$('mDesc').textContent=m.desc;
      const dist=G.player?Math.round(U.dist(G.player.position.x,G.player.position.z,m.loc.x,m.loc.z)):0;
      $('mLoc').textContent=`📍 ${m.loc.name} • ${dist} m ${m.inZone?'✅ di lokasi':''}`;
      $('mTimer').textContent=m.done?'✅ Selesai!':(m.needMs?`⏳ ${U.daysStr(m.needMs-m.acc).replace(/^0 hari /,'')} tersisa`:'');
      $('mBtn').style.display='';$('mSkip').style.display='';
      $('mBtn').textContent=m.inZone?'✅ Di Lokasi':'📍 Tandai';
      const ev=CAL.eventToday(d);
      if(ev){$('eventBanner').style.display='block';$('eventBanner').innerHTML=`🎉 <b>${ev.name}</b> — kumpul di ${m.loc.name} (${ev.hours} jam)`}
      else $('eventBanner').style.display='none';
    }else{
      $('mKicker').textContent='TIDAK ADA MISI AKTIF';$('mTitle').textContent='Waktu Bebas';
      $('mDesc').textContent='Anda melewatkan misi ini — tidak apa-apa, ikuti yang berikutnya.';
      $('mLoc').textContent='';$('mTimer').textContent='';$('mBtn').style.display='none';$('mSkip').style.display='none';
      $('eventBanner').style.display='none';
    }
    // layar status countdown
    if($('screenSick').classList.contains('open'))UI.refreshSick();
    if($('screenBan').classList.contains('open'))UI.refreshBan();
    if($('phoneUI').style.display==='flex')$('phoneTime').textContent=U.hhmm(d)+' • '+G.me.nama;
  },

  /* ---------- MINIMAP ---------- */
  drawMinimap(){
    const c=$('minimap');if(!c||!G.player)return;const x=c.getContext('2d');
    const Wd=c.width,Hd=c.height;const S=CFG.HALF*2+40;
    const px=v=>(v+CFG.HALF+20)/S*Wd,pz=v=>(v+CFG.HALF+20)/S*Hd;
    x.fillStyle='#0a1f18';x.fillRect(0,0,Wd,Hd);
    x.fillStyle='rgba(212,160,23,.08)';x.fillRect(0,0,px(-58),Hd);
    x.fillStyle='rgba(167,139,250,.08)';x.fillRect(px(58),0,Wd,Hd);
    x.fillStyle='#1c4a3a';W.buildings.forEach(b=>{x.fillRect(px(b.x-b.w/2),pz(b.z-b.d/2),Math.max(1.5,b.w/S*Wd),Math.max(1.5,b.d/S*Hd))});
    x.fillStyle='#2e8c3e';x.fillRect(px(W.field.x-W.field.w/2),pz(W.field.z-W.field.d/2),W.field.w/S*Wd,W.field.d/S*Hd);
    x.fillStyle='#f2c14e';const mas=W.buildings[0];x.beginPath();x.arc(px(mas.x),pz(mas.z),4,0,7);x.fill();
    x.fillStyle='#7fd8ff';G.npcs.forEach(n=>{if(n.rig.visible)x.fillRect(px(n.x)-1,pz(n.z)-1,2,2)});
    if(G.mission&&G.mission.loc){const t=G.mission.loc;const pulse=2+Math.sin(performance.now()/200)*1.5;
      x.strokeStyle='#f2c14e';x.lineWidth=2;x.beginPath();x.arc(px(t.x),pz(t.z),4+pulse,0,7);x.stroke()}
    const p=G.player.position;
    x.save();x.translate(px(p.x),pz(p.z));x.rotate(G.player.rotation.y+Math.PI);
    x.fillStyle='#fff';x.beginPath();x.moveTo(0,-5);x.lineTo(3.5,4);x.lineTo(-3.5,4);x.closePath();x.fill();x.restore();
    x.fillStyle='rgba(246,239,224,.7)';x.font='8px sans-serif';x.fillText('IKHWAN',6,12);x.fillText('AKHWAT',Wd-42,12);
  },
  drawBigMap(){
    const c=$('bigMap');const x=c.getContext('2d');const Wd=c.width,Hd=c.height;const S=CFG.HALF*2+40;
    const px=v=>(v+CFG.HALF+20)/S*Wd,pz=v=>(v+CFG.HALF+20)/S*Hd;
    x.fillStyle='#0a1f18';x.fillRect(0,0,Wd,Hd);
    x.fillStyle='rgba(212,160,23,.07)';x.fillRect(0,0,px(-58),Hd);
    x.fillStyle='rgba(167,139,250,.07)';x.fillRect(px(58),0,Wd,Hd);
    const colors={masjid:'#f2c14e',aula:'#d4a017',kantin:'#c4572e',dapur:'#e5484d',uks:'#ff8a8e',kelas:'#4cc3ff',perpus:'#39d0d8',asrama:'#2e6b52',kamar:'#a78bfa',rumah:'#8a6a3a'};
    W.buildings.forEach(b=>{x.fillStyle=colors[b.type]||'#1c4a3a';x.fillRect(px(b.x-b.w/2),pz(b.z-b.d/2),Math.max(2,b.w/S*Wd),Math.max(2,b.d/S*Hd));
      const pr=G.props[b.id];if(pr&&pr.owner_id===G.me.id){x.strokeStyle='#3ecf8e';x.lineWidth=2;x.strokeRect(px(b.x-b.w/2)-1,pz(b.z-b.d/2)-1,b.w/S*Wd+2,b.d/S*Hd+2)}});
    x.fillStyle='#2e8c3e';x.fillRect(px(W.field.x-W.field.w/2),pz(W.field.z-W.field.d/2),W.field.w/S*Wd,W.field.d/S*Hd);
    x.fillStyle='#fff';x.font='bold 13px sans-serif';
    x.fillText('🕌 Masjid Agung',px(0)-40,pz(-30));x.fillText('KAWASAN IKHWAN',px(-220),pz(-290));x.fillText('KAWASAN AKHWAT',px(120),pz(-290));
    x.fillText('⚽ Lapangan',px(0)-30,pz(215));x.fillText('🛵 Dealer',px(0)-24,pz(244));
    if(G.mission&&G.mission.loc){const t=G.mission.loc;x.strokeStyle='#f2c14e';x.lineWidth=3;x.beginPath();x.arc(px(t.x),pz(t.z),10,0,7);x.stroke()}
    const p=G.player.position;x.fillStyle='#fff';x.beginPath();x.arc(px(p.x),pz(p.z),5,0,7);x.fill();
    x.strokeStyle='#f2c14e';x.stroke();
  },

  /* ---------- CHAT ---------- */
  renderChatTabs(){
    const rooms=G.me.role==='admin'?['putra','putri']:[G.me.gender];
    $('chatTabs').innerHTML=rooms.map(r=>`<button class="ctab ${r===UI.chatRoom?'on':''}" data-room="${r}">${r==='putra'?'Ikhwan':'Akhwat'}</button>`).join('');
    $('chatTabs').querySelectorAll('.ctab').forEach(b=>b.onclick=()=>{UI.chatRoom=b.dataset.room;UI.renderChatTabs();UI.pollChat(true)});
  },
  async pollChat(force){
    const msgs=await Net.msgs(UI.chatRoom);
    if(!force&&msgs.length===UI.lastMsgCount)return;
    UI.lastMsgCount=msgs.length;
    $('chatLog').innerHTML=msgs.map(m=>{
      const tm=new Date(m.ts).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
      if(m.sys||m.sender==='Sistem')return`<div class="msg sys">📢 ${U.esc(m.text)}<span class="tm">${tm}</span></div>`;
      return`<div class="msg"><b>${U.esc(m.nama||m.sender)}</b>: ${U.esc(m.text)}<span class="tm">${tm}</span></div>`;
    }).join('');
    $('chatLog').scrollTop=$('chatLog').scrollHeight;
  },
  async sendChat(){
    const t=$('chatInput').value.trim();if(!t)return;
    $('chatInput').value='';
    await Net.send(UI.chatRoom,G.me.id,G.me.nama,t);
    if(G.player)makeBubble(G.player,t);
    UI.pollChat(true);
  },
  toggleChat(){
    const el=$('chatPanel');
    G.chatOpen=el.style.display!=='flex';
    el.style.display=G.chatOpen?'flex':'none';
    if(G.chatOpen){UI.pollChat(true);$('chatInput').focus()}
  },

  /* ---------- SHOP ---------- */
  openShop(kind){
    UI.open('panelShop');
    const kantin=[
      {n:'Nasi Pecel',i:'🍛',cost:3,h:45,t:5},{n:'Soto Ayam',i:'🍲',cost:5,h:55,t:15},
      {n:'Ayam Geprek + Nasi',i:'🍗',cost:8,h:70,t:8},{n:'Roti & Selai',i:'🍞',cost:2,h:25,t:3},
      {n:'Air Mineral',i:'💧',cost:1,h:0,t:35},{n:'Teh Manis',i:'🍵',cost:1,h:5,t:30},
      {n:'Susu Kurma',i:'🥛',cost:2,h:15,t:35},{n:'Buah Potong',i:'🍉',cost:2,h:20,t:15},
      {n:'Kolak Pisang',i:'🍌',cost:3,h:35,t:20}
    ];
    const uks=[
      {n:'Obat Ringan',i:'💊',cost:5,med:'ringan',desc:'+20 kesehatan, -1 hari sakit'},
      {n:'Obat Kuat',i:'🧪',cost:20,med:'kuat',desc:'+50 kesehatan, -3 hari sakit'},
      {n:'Vitamin',i:'🍊',cost:10,med:'vitamin',desc:'+40 energi, +10 kesehatan'}
    ];
    const items=kind==='uks'?uks:kantin;
    $('shopTitle').textContent=kind==='uks'?'💊 Apotek UKS':'🏪 Kantin Thalibin';
    $('shopNote').innerHTML=kind==='uks'?'Obat mempercepat penyembuhan & memulihkan kesehatan. Santri sakit berat dirawat otomatis (1–20 hari, tidak bisa login).':'Harga dalam <b>dirham</b> (1 dinar = 10 dirham). Makan gratis tersedia di <b>Dapur Umum</b> saat jam makan: 06:00, 11:30, 17:30.';
    $('shopItems').innerHTML=items.map((it,i)=>`<div class="itemRow"><span class="ii">${it.i}</span><div class="it"><b>${it.n}</b><span>${it.desc||`Kenyang +${it.h} • Haus +${it.t}`}</span></div><span class="price">${it.cost} R</span><button class="btn small" data-buy="${i}">Beli</button></div>`).join('');
    $('shopItems').querySelectorAll('[data-buy]').forEach(btn=>btn.onclick=()=>{
      const it=items[+btn.dataset.buy];
      const d=G.wd();const h=d.getHours()+d.getMinutes()/60;
      if(kind!=='uks'&&G.me.puasa&&CAL.isRamadhan(d)&&h>=4.3&&h<17.9){UI.toast('❌ Anda berpuasa! Membeli makan siang membatalkan puasa.','bad');return}
      if(!G.pay(it.cost,'Beli '+it.n))return;
      if(it.med)G.buyMedFree(it.med);
      else{if(it.h)G.eat(it.h,it.t,'Membeli '+it.n);else G.drink(it.t,'Membeli '+it.n);G.missionCredit('makan')}
      UI.refreshHUD(G.wd());
    });
  },

  /* ---------- PROPERTY ---------- */
  propertyHint(b){/* info saat masuk */},
  openProperty(b){
    UI.open('panelProperty');
    const pr=G.props[b.id];const mine=pr&&pr.owner_id===G.me.id;
    let html=`<div class="note gold"><b>${b.name}</b> — ${b.type==='kamar'?'Kamar sewa (30 hari, bisa diperpanjang)':'Rumah milik permanen'}. Harga dasar: <b>${b.price} dinar</b>. Bisa dijual-belikan antar pemain.</div>`;
    if(!pr||!pr.owner_id){
      html+=`<button class="btn full" id="propBuy">🏠 Beli — ${b.price} dinar</button>`;
    }else if(mine){
      const exp=pr.mode==='sewa'?`<div class="absenRow"><span>Sisa sewa</span><b>${U.daysStr(pr.expires-G.worldNow())}</b></div>`:'';
      html+=`<div class="absenRow"><span>Status</span><b>✅ Milik Anda (${pr.mode})</b></div>${exp}
      <div class="field" style="margin-top:12px"><label>Jual ke pemain lain (dinar)</label><input id="propPrice" type="number" min="1" value="${pr.price||b.price}"></div>
      <div style="display:flex;gap:8px"><button class="btn" id="propList">🏷️ Pasang Dijual</button>
      ${pr.mode==='sewa'?`<button class="btn ghost" id="propExtend">⏳ Perpanjang 30 hari (${Math.ceil(b.price/2)} D)</button>`:''}</div>`;
    }else if(pr.listed){
      html+=`<div class="absenRow"><span>Pemilik</span><b>${U.esc(pr.owner_nama)}</b></div><div class="absenRow"><span>Harga jual</span><b>${pr.list_price} dinar</b></div>
      <button class="btn full" id="propBuyListed" style="margin-top:10px">🤝 Beli dari ${U.esc(pr.owner_nama)} — ${pr.list_price} dinar</button>`;
    }else{
      html+=`<div class="note warn">🔒 Milik <b>${U.esc(pr.owner_nama)}</b> (tidak dijual).</div>`;
    }
    // daftar properti dijual server
    const listed=Object.entries(G.props).filter(([id,p])=>p.listed&&p.owner_id!==G.me.id);
    if(listed.length){
      html+=`<h4 style="margin:16px 0 8px;color:var(--gold2)">🏷️ Properti dijual pemain lain</h4>`;
      listed.forEach(([id,p])=>{const bb=W.buildings.find(x=>x.id===id);
        html+=`<div class="itemRow"><span class="ii">🏠</span><div class="it"><b>${bb?bb.name:id}</b><span>Penjual: ${U.esc(p.owner_nama)} • ${p.mode}</span></div><span class="price">${p.list_price} D</span><button class="btn small" data-listed="${id}">Beli</button></div>`});
    }
    $('propBody').innerHTML=html;
    if($('propBuy'))$('propBuy').onclick=()=>G.buyProperty(b);
    if($('propList'))$('propList').onclick=()=>G.listProperty(b.id,Math.max(1,+$('propPrice').value||b.price));
    if($('propExtend'))$('propExtend').onclick=async()=>{const cost=Math.ceil(b.price/2);if(!G.pay(cost*10,'Perpanjang sewa'))return;pr.expires=Math.max(pr.expires,G.worldNow())+30*86400000;await Net.setProp(b.id,pr);UI.toast('⏳ Sewa diperpanjang 30 hari!','ok');UI.closeAll()};
    if($('propBuyListed'))$('propBuyListed').onclick=()=>G.buyListed(b.id);
    $('propBody').querySelectorAll('[data-listed]').forEach(btn=>btn.onclick=()=>G.buyListed(btn.dataset.listed));
  },

  /* ---------- VEHICLES ---------- */
  openVehicles(){
    UI.open('panelVehicles');
    let html=`<div class="note">Kendaraan listrik ramah alam — sejalan dengan prinsip menjaga lingkungan Pesantren Alam Thalibin. Cas gratis di dealer.</div>`;
    html+=`<div class="itemRow"><span class="ii">🛵</span><div class="it"><b>Sepeda Listrik</b><span>Kecepatan 8 m/s • baterai ±20 menit</span></div><span class="price">25 D</span><button class="btn small" id="buySepeda">Beli</button></div>`;
    html+=`<div class="itemRow"><span class="ii">🚗</span><div class="it"><b>Mobil Listrik</b><span>Kecepatan 14 m/s • untuk keluarga kyai</span></div><span class="price">120 D</span><button class="btn small" id="buyMobil">Beli</button></div>`;
    if(G.myVeh){
      html+=`<div class="note gold" style="margin-top:12px">Kendaraan Anda: <b>${G.myVeh.kind==='sepeda'?'🛵 Sepeda Listrik':'🚗 Mobil Listrik'}</b> • Baterai ${Math.round(G.myVeh.battery)}%</div>
      <div style="display:flex;gap:8px"><button class="btn" id="vehSummon">📍 Panggil / Simpan</button><button class="btn ghost" id="vehCharge">🔋 Cas Gratis</button><button class="btn danger small" id="vehSell">Jual (50%)</button></div>`;
    }
    $('vehBody').innerHTML=html;
    $('buySepeda').onclick=()=>G.buyVehicle('sepeda');
    $('buyMobil').onclick=()=>G.buyVehicle('mobil');
    if($('vehSummon'))$('vehSummon').onclick=()=>{G.summonVehicle();UI.closeAll()};
    if($('vehCharge'))$('vehCharge').onclick=()=>{G.myVeh.battery=100;localStorage.setItem('pat_veh_'+G.me.id,JSON.stringify(G.myVeh));UI.toast('🔋 Baterai penuh!','ok');UI.closeAll()};
    if($('vehSell'))$('vehSell').onclick=()=>{const back=G.myVeh.kind==='sepeda'?12:60;G.earn(back*10,'Jual kendaraan');if(G.vehMesh){W.scene.remove(G.vehMesh);G.vehMesh=null;G.riding=null}G.myVeh=null;localStorage.removeItem('pat_veh_'+G.me.id);UI.toast('Kendaraan dijual.','ok');UI.closeAll()};
  },

  /* ---------- PRAYER PANEL ---------- */
  openPrayer(){
    UI.open('panelPrayer');
    const d=G.wd();const h=d.getHours()+d.getMinutes()/60;
    let suggest='4';
    if(h>=4&&h<6)suggest='2';else if(h>=17.5&&h<19)suggest='3';
    if(CAL.isRamadhan(d)&&h>=19.5)suggest='t2';
    $('prayerRakaat').value=suggest;
    const inM=G.inMasjid();
    $('prayerInfo').innerHTML=`${G.me.wudhu?'✅ <b>Berwudu</b>':'❌ <b>Belum berwudu</b> — cari kran 🚰 (Tempat Wudhu)'} • ${inM?'✅ Di masjid/musholla':'ℹ️ Di luar masjid (misi sholat perlu di masjid)'}`;
    const deg=((G.player.rotation.y*180/Math.PI)%360+360)%360;
    let diff=Math.abs(deg-CFG.QIBLA_DEG);if(diff>180)diff=360-diff;
    $('qiblaInfo').innerHTML=`🧭 Arah kiblat: <b>295°</b> • Hadap Anda: <b>${Math.round(deg)}°</b> ${diff<30?'✅ <b>Menghadap kiblat</b>':'❌ Putar badan (gerakkan WASD) hingga selisih < 30°. Mihrab masjid menandai kiblat.'}`;
    $('prayerStart').onclick=()=>{
      if(!G.facingQibla()){UI.toast('🧭 Belum menghadap kiblat! Bergeraklah memutar hingga arah 295°.','bad');return}
      G.prayStart($('prayerRakaat').value);
    };
  },
  prayHUD(on){$('prayHUD').style.display=on?'block':'none'},
  prayHUDUpdate(ph,pr){
    $('prayPhase').textContent=ph.n;
    $('prayRakaat').textContent=`Rakaat ${pr.r} / ${pr.rakaat}${pr.mode==='tarawih'?' • Tarawih '+(G.me.tarawih||0)+'/20':''}`;
    $('prayText').textContent=ph.txt;
    $('prayBarF').style.width=(pr.t/ph.dur*100)+'%';
  },

  /* ---------- QUIZ ---------- */
  startQuiz(q){
    UI.open('panelQuiz');UI.quizIdx=0;UI.quizScore=0;
    UI.renderQuizQ(q);
  },
  renderQuizQ(q){
    const questions=q.questions;
    if(UI.quizIdx>=questions.length){
      const pct=Math.round(UI.quizScore/questions.length*100);
      $('quizProg').textContent='SELESAI';
      $('quizQ').innerHTML=`🎉 Skor Anda: <b style="color:var(--gold2)">${UI.quizScore}/${questions.length}</b> (${pct}%)`;
      $('quizOpts').innerHTML='';
      const xp=UI.quizScore*15;
      $('quizFoot').innerHTML=`<div class="note ${pct>=70?'gold':'warn'}">${pct>=70?'Masyaallah, nilai bagus! Ilmu yang diamalkan adalah cahaya.':'Terus belajar! “Belajar tata cara ibadah sebelum mengamalkannya.” — Pedoman Thalibin'}</div><button class="btn full" id="quizDone">Selesai — +${xp} XP</button>`;
      $('quizDone').onclick=async()=>{
        G.quizSubs.push(q.id);await Net.submitQuiz(q.id,G.me.id,UI.quizScore,questions.length);
        G.addXP(xp,true);if(pct>=70)G.earn(UI.quizScore*2,'Bonus kuis');
        UI.toast(`📝 Kuis selesai: ${UI.quizScore}/${questions.length} • +${xp} XP`,'ok');AudioSys.sfx('level');UI.closeAll();
      };
      return;
    }
    const item=questions[UI.quizIdx];UI.quizAnswered=false;
    $('quizProg').textContent=`SOAL ${UI.quizIdx+1} / ${questions.length} • ${q.title}`;
    $('quizQ').textContent=item.q;
    $('quizOpts').innerHTML=item.o.map((o,i)=>`<button class="qOpt" data-i="${i}">${String.fromCharCode(65+i)}. ${U.esc(o)}</button>`).join('');
    $('quizFoot').innerHTML='';
    $('quizOpts').querySelectorAll('.qOpt').forEach(btn=>btn.onclick=()=>{
      if(UI.quizAnswered)return;UI.quizAnswered=true;
      const i=+btn.dataset.i;
      if(i===item.a){btn.classList.add('right');UI.quizScore++;AudioSys.sfx('ok')}
      else{btn.classList.add('wrong');$('quizOpts').children[item.a].classList.add('right');AudioSys.sfx('error')}
      setTimeout(()=>{UI.quizIdx++;UI.renderQuizQ(q)},1100);
    });
  },

  /* ---------- ABSEN ---------- */
  absenModal(b,sess,key){
    UI.open('absenModal');
    $('absenInfo').innerHTML=`
      <div class="absenRow"><span>Nama</span><b>${U.esc(G.me.nama)}</b></div>
      <div class="absenRow"><span>Kelas</span><b>${b.name}</b></div>
      <div class="absenRow"><span>Sesi</span><b>${sess.from}–${sess.to}</b></div>
      <div class="absenRow"><span>Waktu</span><b>${U.hhmm(G.wd())}</b></div>
      <div class="absenRow"><span>Status</span><b style="color:var(--ok)">HADIR ✅</b></div>`;
    $('absenSend').onclick=()=>G.absenSend(key);
  },

  /* ---------- CALENDAR ---------- */
  renderCalendar(){
    const now=CAL.dkey(G.wd());
    let html=`<div class="note gold">📅 Kalender mengikuti dokumen <b>Kalender Kegiatan Santri 10 Des 2026 – 10 Des 2027</b>. Tanggal Hijriah bertanda ± adalah perkiraan hisab — penetapan mengikuti keputusan pemerintah/otoritas yang dianut pesantren.</div>`;
    html+=`<table class="tbl"><tr><th>Tanggal</th><th>Agenda</th><th>Status</th></tr>`;
    CAL.perpulangan.forEach(p=>{html+=`<tr><td>${p.from} → ${p.to}</td><td>🏡 <b>${p.name}</b> — tanpa misi, HP aktif</td><td>${now>=p.from&&now<=p.to?'<b style="color:var(--ok)">AKTIF</b>':now>p.to?'Lewat':'Akan datang'}</td></tr>`});
    CAL.events.forEach(e=>{
      const st=e.date===now?'<b style="color:var(--ok)">HARI INI</b>':e.date<now?'Lewat':'Akan datang';
      html+=`<tr><td>${e.date}</td><td>${e.type==='event'?'🎉':e.type==='libur'?'🏖️':'📌'} ${e.name}${e.hours?` • kumpul ${e.hours} jam`:''}</td><td>${st}</td></tr>`;
    });
    html+=`</table>`;
    $('calBody').innerHTML=html;
    $('phCalList').innerHTML=CAL.events.map(e=>`<div>${e.date===now?'👉 ':''}<b>${e.date}</b> — ${e.name}</div>`).join('');
  },

  /* ---------- SICK / BAN / SLEEP ---------- */
  showSick(){
    UI.closeAll();$('screenSick').classList.add('open');
    ['topbar','hudLeft','hudRight','hotbar'].forEach(id=>$(id).classList.add('hidden'));
    $('chatPanel').style.display='none';$('phoneUI').style.display='none';
    UI.refreshSick();
  },
  refreshSick(){
    if(!G.me)return;
    const rem=G.me.sick_until-G.worldNow();
    if(rem<=0){G.me.status='normal';G.me.health=60;UI.hideSick();if(G.playing)UI.enterGame();UI.toast('Alhamdulillah, Anda sembuh dari UKS!','ok');return}
    $('sickCountdown').textContent='⏳ '+U.daysStr(rem);
    $('sickMeds').innerHTML=`
      <button class="btn small" data-med="ringan">💊 Obat Ringan — 5 R (-1 hari)</button>
      <button class="btn small" data-med="kuat">🧪 Obat Kuat — 2 D (-3 hari)</button>
      <button class="btn small ghost" data-med="vitamin">🍊 Vitamin — 1 D</button>`;
    $('sickMeds').querySelectorAll('[data-med]').forEach(b=>b.onclick=()=>G.buyMed(b.dataset.med));
  },
  hideSick(){$('screenSick').classList.remove('open')},
  showBan(reason,days){
    UI.closeAll();$('screenBan').classList.add('open');
    ['topbar','hudLeft','hudRight','hotbar'].forEach(id=>$(id).classList.add('hidden'));
    $('banDesc').innerHTML=`⚖️ ${U.esc(reason||'Pelanggaran tata tertib: kekerasan terhadap sesama santri')}.<br>Sesuai sistem ta’zir pesantren, Anda <b>tidak dapat login</b> selama masa sanksi (7–17 hari). “Tobat tidak boleh menutupi bahaya yang masih berlangsung.” — Pedoman Thalibin`;
    UI.refreshBan();
  },
  refreshBan(){
    if(!G.me)return;const rem=G.me.ban_until-G.worldNow();
    if(rem<=0){G.me.ban_until=0;G.me.status='normal';$('screenBan').classList.remove('open');if(G.playing)UI.enterGame();UI.toast('Masa sanksi selesai — kembalilah dengan akhlak lebih baik.','ok');G.saveNow();return}
    $('banCountdown').textContent='⏳ '+U.daysStr(rem);
  },
  sleep(on){
    $('screenSleep').classList.toggle('open',on);
    $('wakeBtn').onclick=()=>G.wake();
  },

  /* ---------- LEVEL UP ---------- */
  levelUp(title,desc){
    $('lvlTitle').textContent=title;$('lvlDesc').textContent=desc;
    UI.open('panelLevel');
    if(G.player)G.rebuildRig();
  },

  /* ---------- PHONE ---------- */
  togglePhone(){
    if(!G.canHP()){UI.toast('📵 HP dititipkan ke musyrif sesuai tata tertib. HP hanya aktif saat <b>libur/perpulangan</b> (dan hari Ahad).','warn');AudioSys.sfx('error');return}
    const el=$('phoneUI');
    el.style.display=el.style.display==='flex'?'none':'flex';
    if(el.style.display==='flex'){UI.phoneView('phHome');UI.renderContacts();UI.renderGallery();UI.renderCalendar();AudioSys.sfx('click')}
  },
  phoneView(id){document.querySelectorAll('.phView').forEach(v=>v.classList.remove('on'));$(id).classList.add('on')},
  renderContacts(){
    const list=[...G.npcs.map(n=>({nama:n.nama,sub:'Santri '+n.zone})),...Object.values(G.others).map(o=>({nama:o.nama,sub:'Pemain online'}))];
    $('contactList').innerHTML=list.slice(0,14).map((c,i)=>`<div class="itemRow" style="padding:8px"><span class="ii">👤</span><div class="it"><b style="font-size:12px">${U.esc(c.nama)}</b><span style="font-size:10px">${c.sub}</span></div><button class="btn small" data-call="${i}">📞</button></div>`).join('');
    $('contactList').querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>{
      const c=list[+b.dataset.call];AudioSys.sfx('ring');
      UI.toast(`📞 Menghubungi ${c.nama}…`,'info');
      setTimeout(()=>{UI.toast(`📞 ${c.nama}: “Wa’alaikumussalam! Kabar baik, alhamdulillah. Jaga ibadah ya!”`,'ok',7000);AudioSys.sfx('salam')},2200);
    });
  },
  renderGallery(){
    $('gallery').innerHTML=G.photos.map((p,i)=>`<img src="${p.url}" data-ph="${i}" title="Klik untuk unduh">`).join('')||'<p style="font-size:11px;color:#789">Belum ada foto. Buka Kamera 📷</p>';
    $('gallery').querySelectorAll('img').forEach(img=>img.onclick=()=>{
      const a=document.createElement('a');a.href=img.src;a.download='thalibin_foto_'+Date.now()+'.png';a.click();
    });
  },

  /* ---------- ADMIN ---------- */
  openAdmin(){
    if(G.me.role!=='admin')return;
    UI.open('panelAdmin');UI.admTab('schedule');
  },
  admTab(tab){
    document.querySelectorAll('.ptab').forEach(b=>b.classList.toggle('on',b.dataset.adm===tab));
    document.querySelectorAll('.admView').forEach(v=>v.classList.add('hidden'));
    $('adm'+tab.charAt(0).toUpperCase()+tab.slice(1)).classList.remove('hidden');
    const perp=CAL.isPerpulangan(G.wd());
    if(tab==='schedule')UI.admSchedule(perp);
    if(tab==='quiz')UI.admQuiz(perp);
    if(tab==='audio')UI.admAudio();
    if(tab==='players')UI.admPlayers();
    if(tab==='announce')UI.admAnnounce();
    if(tab==='stats')UI.admStats();
  },
  admSchedule(perp){
    let html=perp?`<div class="note warn">🏡 <b>Masa perpulangan aktif</b> — admin TIDAK BISA memberi jadwal pelajaran/misi. Santri bebas eksplorasi.</div>`:`<div class="note">Jadwal harian otomatis mengikuti dokumen. Tambahkan misi khusus untuk hari ini.</div>`;
    html+=`<table class="tbl"><tr><th>Jam</th><th>Kegiatan</th><th>Lokasi</th></tr>`;
    SCHED.daily.forEach(s=>{html+=`<tr><td>${s.from}–s{''}${s.to}</td><td>${s.title}</td><td>${s.loc}</td></tr>`});
    html+=`</table>`;
    if(!perp){
      html+=`<h4 style="margin:16px 0 8px;color:var(--gold2)">➕ Misi khusus hari ini</h4>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <div class="field"><label>Judul</label><input id="cmTitle" placeholder="Kerja bakti masjid"></div>
      <div class="field"><label>Lokasi</label><select id="cmLoc"><option value="masjid">Masjid</option><option value="aula">Aula</option><option value="kelas">Kelas</option><option value="lapangan">Lapangan</option><option value="dapur">Dapur</option><option value="halaqah">Perpustakaan</option></select></div>
      <div class="field"><label>Mulai (HH:MM)</label><input id="cmStart" value="${U.hhmm(G.wd())}"></div>
      <div class="field"><label>Selesai (HH:MM)</label><input id="cmEnd" value="23:59"></div>
      <div class="field"><label>Durasi hadir (menit)</label><input id="cmDur" type="number" value="30"></div>
      <div class="field"><label>XP</label><input id="cmXp" type="number" value="60"></div></div>
      <button class="btn" id="cmAdd">📌 Terbitkan Misi</button>`;
    }
    $('admSchedule').innerHTML=html;
    if($('cmAdd'))$('cmAdd').onclick=async()=>{
      if(CAL.isPerpulangan(G.wd())){UI.toast('Ditolak: masa perpulangan.','bad');return}
      await Net.addMission({judul:$('cmTitle').value||'Misi Pengasuh',lokasi:$('cmLoc').value,start:$('cmStart').value,end:$('cmEnd').value,durasi:+$('cmDur').value||30,xp:+$('cmXp').value||60,tanggal:CAL.dkey(G.wd())});
      G.customMissions=await Net.missions();G.refreshMission(true);
      UI.toast('📌 Misi diterbitkan untuk semua santri hari ini.','ok');UI.admSchedule(false);
    };
  },
  async admQuiz(perp){
    let html=perp?`<div class="note warn">🏡 Masa perpulangan — kuis kelas dinonaktifkan.</div>`:`
    <div class="note">Kuis muncul otomatis saat santri absen di kelas pada rentang jam aktif. Pilih soal dari bank (30 soal Pedoman Thalibin) atau tulis sendiri.</div>
    <div class="field"><label>Judul Kuis</label><input id="qzTitle" value="Kuis Fikih & Akidah"></div>
    <div style="display:flex;gap:8px"><div class="field" style="flex:1"><label>Mulai</label><input id="qzStart" value="07:00"></div><div class="field" style="flex:1"><label>Selesai</label><input id="qzEnd" value="21:00"></div>
    <div class="field" style="flex:1"><label>Jumlah soal acak</label><input id="qzN" type="number" value="5" min="1" max="15"></div></div>
    <div class="field"><label>Soal tambahan sendiri (opsional: pertanyaan|A|B|C|D|indeks benar 0-3)</label><input id="qzCustom" placeholder="Berapa rukun iman?|5|6|7|8|1"></div>
    <button class="btn" id="qzAdd">📝 Aktifkan Kuis</button>`;
    const qs=await Net.quizzes();
    if(qs.length){html+=`<h4 style="margin:16px 0 8px;color:var(--gold2)">Kuis aktif</h4>`;
      qs.forEach(q=>{html+=`<div class="itemRow"><span class="ii">📝</span><div class="it"><b>${U.esc(q.title)}</b><span>${q.start_min}–${q.end_min} • ${q.questions.length} soal</span></div><button class="btn small danger" data-delq="${q.id}">Nonaktifkan</button></div>`})}
    $('admQuiz').innerHTML=html;
    if($('qzAdd'))$('qzAdd').onclick=async()=>{
      const n=U.clamp(+$('qzN').value||5,1,15);
      const shuffled=[...QBANK].sort(()=>Math.random()-.5).slice(0,n);
      const custom=$('qzCustom').value.trim();
      if(custom){const p=custom.split('|');if(p.length===6)shuffled.push({q:p[0],o:[p[1],p[2],p[3],p[4]],a:U.clamp(+p[5],0,3)})}
      await Net.addQuiz({title:$('qzTitle').value||'Kuis',questions:shuffled,start_min:$('qzStart').value,end_min:$('qzEnd').value,active:true,created_by:G.me.id});
      UI.toast('📝 Kuis aktif! Santri yang absen di kelas akan mengerjakannya.','ok');UI.admQuiz(false);
    };
    $('admQuiz').querySelectorAll('[data-delq]').forEach(b=>b.onclick=async()=>{await Net.delQuiz(b.dataset.delq);UI.admQuiz(perp)});
  },
  async admAudio(){
    const slots=[['bangun','⏰ Bedug Bangun','03:45'],['subuh','🕌 Adzan Subuh','04:20'],['dzuhur','🕌 Adzan Dzuhur','11:55'],['ashar','🕌 Adzan Ashar','15:10'],['maghrib','🕌 Adzan Maghrib','17:55'],['isya','🕌 Adzan Isya','19:10'],['sore','🌇 Ambience Sore (loop)','16:00'],['malam','🌙 Ambience Malam (loop)','20:00']];
    const assets=await Net.audio();
    let html=`<div class="note">Upload audio (MP3/OGG, maks 2 MB) per slot. Aktif otomatis setiap hari pada jamnya (waktu dunia). Tanpa upload: bedug + nada adzan sintetis bawaan. Audio hormat & sesuai syiar pesantren.</div>`;
    slots.forEach(([slot,label,time])=>{
      const a=assets.find(x=>x.slot===slot);
      html+=`<div class="admSlot"><div class="sn">${label}<span class="st">Aktif ${time} • ${a&&a.data_url?(a.enabled?'✅ audio terpasang':'⏸ nonaktif'):'— bawaan sintetis'}</span></div>
      <input type="file" accept="audio/*" data-slot="${slot}" style="max-width:170px">
      ${a&&a.data_url?`<button class="btn small ghost" data-test="${slot}">▶ Tes</button><button class="btn small ${a.enabled?'danger':'ghost'}" data-tog="${slot}">${a.enabled?'Nonaktif':'Aktifkan'}</button>`:''}</div>`;
    });
    html+=`<button class="btn small ghost" id="audioStop">⏹ Hentikan Audio Slot</button>`;
    $('admAudio').innerHTML=html;
    $('admAudio').querySelectorAll('input[type=file]').forEach(inp=>inp.onchange=()=>{
      const f=inp.files[0];if(!f)return;
      if(f.size>10*1024*1024){UI.toast('File maks 2 MB (disimpan sebagai data di database).','bad');return}
      const slot=inp.dataset.slot;
(async()=>{
  let url;
  if(Net.mode==='cloud'){
    const path=slot+'_'+Date.now()+'_'+f.name.replace(/[^\w.\-]/g,'_');
    const{error}=await Net.sb.storage.from('audio').upload(path,f,{upsert:true,contentType:f.type});
    if(error){UI.toast('Upload gagal: '+error.message,'bad');return}
    url=Net.sb.storage.from('audio').getPublicUrl(path).data.publicUrl;
  }else{
    url=await new Promise(res=>{const r=new FileReader();r.onload=()=>res(r.result);r.readAsDataURL(f)});
  }
  await Net.setAudio(slot,{nama:f.name,data_url:url,enabled:true,uploaded_by:G.me.id});
  await G.reloadAudio();
  UI.toast('🔊 Audio '+slot+' terpasang & aktif!','ok');
  UI.admAudio();
})();
    });
    $('admAudio').querySelectorAll('[data-test]').forEach(b=>b.onclick=()=>{const a=assets.find(x=>x.slot===b.dataset.test);if(a)AudioSys.playSlot(a.data_url,false)});
    $('admAudio').querySelectorAll('[data-tog]').forEach(b=>b.onclick=async()=>{const a=assets.find(x=>x.slot===b.dataset.tog);if(a){await Net.setAudio(a.slot,{...a,enabled:!a.enabled});await G.reloadAudio();UI.admAudio()}});
    $('audioStop').onclick=()=>AudioSys.stopSlot();
  },
  async admPlayers(){
    const ps=await Net.adminPlayers();
    let html=`<div class="note">Kelola pemain. Admin terpisah dari jalur Kyai — kyai tidak bisa menjadi admin.</div>
    <button class="btn small ghost" id="csvExport" style="margin-bottom:10px">📊 Ekspor CSV (Spreadsheet)</button>
    <table class="tbl"><tr><th>Nama</th><th>Tingkat</th><th>Dinar</th><th>Status</th><th>Aksi</th></tr>`;
    ps.forEach(p=>{
      html+=`<tr><td>${U.esc(p.nama)}<br><span style="font-size:10px;color:var(--cream2)">@${p.username} • ${p.gender}</span></td>
      <td>${p.role==='admin'?'🛡️ Admin':p.rank+' '+p.level}</td><td>${p.dinar} D ${p.dirham} R</td>
      <td>${p.status==='sakit'?'🏥 Sakit':p.ban_until>G.worldNow()?'⚖️ Sanksi':'✅ Normal'}</td>
      <td><button class="btn small ghost" data-give="${p.id}">+10 D</button> <button class="btn small ghost" data-heal="${p.id}">Pulihkan</button></td></tr>`;
    });
    html+=`</table>`;
    $('admPlayers').innerHTML=html;
    $('admPlayers').querySelectorAll('[data-give]').forEach(b=>b.onclick=async()=>{const p=ps.find(x=>x.id===b.dataset.give);await Net.adminUpdate(p.id,{dinar:p.dinar+10});UI.toast('🪙 +10 dinar untuk '+p.nama,'ok');UI.admPlayers()});
    $('admPlayers').querySelectorAll('[data-heal]').forEach(b=>b.onclick=async()=>{const p=ps.find(x=>x.id===b.dataset.heal);await Net.adminUpdate(p.id,{health:100,status:'normal',sick_until:0,ban_until:0});UI.toast('❤️ '+p.nama+' dipulihkan.','ok');UI.admPlayers()});
    $('csvExport').onclick=()=>{
      const rows=[['username','nama','gender','rank','level','dinar','dirham','status'],...ps.map(p=>[p.username,p.nama,p.gender,p.rank,p.level,p.dinar,p.dirham,p.status])];
      const csv=rows.map(r=>r.join(',')).join('\n');
      const a=document.createElement('a');a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv);a.download='thalibin_pemain.csv';a.click();
      UI.toast('📊 CSV terunduh — bisa diimpor ke Google Spreadsheet.','ok');
    };
  },
  admAnnounce(){
    $('admAnnounce').innerHTML=`<div class="note">Pengumuman tampil sebagai toast & pesan sistem untuk semua santri online.</div>
    <div class="field"><label>Teks pengumuman</label><textarea id="annText" rows="3" placeholder="Kerja bakti akbar setelah Ashar di masjid…"></textarea></div>
    <button class="btn" id="annSend">📢 Siarkan</button>`;
    $('annSend').onclick=async()=>{
      const t=$('annText').value.trim();if(!t)return;
      await Net.announce(t,G.me.nama);await Net.send(G.me.gender,'Sistem','Sistem','📢 '+t);
      UI.toast('📢 Pengumuman disiarkan!','ok');$('annText').value='';
    };
  },
  admStats(){
    const types={};W.buildings.forEach(b=>types[b.type]=(types[b.type]||0)+1);
    let html=`<div class="note gold">🌍 Dunia: <b>${W.stats.b} bangunan</b> dari <b>${W.stats.a} arketipe unik</b> • 1 hari dunia = 24 jam nyata (1×) • Kiblat 295°</div><table class="tbl"><tr><th>Tipe</th><th>Jumlah</th></tr>`;
    Object.entries(types).sort((a,b)=>b[1]-a[1]).forEach(([t,n])=>html+=`<tr><td>${t}</td><td>${n}</td></tr>`);
    html+=`</table>`;
    $('admStats').innerHTML=html;
  },

  /* ---------- MAP PANEL ---------- */
  openMap(){
    UI.open('panelMap');UI.drawBigMap();
    $('mapSearch').value='';$('mapList').innerHTML='';
    $('mapSearch').oninput=()=>{
      const q=$('mapSearch').value.toLowerCase();if(!q){$('mapList').innerHTML='';return}
      const res=W.buildings.filter(b=>b.name.toLowerCase().includes(q)||b.type.includes(q)).slice(0,12);
      $('mapList').innerHTML=res.map(b=>`<div class="itemRow" style="padding:7px"><span class="ii">🏢</span><div class="it"><b style="font-size:12px">${b.name}</b><span style="font-size:10px">${b.zone} • ${Math.round(U.dist(G.player.position.x,G.player.position.z,b.x,b.z))} m</span></div><button class="btn small" data-wp="${b.id}">📍 Tandai</button></div>`).join('');
      $('mapList').querySelectorAll('[data-wp]').forEach(btn=>btn.onclick=()=>{
        const b=W.buildings.find(x=>x.id===btn.dataset.wp);
        W.setWaypoint(b.x,b.z);UI.toast('📍 Penanda dipasang: '+b.name,'ok');UI.closeAll();
      });
    };
    $('mapClearWp').onclick=()=>{W.setWaypoint(null);UI.toast('Penanda dihapus.','info')};
  },

  /* ---------- BINDINGS ---------- */
  bind(){
    // auth
    $('tabLogin').onclick=()=>{UI.regMode=false;$('tabLogin').classList.add('on');$('tabReg').classList.remove('on');$('regFields').classList.add('hidden');$('authBtn').textContent='🕌 Masuk Pesantren'};
    $('tabReg').onclick=()=>{UI.regMode=true;$('tabReg').classList.add('on');$('tabLogin').classList.remove('on');$('regFields').classList.remove('hidden');$('authBtn').textContent='🌱 Daftar & Masuk'};
    $('authBtn').onclick=()=>UI.doAuth();
    $('authPass').addEventListener('keydown',e=>{if(e.key==='Enter')UI.doAuth()});
    // topbar
    $('soundBtn').onclick=()=>{AudioSys.ensure();AudioSys.setMuted(!AudioSys.muted);$('soundBtn').textContent=AudioSys.muted?'🔇':'🔊';UI.toast(AudioSys.muted?'🔇 Semua suara dimatikan.':'🔊 Suara aktif.','info')};
    $('settingsBtn').onclick=()=>UI.open('panelSettings');
    $('helpBtn').onclick=()=>UI.open('panelHelp');
    $('logoutBtn').onclick=()=>G.logout();
    $('clockBox').onclick=()=>UI.open('panelCalendar');
    $('speedSel').onchange=e=>{G.setSpeed(+e.target.value);$('setSpeed').value=e.target.value;UI.toast('⏱ Kecepatan waktu: '+e.target.value+'×'+(+e.target.value>1?' (mode demo — sakit/sanksi berjalan cepat)':' (waktu nyata)'),'info')};
    // settings
    $('setSpeed').onchange=e=>G.setSpeed(+e.target.value);
    $('setQuality').onchange=e=>{W.setQuality(e.target.value);UI.toast('Kualitas grafis: '+e.target.value,'info')};
    $('setVol').oninput=e=>AudioSys.setVol(e.target.value/100);
    $('btnUnstuck').onclick=()=>{if(G.inside)G.exitBuilding();G.player.position.set(0,0,270);UI.closeAll();UI.toast('🧭 Posisi direset ke gerbang utama.','ok')};
    $('btnRestart').onclick=async()=>{if(!confirm('Mulai ulang karakter? XP, uang & properti direset.'))return;
      Object.assign(G.me,{rank:'santri',level:1,xp:0,dinar:12,dirham:0,health:100,hunger:100,thirst:100,energy:100,status:'normal',sick_until:0,ban_until:0,kyai_since:0});
      G.saveNow();G.rebuildRig();UI.closeAll();UI.toast('🔄 Karakter dimulai ulang. Bismillah!','ok')};
    $('btnWipe').onclick=()=>{if(confirm('Hapus SEMUA data lokal (akun, dunia, foto)?')){localStorage.clear();location.reload()}};
    // close buttons
    document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>UI.closeAll());
    document.querySelectorAll('.overlay').forEach(o=>o.addEventListener('click',e=>{if(e.target===o&&o.id!=='panelQuiz'&&o.id!=='absenModal')UI.closeAll()}));
    // hotbar
    document.querySelectorAll('[data-emote]').forEach(b=>b.onclick=()=>G.emote(b.dataset.emote));
    $('chatToggle').onclick=()=>UI.toggleChat();
    $('chatClose').onclick=()=>UI.toggleChat();
    $('chatSend').onclick=()=>UI.sendChat();
    $('chatInput').addEventListener('keydown',e=>{if(e.key==='Enter')UI.sendChat();e.stopPropagation()});
    $('phoneBtn').onclick=()=>UI.togglePhone();
    $('vehicleBtn').onclick=()=>G.summonVehicle();
    $('adminBtn').onclick=()=>UI.openAdmin();
    $('mBtn').onclick=()=>{if(G.mission&&G.mission.loc){W.setWaypoint(G.mission.loc.x,G.mission.loc.z);UI.toast('📍 Penanda misi dipasang — ikuti sinar emas & minimap!','ok')}};
    $('mSkip').onclick=()=>{if(G.mission){G.missionSkip=G.mission.key;G.mission=null;W.setWaypoint(null);UI.toast('Misi dilewati — tidak berdosa, ini program pembinaan. 🙂','info')}};
    $('minimap').onclick=()=>UI.openMap();
    // admin tabs
    document.querySelectorAll('.ptab').forEach(b=>b.onclick=()=>UI.admTab(b.dataset.adm));
    // phone
    document.querySelectorAll('.app').forEach(a=>a.onclick=()=>{
      const app=a.dataset.app;
      if(app==='msg'){UI.togglePhone();UI.toggleChat();return}
      if(app==='cal'){UI.phoneView('phCal');UI.renderCalendar();return}
      if(app==='gal'){UI.phoneView('phGal');UI.renderGallery();return}
      if(app==='contact'){UI.phoneView('phContact');UI.renderContacts();return}
      if(app==='cam'){UI.phoneView('phCam');return}
      if(app==='qib'){UI.phoneView('phQib');const deg=((G.player.rotation.y*180/Math.PI)%360+360)%360;let rel=CFG.QIBLA_DEG-deg;$('qibArrow').style.transform=`rotate(${rel}deg)`;$('qibArrow').textContent='⬆️';return}
    });
    document.querySelectorAll('.phBack').forEach(b=>b.onclick=()=>UI.phoneView('phHome'));
    $('phoneCloseBtn').onclick=()=>UI.togglePhone();
    $('camShot').onclick=()=>{G.takePhoto();$('camPreview').innerHTML=G.photos[0]?`<img src="${G.photos[0].url}" style="width:100%;border-radius:10px;border:1px solid #334">`:''};
    // state screens
    $('sickLogout').onclick=()=>{G.saveNow();$('screenSick').classList.remove('open');G.playing=false;UI.showAuth()};
    $('banLogout').onclick=()=>{G.saveNow();$('screenBan').classList.remove('open');G.playing=false;UI.showAuth()};
    // keyboard
    addEventListener('keydown',e=>{
      if(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'||e.target.tagName==='SELECT')return;
      G.keys[e.code]=true;
      if(e.code==='KeyE')G.interact();
      if(e.code==='KeyF')G.punch();
      if(e.code==='Space'){e.preventDefault();if(G.player&&!G.inside&&!G.riding)G.jumpV=5}
      if(e.code==='KeyH')UI.open('panelHelp');
      if(e.code==='KeyM')UI.openMap();
      if(e.code==='KeyC')UI.toggleChat();
      if(e.code==='Escape'){if(G.pray){G.pray=null;UI.prayHUD(false);UI.toast('Sholat dibatalkan.','warn')}UI.closeAll()}
    });
    addEventListener('keyup',e=>G.keys[e.code]=false);
    // camera drag
    const cv=$('gl');
    cv.addEventListener('pointerdown',e=>{
      AudioSys.ensure();
      if($('setLock').checked&&e.pointerType==='mouse'&&G.playing){cv.requestPointerLock&&cv.requestPointerLock();return}
      UI.dragging=true;UI.lastX=e.clientX;UI.lastY=e.clientY;
    });
    addEventListener('pointermove',e=>{
      if(document.pointerLockElement===cv){G.cam.yaw-=e.movementX*.003;G.cam.pitch=U.clamp(G.cam.pitch+e.movementY*.003,.05,1.3);return}
      if(!UI.dragging)return;
      const dx=e.clientX-UI.lastX,dy=e.clientY-UI.lastY;
      G.cam.yaw-=dx*.005;G.cam.pitch=U.clamp(G.cam.pitch+dy*.004,.05,1.3);
      UI.lastX=e.clientX;UI.lastY=e.clientY;
    });
    addEventListener('pointerup',()=>UI.dragging=false);
    cv.addEventListener('wheel',e=>{G.cam.dist=U.clamp(G.cam.dist+e.deltaY*.01,3.5,26)},{passive:true});
    // joystick
    const joy=$('joy'),knob=$('joyKnob');let joyId=null;
    joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(e.pointerId);joyMove(e)});
    joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e)});
    joy.addEventListener('pointerup',()=>{joyId=null;G.joy={x:0,y:0};knob.style.transform='translate(-50%,-50%)'});
    function joyMove(e){
      const r=joy.getBoundingClientRect();
      let dx=(e.clientX-r.left-r.width/2)/(r.width/2),dy=(e.clientY-r.top-r.height/2)/(r.height/2);
      const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}
      G.joy={x:dx,y:dy};
      knob.style.transform=`translate(calc(-50% + ${dx*32}px),calc(-50% + ${dy*32}px))`;
    }
    $('btnE').onclick=()=>G.interact();
    $('btnF').onclick=()=>G.punch();
    $('btnJump').onclick=()=>{if(G.player&&!G.inside)G.jumpV=5};
    // resize
    addEventListener('resize',()=>{W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.setSize(innerWidth,innerHeight)});
    addEventListener('beforeunload',()=>G.saveNow());
    addEventListener('pointerdown',()=>AudioSys.ensure(),{once:true});
  }
};
// obat dibeli dari apotek (tanpa biaya kedua)
G.buyMedFree=function(kind){
  const p=G.me;const now=G.worldNow();
  const eff={ringan:{heal:20,days:1},kuat:{heal:50,days:3},vitamin:{heal:10,days:1,energy:40}}[kind];
  p.health=U.clamp(p.health+eff.heal,0,100);
  if(eff.energy)p.energy=U.clamp(p.energy+eff.energy,0,100);
  if(p.status==='sakit'&&p.sick_until>now){p.sick_until-=eff.days*86400000;
    if(p.sick_until<=now){p.status='normal';p.health=Math.max(p.health,60);UI.hideSick();UI.enterGame();UI.toast('Alhamdulillah, sembuh!','ok')}}
  UI.toast('💊 Obat diminum — kesehatan membaik.','ok');G.saveNow();
};

/* ---------- BOOT ---------- */
(async function boot(){
  const tips=['“Mendahulukan fardu ain sebelum memperbanyak amalan sunnah.”','“Menjaga keseimbangan: ibadah tidak menelantarkan kesehatan.”','“Amalan sedikit tetapi berkelanjutan.”','“Ukuran tasawuf: ketaatan, kejujuran, kasih sayang.”','“Jangan memutuskan hukum dari potongan tabel — bertanya kepada guru.”'];
  let ti=0;const tipTimer=setInterval(()=>{$('loadTip').textContent=tips[ti++%tips.length]+' — Pedoman Thalibin'},2600);
  try{
    if(!window.THREE)throw new Error('Three.js gagal dimuat dari CDN. Periksa koneksi internet.');
    await W.init((pct,stat)=>{$('loadBar').style.width=pct+'%';$('loadStat').textContent=stat+` (${W.buildings.length} bangunan)`});
    await Net.init();
    G.init();
    UI.bind();
    clearInterval(tipTimer);
    W.setQuality('med');
    UI.showAuth();
    // main loop — satu rAF untuk seluruh aplikasi
    let last=performance.now();
    function loop(t){
      requestAnimationFrame(loop);
      const dt=Math.min(.05,(t-last)/1000);last=t;
      try{
        if(G.playing&&G.me){
          // lompatan sederhana
          if(G.jumpV){G.player.position.y+=G.jumpV*dt;G.jumpV-=20*dt;if(G.player.position.y<=0){G.player.position.y=0;G.jumpV=0}}
          G.update(dt);
        }else{
          // menu: orbit sinematik di atas komplek
          G.menuAngle+=dt*.06;
          const d=new Date();
          W.updateSky(d.getHours()+d.getMinutes()/60);
          const r=190;
          W.camera.position.set(Math.sin(G.menuAngle)*r,70+Math.sin(G.menuAngle*.7)*15,Math.cos(G.menuAngle)*r);
          W.camera.lookAt(0,8,-20);
          W.sky.position.copy(W.camera.position);
          W.followSun(0,0);W.updateDoors(dt);
          G.npcUpdate(dt);
        }
        W.renderer.render(W.scene,W.camera);
      }catch(err){console.error(err)}
    }
    requestAnimationFrame(loop);
  }catch(e){
    clearInterval(tipTimer);
    $('loadStat').textContent='⚠️ '+e.message;
    $('loadTip').textContent='Muat ulang halaman. Pastikan koneksi internet aktif untuk CDN Three.js.';
    console.error(e);
  }
})();
