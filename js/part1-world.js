/* ============================================================
   PART 1 — CONFIG, DATA, NET, AUDIO, WORLD 3D   •   v1.0.2
   Pesantren Alam Thalibin • 600 bangunan • 120 arketipe
   ============================================================ */
'use strict';

/* ---------- CONFIG (HARDCODE) ---------- */
const CFG = {
  SUPABASE_URL: 'https://nzliijovajcvqhrlobch.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_g_EDXDdCeasFkcQFR0hz7w_dn8jPrEk',
  HALF: 320, SEED: 1448,
  QIBLA_DEG: 295,
  BUILD_TARGET: 600, ARCH_TARGET: 120
};

/* ---------- UTIL ---------- */
const U = {
  clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
  lerp:(a,b,t)=>a+(b-a)*t,
  pad:n=>String(n).padStart(2,'0'),
  rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}},
  pick(r,arr){return arr[Math.floor(r()*arr.length)]},
  dist:(x1,z1,x2,z2)=>Math.hypot(x2-x1,z2-z1),
  async sha(t){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))>>>0;return'fb'+h.toString(16)}},
  hijri(d){
    const jd=Math.floor(d.getTime()/86400000)+2440588;
    const l0=jd-1948440+10632;const n=Math.floor((l0-1)/10631);const l1=l0-10631*n+354;
    const j=Math.floor((10985-l1)/5316)*Math.floor((50*l1)/17719)+Math.floor(l1/5670)*Math.floor((43*l1)/15238);
    const l2=l1-Math.floor((30-j)/15)*Math.floor((17719*j)/50)-Math.floor(j/16)*Math.floor((15238*j)/43)+29;
    const m=Math.floor((24*l2)/709);const day=l2-Math.floor((709*m)/24);const y=30*n+j-30;
    const names=['Muharam','Safar','Rabiulawal','Rabiulakhir','Jumadilawal','Jumadilakhir','Rajab','Syakban','Ramadhan','Syawal','Zulkaidah','Zulhijah'];
    return{d:day,m,mName:names[U.clamp(m,1,12)-1]||'—',y};
  },
  hhmm(d){return U.pad(d.getHours())+':'+U.pad(d.getMinutes())},
  daysStr(ms){const s=Math.max(0,Math.floor(ms/1000));const dd=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),ss=s%60;return(dd>0?dd+' hari ':'')+U.pad(h)+':'+U.pad(m)+':'+U.pad(ss)},
  esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
};

/* ---------- KALENDER ---------- */
const CAL = {
  events:[
    {date:'2026-12-10',name:'Pembukaan Kalender Tahunan',type:'momen',loc:'aula',hours:1},
    {date:'2027-01-01',name:'Libur Tahun Baru',type:'libur'},
    {date:'2027-01-05',name:'Isra Mikraj 1448 H',type:'event',loc:'aula',hours:2,xp:100},
    {date:'2027-01-23',name:'Nisfu Syakban (perkiraan)',type:'event',loc:'masjid',hours:1,xp:80},
    {date:'2027-02-08',name:'Awal Ramadhan 1448 H',type:'event',loc:'masjid',hours:1,xp:80},
    {date:'2027-02-24',name:'Nuzulul Qur’an',type:'event',loc:'masjid',hours:2,xp:120},
    {date:'2027-03-10',name:'Idulfitri 1448 H',type:'event',loc:'lapangan',hours:3,xp:150},
    {date:'2027-03-11',name:'Idulfitri hari ke-2 / cuti bersama',type:'libur'},
    {date:'2027-03-19',name:'Kembali ke Pesantren (±10 Syawal)',type:'momen',loc:'aula',hours:1},
    {date:'2027-05-17',name:'Iduladha 1448 H',type:'event',loc:'lapangan',hours:4,xp:150},
    {date:'2027-05-18',name:'Cuti Bersama Iduladha',type:'libur'},
    {date:'2027-06-06',name:'Tahun Baru Islam 1449 H',type:'event',loc:'aula',hours:1,xp:80},
    {date:'2027-06-15',name:'Asyura — puasa sunnah',type:'momen'},
    {date:'2027-08-15',name:'Maulid Nabi Muhammad ﷺ',type:'event',loc:'aula',hours:3,xp:150},
    {date:'2027-08-17',name:'HUT Kemerdekaan RI ke-82',type:'event',loc:'lapangan',hours:2,xp:100},
    {date:'2027-10-22',name:'Hari Santri Nasional',type:'event',loc:'lapangan',hours:2,xp:120},
    {date:'2027-11-10',name:'Hari Pahlawan',type:'event',loc:'aula',hours:1,xp:80},
    {date:'2027-11-25',name:'Hari Guru Nasional',type:'event',loc:'aula',hours:1,xp:80},
    {date:'2027-12-07',name:'Musyawarah Besar Santri',type:'event',loc:'aula',hours:2,xp:100},
    {date:'2027-12-10',name:'Penutupan Siklus Tahunan',type:'momen',loc:'aula',hours:1}
  ],
  perpulangan:[{from:'2027-02-27',to:'2027-03-19',name:'Perpulangan Ramadhan 20 Ramadan'}],
  jeda:[
    {from:'2027-06-26',to:'2027-06-30',name:'Pekan Jeda Terarah'},
    {from:'2027-05-17',to:'2027-05-19',name:'Libur Iduladha'},
    {from:'2027-03-09',to:'2027-03-15',name:'Libur Idulfitri'},
    {from:'2027-01-01',to:'2027-01-02',name:'Libur Tahun Baru'}
  ],
  ramadhan:{from:'2027-02-08',to:'2027-03-09'},
  dkey(d){return d.getFullYear()+'-'+U.pad(d.getMonth()+1)+'-'+U.pad(d.getDate())},
  inRange(d,r){const k=CAL.dkey(d);return k>=r.from&&k<=r.to},
  isPerpulangan(d){return CAL.perpulangan.some(r=>CAL.inRange(d,r))},
  isLibur(d){return CAL.isPerpulangan(d)||CAL.jeda.some(r=>CAL.inRange(d,r))||CAL.events.some(e=>e.type==='libur'&&e.date===CAL.dkey(d))},
  isRamadhan(d){return CAL.inRange(d,CAL.ramadhan)},
  eventToday(d){const k=CAL.dkey(d);return CAL.events.find(e=>e.date===k&&e.type==='event')||null}
};

/* ---------- JADWAL HARIAN ---------- */
const SCHED = {
  prayers:{subuh:'04:20',dzuhur:'11:55',ashar:'15:10',maghrib:'17:55',isya:'19:10'},
  daily:[
    {from:'03:45',to:'04:10',key:'bangun',title:'Bangun & Bersuci',desc:'Bangun, bersuci, merapikan tempat tidur, doa bangun.',loc:'kamar',type:'adab',xp:15},
    {from:'04:10',to:'05:10',key:'subuh',title:'Qiyam & Subuh Berjamaah',desc:'Sholat Subuh 2 rakaat di masjid, zikir ma’tsur.',loc:'masjid',type:'sholat',rakaat:2,xp:40},
    {from:'05:15',to:'06:10',key:'tilawah',title:'Tilawah & Piket Lingkungan',desc:'Tilawah/murajaah dan merawat tanaman/kebersihan.',loc:'halaqah',type:'ngaji',xp:25},
    {from:'06:15',to:'07:00',key:'sarapan',title:'Sarapan & Persiapan',desc:'Makan di dapur bersama, jaga adab makan.',loc:'dapur',type:'makan',xp:15},
    {from:'07:00',to:'11:30',key:'kelas1',title:'Kelas Diniyah / Akademik',desc:'Halaqah, pelajaran kitab, praktik bahasa. Wajib absen!',loc:'kelas',type:'kelas',xp:60},
    {from:'11:30',to:'13:10',key:'dzuhur',title:'Dzuhur Berjamaah & Makan',desc:'Sholat Dzuhur 4 rakaat, makan siang, istirahat.',loc:'masjid',type:'sholat',rakaat:4,xp:40},
    {from:'13:15',to:'15:05',key:'kelas2',title:'Kajian & Keterampilan',desc:'Kajian, literasi, proyek alam. Wajib absen!',loc:'kelas',type:'kelas',xp:50},
    {from:'15:10',to:'17:20',key:'ashar',title:'Ashar & Olahraga',desc:'Sholat Ashar 4 rakaat, olahraga/kegiatan alam.',loc:'masjid',type:'sholat',rakaat:4,xp:40},
    {from:'17:30',to:'18:50',key:'maghrib',title:'Maghrib & Halaqah Qur’an',desc:'Sholat Maghrib 3 rakaat lalu tilawah.',loc:'masjid',type:'sholat',rakaat:3,xp:40},
    {from:'19:00',to:'20:50',key:'isya',title:'Isya & Belajar Malam',desc:'Sholat Isya 4 rakaat, muthalaah/kajian tasawuf.',loc:'masjid',type:'sholat',rakaat:4,xp:40},
    {from:'21:00',to:'23:59',key:'tidur',title:'Muhasabah & Tidur',desc:'Muhasabah, istighfar, doa tidur. Tidur menjaga kesehatan!',loc:'kamar',type:'tidur',xp:25},
    {from:'00:00',to:'03:44',key:'tidur2',title:'Waktu Istirahat',desc:'Tidur — begadang menurunkan kesehatan.',loc:'kamar',type:'tidur',xp:10}
  ],
  meals:[{from:'06:00',to:'07:00',name:'Sarapan'},{from:'11:30',to:'13:00',name:'Makan Siang'},{from:'17:30',to:'18:40',name:'Makan Malam'}],
  classSessions:[{from:'07:00',to:'11:30'},{from:'13:15',to:'15:05'},{from:'19:30',to:'20:50'}],
  current(d){const t=U.hhmm(d);return SCHED.daily.find(s=>t>=s.from&&t<=s.to)||SCHED.daily[0]},
  mealNow(d){const t=U.hhmm(d);return SCHED.meals.find(m=>t>=m.from&&t<=m.to)||null},
  classNow(d){const t=U.hhmm(d);return SCHED.classSessions.find(m=>t>=m.from&&t<=m.to)||null}
};

