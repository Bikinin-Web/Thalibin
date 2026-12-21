/* ============================================================
   PATCH v1.0.1 — dimuat paling akhir. Jangan dihapus.
   ============================================================ */
'use strict';

/* --- 1. Seed akun lokal tanpa race condition --- */
Net.seedLocal = async function(){
  let d = Net.db();
  if(d && d.v === 3 && d.players && d.players.length) return;
  d = {v:3,players:[],messages:[],properties:{},vehicles:[],transactions:[],
       quizzes:[],submissions:[],audio:[],announce:[],attendance:[],missions:[]};
  const mk = async(u,p,nama,g,role,rank,lv,dinar)=>({
    id:'u_'+u, username:u, pass:await U.sha(p), nama, gender:g, role, rank, level:lv,
    xp:0, dinar, dirham:0, health:100, hunger:100, thirst:100, energy:100,
    status:'normal', sick_until:0, ban_until:0, fine:0, wudhu:false, puasa:false,
    pos_x:0, pos_z:270, extra_time:0, last_stipend:'', kyai_since:0, tarawih:0, created:Date.now()
  });
  d.players.push(await mk('admin','admin123','Pengasuh Admin','putra','admin','admin',0,999));
  d.players.push(await mk('ahmad','1234','Ahmad Fauzan','putra','player','santri',1,12));
  d.players.push(await mk('aisyah','1234','Aisyah Humaira','putri','player','santri',1,12));
  d.players.push(await mk('ustadz','1234','Ust. Abdul Karim','putra','player','asatidz',2,120));
  d.players.push(await mk('kyai','1234','KH. Sholeh Thalib','putra','player','kyai',1,400));
  d.messages.push({room:'putra',sender:'Sistem',nama:'Sistem',text:'Assalamu’alaikum! Kanal ikhwan — jaga adab berbicara.',ts:Date.now(),sys:true});
  d.messages.push({room:'putri',sender:'Sistem',nama:'Sistem',text:'Assalamu’alaikum! Kanal akhwat — jaga adab berbicara.',ts:Date.now(),sys:true});
  Net.saveDb(d);
};

Net.init = async function(){
  if(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase){
    try{
      Net.sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
      const {error} = await Net.sb.from('players').select('id').limit(1);
      if(error) throw error;
      Net.mode = 'cloud';
      console.info('[Thalibin] ☁️ Terhubung ke Supabase.');
    }catch(e){
      console.warn('[Thalibin] Supabase gagal → mode lokal:', e.message || e);
      Net.mode = 'local'; Net.sb = null;
    }
  }
  if(Net.mode === 'local') await Net.seedLocal();
};

/* --- 2. Normalisasi angka + muat misi admin saat login --- */
const _startSession = G.startSession.bind(G);
G.startSession = async function(profile){
  ['extra_time','sick_until','ban_until','kyai_since','xp','dinar','dirham','level','fine','tarawih']
    .forEach(k=>{ if(profile[k] != null) profile[k] = +profile[k] || 0; });
  ['health','hunger','thirst','energy','pos_x','pos_z']
    .forEach(k=>{ if(profile[k] != null) profile[k] = +profile[k]; });
  const r = await _startSession(profile);
  try{ G.customMissions = await Net.missions(); G.refreshMission(true); }catch(e){}
  return r;
};

/* --- 3. Misi admin auto-refresh tiap 60 detik (tanpa relog) --- */
let _lastCm = 0;
const _refreshMission = G.refreshMission.bind(G);
G.refreshMission = function(force){
  const t = performance.now();
  if(t - _lastCm > 60000){ _lastCm = t; Net.missions().then(m=>{ G.customMissions = m; }).catch(()=>{}); }
  return _refreshMission(force);
};

/* --- 4. Kolom jam panel admin (salah ketik di versi awal) --- */
UI.admSchedule = function(perp){
  let html = perp
    ? `<div class="note warn">🏡 <b>Masa perpulangan aktif</b> — admin TIDAK BISA memberi jadwal pelajaran/misi. Santri bebas eksplorasi.</div>`
    : `<div class="note">Jadwal harian otomatis mengikuti dokumen Kalender Kegiatan. Tambahkan misi khusus untuk hari ini.</div>`;
  html += `<table class="tbl"><tr><th>Jam</th><th>Kegiatan</th><th>Lokasi</th></tr>`;
  SCHED.daily.forEach(s=>{ html += `<tr><td>${s.from}–${s.to}</td><td>${s.title}</td><td>${s.loc}</td></tr>`; });
  html += `</table>`;
  if(!perp){
    html += `<h4 style="margin:16px 0 8px;color:var(--gold2)">➕ Misi khusus hari ini</h4>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <div class="field"><label>Judul</label><input id="cmTitle" placeholder="Kerja bakti masjid"></div>
      <div class="field"><label>Lokasi</label><select id="cmLoc"><option value="masjid">Masjid</option><option value="aula">Aula</option><option value="kelas">Kelas</option><option value="lapangan">Lapangan</option><option value="dapur">Dapur</option><option value="halaqah">Perpustakaan</option></select></div>
      <div class="field"><label>Mulai (HH:MM)</label><input id="cmStart" value="${U.hhmm(G.wd())}"></div>
      <div class="field"><label>Selesai (HH:MM)</label><input id="cmEnd" value="23:59"></div>
      <div class="field"><label>Durasi hadir (menit)</label><input id="cmDur" type="number" value="30"></div>
      <div class="field"><label>XP</label><input id="cmXp" type="number" value="60"></div>
    </div>
    <button class="btn" id="cmAdd">📌 Terbitkan Misi</button>`;
  }
  $('admSchedule').innerHTML = html;
  if($('cmAdd')) $('cmAdd').onclick = async()=>{
    if(CAL.isPerpulangan(G.wd())){ UI.toast('Ditolak: masa perpulangan.','bad'); return; }
    await Net.addMission({
      judul:$('cmTitle').value || 'Misi Pengasuh', lokasi:$('cmLoc').value,
      start:$('cmStart').value, end:$('cmEnd').value,
      durasi:+$('cmDur').value || 30, xp:+$('cmXp').value || 60,
      tanggal:CAL.dkey(G.wd())
    });
    G.customMissions = await Net.missions();
    G.refreshMission(true);
    UI.toast('📌 Misi diterbitkan untuk semua santri hari ini.','ok');
    UI.admSchedule(false);
  };
};

/* --- 5. Throttle layar UKS & sanksi (hemat DOM) --- */
let _sickT = 0, _banT = 0;
const _refreshSick = UI.refreshSick.bind(UI);
UI.refreshSick = function(){ const t=performance.now(); if(t-_sickT<250) return; _sickT=t; return _refreshSick(); };
const _refreshBan = UI.refreshBan.bind(UI);
UI.refreshBan = function(){ const t=performance.now(); if(t-_banT<250) return; _banT=t; return _refreshBan(); };

/* --- Re-init: pastikan seed & badge koneksi benar --- */
(async()=>{ try{ await Net.init(); if(!G.playing) UI.showAuth(); }catch(e){ console.error(e); } })();
console.info('[Thalibin] Patch v1.0.1 aktif ✅');