/* ---------- BANK KUIS ---------- */
const QBANK = [
  {q:'Berapa jumlah fardu wudu menurut mazhab Syafi‘i?',o:['Empat','Lima','Enam','Tujuh'],a:2},
  {q:'Berapa jumlah rukun salat dalam rumusan Syafi‘i di pedoman?',o:['13','15','17','20'],a:2},
  {q:'Sifat wajib “Wujud” lawannya (mustahil) adalah…',o:['Huduts','‘Adam','Fana’','‘Ajz'],a:1},
  {q:'Lawan sifat Qidam adalah…',o:['Huduts (bermula)','Maut','Jahl','Bukm'],a:0},
  {q:'“Mukhalafatuhu lil-hawadits” berarti Allah…',o:['Berdiri sendiri','Esa','Tidak menyerupai makhluk','Maha Mendengar'],a:2},
  {q:'Jumlah rukun iman ada…',o:['Lima','Enam','Tujuh','Dua puluh'],a:1},
  {q:'Sifat wajib bagi rasul adalah…',o:['Sidq, Amanah, Tabligh, Fathanah','Wujud, Qidam, Baqa, Wahdaniyyah','Qudrah, Iradah, Ilmu, Hayah','Sabar, Syukur, Ridha, Zuhud'],a:0},
  {q:'Berapa jumlah sifat wajib Allah dalam rumusan masyhur pesantren?',o:['10','13','20','25'],a:2},
  {q:'Berapa jumlah sifat ma‘nawiyyah?',o:['Lima','Tujuh','Tiga belas','Dua puluh'],a:1},
  {q:'Tayamum dilakukan…',o:['Kapan saja','Setelah masuk waktu salat fardu','Hanya saat safar','Setelah tidur saja'],a:1},
  {q:'Tayamum dalam mazhab Syafi‘i terdiri dari…',o:['Satu usapan wajah','Dua usapan: wajah dan kedua tangan','Tiga usapan','Membasuh dengan debu'],a:1},
  {q:'Niat puasa wajib Ramadan dilakukan…',o:['Pagi hari','Malam hari (tabyit)','Saat berbuka','Kapan saja'],a:1},
  {q:'Kadar zakat fitrah secara umum adalah…',o:['Setengah sha‘','Satu sha‘ makanan pokok','Dua sha‘','Sepuluh dirham'],a:1},
  {q:'Tarawih menurut amalan masyhur mazhab Syafi‘i adalah…',o:['8 rakaat','11 rakaat','20 rakaat, salam tiap 2','23 rakaat'],a:2},
  {q:'Tobat dari dosa kepada Allah memiliki tiga pokok, yaitu…',o:['Berhenti, menyesal, bertekad tidak mengulang','Mandi, puasa, sedekah','Istighfar, wirid, doa','Menangis, malu, takut'],a:0},
  {q:'Ghibah saat berpuasa…',o:['Membatalkan puasa secara fikih','Tetap dosa & merusak pahala, tidak otomatis batal','Makruh saja','Mubah'],a:1},
  {q:'Sujud sahwi dalam mazhab Syafi‘i umumnya dilakukan…',o:['Setelah salam','Dua sujud sebelum salam','Satu sujud','Sebelum takbir'],a:1},
  {q:'Salat Jumat wajib bagi…',o:['Semua muslim','Laki-laki muslim yang memenuhi syarat','Santri saja','Yang sudah haji'],a:1},
  {q:'Pokok mandi wajib adalah…',o:['Niat & meratakan air ke seluruh rambut dan kulit','Sabun dan sampo','Wudu dulu','Keramas saja'],a:0},
  {q:'Tumakninah berarti…',o:['Membaca keras','Anggota tubuh tenang sejenak pada posisinya','Gerakan cepat','Menoleh salam'],a:1},
  {q:'Sifat jaiz bagi Allah adalah…',o:['Melakukan atau tidak melakukan setiap perkara mumkin','Memiliki anak','Berbuat zalim','Membutuhkan tempat'],a:0},
  {q:'Ketaatan kepada guru berlaku…',o:['Dalam semua hal mutlak','Hanya dalam perkara ma‘ruf, tidak dalam maksiat','Jika diberi hadiah','Hanya saat kelas'],a:1},
  {q:'Riya adalah…',o:['Membanggakan keturunan','Beramal terutama agar dipuji','Mencuri','Marah berlebihan'],a:1},
  {q:'‘Ujub adalah…',o:['Mengagumi diri & merasa amal dari kemampuan sendiri','Iri pada nikmat orang','Adu domba','Mengejar pangkat'],a:0},
  {q:'Hasad adalah…',o:['Tidak senang melihat nikmat orang lain','Rendah hati','Sabar','Syukur'],a:0},
  {q:'Muraqabah adalah…',o:['Kesadaran Allah mengetahui keadaan lahir & batin','Menghitung harta','Menghafal cepat','Tidur khusyuk'],a:0},
  {q:'Muhasabah adalah…',o:['Memeriksa diri atas kewajiban & kesalahan','Memeriksa orang lain','Menghitung rakaat orang','Mengumumkan dosa'],a:0},
  {q:'Kibr (sombong) ditandai…',o:['Meremehkan orang & menolak kebenaran','Diam','Sedekah sembunyi','Menangis'],a:0},
  {q:'Sunnah ab‘ad Syafi‘i antara lain…',o:['Qunut Subuh & tasyahud awal','Sujud tilawah','Adzan','Iqamah'],a:0},
  {q:'Khidmah di pesantren adalah…',o:['Latihan tanggung jawab, bukan memperbudak santri','Hukuman','Syarat sah iman','Kewajiban syariat mutlak'],a:0}
];

/* ---------- NET ---------- */
const Net = {
  mode:'local', sb:null, meId:null,
  LS:'pat_db_v1',
  db(){try{return JSON.parse(localStorage.getItem(Net.LS))||null}catch(e){return null}},
  saveDb(d){try{localStorage.setItem(Net.LS,JSON.stringify(d))}catch(e){}},
  async init(){
    if(CFG.SUPABASE_URL&&CFG.SUPABASE_ANON_KEY&&window.supabase){
      try{
        Net.sb=window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY);
        const{error}=await Net.sb.from('players').select('id').limit(1);
        if(error)throw error;
        Net.mode='cloud';
      }catch(e){console.warn('[Thalibin] Supabase gagal → mode lokal:',e.message||e);Net.mode='local';Net.sb=null}
    }
    if(Net.mode==='local')await Net.seedLocal();
  },
  async seedLocal(){
    let d=Net.db();
    if(d&&d.v===3&&d.players&&d.players.length)return;
    d={v:3,players:[],messages:[],properties:{},vehicles:[],transactions:[],quizzes:[],submissions:[],audio:[],announce:[],attendance:[],missions:[]};
    const mk=async(u,p,nama,g,role,rank,lv,dinar)=>({id:'u_'+u,username:u,pass:await U.sha(p),nama,gender:g,role,rank,level:lv,xp:0,dinar,dirham:0,health:100,hunger:100,thirst:100,energy:100,status:'normal',sick_until:0,ban_until:0,fine:0,wudhu:false,puasa:false,pos_x:0,pos_z:270,extra_time:0,last_stipend:'',kyai_since:0,tarawih:0,created:Date.now()});
    d.players.push(await mk('admin','admin123','Pengasuh Admin','putra','admin','admin',0,999));
    d.players.push(await mk('ahmad','1234','Ahmad Fauzan','putra','player','santri',1,12));
    d.players.push(await mk('aisyah','1234','Aisyah Humaira','putri','player','santri',1,12));
    d.players.push(await mk('ustadz','1234','Ust. Abdul Karim','putra','player','asatidz',2,120));
    d.players.push(await mk('kyai','1234','KH. Sholeh Thalib','putra','player','kyai',1,400));
    d.messages.push({room:'putra',sender:'Sistem',nama:'Sistem',text:'Assalamu’alaikum! Kanal ikhwan — jaga adab berbicara.',ts:Date.now(),sys:true});
    d.messages.push({room:'putri',sender:'Sistem',nama:'Sistem',text:'Assalamu’alaikum! Kanal akhwat — jaga adab berbicara.',ts:Date.now(),sys:true});
    Net.saveDb(d);
  },
  async register(u,p,nama,g){
    u=u.toLowerCase().trim();
    if(!/^[a-z0-9_]{3,16}$/.test(u))throw new Error('Username 3–16 huruf/angka.');
    if(p.length<4)throw new Error('Sandi minimal 4 karakter.');
    const hash=await U.sha(p);
    if(Net.mode==='cloud'){
      const{data:ex}=await Net.sb.from('players').select('id').eq('username',u).limit(1);
      if(ex&&ex.length)throw new Error('Username sudah dipakai.');
      const row={username:u,pass:hash,nama,gender:g,role:'player',rank:'santri',level:1,xp:0,dinar:12,dirham:0,health:100,hunger:100,thirst:100,energy:100,status:'normal',pos_x:0,pos_z:270};
      const{data,error}=await Net.sb.from('players').insert(row).select().single();
      if(error)throw new Error(error.message);
      return data;
    }
    const d=Net.db();
    if(d.players.find(x=>x.username===u))throw new Error('Username sudah dipakai.');
    const row={id:'u'+Date.now()+Math.floor(Math.random()*999),username:u,pass:hash,nama,gender:g,role:'player',rank:'santri',level:1,xp:0,dinar:12,dirham:0,health:100,hunger:100,thirst:100,energy:100,status:'normal',sick_until:0,ban_until:0,fine:0,wudhu:false,puasa:false,pos_x:0,pos_z:270,extra_time:0,last_stipend:'',kyai_since:0,tarawih:0,created:Date.now()};
    d.players.push(row);Net.saveDb(d);return row;
  },
  async login(u,p){
    u=u.toLowerCase().trim();const hash=await U.sha(p);
    if(Net.mode==='cloud'){
      const{data,error}=await Net.sb.from('players').select('*').eq('username',u).limit(1);
      if(error)throw new Error(error.message);
      if(!data||!data.length||data[0].pass!==hash)throw new Error('Username atau sandi salah.');
      return data[0];
    }
    const d=Net.db();const row=d.players.find(x=>x.username===u);
    if(!row||row.pass!==hash)throw new Error('Username atau sandi salah.');
    return row;
  },
  async save(p){
    const fields={nama:p.nama,rank:p.rank,level:p.level,xp:Math.floor(p.xp),dinar:p.dinar,dirham:p.dirham,health:p.health,hunger:p.hunger,thirst:p.thirst,energy:p.energy,status:p.status,sick_until:p.sick_until||0,ban_until:p.ban_until||0,fine:p.fine||0,wudhu:!!p.wudhu,puasa:!!p.puasa,pos_x:p.pos_x,pos_z:p.pos_z,extra_time:Math.floor(p.extra_time||0),last_stipend:p.last_stipend||'',kyai_since:p.kyai_since||0,tarawih:p.tarawih||0,seen_at:new Date().toISOString()};
    if(Net.mode==='cloud'){await Net.sb.from('players').update(fields).eq('id',p.id);return}
    const d=Net.db();const i=d.players.findIndex(x=>x.id===p.id);
    if(i>=0){Object.assign(d.players[i],fields);Net.saveDb(d)}
  },
  async refreshMe(id){
    if(Net.mode==='cloud'){const{data}=await Net.sb.from('players').select('*').eq('id',id).single();return data}
    const d=Net.db();return d.players.find(x=>x.id===id)||null;
  },
  async others(){
    if(Net.mode==='cloud'){
      const since=new Date(Date.now()-40000).toISOString();
      const{data}=await Net.sb.from('players').select('id,nama,gender,rank,level,pos_x,pos_z,health,status,seen_at').neq('id',Net.meId).gt('seen_at',since).limit(30);
      return data||[];
    }
    return[];
  },
  async hitPlayer(id,newHealth){
    if(Net.mode==='cloud'){await Net.sb.from('players').update({health:newHealth}).eq('id',id)}
  },
  async sanctionPlayer(id,kind,until,fine,reason){
    if(Net.mode==='cloud'){
      await Net.sb.from('players').update({ban_until:until,fine,status:kind==='ban'?'ban':'normal'}).eq('id',id);
      await Net.sb.from('sanctions').insert({player_id:id,kind,until_ts:until,fine,reason});
      return;
    }
    const d=Net.db();const p=d.players.find(x=>x.id===id);
    if(p){p.ban_until=until;p.fine=fine;if(kind==='ban')p.status='ban';Net.saveDb(d)}
  },
  async msgs(room){
    if(Net.mode==='cloud'){
      const{data}=await Net.sb.from('messages').select('*').eq('room',room).order('ts',{ascending:true}).limit(60);
      return(data||[]).map(m=>({...m,ts:new Date(m.ts).getTime()}));
    }
    const d=Net.db();return d.messages.filter(m=>m.room===room).slice(-60);
  },
  async send(room,sender,nama,text){
    if(Net.mode==='cloud'){await Net.sb.from('messages').insert({room,sender,nama,text});return}
    const d=Net.db();d.messages.push({room,sender,nama,text,ts:Date.now()});
    if(d.messages.length>600)d.messages=d.messages.slice(-400);
    Net.saveDb(d);
  },
  async props(){
    if(Net.mode==='cloud'){const{data}=await Net.sb.from('properties').select('*');const o={};(data||[]).forEach(p=>o[p.id]=p);return o}
    return Net.db().properties||{};
  },
  async setProp(id,row){
    if(Net.mode==='cloud'){await Net.sb.from('properties').upsert({id,...row});return}
    const d=Net.db();d.properties[id]=row;Net.saveDb(d);
  },
  async tx(pid,kind,amount,note){
    if(Net.mode==='cloud'){await Net.sb.from('transactions').insert({player_id:pid,kind,amount,note});return}
    const d=Net.db();d.transactions.push({player_id:pid,kind,amount,note,ts:Date.now()});Net.saveDb(d);
  },
  async txs(pid){
    if(Net.mode==='cloud'){const{data}=await Net.sb.from('transactions').select('*').eq('player_id',pid).order('ts',{ascending:false}).limit(30);return data||[]}
    return(Net.db().transactions||[]).filter(t=>t.player_id===pid).slice(-30).reverse();
  },
  async attend(pid,nama,kelas,key){
    if(Net.mode==='cloud'){await Net.sb.from('attendance').insert({player_id:pid,nama,kelas,mission_key:key});return}
    const d=Net.db();d.attendance.push({player_id:pid,nama,kelas,mission_key:key,ts:Date.now()});Net.saveDb(d);
  },
  async quizzes(){
    if(Net.mode==='cloud'){const{data}=await Net.sb.from('quizzes').select('*').eq('active',true);return data||[]}
    return(Net.db().quizzes||[]).filter(q=>q.active);
  },
  async addQuiz(q){
    if(Net.mode==='cloud'){const{data}=await Net.sb.from('quizzes').insert(q).select().single();return data}
    const d=Net.db();q.id='q'+Date.now();d.quizzes.push(q);Net.saveDb(d);return q;
  },
  async delQuiz(id){
    if(Net.mode==='cloud'){await Net.sb.from('quizzes').update({active:false}).eq('id',id);return}
    const d=Net.db();const q=d.quizzes.find(x=>x.id===id);if(q)q.active=false;Net.saveDb(d);
  },
  async submitQuiz(qid,pid,score,total){
    if(Net.mode==='cloud'){await Net.sb.from('quiz_submissions').insert({quiz_id:qid,player_id:pid,score,total});return}
    const d=Net.db();d.submissions.push({quiz_id:qid,player_id:pid,score,total,ts:Date.now()});Net.saveDb(d);
  },
  async mySubs(pid){
    if(Net.mode==='cloud'){const{data}=await Net.sb.from('quiz_submissions').select('quiz_id').eq('player_id',pid);return(data||[]).map(s=>s.quiz_id)}
    return(Net.db().submissions||[]).filter(s=>s.player_id===pid).map(s=>s.quiz_id);
  },
  async audio(){
    if(Net.mode==='cloud'){const{data}=await Net.sb.from('audio_assets').select('*');return data||[]}
    return Net.db().audio||[];
  },
  async setAudio(slot,row){
    if(Net.mode==='cloud'){await Net.sb.from('audio_assets').upsert({slot,...row});return}
    const d=Net.db();const i=d.audio.findIndex(a=>a.slot===slot);
    if(i>=0)d.audio[i]={slot,...row};else d.audio.push({slot,...row});
    Net.saveDb(d);
  },
  async announce(text,by){
    if(Net.mode==='cloud'){await Net.sb.from('announcements').insert({text,by});return}
    const d=Net.db();d.announce.push({id:Date.now(),text,by,ts:Date.now()});Net.saveDb(d);
  },
  async lastAnnounce(){
    if(Net.mode==='cloud'){const{data}=await Net.sb.from('announcements').select('*').order('ts',{ascending:false}).limit(1);return data&&data[0]||null}
    const d=Net.db();return d.announce[d.announce.length-1]||null;
  },
  async missions(){
    const today=CAL.dkey(new Date(G.worldNow()));
    if(Net.mode==='cloud'){const{data}=await Net.sb.from('missions_custom').select('*').eq('tanggal',today);return data||[]}
    return(Net.db().missions||[]).filter(m=>m.tanggal===today);
  },
  async addMission(m){
    if(Net.mode==='cloud'){await Net.sb.from('missions_custom').insert(m);return}
    const d=Net.db();m.id='m'+Date.now();d.missions.push(m);Net.saveDb(d);
  },
  async adminPlayers(){
    if(Net.mode==='cloud'){const{data}=await Net.sb.from('players').select('*').limit(100);return data||[]}
    return Net.db().players;
  },
  async adminUpdate(id,fields){
    if(Net.mode==='cloud'){await Net.sb.from('players').update(fields).eq('id',id);return}
    const d=Net.db();const p=d.players.find(x=>x.id===id);
    if(p){Object.assign(p,fields);Net.saveDb(d)}
  }
};

/* ---------- AUDIO ---------- */
const AudioSys = {
  ctx:null,master:null,muted:false,vol:.7,ambKind:'',slotEl:null,ambTimer:null,
  ensure(){
    if(!AudioSys.ctx){
      try{
        AudioSys.ctx=new(window.AudioContext||window.webkitAudioContext)();
        AudioSys.master=AudioSys.ctx.createGain();
        AudioSys.master.gain.value=AudioSys.muted?0:AudioSys.vol;
        AudioSys.master.connect(AudioSys.ctx.destination);
      }catch(e){}
    }
    if(AudioSys.ctx&&AudioSys.ctx.state==='suspended')AudioSys.ctx.resume();
  },
  setMuted(m){AudioSys.muted=m;if(AudioSys.master)AudioSys.master.gain.value=m?0:AudioSys.vol;if(AudioSys.slotEl)AudioSys.slotEl.muted=m},
  setVol(v){AudioSys.vol=v;if(AudioSys.master&&!AudioSys.muted)AudioSys.master.gain.value=v;if(AudioSys.slotEl)AudioSys.slotEl.volume=v},
  tone(f,dur,type,vol,when,slide){
    if(!AudioSys.ctx)return;
    const t=AudioSys.ctx.currentTime+(when||0);
    const o=AudioSys.ctx.createOscillator(),g=AudioSys.ctx.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(f,t);
    if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol||.2,t+.02);
    g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(AudioSys.master);o.start(t);o.stop(t+dur+.05);
  },
  noise(dur,vol,freq,when){
    if(!AudioSys.ctx)return;
    const t=AudioSys.ctx.currentTime+(when||0);
    const len=Math.floor(AudioSys.ctx.sampleRate*dur);
    const buf=AudioSys.ctx.createBuffer(1,len,AudioSys.ctx.sampleRate);
    const ch=buf.getChannelData(0);
    for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*(1-i/len);
    const s=AudioSys.ctx.createBufferSource();s.buffer=buf;
    const f=AudioSys.ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=freq||800;
    const g=AudioSys.ctx.createGain();g.gain.value=vol||.15;
    s.connect(f);f.connect(g);g.connect(AudioSys.master);s.start(t);
  },
  sfx(n){
    AudioSys.ensure();if(!AudioSys.ctx||AudioSys.muted)return;const A=AudioSys;
    switch(n){
      case'click':A.tone(880,.06,'triangle',.12);break;
      case'ok':A.tone(523,.12,'sine',.18);A.tone(784,.18,'sine',.18,.1);break;
      case'coin':A.tone(1318,.09,'square',.08);A.tone(1760,.14,'square',.08,.07);break;
      case'level':[523,659,784,1046,1318].forEach((f,i)=>A.tone(f,.35,'sine',.2,i*.12));A.noise(.6,.06,3000,.5);break;
      case'punch':A.noise(.12,.3,300);A.tone(120,.1,'sine',.25);break;
      case'eat':A.noise(.08,.12,500);A.noise(.08,.12,400,.15);break;
      case'drink':A.tone(300,.15,'sine',.12,0,600);break;
      case'door':A.noise(.3,.1,250);A.tone(180,.25,'sawtooth',.05,0,90);break;
      case'error':A.tone(220,.2,'square',.12);A.tone(180,.25,'square',.12,.15);break;
      case'kick':A.noise(.1,.25,200);break;
      case'goal':[659,784,1046].forEach((f,i)=>A.tone(f,.25,'triangle',.2,i*.1));break;
      case'step':A.noise(.05,.05,350);break;
      case'bedug':A.tone(70,.7,'sine',.5);A.tone(55,.9,'sine',.4,.05);A.noise(.15,.2,150);break;
      case'adzan':[440,494,523,494,440,392].forEach((f,i)=>{A.tone(f,.5,'sine',.15,i*.55);A.tone(f*2,.5,'sine',.05,i*.55)});break;
      case'ring':[880,1108].forEach((f,i)=>{A.tone(f,.15,'sine',.15,i*.2);A.tone(f,.15,'sine',.15,.6+i*.2)});break;
      case'salam':A.tone(659,.2,'sine',.12);A.tone(880,.3,'sine',.12,.15);break;
    }
  },
  ambience(hour){
    AudioSys.ensure();if(!AudioSys.ctx)return;
    const kind=(hour>=4.5&&hour<9)?'pagi':(hour>=18.5||hour<4)?'malam':'siang';
    if(kind===AudioSys.ambKind)return;
    AudioSys.ambKind=kind;
    if(AudioSys.ambTimer)clearInterval(AudioSys.ambTimer);
    AudioSys.ambTimer=setInterval(()=>{
      if(AudioSys.muted||!AudioSys.ctx)return;const A=AudioSys;
      if(kind==='pagi'&&Math.random()<.5){const f=2000+Math.random()*1500;A.tone(f,.12,'sine',.04,0,f*1.3);A.tone(f*1.1,.1,'sine',.03,.15)}
      else if(kind==='malam'&&Math.random()<.6){for(let i=0;i<3;i++)A.tone(4200+Math.random()*400,.04,'sine',.025,i*.09)}
      else if(Math.random()<.2)A.noise(.8,.015,600);
    },1800);
  },
  playSlot(url,loop){
    AudioSys.stopSlot();
    try{
      AudioSys.slotEl=new Audio(url);
      AudioSys.slotEl.loop=!!loop;AudioSys.slotEl.volume=AudioSys.vol;AudioSys.slotEl.muted=AudioSys.muted;
      AudioSys.slotEl.play().catch(()=>{});
    }catch(e){}
  },
  stopSlot(){if(AudioSys.slotEl){try{AudioSys.slotEl.pause()}catch(e){}AudioSys.slotEl=null}}
};

/* ============================================================
   WORLD 3D
   ============================================================ */
const W = {
  scene:null,camera:null,renderer:null,sun:null,hemi:null,moon:null,skyU:null,sky:null,
  buildings:[],archetypes:[],collGrid:{},collAll:[],doors:[],doorMesh:null,
  windowMat:null,lampMat:null,lamps:[],trees:[],
  interior:null,interiorFor:null,interiorLight:null,interiorBoard:null,
  waypoint:null,stars:null,fireflies:null,clouds:[],lampLights:[],
  ballSpawn:{x:0,z:215},field:{x:0,z:215,w:100,d:64},goals:[],dealerPos:{x:0,z:244},
  stats:{b:0,a:0},pools:{},poolsRaw:null,unitBox:null,
  nightF:0,quality:'med',R:null,qiblaLocal:0,

  async init(prog){
    const R=U.rng(CFG.SEED);W.R=R;
    prog(5,'Menyiapkan renderer…');
    const canvas=document.getElementById('gl');
    W.renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
    W.renderer.setSize(innerWidth,innerHeight);
    W.renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
    W.renderer.outputEncoding=THREE.sRGBEncoding;
    W.renderer.toneMapping=THREE.ACESFilmicToneMapping;
    W.renderer.toneMappingExposure=1.05;
    W.renderer.shadowMap.enabled=true;
    W.renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    W.scene=new THREE.Scene();
    W.scene.fog=new THREE.Fog(0x9db8a8,80,520);
    W.camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,1400);
    W.camera.position.set(0,40,340);
    W.hemi=new THREE.HemisphereLight(0xbfd8ff,0x3a5a3a,.6);W.scene.add(W.hemi);
    W.sun=new THREE.DirectionalLight(0xffe8c0,1.2);W.sun.castShadow=true;
    W.sun.shadow.mapSize.set(2048,2048);
    W.sun.shadow.camera.near=10;W.sun.shadow.camera.far=700;
    const sc=W.sun.shadow.camera;sc.left=-150;sc.right=150;sc.top=150;sc.bottom=-150;
    W.sun.shadow.bias=-.0006;W.scene.add(W.sun);W.scene.add(W.sun.target);
    W.moon=new THREE.DirectionalLight(0x7a9bff,0);W.scene.add(W.moon);
    W.ambLight=new THREE.AmbientLight(0x404860,.25);W.scene.add(W.ambLight);
    W.lampLights=[];
    for(let i=0;i<6;i++){const l=new THREE.PointLight(0xffc46b,0,26,2);W.scene.add(l);W.lampLights.push(l)}
    W.interiorLight=new THREE.PointLight(0xffe2b0,0,30,2);W.scene.add(W.interiorLight);
    prog(12,'Membangun langit…');W.makeSky();
    prog(20,'Menyusun 120 arketipe bangunan…');W.makeArchetypes();
    prog(34,'Menata masterplan 600 bangunan…');W.placeBuildings();
    prog(52,'Mengecat tanah & jalan…');W.makeGround();
    prog(64,'Mendirikan bangunan (instancing)…');W.buildPools();
    prog(78,'Menanam pohon & lampu…');W.makeNature();
    prog(88,'Menyiapkan lapangan & fasilitas…');W.makeField();W.makeWaypoint();
    prog(96,'Menghitung kolisi…');W.buildCollGrid();
    W.stats={b:W.buildings.length,a:W.archetypes.length};
    prog(100,'Alhamdulillah, dunia siap.');
  },

  makeSky(){
    W.skyU={
      top:{value:new THREE.Color(0x2a6bb8)},
      bot:{value:new THREE.Color(0xcfe8d8)},
      sunDir:{value:new THREE.Vector3(0,1,0)},
      sunCol:{value:new THREE.Color(0xffdd99)},
      sunI:{value:1}
    };
    const skyMat=new THREE.ShaderMaterial({
      uniforms:W.skyU,side:THREE.BackSide,depthWrite:false,
      vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:'uniform vec3 top;uniform vec3 bot;uniform vec3 sunCol;uniform vec3 sunDir;uniform float sunI;varying vec3 vP;void main(){vec3 d=normalize(vP);float h=clamp(d.y*1.4+0.12,0.0,1.0);vec3 c=mix(bot,top,pow(h,0.75));float s=max(dot(d,normalize(sunDir)),0.0);c+=sunCol*(pow(s,180.0)*1.2+pow(s,8.0)*0.22)*sunI;gl_FragColor=vec4(c,1.0);}'
    });
    const sky=new THREE.Mesh(new THREE.SphereGeometry(900,24,16),skyMat);
    sky.frustumCulled=false;W.scene.add(sky);W.sky=sky;
    const sg=new THREE.BufferGeometry();const sp=[];const r=U.rng(77);
    for(let i=0;i<900;i++){
      const th=r()*Math.PI*2,ph=Math.acos(r()*.95),R=820;
      sp.push(R*Math.sin(ph)*Math.cos(th),R*Math.cos(ph),R*Math.sin(ph)*Math.sin(th));
    }
    sg.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));
    W.stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:0}));
    W.scene.add(W.stars);
    const cc=document.createElement('canvas');cc.width=128;cc.height=64;
    const cx=cc.getContext('2d');
    const g=cx.createRadialGradient(64,32,4,64,32,60);
    g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');
    cx.fillStyle=g;cx.fillRect(0,0,128,64);
    const ct=new THREE.CanvasTexture(cc);
    for(let i=0;i<10;i++){
      const s=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,transparent:true,opacity:.5,depthWrite:false}));
      s.position.set((r()-.5)*900,150+r()*90,(r()-.5)*900);
      s.scale.set(120+r()*120,40+r()*30,1);
      W.scene.add(s);W.clouds.push(s);
    }
    const fg=new THREE.BufferGeometry();const fp=[];
    for(let i=0;i<120;i++)fp.push((r()-.5)*500,1+r()*3,(r()-.5)*500);
    fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));
    W.fireflies=new THREE.Points(fg,new THREE.PointsMaterial({color:0xd8ff9a,size:.5,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));
    W.scene.add(W.fireflies);
  },

  makeArchetypes(){
    const R=W.R;
    const wallPalette=[0xf3e9d2,0xe8dcc0,0xf6efe0,0xdfd3b8,0xe9e2cf,0xf0e4c8,0xd9cfb4,0xf5edd8];
    const roofPalette=[0xb5502a,0x9c4423,0xc4572e,0x8a3c1f,0xa84a26,0x7c3a1e,0x2e6b52,0x1c6b52];
    const trimPalette=[0x14523f,0x0d3b2e,0x6b4a2a,0x8a6a10];
    const spec=[['asrama',10],['kelas',8],['kamar',6],['rumah',10],['rumah_kyai',4],['masjid',2],['musholla',6],['menara',2],['kantin',6],['dapur',6],['uks',4],['perpus',4],['aula',4],['kantor',4],['lab',4],['gudang',6],['pos',4],['gazebo',6],['greenhouse',4],['wudhu',6],['toilet',4],['kios',6],['gerbang',2],['menara_air',2]];
    let id=0;
    spec.forEach(pair=>{
      const type=pair[0],n=pair[1];
      for(let v=0;v<n;v++){
        const a={id:id++,type,v,wall:U.pick(R,wallPalette),roof:U.pick(R,roofPalette),trim:U.pick(R,trimPalette),floors:1,roofStyle:'limasan',w:10,d:8,h:4,porch:false,open:false,dome:false};
        switch(type){
          case'asrama':a.w=14+R()*4;a.d=9+R()*3;a.floors=v%3===0?2:1;a.porch=true;a.roofStyle=v%4===0?'pyramid':'limasan';break;
          case'kelas':a.w=11+R()*3;a.d=8;a.porch=true;a.roofStyle=v%2?'limasan':'pyramid';break;
          case'kamar':a.w=6;a.d=6;a.roofStyle=v%2?'pyramid':'limasan';break;
          case'rumah':a.w=10+R()*3;a.d=9+R()*2;a.porch=true;a.roofStyle=v%3===0?'pyramid':'limasan';break;
          case'rumah_kyai':a.w=15;a.d=12;a.floors=2;a.porch=true;a.roof=0x1c6b52;a.trim=0xd4a017;break;
          case'masjid':a.w=v===0?34:22;a.d=v===0?34:22;a.h=8;a.dome=true;a.roof=0x1c6b52;a.trim=0xd4a017;a.wall=0xf6efe0;break;
          case'musholla':a.w=10;a.d=10;a.h=5;a.dome=true;a.roof=0x2e6b52;break;
          case'menara':a.w=4;a.d=4;a.h=22;a.dome=true;a.roof=0x1c6b52;a.open=true;break;
          case'kantin':a.w=14;a.d=10;a.porch=true;a.roofStyle='limasan';break;
          case'dapur':a.w=13;a.d=10;a.roof=0x8a3c1f;break;
          case'uks':a.w=11;a.d=9;a.wall=0xf8f4ec;a.trim=0xc4572e;a.roof=0xc4572e;break;
          case'perpus':a.w=13;a.d=11;a.floors=2;a.roof=0x2e6b52;break;
          case'aula':a.w=26;a.d=17;a.h=6;a.roofStyle='limasan';a.roof=0x14523f;a.porch=true;break;
          case'kantor':a.w=12;a.d=9;a.floors=v%2?2:1;a.roof=0x14523f;break;
          case'lab':a.w=12;a.d=9;a.roof=0x2e6b52;break;
          case'gudang':a.w=10;a.d=8;a.roof=0x7c3a1e;a.roofStyle='limasan';break;
          case'pos':a.w=5;a.d=5;a.roofStyle='pyramid';a.roof=0x14523f;break;
          case'gazebo':a.w=5;a.d=5;a.open=true;a.roofStyle='pyramid';a.roof=U.pick(R,roofPalette);break;
          case'greenhouse':a.w=14;a.d=8;a.open=true;a.roof=0x9fd8c0;break;
          case'wudhu':a.w=10;a.d=5;a.open=true;a.roofStyle='limasan';a.roof=0x2e6b52;break;
          case'toilet':a.w=7;a.d=5;a.roof=0x8a3c1f;break;
          case'kios':a.w=5;a.d=4;a.open=true;a.roof=U.pick(R,[0xd4a017,0xc4572e,0x2e6b52]);break;
          case'gerbang':a.w=12;a.d=4;a.h=6;a.open=true;a.roofStyle='pyramid';a.roof=0x14523f;a.trim=0xd4a017;break;
          case'menara_air':a.w=5;a.d=5;a.h=12;a.open=true;break;
        }
        a.h=a.h+(a.floors-1)*3.4;
        W.archetypes.push(a);
      }
    });
  },

  placeBuildings(){
    const R=W.R;const occ=new Set();let n=0;
    const zoneOf=x=>x<-58?'putra':x>58?'putri':'umum';
    const names={asrama:'Asrama',kelas:'Ruang Kelas',kamar:'Kamar Santri',rumah:'Rumah Asatidz',rumah_kyai:'Ndalem Kyai',masjid:'Masjid',musholla:'Musholla',menara:'Menara',kantin:'Kantin',dapur:'Dapur Umum',uks:'UKS',perpus:'Perpustakaan',aula:'Aula',kantor:'Kantor',lab:'Laboratorium',gudang:'Gudang',pos:'Pos Keamanan',gazebo:'Gazebo',greenhouse:'Greenhouse',wudhu:'Tempat Wudhu',toilet:'Toilet',kios:'Kios',gerbang:'Gerbang',menara_air:'Menara Air'};
    const counters={};
    const byType={};
    W.archetypes.forEach(a=>{(byType[a.type]=byType[a.type]||[]).push(a)});
    const enterable=['asrama','kelas','kamar','rumah','rumah_kyai','masjid','musholla','kantin','dapur','uks','perpus','aula','kantor','lab','gudang','pos','toilet','greenhouse'];
    const buyable={kamar:{price:()=>20+Math.floor(R()*21),mode:'sewa'},rumah:{price:()=>150+Math.floor(R()*251),mode:'milik'}};
    function add(type,x,z,rot,forceZone){
      if(n>=CFG.BUILD_TARGET)return;
      const key=Math.round(x/11)+'_'+Math.round(z/11);
      if(occ.has(key))return;
      occ.add(key);
      const list=byType[type];
      const idx=(counters[type]||0)%list.length;
      counters[type]=(counters[type]||0)+1;
      const arch=list[idx];
      const zone=forceZone||zoneOf(x);
      const suffix=zone==='putra'?'Ikhwan':zone==='putri'?'Akhwat':'Pusat';
      let label;
      if(type==='masjid')label=arch.v===0?'Masjid Agung Thalibin':'Masjid Jami’ Akhwat';
      else label=names[type]+' '+counters[type]+((type==='aula'&&zone==='umum')?'':' '+suffix);
      const b={id:'b'+n,arch:arch.id,type,name:label.trim(),x,z,rot:rot||0,w:arch.w,d:arch.d,h:arch.h,zone,enter:enterable.indexOf(type)>=0,price:0,mode:null};
      if(buyable[type]){b.price=buyable[type].price();b.mode=buyable[type].mode}
      W.buildings.push(b);n++;
    }
    add('masjid',0,-30,0,'umum');add('masjid',150,-250,Math.PI,'putri');
    add('menara',26,-56,0,'umum');add('menara',-26,-56,0,'umum');
    add('aula',0,62,0,'umum');add('aula',150,60,0,'putri');
    add('kantor',-34,20,0,'umum');add('kantor',34,20,0,'umum');
    add('perpus',-34,62,0,'umum');add('perpus',34,62,0,'umum');
    add('lab',-34,104,0,'umum');add('lab',34,104,0,'umum');
    add('kantin',-34,146,0,'umum');add('kantin',34,146,0,'umum');
    add('dapur',-34,178,0,'umum');add('dapur',34,178,0,'umum');
    add('uks',-48,150,0,'umum');add('uks',48,150,0,'umum');
    add('pos',-16,296,0,'umum');add('pos',16,296,0,'umum');
    add('pos',-180,296,0,'putra');add('pos',180,296,0,'putri');
    add('gerbang',0,306,0,'umum');add('gerbang',0,-306,Math.PI,'umum');
    add('menara_air',-50,-96,0,'umum');add('menara_air',50,-96,0,'umum');
    add('menara_air',-250,-286,0,'putra');add('menara_air',250,-286,0,'putri');
    for(let si=0;si<2;si++){
      const side=si===0?-1:1;const z=side<0?'putra':'putri';
      for(let r=0;r<10;r++)for(let c=0;c<10;c++)add('asrama',side*(110+c*20),-240+r*20,side<0?Math.PI/2:-Math.PI/2,z);
      for(let r=0;r<5;r++)for(let c=0;c<6;c++)add('kelas',side*(112+c*22),-16+r*24,side<0?Math.PI/2:-Math.PI/2,z);
      for(let r=0;r<5;r++)for(let c=0;c<8;c++)add('kamar',side*(104+c*22),110+r*17,side<0?Math.PI/2:-Math.PI/2,z);
      for(let c=0;c<15;c++)add('rumah',side*(96+c*14),-286,0,z);
      for(let c=0;c<15;c++)add('rumah',side*(96+c*14),-266,Math.PI,z);
      for(let c=0;c<5;c++)add('rumah_kyai',side*(210+c*22),252,Math.PI,z);
      for(let c=0;c<4;c++)add('greenhouse',side*(104+c*24),252,Math.PI,z);
      for(let c=0;c<6;c++)add('gudang',side*(104+c*22),278,Math.PI,z);
      for(let c=0;c<8;c++)add('toilet',side*(100+c*24),92,0,z);
      for(let c=0;c<12;c++)add('wudhu',side*(96+c*17),-40,0,z);
      for(let c=0;c<6;c++)add('musholla',side*(120+c*32),214,Math.PI,z);
      add('kantin',side*200,214,Math.PI,z);add('dapur',side*230,214,Math.PI,z);
    }
    for(let c=0;c<8;c++){add('kios',-140+c*20,262,Math.PI,'umum');add('kios',-140+c*20,282,0,'umum')}
    let gi=0;const gr=U.rng(99);let guard=0;
    while(n<CFG.BUILD_TARGET&&guard<20000){
      guard++;gi++;
      const ang=gr()*Math.PI*2,rad=90+gr()*190;
      const x=Math.cos(ang)*rad,z=Math.sin(ang)*rad;
      if(Math.abs(x)<62&&z>170&&z<255)continue;
      add(gi%3===0?'gazebo':gi%3===1?'kios':'gudang',Math.round(x/11)*11,Math.round(z/11)*11,gr()*Math.PI*2);
    }
  },

  makeGround(){
    const S=2048,c=document.createElement('canvas');c.width=c.height=S;
    const x=c.getContext('2d');
    const span=CFG.HALF*2+40;
    const px=v=>(v+CFG.HALF+20)/span*S;
    const len=v=>v/span*S;
    x.fillStyle='#4a7c46';x.fillRect(0,0,S,S);
    const r=U.rng(31);
    for(let i=0;i<2600;i++){
      x.fillStyle='rgba('+Math.floor(40+r()*40)+','+Math.floor(100+r()*50)+','+Math.floor(50+r()*30)+',.25)';
      const s=6+r()*26;x.fillRect(r()*S,r()*S,s,s);
    }
    x.fillStyle='rgba(212,160,23,.06)';x.fillRect(0,0,px(-58),S);
    x.fillStyle='rgba(167,139,250,.06)';x.fillRect(px(58),0,S-px(58),S);
    x.strokeStyle='#c9b98a';x.lineCap='round';
    const road=(x1,z1,x2,z2,w)=>{x.lineWidth=len(w);x.beginPath();x.moveTo(px(x1),px(z1));x.lineTo(px(x2),px(z2));x.stroke()};
    road(0,-310,0,310,12);road(-310,0,310,0,10);
    road(-310,92,310,92,8);road(-310,-52,310,-52,8);
    road(-310,180,310,180,8);road(-310,250,310,250,8);road(-310,-256,310,-256,7);
    for(let si=0;si<2;si++){const s=si===0?-1:1;road(s*96,-300,s*96,300,7);road(s*200,-300,s*200,300,7);road(s*290,-300,s*290,300,6)}
    x.fillStyle='#d8c9a0';x.beginPath();x.arc(px(0),px(-30),len(52),0,7);x.fill();
    x.strokeStyle='#b5a67e';x.lineWidth=4;x.beginPath();x.arc(px(0),px(-30),len(46),0,7);x.stroke();
    x.fillStyle='#3d7ea6';x.beginPath();x.ellipse(px(0),px(-130),len(26),len(16),0,0,7);x.fill();
    x.fillStyle='#5a9cc4';x.beginPath();x.ellipse(px(0),px(-130),len(20),len(11),0,0,7);x.fill();
    for(let si=0;si<2;si++){const s=si===0?-1:1;
      for(let i=0;i<8;i++){x.fillStyle=i%2?'#5a8c3a':'#6b9c46';
        const a=Math.min(px(s*100),px(s*180));x.fillRect(a,px(228+i*3),len(80),len(2))}}
    const f=W.field;
    x.fillStyle='#3a8c3e';x.fillRect(px(f.x-f.w/2),px(f.z-f.d/2),len(f.w),len(f.d));
    for(let i=0;i<8;i++){x.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)';x.fillRect(px(f.x-f.w/2+i*f.w/8),px(f.z-f.d/2),len(f.w/8),len(f.d))}
    x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=3;
    x.strokeRect(px(f.x-f.w/2+3),px(f.z-f.d/2+3),len(f.w-6),len(f.d-6));
    x.beginPath();x.moveTo(px(f.x),px(f.z-f.d/2+3));x.lineTo(px(f.x),px(f.z+f.d/2-3));x.stroke();
    x.beginPath();x.arc(px(f.x),px(f.z),len(9),0,7);x.stroke();
    W.buildings.forEach(b=>{x.fillStyle='rgba(120,110,90,.55)';x.fillRect(px(b.x-b.w/2-1),px(b.z-b.d/2-1),len(b.w+2),len(b.d+2))});
    const tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;tex.anisotropy=4;
    const g=new THREE.Mesh(new THREE.PlaneGeometry(span,span),new THREE.MeshStandardMaterial({map:tex,roughness:1}));
    g.rotation.x=-Math.PI/2;g.receiveShadow=true;W.scene.add(g);
    const skirt=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),new THREE.MeshStandardMaterial({color:0x3a6238,roughness:1}));
    skirt.rotation.x=-Math.PI/2;skirt.position.y=-.06;W.scene.add(skirt);
  },

  qFromY(y){return new THREE.Quaternion().setFromEuler(new THREE.Euler(0,y,0))},

  buildPools(){
    const box=new THREE.BoxGeometry(1,1,1);
    const cyl=new THREE.CylinderGeometry(.5,.5,1,10);
    const cone=new THREE.ConeGeometry(.72,1,4);cone.rotateY(Math.PI/4);
    const sph=new THREE.SphereGeometry(.5,14,10);
    const hip=W.makeHip();
    const solidMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,metalness:.02});
    W.windowMat=new THREE.MeshStandardMaterial({color:0x9fc8e8,roughness:.2,metalness:.4,emissive:0xffc46b,emissiveIntensity:0});
    const doorMat=new THREE.MeshStandardMaterial({color:0x6b4a2a,roughness:.7});
    const pools={solid:[],glass:[],cyl:[],cone:[],sph:[],hip:[],door:[]};
    const M=new THREE.Matrix4(),M2=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();
    function push(pool,b,lx,ly,lz,sx,sy,sz,ry,color){
      E.set(0,(b?b.rot:0),0);Q.setFromEuler(E);
      M.compose(new THREE.Vector3(b?b.x:0,0,b?b.z:0),Q,new THREE.Vector3(1,1,1));
      M2.compose(new THREE.Vector3(lx,ly,lz),W.qFromY(ry||0),new THREE.Vector3(sx,sy,sz));
      M.multiply(M2);
      pool.push({m:M.clone(),c:color});
    }
    W.pushInst=push;W.poolsRaw=pools;
    W.buildings.forEach(b=>{
      const a=W.archetypes[b.arch];const h=a.h,w=a.w,d=a.d;
      push(pools.solid,b,0,.15,0,w+.7,.3,d+.7,0,0x9a8c72);
      if(a.type==='menara_air'){
        push(pools.cyl,b,0,h/2,0,1.2,h,1.2,0,0x8a9aa8);
        push(pools.cyl,b,0,h+1.6,0,4.4,3.4,4.4,0,0x5a9cc4);
        push(pools.cone,b,0,h+3.9,0,5,1.6,5,0,a.roof);
        W.addCollider(b.x,b.z,4.4,4.4,b.rot,b);return;
      }
      if(a.type==='gerbang'){
        push(pools.solid,b,-w/2+1,h/2,0,2,h,2,0,a.wall);
        push(pools.solid,b,w/2-1,h/2,0,2,h,2,0,a.wall);
        push(pools.solid,b,0,h-.5,0,w,1,2.4,0,a.trim);
        push(pools.cone,b,0,h+.8,0,w*.7,1.8,d*1.4,0,a.roof);
        return;
      }
      if(a.open&&a.type==='gazebo'){
        const cor=[[-1,-1],[1,-1],[-1,1],[1,1]];
        for(let i=0;i<4;i++)push(pools.cyl,b,cor[i][0]*(w/2-.4),h/2,cor[i][1]*(d/2-.4),.35,h,.35,0,a.trim);
        push(pools.cone,b,0,h+.9,0,w*1.25,2,d*1.25,0,a.roof);
        push(pools.solid,b,0,.35,0,w,.2,d,0,0xc9b98a);
        return;
      }
      if(a.open&&a.type==='wudhu'){
        push(pools.solid,b,0,.25,0,w,.5,d,0,0xb8c4c0);
        for(let i=0;i<5;i++)push(pools.cyl,b,-w/2+1.2+i*(w-2)/4,1,-d/2+.6,.18,1.4,.18,0,0x8a9aa8);
        push(pools.solid,b,0,.75,-d/2+.6,w,.5,.8,0,0x9ab0ac);
        const cor=[[-1,-1],[1,-1],[-1,1],[1,1]];
        for(let i=0;i<4;i++)push(pools.cyl,b,cor[i][0]*(w/2-.3),h/2,cor[i][1]*(d/2-.3),.3,h,.3,0,a.trim);
        push(pools.hip,b,0,h,0,w*1.2,1.6,d*1.3,0,a.roof);
        return;
      }
      if(a.open&&a.type==='kios'){
        push(pools.solid,b,0,1,0,w,2,d*.6,0,a.wall);
        push(pools.solid,b,0,1.1,d/2-.3,w,.15,1,0,a.trim);
        push(pools.hip,b,0,2.7,0,w*1.25,1.1,d*1.5,0,a.roof);
        push(pools.cyl,b,-w/2+.2,1.35,d/2-.2,.15,2.7,.15,0,a.trim);
        push(pools.cyl,b,w/2-.2,1.35,d/2-.2,.15,2.7,.15,0,a.trim);
        W.addCollider(b.x,b.z,w,d*.6,b.rot,b);return;
      }
      if(a.open&&a.type==='greenhouse'){
        push(pools.solid,b,0,.2,0,w,.4,d,0,0x6b5a3a);
        for(let i=0;i<6;i++)push(pools.sph,b,-w/2+1.5+i*(w-3)/5,.9,0,1.1,1,1.1,0,0x4a9c3e);
        const cor=[[-1,-1],[1,-1],[-1,1],[1,1]];
        for(let i=0;i<4;i++)push(pools.cyl,b,cor[i][0]*(w/2-.3),h/2,cor[i][1]*(d/2-.3),.25,h,.25,0,0xddeeee);
        push(pools.hip,b,0,h,0,w*1.1,1.8,d*1.15,0,0xbfe8d8);
        return;
      }
      push(pools.solid,b,0,h/2,0,w,h,d,0,a.wall);
      push(pools.solid,b,0,h-.35,0,w+.3,.5,d+.3,0,a.trim);
      if(a.dome){
        push(pools.sph,b,0,h+.2,0,w*.62,w*.5,w*.62,0,a.roof);
        push(pools.cyl,b,0,h+w*.28+1,0,.3,2,.3,0,0xd4a017);
        push(pools.sph,b,0,h+w*.28+2.2,0,.8,.8,.8,0,0xf2c14e);
      }else if(a.roofStyle==='pyramid'){
        push(pools.cone,b,0,h+.1,0,w*1.15,2.6,d*1.15,0,a.roof);
      }else{
        push(pools.hip,b,0,h+.05,0,w*1.15,2.4,d*1.2,0,a.roof);
      }
      if(a.porch){
        push(pools.cyl,b,-w/3,1.6,d/2+1,.3,3.2,.3,0,a.trim);
        push(pools.cyl,b,w/3,1.6,d/2+1,.3,3.2,.3,0,a.trim);
        push(pools.hip,b,0,3.2,d/2+.9,w*.9,1,2.6,0,a.roof);
      }
      for(let fl=0;fl<a.floors;fl++){
        const wy=1.9+fl*3.4;const nw=Math.max(2,Math.floor(w/3));
        for(let i=0;i<nw;i++){
          const wx=-w/2+1.2+i*(w-2.4)/(nw-1||1);
          push(pools.glass,b,wx,wy,d/2+.03,1.1,1.3,.1,0,0xbfe0f0);
          push(pools.glass,b,wx,wy,-d/2-.03,1.1,1.3,.1,0,0xbfe0f0);
        }
        push(pools.glass,b,w/2+.03,wy,0,.1,1.3,1.1,0,0xbfe0f0);
        push(pools.glass,b,-w/2-.03,wy,0,.1,1.3,1.1,0,0xbfe0f0);
      }
      if(b.enter){
        const di=W.doors.length;
        push(pools.door,b,0,1.15,d/2+.08,1.3,2.3,.14,0,0x6b4a2a);
        W.doors.push({b:b.id,idx:di,open:0,target:0,base:pools.door[pools.door.length-1].m.clone()});
        b.doorIdx=di;
      }
      W.addCollider(b.x,b.z,w,d,b.rot,b);
    });
    function makeInst(geo,mat,arr,shadow){
      if(!arr.length)return null;
      const im=new THREE.InstancedMesh(geo,mat,arr.length);
      const col=new THREE.Color();
      for(let i=0;i<arr.length;i++){im.setMatrixAt(i,arr[i].m);col.setHex(arr[i].c||0xffffff);im.setColorAt(i,col)}
      im.instanceMatrix.needsUpdate=true;
      if(im.instanceColor)im.instanceColor.needsUpdate=true;
      im.castShadow=shadow!==false;im.receiveShadow=true;
      W.scene.add(im);return im;
    }
    W.pools.solid=makeInst(box,solidMat,pools.solid);
    W.pools.glass=makeInst(box,W.windowMat,pools.glass,false);
    W.pools.cyl=makeInst(cyl,solidMat,pools.cyl);
    W.pools.cone=makeInst(cone,solidMat,pools.cone);
    W.pools.sph=makeInst(sph,solidMat,pools.sph);
    W.pools.hip=makeInst(hip,solidMat,pools.hip);
    W.doorMesh=makeInst(box,doorMat,pools.door);
    if(W.doorMesh)W.doorMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  },

  makeHip(){
    const g=new THREE.BufferGeometry();const v=[];
    const b=[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5]],t1=[-.22,1,0],t2=[.22,1,0];
    const tri=(a,b2,c)=>{v.push(a[0],a[1],a[2],b2[0],b2[1],b2[2],c[0],c[1],c[2])};
    tri(b[0],b[1],t2);tri(b[0],t2,t1);
    tri(b[2],b[3],t1);tri(b[2],t1,t2);
    tri(b[1],b[2],t2);tri(b[3],b[0],t1);
    g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    g.computeVertexNormals();return g;
  },

  makeNature(){
    const R=U.rng(55);
    const push=W.pushInst,pools=W.poolsRaw;
    const treeAt=(x,z,s)=>{
      const fake={x,z,rot:0};
      push(pools.cyl,fake,0,1.6*s,0,.5*s,3.2*s,.5*s,0,0x6b4a2a);
      push(pools.sph,fake,0,3.6*s,0,3.4*s,3*s,3.4*s,0,U.pick(R,[0x3a7c3e,0x4a8c46,0x2e6b3a,0x5a9c4e]));
      push(pools.sph,fake,.8*s,4.4*s,.4*s,2*s,1.8*s,2*s,0,U.pick(R,[0x4a9c46,0x3a8c3e]));
      W.addCollider(x,z,.9,.9,0,null);W.trees.push({x,z});
    };
    let placed=0,guard=0;
    while(placed<210&&guard<6000){
      guard++;
      const x=(R()-.5)*600,z=(R()-.5)*600;
      if(Math.abs(x)<70&&Math.abs(z)<100)continue;
      if(Math.abs(x-W.field.x)<W.field.w/2+6&&Math.abs(z-W.field.z)<W.field.d/2+6)continue;
      let clash=false;
      for(let i=0;i<W.buildings.length;i++){
        const b=W.buildings[i];
        if(Math.abs(b.x-x)<b.w/2+3&&Math.abs(b.z-z)<b.d/2+3){clash=true;break}
      }
      if(clash)continue;
      treeAt(x,z,.8+R()*.9);placed++;
    }
    for(let i=0;i<26;i++){const a=i/26*Math.PI*2;treeAt(Math.cos(a)*300,Math.sin(a)*300,1+R()*.6)}
    const lampAt=(x,z)=>{
      const fake={x,z,rot:0};
      push(pools.cyl,fake,0,2.2,0,.22,4.4,.22,0,0x2a3a34);
      W.lamps.push({x,z});
    };
    for(let z=-280;z<=280;z+=40){lampAt(7,z);lampAt(-7,z)}
    for(let x=-280;x<=280;x+=46){lampAt(x,7);lampAt(x,-7)}
    for(let si=0;si<2;si++){const s=si===0?-1:1;for(let z=-260;z<=260;z+=52)lampAt(s*96,z)}
    for(let i=-310;i<=310;i+=6){
      push(pools.solid,{x:i,z:312,rot:0},0,.6,0,5.6,1.2,.25,0,0xd9cfb4);
      push(pools.solid,{x:i,z:-312,rot:0},0,.6,0,5.6,1.2,.25,0,0xd9cfb4);
      push(pools.solid,{x:312,z:i,rot:Math.PI/2},0,.6,0,5.6,1.2,.25,0,0xd9cfb4);
      push(pools.solid,{x:-312,z:i,rot:Math.PI/2},0,.6,0,5.6,1.2,.25,0,0xd9cfb4);
    }
    for(let si=0;si<2;si++){const s=si===0?-1:1;
      for(let z=-300;z<=300;z+=8){
        if(Math.abs(z)<70||Math.abs(z-180)<14)continue;
        push(pools.solid,{x:s*58,z,rot:Math.PI/2},0,.5,0,7.4,1,.2,0,s<0?0xc9b078:0xb0a0c8);
      }}
    ['solid','cyl','sph'].forEach(k=>{
      if(W.pools[k]){W.scene.remove(W.pools[k]);if(W.pools[k].dispose)W.pools[k].dispose()}
    });
    const solidMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85});
    const mk=(geo,arr)=>{
      const im=new THREE.InstancedMesh(geo,solidMat,arr.length);
      const col=new THREE.Color();
      for(let i=0;i<arr.length;i++){im.setMatrixAt(i,arr[i].m);col.setHex(arr[i].c||0xffffff);im.setColorAt(i,col)}
      im.instanceMatrix.needsUpdate=true;
      if(im.instanceColor)im.instanceColor.needsUpdate=true;
      im.castShadow=true;im.receiveShadow=true;W.scene.add(im);return im;
    };
    W.pools.solid=mk(new THREE.BoxGeometry(1,1,1),pools.solid);
    W.pools.cyl=mk(new THREE.CylinderGeometry(.5,.5,1,8),pools.cyl);
    W.pools.sph=mk(new THREE.SphereGeometry(.5,10,8),pools.sph);
    const bulbMat=new THREE.MeshStandardMaterial({color:0xffe2b0,emissive:0xffc46b,emissiveIntensity:0});
    W.lampMat=bulbMat;
    const bim=new THREE.InstancedMesh(new THREE.SphereGeometry(.34,8,6),bulbMat,W.lamps.length);
    for(let i=0;i<W.lamps.length;i++){
      bim.setMatrixAt(i,new THREE.Matrix4().makeTranslation(W.lamps[i].x,4.5,W.lamps[i].z));
    }
    bim.instanceMatrix.needsUpdate=true;
    W.scene.add(bim);
  },

  makeField(){
    const f=W.field;
    const postMat=new THREE.MeshStandardMaterial({color:0xf6efe0,roughness:.5});
    W.goals=[];
    for(let si=0;si<2;si++){
      const s=si===0?-1:1;
      const g=new THREE.Group();
      const p1=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,2.4,8),postMat);p1.position.set(0,1.2,-3.6);
      const p2=p1.clone();p2.position.z=3.6;
      const bar=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,7.4,8),postMat);
      bar.rotation.x=Math.PI/2;bar.position.y=2.4;
      const net=new THREE.Mesh(new THREE.BoxGeometry(1.6,2.4,7.2),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.18}));
      net.position.set(s*.8,1.2,0);
      g.add(p1,p2,bar,net);
      g.position.set(f.x+s*(f.w/2-3),0,f.z);
      W.scene.add(g);
      W.goals.push({x:f.x+s*(f.w/2-3),z:f.z,side:s});
    }
    const trib=new THREE.Mesh(new THREE.BoxGeometry(30,1.6,4),new THREE.MeshStandardMaterial({color:0xc9b98a}));
    trib.position.set(f.x,.8,f.z+f.d/2+3);trib.castShadow=true;W.scene.add(trib);
    W.addCollider(f.x,f.z+f.d/2+3,30,4,0,null);
    const dealer=new THREE.Mesh(new THREE.BoxGeometry(6,3,4),new THREE.MeshStandardMaterial({color:0x14523f}));
    dealer.position.set(0,1.5,240);dealer.castShadow=true;W.scene.add(dealer);
    W.addCollider(0,240,6,4,0,null);
    W.dealerPos={x:0,z:244};
    W.makeTextSprite('DEALER KENDARAAN',0,4.2,240,7);
    W.makeTextSprite('MASJID AGUNG THALIBIN',0,15,-30,13);
    W.makeTextSprite('KAWASAN IKHWAN',-160,9,-2,9);
    W.makeTextSprite('KAWASAN AKHWAT',160,9,-2,9);
    W.makeTextSprite('LAPANGAN BOLA',0,6,183,7);
  },

  roundRect(ctx,x,y,w,h,r){
    ctx.beginPath();ctx.moveTo(x+r,y);
    ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
  },
  makeTextSprite(text,x,y,z,scale){
    const c=document.createElement('canvas');c.width=512;c.height=96;
    const ctx=c.getContext('2d');
    ctx.fillStyle='rgba(10,32,25,.85)';W.roundRect(ctx,4,10,504,76,18);ctx.fill();
    ctx.strokeStyle='#d4a017';ctx.lineWidth=3;W.roundRect(ctx,4,10,504,76,18);ctx.stroke();
    ctx.fillStyle='#f2c14e';ctx.font='bold 34px "Plus Jakarta Sans",sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,50);
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));
    s.position.set(x,y,z);s.scale.set(scale,scale*96/512,1);
    W.scene.add(s);return s;
  },

  makeWaypoint(){
    const g=new THREE.Group();
    const beam=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,30,10,1,true),
      new THREE.MeshBasicMaterial({color:0xf2c14e,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
    beam.position.y=15;
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.6,.14,8,32),new THREE.MeshBasicMaterial({color:0xf2c14e}));
    ring.rotation.x=Math.PI/2;ring.position.y=.3;
    g.add(beam,ring);g.visible=false;W.scene.add(g);W.waypoint=g;
  },
  setWaypoint(x,z){
    if(x==null){W.waypoint.visible=false;return}
    W.waypoint.position.set(x,0,z);W.waypoint.visible=true;
  },

  addCollider(x,z,w,d,rot,b){
    const c=Math.cos(rot||0),s=Math.sin(rot||0);
    const hw=(Math.abs(c)*w+Math.abs(s)*d)/2,hd=(Math.abs(s)*w+Math.abs(c)*d)/2;
    W.collAll.push({x1:x-hw,z1:z-hd,x2:x+hw,z2:z+hd,b});
  },
  buildCollGrid(){
    W.collGrid={};const CS=24;
    W.collAll.forEach(c=>{
      for(let gx=Math.floor(c.x1/CS);gx<=Math.floor(c.x2/CS);gx++)
        for(let gz=Math.floor(c.z1/CS);gz<=Math.floor(c.z2/CS);gz++){
          const k=gx+'_'+gz;(W.collGrid[k]=W.collGrid[k]||[]).push(c);
        }
    });
  },
  collide(x,z,r,skipB){
    const CS=24;const gx=Math.floor(x/CS),gz=Math.floor(z/CS);
    for(let ix=gx-1;ix<=gx+1;ix++)for(let iz=gz-1;iz<=gz+1;iz++){
      const arr=W.collGrid[ix+'_'+iz];if(!arr)continue;
      for(let i=0;i<arr.length;i++){
        const c=arr[i];
        if(skipB&&c.b===skipB)continue;
        if(x>c.x1-r&&x<c.x2+r&&z>c.z1-r&&z<c.z2+r){
          const dx1=x-(c.x1-r),dx2=(c.x2+r)-x,dz1=z-(c.z1-r),dz2=(c.z2+r)-z;
          const m=Math.min(dx1,dx2,dz1,dz2);
          if(m===dx1)x=c.x1-r;else if(m===dx2)x=c.x2+r;
          else if(m===dz1)z=c.z1-r;else z=c.z2+r;
        }
      }
    }
    return{x:U.clamp(x,-306,306),z:U.clamp(z,-306,306)};
  },

  doorToggle(id,open){const d=W.doors[id];if(!d)return;d.target=open?1:0},
  updateDoors(dt){
    if(!W.doorMesh)return;
    let dirty=false;
    const M=new THREE.Matrix4(),T=new THREE.Matrix4();
    for(let i=0;i<W.doors.length;i++){
      const d=W.doors[i];
      if(Math.abs(d.open-d.target)<.001)continue;
      d.open=U.lerp(d.open,d.target,Math.min(1,dt*5));dirty=true;
      const ang=-d.open*Math.PI*.6;
      M.copy(d.base);
      T.makeTranslation(.65,0,0);M.multiply(T);
      T.makeRotationY(ang);M.multiply(T);
      T.makeTranslation(-.65,0,0);M.multiply(T);
      W.doorMesh.setMatrixAt(d.idx,M);
    }
    if(dirty)W.doorMesh.instanceMatrix.needsUpdate=true;
  },

  buildInterior(b){
    W.disposeInterior();
    const a=W.archetypes[b.arch];
    const g=new THREE.Group();g.position.set(b.x,0,b.z);g.rotation.y=b.rot;
    const items=[],cols=[];const matCache={};
    const mat=c=>matCache[c]||(matCache[c]=new THREE.MeshStandardMaterial({color:c,roughness:.8}));
    if(!W.unitBox)W.unitBox=new THREE.BoxGeometry(1,1,1);
    const box=(x,y,z,w,h,d,c,ry)=>{
      const m=new THREE.Mesh(W.unitBox,mat(c));
      m.position.set(x,y,z);m.scale.set(w,h,d);
      if(ry)m.rotation.y=ry;
      m.castShadow=true;m.receiveShadow=true;g.add(m);return m;
    };
    const iw=b.w-1,idp=b.d-1,ih=Math.min(a.h,4.2);
    box(0,.06,0,iw,.12,idp,0xd8cbb0);
    box(0,ih,0,iw,.15,idp,0xf0e8d8);
    box(0,ih/2,-idp/2,iw,ih,.2,a.wall);
    box(0,ih/2,idp/2,iw,ih,.2,a.wall);
    box(-iw/2,ih/2,0,.2,ih,idp,a.wall);
    box(iw/2,ih/2,0,.2,ih,idp,a.wall);
    const exitDoor=box(0,1.15,idp/2-.05,1.3,2.3,.16,0x6b4a2a);
    items.push({type:'exit',x:0,z:idp/2-.4,label:'Keluar',mesh:exitDoor});
    const addCol=(x,z,w,d)=>cols.push({x1:x-w/2,z1:z-d/2,x2:x+w/2,z2:z+d/2});
    const bed=(x,z,ry)=>{
      box(x,.35,z,1.9,.3,1,0x6b4a2a,ry);
      box(x,.55,z,1.8,.18,.95,0xf6efe0,ry);
      box(x-.65,.68,z,.5,.14,.7,0xd4a017,ry);
      items.push({type:'bed',x,z,label:'Tidur di kasur'});addCol(x,z,2,1.1);
    };
    const chair=(x,z,ry)=>{
      box(x,.45,z,.55,.08,.55,0x8a6a3a,ry);
      box(x,.75,z-.25,.55,.6,.08,0x8a6a3a,ry);
      const lg=[[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]];
      for(let i=0;i<4;i++)box(x+lg[i][0],.22,z+lg[i][1],.07,.44,.07,0x5a4020,ry);
      items.push({type:'chair',x,z,label:'Duduk'});
    };
    const table=(x,z,w,d)=>{
      box(x,.75,z,w,.08,d,0x8a6a3a);
      const lg=[[-w/2+.1,-d/2+.1],[w/2-.1,-d/2+.1],[-w/2+.1,d/2-.1],[w/2-.1,d/2-.1]];
      for(let i=0;i<4;i++)box(x+lg[i][0],.37,z+lg[i][1],.08,.74,.08,0x5a4020);
      addCol(x,z,w,d);
    };
    const T=a.type;
    if(T==='asrama'||T==='kamar'||T==='rumah'||T==='rumah_kyai'){
      const nb=T==='asrama'?4:T==='kamar'?1:2;
      for(let i=0;i<nb;i++)bed(-iw/2+1.6+i*2.6,-idp/2+1.2,0);
      table(iw/2-1.6,0,1.2,.8);chair(iw/2-1.6,.9,Math.PI);
      box(-iw/2+.4,1.1,idp/2-1.5,.6,2.2,1.2,0x6b4a2a);
      addCol(-iw/2+.4,idp/2-1.5,.7,1.3);
      if(T==='rumah'||T==='rumah_kyai'){
        box(0,.4,idp/2-1.6,2.4,.8,1,0x14523f);
        items.push({type:'chair',x:0,z:idp/2-1.6,label:'Duduk di sofa'});
        addCol(0,idp/2-1.6,2.5,1.1);
        box(iw/2-.5,.9,-idp/2+1.5,.8,1.8,2,0x8a9aa8);
        addCol(iw/2-.5,-idp/2+1.5,.9,2.1);
      }
      if(CAL.isRamadhan(new Date(G.worldNow())))items.push({type:'niat',x:0,z:0,label:'Niat puasa besok (malam)'});
    }
    else if(T==='kelas'||T==='lab'){
      for(let r=0;r<3;r++)for(let c=0;c<4;c++){
        const dx=-iw/2+1.6+c*(iw-3)/3,dz=-idp/2+2.4+r*1.6;
        table(dx,dz,1.1,.6);chair(dx,dz+.65,Math.PI);
      }
      table(0,-idp/2+1,1.6,.7);
      const board=box(0,1.9,-idp/2+.15,3.4,1.5,.08,0xf8f8f2);
      items.push({type:'board',x:0,z:-idp/2+1,label:'Papan tulis — absen & kuis',mesh:board});
      W.interiorBoard=board;
    }
    else if(T==='masjid'||T==='musholla'){
      box(0,.13,0,iw-.6,.06,idp-.6,T==='masjid'?0x14523f:0x1c6b52);
      for(let r=0;r<4;r++)box(0,.17,-idp/2+1.6+r*(idp-3)/3,iw-1,.02,.12,0xd4a017);
      const qLocal=(CFG.QIBLA_DEG*Math.PI/180)-b.rot;
      const mx=Math.sin(qLocal)*(iw/2-.5),mz=-Math.cos(qLocal)*(idp/2-.5);
      box(mx,1.4,mz,1.6,2.8,.5,0xd4a017,qLocal);
      items.push({type:'mihrab',x:mx*.8,z:mz*.8,label:'Arah Kiblat'});
      box(-iw/2+1.2,.6,-idp/2+1.2,1,1.2,.8,0x8a6a3a);
      items.push({type:'mimbar',x:-iw/2+1.2,z:-idp/2+1.6,label:'Mimbar'});
      items.push({type:'praySpot',x:0,z:0,label:'Sholat berjamaah'});
      W.qiblaLocal=qLocal;
    }
    else if(T==='kantin'){
      for(let i=0;i<3;i++){
        const sx=-iw/2+1.8+i*(iw-3.6)/2;
        box(sx,.9,-idp/2+1.2,2,1.8,.9,[0xd4a017,0xc4572e,0x2e6b52][i]);
        addCol(sx,-idp/2+1.2,2.1,1);
        items.push({type:'shop',x:sx,z:-idp/2+2.2,label:'Beli makanan / minuman',shop:'kantin'});
      }
      for(let i=0;i<3;i++){
        table(-iw/2+2+i*(iw-4)/2,idp/2-2,1.4,.9);
        chair(-iw/2+2+i*(iw-4)/2,idp/2-1.1,Math.PI);
      }
    }
    else if(T==='dapur'){
      box(-iw/2+1,1,-idp/2+1.2,2.4,2,1,0x8a9aa8);addCol(-iw/2+1,-idp/2+1.2,2.5,1.1);
      box(iw/2-1,.9,-idp/2+1.2,1.8,1.8,1,0x5a5a5a);addCol(iw/2-1,-idp/2+1.2,1.9,1.1);
      items.push({type:'kitchen',x:0,z:-idp/2+2.4,label:'Makan gratis (jam makan)'});
      for(let i=0;i<2;i++){
        table(-iw/2+2.4+i*(iw-4.8),idp/2-2,2.6,1);
        chair(-iw/2+2.4+i*(iw-4.8),idp/2-1,Math.PI);
      }
    }
    else if(T==='uks'){
      for(let i=0;i<3;i++)bed(-iw/2+1.6+i*2.6,-idp/2+1.4,0);
      box(iw/2-.6,1.1,0,.8,2.2,2.4,0xf8f4ec);addCol(iw/2-.6,0,.9,2.5);
      items.push({type:'pharmacy',x:iw/2-1.4,z:0,label:'Beli obat UKS',shop:'uks'});
      table(0,idp/2-1.6,1.6,.7);chair(0,idp/2-.8,Math.PI);
    }
    else if(T==='perpus'){
      for(let i=0;i<4;i++){
        box(-iw/2+1+i*(iw-2)/3,1.1,-idp/2+1,1.6,2.2,.6,0x6b4a2a);
        addCol(-iw/2+1+i*(iw-2)/3,-idp/2+1,1.7,.7);
      }
      for(let i=0;i<2;i++){
        table(-iw/2+2.5+i*(iw-5),idp/2-2,2,.9);
        chair(-iw/2+2.5+i*(iw-5),idp/2-1,Math.PI);
        items.push({type:'ngajiSpot',x:-iw/2+2.5+i*(iw-5),z:idp/2-1,label:'Ngaji / muthalaah'});
      }
    }
    else if(T==='aula'){
      box(0,.4,-idp/2+1.6,iw-2,.8,2.4,0x8a6a3a);addCol(0,-idp/2+1.6,iw-2,2.5);
      items.push({type:'stage',x:0,z:-idp/2+2.6,label:'Panggung acara — hadir event'});
      for(let r=0;r<4;r++)for(let c=0;c<6;c++)chair(-iw/2+2+c*(iw-4)/5,-idp/2+4.5+r*1.5,0);
    }
    else if(T==='kantor'){
      for(let i=0;i<3;i++){table(-iw/2+2+i*(iw-4)/2,0,1.6,.8);chair(-iw/2+2+i*(iw-4)/2,.9,Math.PI)}
      items.push({type:'adminDesk',x:0,z:-idp/2+1.4,label:'Meja pengurus'});
    }
    else if(T==='gudang'){
      for(let i=0;i<6;i++)box(-iw/2+1+(i%3)*2.4,.6,-idp/2+1.4+Math.floor(i/3)*2.4,1.4,1.2,1.4,0x9a7c4a);
    }
    else if(T==='pos'){
      table(0,0,1.6,.8);chair(0,.9,Math.PI);
      box(-iw/2+.5,1.2,-idp/2+.8,.6,1,1,0x2a3a34);
    }
    else if(T==='toilet'){
      for(let i=0;i<3;i++)box(-iw/2+1+i*2,.5,-idp/2+1,1.4,1,1.4,0xb8c4c0);
      items.push({type:'toiletUse',x:0,z:0,label:'Buang hajat (wudhu batal)'});
    }
    else if(T==='greenhouse'){
      for(let i=0;i<5;i++)box(-iw/2+1.4+i*(iw-2.8)/4,.5,0,.9,1,3,0x4a9c3e);
      items.push({type:'garden',x:0,z:idp/2-1.4,label:'Merawat tanaman'});
    }
    const lamp=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),
      new THREE.MeshStandardMaterial({color:0xffe2b0,emissive:0xffc46b,emissiveIntensity:1.4}));
    lamp.position.set(0,ih-.3,0);g.add(lamp);
    W.scene.add(g);
    W.interior={group:g,items,cols,b};W.interiorFor=b.id;
    W.interiorLight.position.set(b.x,ih-.5,b.z);W.interiorLight.intensity=1.2;
    return W.interior;
  },
  disposeInterior(){
    if(!W.interior)return;
    W.scene.remove(W.interior.group);
    W.interior.group.traverse(o=>{if(o.geometry&&o.geometry!==W.unitBox)o.geometry.dispose()});
    W.interior=null;W.interiorFor=null;W.interiorLight.intensity=0;
  },
  interiorCollide(x,z,r,b){
    if(!W.interior)return{x,z};
    const iw=b.w-1,idp=b.d-1;
    const c=Math.cos(-b.rot),s=Math.sin(-b.rot);
    let lx=(x-b.x)*c-(z-b.z)*s,lz=(x-b.x)*s+(z-b.z)*c;
    lx=U.clamp(lx,-iw/2+r+.2,iw/2-r-.2);
    lz=U.clamp(lz,-idp/2+r+.2,idp/2-r-.2);
    W.interior.cols.forEach(cc=>{
      if(lx>cc.x1-r&&lx<cc.x2+r&&lz>cc.z1-r&&lz<cc.z2+r){
        const d1=lx-(cc.x1-r),d2=(cc.x2+r)-lx,d3=lz-(cc.z1-r),d4=(cc.z2+r)-lz;
        const m=Math.min(d1,d2,d3,d4);
        if(m===d1)lx=cc.x1-r;else if(m===d2)lx=cc.x2+r;
        else if(m===d3)lz=cc.z1-r;else lz=cc.z2+r;
      }
    });
    const c2=Math.cos(b.rot),s2=Math.sin(b.rot);
    return{x:b.x+lx*c2-lz*s2,z:b.z+lx*s2+lz*c2};
  },

  updateSky(hour){
    const t=(hour-6)/12*Math.PI;
    const elev=Math.sin(t);
    const az=(hour/24)*Math.PI*2-Math.PI/2;
    const sd=new THREE.Vector3(Math.cos(az)*Math.cos(t*.5),Math.max(elev,-.3),Math.sin(az)*.6).normalize();
    W.skyU.sunDir.value.copy(sd);
    const day=U.clamp(elev*2.2,0,1),dusk=U.clamp(1-Math.abs(elev)*4,0,1);
    const night=1-day;W.nightF=night;
    const top=new THREE.Color().setHSL(.6,.65,U.lerp(.05,.5,day)).lerp(new THREE.Color(0x4a2a6b),dusk*.5);
    const bot=new THREE.Color().setHSL(.35,.3,U.lerp(.06,.75,day)).lerp(new THREE.Color(0xff9a5a),dusk*.75);
    W.skyU.top.value.copy(top);W.skyU.bot.value.copy(bot);
    W.skyU.sunCol.value.setHex(dusk>.3?0xff8a4a:0xffdd99);
    W.skyU.sunI.value=day+dusk*.8;
    W.sun.intensity=day*1.35+dusk*.4;
    W.sun.color.setHex(dusk>.3?0xffb070:0xffe8c0);
    W.sun.position.copy(sd).multiplyScalar(300);
    W.hemi.intensity=.12+day*.55;
    W.ambLight.intensity=.16+night*.14;
    W.moon.intensity=night*.22;
    W.moon.position.set(-sd.x*200,120,-sd.z*200);
    W.scene.fog.color.copy(bot).lerp(new THREE.Color(0x0a1420),night*.8);
    W.scene.fog.near=U.lerp(50,90,day);
    W.scene.fog.far=U.lerp(300,560,day);
    W.windowMat.emissiveIntensity=night*1.6;
    if(W.lampMat)W.lampMat.emissiveIntensity=night*2.2;
    W.stars.material.opacity=night*.9;
    W.fireflies.material.opacity=night*.8;
    for(let i=0;i<W.clouds.length;i++)W.clouds[i].material.opacity=.12+day*.4;
    W.renderer.toneMappingExposure=.9+day*.25;
  },
  followSun(px,pz){
    const sx=Math.round(px/20)*20,sz=Math.round(pz/20)*20;
    W.sun.target.position.set(sx,0,sz);
    const dir=W.sun.position.clone().normalize();
    W.sun.position.set(sx+dir.x*300,Math.abs(dir.y)*300+20,sz+dir.z*300);
    if(W.nightF>.4){
      const near=[];
      for(let i=0;i<W.lamps.length;i++){
        const l=W.lamps[i];near.push({l,d:U.dist(px,pz,l.x,l.z)});
      }
      near.sort((a,b)=>a.d-b.d);
      for(let i=0;i<W.lampLights.length;i++){
        const L=W.lampLights[i];
        if(near[i]&&near[i].d<40){L.position.set(near[i].l.x,4.4,near[i].l.z);L.intensity=1.1}
        else L.intensity=0;
      }
    }else for(let i=0;i<W.lampLights.length;i++)W.lampLights[i].intensity=0;
  },
  setQuality(q){
    W.quality=q;
    const pr=q==='low'?1:q==='med'?Math.min(devicePixelRatio,1.5):Math.min(devicePixelRatio,2);
    W.renderer.setPixelRatio(pr);
    W.renderer.shadowMap.enabled=q!=='low';
    W.sun.castShadow=q!=='low';
    const size=q==='high'?2048:1024;
    W.sun.shadow.mapSize.set(size,size);
    if(W.sun.shadow.map){W.sun.shadow.map.dispose();W.sun.shadow.map=null}
  }
};

console.info('[Thalibin] world v1.0.2 ✅');
