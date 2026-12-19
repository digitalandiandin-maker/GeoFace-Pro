let dataLap=[];
const HADIR=['Hadir','Terlambat','Dinas'],JUDUL=['Nama','NIP','Tanggal','Jam Masuk','Jam Pulang','Kehadiran','Keterangan','Jam Lembur','Menit Lembur'];
const KAT=[['ok','Tepat waktu','--s-ok'],['late','Terlambat','--s-late'],['dinas','Dinas','--s-travel'],['izin','Sakit/Cuti/Izin','--s-info'],['absen','Tidak hadir','--s-bad'],['libur','Libur','--s-libur']];
const tglWIT=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Jayapura'});
const geser=(t,n)=>{const d=new Date(t+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-n);return d.toISOString().slice(0,10)};
function kat(st){st=String(st||'');if(st==='Hadir')return'ok';if(st==='Terlambat')return'late';if(/Dinas/.test(st))return'dinas';if(/^(Sakit|Cuti|Izin)/.test(st))return'izin';if(/Libur/.test(st))return'libur';return'absen'}
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const jm=m=>+m?`${Math.floor(m/60)}j ${m%60}m`:'–';
const T={kol:2,arah:-1,hal:1},PER=10;

/* ---------- penyimpanan ringan di perangkat ---------- */
const LS={g:k=>{try{return localStorage.getItem(k)}catch(e){return null}},s:(k,v)=>{try{v?localStorage.setItem(k,v):localStorage.removeItem(k)}catch(e){}}};
let logoData=LS.g('gf-logo');
$('instansi').value=LS.g('gf-instansi')||(window.BRAND&&BRAND.INSTANSI)||'';$('ttdNama').value=LS.g('gf-ttd-nama')||'';$('ttdNip').value=LS.g('gf-ttd-nip')||'';
$('instansi').oninput=()=>LS.s('gf-instansi',$('instansi').value);$('ttdNama').oninput=()=>LS.s('gf-ttd-nama',$('ttdNama').value);$('ttdNip').oninput=()=>LS.s('gf-ttd-nip',$('ttdNip').value);
function pratinjauLogo(){$('logoPrev').hidden=$('logoHapus').hidden=!logoData;if(logoData)$('logoPrev').src=logoData}
function kecilkan(f){return new Promise((ok,no)=>{const r=new FileReader();r.onerror=no;r.onload=()=>{const im=new Image();im.onerror=no;im.onload=()=>{const k=Math.min(1,240/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL(f.type==='image/png'?'image/png':'image/jpeg',.9))};im.src=r.result};r.readAsDataURL(f)})}
function urlKeData(u){return new Promise(ok=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);try{ok(c.toDataURL(/\.png$/i.test(u)?'image/png':'image/jpeg',.9))}catch(e){ok(null)}};im.onerror=()=>ok(null);im.src=u})}
async function logoLaporan(){return logoData||(window.BRAND&&BRAND.LOGO?await urlKeData(BRAND.LOGO):null)}
function dimensi(u){return new Promise(ok=>{const im=new Image();im.onload=()=>ok([im.width,im.height]);im.onerror=()=>ok([1,1]);im.src=u})}
$('logo').onchange=async()=>{const f=$('logo').files[0];if(!f)return;try{logoData=await kecilkan(f);LS.s('gf-logo',logoData);pratinjauLogo()}catch(e){$('msg').textContent='Logo tidak bisa dibaca.'}};
$('logoHapus').onclick=()=>{logoData=null;LS.s('gf-logo',null);$('logo').value='';pratinjauLogo()};
pratinjauLogo();

/* ---------- dashboard (desain Stitch: bento desktop, satu kolom di HP) ---------- */
const KATVAR=k=>'var('+KAT.find(a=>a[0]===k)[2]+')',KATNM=k=>KAT.find(a=>a[0]===k)[1];
const BLN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const kurangGerak=matchMedia('(prefers-reduced-motion: reduce)');
let D={hari:[],tHari:'',tgls:[]},bulanCache=null;
const SVGNS='http://www.w3.org/2000/svg';
const hadirRow=r=>HADIR.includes(r[5])||kat(r[5])==='dinas';
function kosongDash(){['kpi','papan','legend','donat','grafik','pager','rincianIsi','dinasIsi'].forEach(i=>$(i).replaceChildren());$('tbl').replaceChildren();$('papanPersen').textContent='';$('rincianPersen').textContent='';$('dinasJml').textContent=''}
async function muatLaporan(){
  if(!$('dari').value){$('sampai').value=tglWIT();$('dari').value=tglWIT().slice(0,8)+'01'}
  $('ringkas').textContent='Memuat…';kosongDash();dataLap=[];T.hal=1;tikPribadi();
  const sesi=s;
  try{const d=await api({action:'laporan',token:s.token,dari:$('dari').value,sampai:$('sampai').value});if(s!==sesi)return;dataLap=d}catch(e){$('ringkas').textContent=e.message;return}
  gambarDash();
}
function legenda(box,daftar,fn){box.replaceChildren(...daftar.filter(x=>x[2]>0||x[3]).map(([k,nm,n])=>{const sp=el(fn?'button':'span','lg');if(fn){sp.type='button';sp.onclick=e=>{e.stopPropagation();fn(k)}}sp.style.setProperty('--c',KATVAR(k));sp.append(el('i'),document.createTextNode(nm+' '),el('b','tnum',String(n)));return sp}))}
function naik(e,n){if(kurangGerak.matches||n<2){e.textContent=n;return}const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/600);e.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)}

/* ---------- pop-up lengkap ---------- */
let dm=null,dmAsal=null;
function popup(){
  if(dm)return dm;
  dm=el('div','dm');dm.hidden=true;
  dm.innerHTML='<div class="dm-box" role="dialog" aria-modal="true" aria-labelledby="dmJ"><header class="dm-h"><div><h3 id="dmJ"></h3><p id="dmS"></p></div><button type="button" class="dm-x" aria-label="Tutup">✕</button></header><div class="dm-isi"></div></div>';
  dm.onclick=e=>{if(e.target===dm||e.target.closest('.dm-x'))tutupPop()};
  document.addEventListener('keydown',e=>{if(!dm.hidden&&e.key==='Escape')tutupPop()});
  document.body.append(dm);return dm;
}
function bukaPop(judul,sub,isi){
  const p=popup();p.querySelector('#dmJ').textContent=judul;p.querySelector('#dmS').textContent=sub||'';
  p.querySelector('.dm-isi').replaceChildren(...[].concat(isi));
  if(p.hidden){dmAsal=document.activeElement;p.hidden=false;document.documentElement.classList.add('dm-buka');requestAnimationFrame(()=>p.classList.add('on'))}
  p.querySelector('.dm-isi').scrollTop=0;p.querySelector('.dm-x').focus({preventScroll:true});
}
function tutupPop(){if(!dm||dm.hidden)return;dm.classList.remove('on');dm.hidden=true;document.documentElement.classList.remove('dm-buka');if(dmAsal&&dmAsal.focus)dmAsal.focus({preventScroll:true})}
function badge(st){return el('span','badge '+kelas(st),String(st))}
function orangPop(r,kembali){
  const kv=(k,v)=>{const d=el('div','kv');d.append(el('small','',k));const b=el('b','');if(v instanceof Node)b.append(v);else b.textContent=v;d.append(b);return d};
  const g=el('div','kvs');g.append(kv('NIP',r[1]),kv('Tanggal',r[2]),kv('Status',badge(r[5])),kv('Masuk',r[3]||'–'),kv('Pulang',r[4]||'–'),kv('Lembur',jm(r[8])),kv('Keterangan',r[6]||'–'));
  const nodes=[];if(kembali){const b=el('button','btn gh sm','‹ Kembali');b.type='button';b.onclick=kembali;nodes.push(b)}
  nodes.push(g);
  const riw=dataLap.filter(x=>x[1]===r[1]).sort((a,b)=>String(b[2]).localeCompare(String(a[2])));
  if(riw.length>1){nodes.push(el('h4','',`Riwayat pada periode (${riw.length})`));const ul=el('ul','list');
    riw.slice(0,40).forEach(x=>{const li=el('li');li.append(el('span','t tnum',`${x[2]} · ${x[3]||'–'}–${x[4]||'–'}`),badge(x[5]));ul.append(li)});nodes.push(ul)}
  const t=el('button','btn sm','Lihat di tabel rincian');t.type='button';t.onclick=()=>{tutupPop();$('cari').value=r[0];$('fSt').value='';T.hal=1;tabel();$('tbl').scrollIntoView({behavior:kurangGerak.matches?'auto':'smooth',block:'center'})};
  nodes.push(t);bukaPop(r[0],'Detail kehadiran',nodes);
}
function daftarPop(judul,sub,rows,aw){
  const kats=[...new Set(rows.map(r=>kat(r[5])))],st={q:'',k:''};
  const bar=el('div','dm-tools'),cari=el('input');cari.type='search';cari.placeholder='Cari nama atau NIP';cari.setAttribute('aria-label','Cari nama atau NIP');
  const chips=el('div','dm-chips'),isi=el('div','dm-list'),info=el('p','note');
  const gambar=()=>{
    const x=rows.filter(r=>(!st.k||kat(r[5])===st.k)&&(!st.q||(r[0]+' '+r[1]).toLowerCase().includes(st.q)));
    info.textContent=`${x.length} dari ${rows.length} data`;
    isi.replaceChildren(...(x.length?x.slice(0,300).map(r=>{const b=el('button','dm-it');b.type='button';b.style.setProperty('--c',KATVAR(kat(r[5])));
      const l=el('span','dm-n');l.append(el('b','',r[0]),el('small','tnum',`${r[1]} · ${r[2]===D.tHari?'':r[2]+' · '}${r[3]||'–'} – ${r[4]||'–'}`));b.append(l,badge(r[5]));b.onclick=()=>orangPop(r,()=>daftarPop(judul,sub,rows,aw));return b}):[el('p','kosong','Tidak ada data yang cocok.')]))};
  if(kats.length>1){[['','Semua']].concat(kats.map(k=>[k,KATNM(k)])).forEach(([k,nm])=>{const c=el('button','dm-chip'+(k===''?' on':''),nm);c.type='button';c.style.setProperty('--c',k?KATVAR(k):'var(--accent)');c.onclick=()=>{st.k=k;chips.querySelectorAll('.dm-chip').forEach(z=>z.classList.toggle('on',z===c));gambar()};chips.append(c)})}
  cari.oninput=()=>{st.q=cari.value.trim().toLowerCase();gambar()};bar.append(cari);
  gambar();bukaPop(judul,sub,[bar,chips,info,isi]);
}
function ringkasPop(judul,sub,angka,catatan){
  const g=el('div','kvs besar');angka.forEach(([k,v,c])=>{const d=el('div','kv');d.style.setProperty('--c',c||'var(--accent)');d.append(el('small','',k),el('b','tnum',String(v)));g.append(d)});
  bukaPop(judul,sub,[g].concat(catatan?[el('p','note',catatan)]:[]));
}

/* ---------- tooltip & sorotan kursor ---------- */
let tip=null;
function tampilTip(t,e){if(!tip){tip=el('div','dtip');tip.hidden=true;document.body.append(tip)}tip.textContent=t;tip.hidden=false;const w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,e.clientX+14))+'px';tip.style.top=Math.max(8,e.clientY-h-12<8?e.clientY+18:e.clientY-h-12)+'px'}
function sembunyiTip(){if(tip)tip.hidden=true}
let terakhirMouse=0;
const lapEl=$('v-lap');
lapEl.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse')terakhirMouse=performance.now();
  const c=e.target.closest&&e.target.closest('.dc,.kpi');
  if(c){const r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')}
  const t=e.target.closest&&e.target.closest('[data-tip]');if(t&&e.pointerType==='mouse')tampilTip(t.dataset.tip,e);else sembunyiTip();
},{passive:true});
lapEl.addEventListener('pointerleave',sembunyiTip);
addEventListener('scroll',sembunyiTip,{passive:true});
lapEl.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('.dc,.kpi')){e.preventDefault();e.target.click()}});
/* menyala bergantian otomatis (berhenti saat kursor aktif di halaman, atau bila perangkat meminta pengurangan gerakan) */
let idxNyala=-1;
setInterval(()=>{
  if(kurangGerak.matches||document.hidden||lapEl.hidden||(dm&&!dm.hidden)||performance.now()-terakhirMouse<3000)return;
  const ada=[...lapEl.querySelectorAll('.dc,.kpi')].filter(c=>{const r=c.getBoundingClientRect();return r.height>0&&r.bottom>60&&r.top<innerHeight-40});
  lapEl.querySelectorAll('.nyala').forEach(c=>c.classList.remove('nyala'));
  if(!ada.length)return;idxNyala=(idxNyala+1)%ada.length;const c=ada[idxNyala],r=c.getBoundingClientRect();
  c.style.setProperty('--mx',(r.width*(0.2+Math.random()*0.6))+'px');c.style.setProperty('--my',(r.height*0.3)+'px');c.classList.add('nyala');
},2400);

/* ---------- kartu pribadi (jam WIT + status hari ini dari halaman Absensi) ---------- */
function tikPribadi(){
  if(lapEl.hidden)return;const d=new Date();
  $('dJam').textContent=d.toLocaleTimeString('id-ID',{timeZone:'Asia/Jayapura'}).replace(/\./g,':')+' WIT';
  $('dTgl').textContent=d.toLocaleDateString('id-ID',{timeZone:'Asia/Jayapura',weekday:'long',day:'numeric',month:'long',year:'numeric'});
  $('dMasuk').textContent=$('stMasuk').textContent;$('dPulang').textContent=$('stPulang').textContent;$('dStatus').textContent=$('stStatus').textContent;$('dAbsenT').textContent=$('absenT').textContent||'Absen';
}
setInterval(tikPribadi,1000);
$('dAbsen').onclick=e=>{e.stopPropagation();const b=document.querySelector('#nav [data-v=absen]');if(b)b.click()};
$('dcPribadi').onclick=()=>ringkasPop('Absen pribadi hari ini','Sama dengan halaman Absensi',[['Masuk',$('stMasuk').textContent,'var(--s-ok)'],['Pulang',$('stPulang').textContent,'var(--s-info)'],['Status',$('stStatus').textContent,'var(--s-late)']],'Tekan "Absen sekarang" untuk membuka halaman Absensi (wajah dan lokasi dicek server).');

/* ---------- menggambar ---------- */
function gambarDash(){
  if(!dataLap.length){$('ringkas').textContent='Tidak ada data pada rentang ini.';kosongDash();return}
  const tgls=[...new Set(dataLap.map(r=>r[2]))].sort(),tHari=tgls.includes(tglWIT())?tglWIT():tgls[tgls.length-1];
  const hari=dataLap.filter(r=>r[2]===tHari),cnt=k=>hari.filter(r=>kat(r[5])===k).length,hadir=hari.filter(hadirRow).length;
  D={hari,tHari,tgls};
  $('ringkas').textContent=`${tHari===tglWIT()?'Hari ini':tHari} · ${hari.length} pegawai · ${dataLap.length} catatan pada periode`;
  /* KPI */
  const kp=[['k-all','all','Pegawai',hari.length,'Semua pegawai hari ini',()=>hari],['k-ok','ok','Hadir',hadir,hari.length?Math.round(100*hadir/hari.length)+'% dari pegawai':' ',()=>hari.filter(hadirRow)],['k-late','late','Terlambat',cnt('late'),'Lewat 08.30',()=>hari.filter(r=>kat(r[5])==='late')],['k-travel','dinas','Dinas',cnt('dinas'),'Tercatat hadir',()=>hari.filter(r=>kat(r[5])==='dinas')],['k-info','izin','Sakit/Cuti/Izin',cnt('izin'),' ',()=>hari.filter(r=>kat(r[5])==='izin')],['k-bad','absen','Tidak hadir',cnt('absen'),'Tanpa keterangan',()=>hari.filter(r=>kat(r[5])==='absen')]];
  $('kpi').replaceChildren(...kp.map(([c,k,t,n,sub,fn],i)=>{const x=el('button','kpi '+c);x.type='button';x.style.setProperty('--i',i);const b=el('b','tnum','0');x.append(el('small','',t),b,el('span','',sub));naik(b,n);
    x.onclick=()=>daftarPop(t+' · '+tHari,`${n} pegawai`,fn());return x}));
  /* papan */
  $('papanJudul').textContent='Papan kehadiran · '+tHari;$('papanPersen').textContent=hari.length?Math.round(100*hadir/hari.length)+'% hadir':'';
  const urut=KAT.map(k=>k[0]),papan=hari.slice().sort((a,b)=>urut.indexOf(kat(a[5]))-urut.indexOf(kat(b[5]))||String(a[0]).localeCompare(String(b[0]),'id'));
  $('papan').replaceChildren(...papan.slice(0,100).map((r,i)=>{const b=el('button','box '+kat(r[5]));b.type='button';b.style.setProperty('--i',i);b.dataset.tip=`${r[0]}: ${r[5]}`;b.setAttribute('aria-label',`${r[0]}: ${r[5]}`);
    b.onclick=e=>{e.stopPropagation();orangPop(r)};return b}));
  if(papan.length>100)$('papan').append(el('span','note','+'+(papan.length-100)+' lagi'));
  legenda($('legend'),KAT.map(([k,nm])=>[k,nm,cnt(k)]),k=>daftarPop(KATNM(k)+' · '+tHari,'',hari.filter(r=>kat(r[5])===k)));
  /* rincian tidak hadir & dinas */
  const tdk=hari.filter(r=>!hadirRow(r)),g={};tdk.forEach(r=>{g[r[5]]=(g[r[5]]||0)+1});
  $('rincianPersen').textContent=hari.length?Math.round(100*tdk.length/hari.length)+'%':'';
  $('rincianIsi').replaceChildren(...(tdk.length?Object.entries(g).sort((a,b)=>b[1]-a[1]).map(([st,n])=>{const k=kat(st),row=el('button','bar');row.type='button';row.style.setProperty('--c',KATVAR(k));
    const top=el('span','bar-t');top.append(el('span','',st),el('b','tnum',n+' orang'));const tr=el('span','bar-r'),f=el('i');f.style.width=Math.max(6,100*n/tdk.length)+'%';tr.append(f);row.append(top,tr);
    row.onclick=e=>{e.stopPropagation();daftarPop(st+' · '+tHari,n+' pegawai',tdk.filter(r=>r[5]===st))};return row}):[el('p','note','Semua pegawai hadir.')]));
  const dn=hari.filter(r=>kat(r[5])==='dinas');$('dinasJml').textContent=dn.length?dn.length+' pegawai':'';
  $('dinasIsi').replaceChildren(...(dn.length?dn.slice(0,6).map(r=>{const b=el('button','dn');b.type='button';const l=el('span','dm-n');l.append(el('b','',r[0]),el('small','',r[6]||'Perjalanan dinas'));b.append(l,badge(r[5]));b.onclick=e=>{e.stopPropagation();orangPop(r)};return b}):[el('p','note','Tidak ada perjalanan dinas.')]));
  /* donat komposisi periode */
  const tot={};dataLap.forEach(r=>{const k=kat(r[5]);tot[k]=(tot[k]||0)+1});
  const nl=dataLap.filter(r=>kat(r[5])!=='libur').length,hd=dataLap.filter(hadirRow).length,pct=nl?Math.round(100*hd/nl)+'%':'–';
  const svg=document.createElementNS(SVGNS,'svg');svg.setAttribute('viewBox','0 0 42 42');svg.setAttribute('class','ringsvg');svg.setAttribute('role','img');svg.setAttribute('aria-label','Komposisi status periode');
  const mid=el('div','ring-mid');const mB=el('b','',pct),mS=el('small','','hadir');mid.append(mB,mS);
  let a=0;KAT.filter(k=>tot[k[0]]).forEach(([k,nm])=>{const p=100*tot[k]/dataLap.length,c=document.createElementNS(SVGNS,'circle');c.setAttribute('cx',21);c.setAttribute('cy',21);c.setAttribute('r',15.9155);c.setAttribute('fill','none');c.setAttribute('class','seg');
    c.style.stroke=KATVAR(k);c.setAttribute('stroke-dasharray',`${Math.max(0,p-.6)} ${100-Math.max(0,p-.6)}`);c.setAttribute('stroke-dashoffset',String(-a));a+=p;c.dataset.tip=`${nm}: ${tot[k]} (${Math.round(p)}%)`;
    c.onpointerenter=()=>{mB.textContent=tot[k];mS.textContent=nm;svg.classList.add('sorot');c.classList.add('on')};
    c.onpointerleave=()=>{mB.textContent=pct;mS.textContent='hadir';svg.classList.remove('sorot');c.classList.remove('on')};
    c.onclick=e=>{e.stopPropagation();daftarPop(nm+' · periode',`${tot[k]} catatan`,dataLap.filter(r=>kat(r[5])===k))};svg.append(c)});
  const ring=el('div','ring');ring.append(svg,mid);
  const lg=el('div','legend');legenda(lg,KAT.map(([k,nm])=>[k,nm,tot[k]||0]),k=>daftarPop(KATNM(k)+' · periode','',dataLap.filter(r=>kat(r[5])===k)));
  $('donat').replaceChildren(ring,lg);
  /* tren harian */
  const per=tgls.map(t=>{const x=dataLap.filter(r=>r[2]===t),c={};x.forEach(r=>{const k=kat(r[5]);c[k]=(c[k]||0)+1});return{t,n:x.length,c,x}}),mx=Math.max(...per.map(p=>p.n));
  const tren=el('div','tren');tren.setAttribute('role','img');tren.setAttribute('aria-label','Tren kehadiran harian');
  per.forEach((p,i)=>{const col=el('button','col');col.type='button';col.style.height=(100*p.n/mx)+'%';col.style.setProperty('--i',i);col.dataset.tip=p.t+': '+KAT.filter(k=>p.c[k[0]]).map(k=>k[1]+' '+p.c[k[0]]).join(', ');col.setAttribute('aria-label',col.dataset.tip);
    KAT.forEach(([k])=>{if(p.c[k]){const i2=el('i',k);i2.style.flex=p.c[k]+' 1 0';col.append(i2)}});col.onclick=e=>{e.stopPropagation();daftarPop('Kehadiran '+p.t,p.n+' catatan',p.x)};tren.append(col)});
  const x=el('div','tren-x');[per[0].t,per[Math.floor((per.length-1)/2)].t,per[per.length-1].t].forEach(t=>x.append(el('span','',t)));
  $('grafik').replaceChildren(tren,x);
  tabel();muatBulan();
}
$('dcPapan').onclick=()=>daftarPop('Papan kehadiran · '+D.tHari,D.hari.length+' pegawai',D.hari);
$('dcRincian').onclick=()=>daftarPop('Tidak hadir · '+D.tHari,'',D.hari.filter(r=>!hadirRow(r)));
$('dcDinas').onclick=()=>daftarPop('Perjalanan dinas · '+D.tHari,'',D.hari.filter(r=>kat(r[5])==='dinas'));
$('dcDonat').onclick=()=>daftarPop('Semua catatan periode',dataLap.length+' catatan',dataLap);
$('dcTren').onclick=()=>daftarPop('Semua catatan periode',dataLap.length+' catatan',dataLap);

/* ---------- rekap 6 bulan (diambil terpisah, disimpan 10 menit) ---------- */
async function muatBulan(){
  const sesi=s;if(!s)return;
  if(bulanCache&&bulanCache.u===s.token&&Date.now()-bulanCache.t<600000){gambarBulan(bulanCache.d);return}
  if(!$('bulanan').children.length)$('bulanan').replaceChildren(el('p','note','Memuat rekap 6 bulan…'));
  const now=tglWIT();let y0=+now.slice(0,4),m0=+now.slice(5,7)-5;if(m0<1){m0+=12;y0--}
  try{const d=await api({action:'laporan',token:s.token,dari:`${y0}-${String(m0).padStart(2,'0')}-01`,sampai:now});if(s!==sesi)return;bulanCache={u:s.token,t:Date.now(),d};gambarBulan(d)}
  catch(e){$('bulanan').replaceChildren(el('p','note','Rekap bulanan belum bisa dimuat.'))}
}
function gambarBulan(d){
  const now=tglWIT();let y=+now.slice(0,4),m=+now.slice(5,7);const ms=[];for(let i=0;i<6;i++){ms.unshift(`${y}-${String(m).padStart(2,'0')}`);m--;if(m<1){m=12;y--}}
  const rk=ms.map(k=>{const x=d.filter(r=>String(r[2]).slice(0,7)===k);return{k,hadir:x.filter(hadirRow).length,late:x.filter(r=>r[5]==='Terlambat').length,lem:x.reduce((a,r)=>a+(+r[8]||0),0)/60,n:x.length}});
  const mxA=Math.max(1,...rk.map(r=>r.hadir)),mxL=Math.max(1,...rk.map(r=>r.lem));
  $('bulanJudul').textContent=`${BLN[+ms[0].slice(5)-1]}–${BLN[+ms[5].slice(5)-1]} ${ms[5].slice(0,4)}`;
  const wrap=el('div','bln');
  rk.forEach((r,i)=>{const g=el('button','bln-g');g.type='button';g.style.setProperty('--i',i);const t=`${BLN[+r.k.slice(5)-1]} ${r.k.slice(0,4)}: hadir ${r.hadir}, terlambat ${r.late}, lembur ${r.lem.toFixed(1).replace('.',',')} jam`;g.dataset.tip=t;g.setAttribute('aria-label',t);
    const b=el('span','bln-b');[['h',r.hadir/mxA],['t',r.late/mxA],['l',r.lem/mxL]].forEach(([c,v])=>{const i2=el('i',c);i2.style.height=Math.max(v>0?5:2,v*100)+'%';b.append(i2)});
    g.append(b,el('small',i===5?'now':'',BLN[+r.k.slice(5)-1]));
    g.onclick=e=>{e.stopPropagation();ringkasPop(`${BLN[+r.k.slice(5)-1]} ${r.k.slice(0,4)}`,`${r.n} catatan absensi`,[['Hadir',r.hadir,'var(--s-ok)'],['Terlambat',r.late,'var(--s-late)'],['Lembur (jam)',r.lem.toFixed(1).replace('.',','),'var(--s-travel)']],'Hadir mencakup tepat waktu, terlambat, dan dinas.')};wrap.append(g)});
  const lg=el('div','legend');[['Hadir','--s-ok'],['Terlambat','--s-late'],['Lembur (jam)','--s-travel']].forEach(([n,v])=>{const sp=el('span','lg');sp.style.setProperty('--c','var('+v+')');sp.append(el('i'),document.createTextNode(n));lg.append(sp)});
  $('bulanan').replaceChildren(wrap,lg);
}
$('dcBulan').onclick=()=>{if(!bulanCache)return;const d=bulanCache.d,tot=d.length;ringkasPop('Rekap 6 bulan terakhir',$('bulanJudul').textContent,[['Total catatan',tot,'var(--accent)'],['Hadir',d.filter(hadirRow).length,'var(--s-ok)'],['Terlambat',d.filter(r=>r[5]==='Terlambat').length,'var(--s-late)']],'Klik satu bulan pada grafik untuk melihat angkanya.')};
/* ---------- tabel: cari, filter, urut, halaman ---------- */
const KOL=[['Nama',0],['NIP',1],['Tanggal',2],['Masuk',3],['Pulang',4],['Status',5],['Ket.',6],['Lembur',8]];
function tabel(){
  const q=$('cari').value.trim().toLowerCase(),f=$('fSt').value;
  const rows=dataLap.filter(r=>(!q||String(r[0]).toLowerCase().includes(q)||String(r[1]).toLowerCase().includes(q))&&(!f||kat(r[5])===f))
    .sort((a,b)=>{const x=a[T.kol],y=b[T.kol];return(T.kol===8?(+x||0)-(+y||0):String(x??'').localeCompare(String(y??''),'id',{numeric:true}))*T.arah});
  const hal=Math.max(1,Math.ceil(rows.length/PER));T.hal=Math.min(Math.max(1,T.hal),hal);
  const th=el('thead'),tr=el('tr');
  KOL.forEach(([nm,i])=>{const h=el('th','',nm+(T.kol===i?(T.arah>0?' ▲':' ▼'):''));h.tabIndex=0;if(T.kol===i)h.setAttribute('aria-sort',T.arah>0?'ascending':'descending');
    const ubah=()=>{T.arah=T.kol===i?-T.arah:1;T.kol=i;T.hal=1;tabel()};h.onclick=ubah;h.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();ubah()}};tr.append(h)});
  th.append(tr);const tb=el('tbody');
  if(!rows.length){const r=el('tr'),c=el('td','kosong','Tidak ada data yang cocok.');c.colSpan=KOL.length;r.append(c);tb.append(r)}
  rows.slice((T.hal-1)*PER,T.hal*PER).forEach(r=>{const x=el('tr');
    [r[0],r[1],r[2],r[3]||'–',r[4]||'–'].forEach(v=>x.append(el('td','',String(v))));
    const st=el('td'),b=el('span','badge '+kelas(r[5]),String(r[5]));st.append(b);x.append(st,el('td','',String(r[6]||'')),el('td','tnum',jm(r[8])));tb.append(x)});
  $('tbl').replaceChildren(th,tb);
  const p=$('pager'),a=(T.hal-1)*PER+1,z=Math.min(T.hal*PER,rows.length);
  const mk=(t,d)=>{const b=el('button','btn gh sm',t);b.type='button';b.disabled=T.hal+d<1||T.hal+d>hal;b.onclick=()=>{T.hal+=d;tabel()};return b};
  const nav=el('div','row');nav.append(mk('‹ Sebelumnya',-1),el('span','tnum',`Hal. ${T.hal} / ${hal}`),mk('Berikutnya ›',1));
  p.replaceChildren(el('span','tnum',rows.length?`${a}–${z} dari ${rows.length}`:'0 data'),nav);
}
$('cari').oninput=()=>{T.hal=1;tabel()};$('fSt').onchange=()=>{T.hal=1;tabel()};
/* ---------- rentang cepat ---------- */
function rentang(d,s2){$('dari').value=d;$('sampai').value=s2;muatLaporan()}
$('rHari').onclick=()=>rentang(tglWIT(),tglWIT());$('r7').onclick=()=>rentang(geser(tglWIT(),6),tglWIT());$('r30').onclick=()=>rentang(geser(tglWIT(),29),tglWIT());$('rBulan').onclick=()=>rentang(tglWIT().slice(0,8)+'01',tglWIT());
/* ---------- ekspor ---------- */
function pustaka(url){return new Promise((ok,no)=>{if(document.querySelector(`script[src="${url}"]`))return ok();const e=document.createElement('script');e.src=url;e.onload=ok;e.onerror=()=>{e.remove();no(new Error('Gagal memuat pustaka. Cek internet.'))};document.head.append(e)})}
function unduh(blob,nama){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nama;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const nama=()=>`Laporan_Absen_${$('dari').value}_${$('sampai').value}`;
const instansi=()=>$('instansi').value.trim()||(window.BRAND&&BRAND.INSTANSI)||'Nama Instansi';
const kepala=()=>`${instansi()} · Laporan Absensi ${$('dari').value} s.d. ${$('sampai').value}`;
const tglCetak=()=>new Date().toLocaleDateString('id-ID',{timeZone:'Asia/Jayapura',day:'numeric',month:'long',year:'numeric'});
function hitung(){const c={};dataLap.forEach(r=>{const k=kat(r[5]);c[k]=(c[k]||0)+1});return{c,orang:new Set(dataLap.map(r=>r[1])).size}}
async function excel(){
  await pustaka('https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js');
  const wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('Detail'),rk=wb.addWorksheet('Rekap'),g=await logoLaporan();
  const jam=t=>t?(+t.slice(0,2)*60 + +t.slice(3,5))/1440:'';
  ws.addRow([kepala()]).font={bold:true,size:13};ws.addRow([]);ws.addRow([]);ws.addRow([...JUDUL,'Menit Kerja','Lama Kerja','Lama Lembur']).font={bold:true};
  if(g){const[w,h]=await dimensi(g);ws.addImage(wb.addImage({base64:g,extension:g.includes('image/png')?'png':'jpeg'}),{tl:{col:7,row:0},ext:{width:Math.min(120,60*w/h),height:60}})}
  dataLap.forEach(r=>{const x=ws.addRow([r[0],r[1],r[2],jam(r[3]),jam(r[4]),r[5],r[6],r[7],r[8]]),i=x.number;x.getCell(12).value={formula:`INT(I${i}/60)&" jam "&MOD(I${i},60)&" menit"`};x.getCell(4).numFmt=x.getCell(5).numFmt='hh:mm';
    x.getCell(10).value={formula:`IF(AND(ISNUMBER(D${i}),ISNUMBER(E${i})),ROUND((E${i}-D${i})*1440,0),"")`};
    x.getCell(11).value={formula:`IF(ISNUMBER(J${i}),INT(J${i}/60)&" jam "&MOD(J${i},60)&" menit","")`}});
  ws.columns.forEach(c=>c.width=18);ws.views=[{state:'frozen',ySplit:4}];ws.autoFilter=`A4:L${4+dataLap.length}`;
  const b=5+dataLap.length+1;ws.getCell(`A${b}`).value='Dicetak: '+tglCetak();ws.getCell(`A${b+1}`).value='Mengetahui,';ws.getCell(`A${b+4}`).value=$('ttdNama').value.trim()||'(................................)';ws.getCell(`A${b+5}`).value=$('ttdNip').value.trim()?'NIP. '+$('ttdNip').value.trim():'';
  const status=[...new Set(dataLap.map(r=>r[5]))],orang=new Map(dataLap.map(r=>[r[1],r[0]]));
  rk.addRow(['Nama','NIP',...status,'Menit Lembur']).font={bold:true};
  orang.forEach((nm,nip)=>{const x=rk.addRow([nm,nip]);status.forEach((st,k)=>x.getCell(k+3).value={formula:`COUNTIFS(Detail!$B:$B,$B${x.number},Detail!$F:$F,"${st}")`});x.getCell(status.length+3).value={formula:`SUMIFS(Detail!$I:$I,Detail!$B:$B,$B${x.number})`}});
  rk.columns.forEach(c=>c.width=18);
  unduh(new Blob([await wb.xlsx.writeBuffer()]),nama()+'.xlsx');
}
async function pdf(){
  await pustaka('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
  await pustaka('https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js');
  const d=new jspdf.jsPDF({orientation:'landscape'}),g=await logoLaporan(),W=d.internal.pageSize.getWidth(),H=d.internal.pageSize.getHeight();let x0=14;
  if(g){const[w,h]=await dimensi(g),hh=14,ww=Math.min(40,hh*w/h);d.addImage(g,14,6,ww,hh);x0=14+ww+4}
  d.setFontSize(13);d.setFont(undefined,'bold');d.text(instansi(),x0,12);d.setFont(undefined,'normal');d.setFontSize(10);d.text(`Laporan Absensi ${$('dari').value} s.d. ${$('sampai').value}`,x0,18);
  const{c,orang}=hitung();d.setFontSize(9);
  d.text(`Pegawai: ${orang}  ·  Catatan: ${dataLap.length}  ·  `+KAT.map(([k,nm])=>`${nm}: ${c[k]||0}`).join('  ·  '),14,27);
  d.autoTable({startY:31,head:[JUDUL],body:dataLap,styles:{fontSize:8},headStyles:{fillColor:[37,103,189]},margin:{left:14,right:14,bottom:16}});
  let y=d.lastAutoTable.finalY+10;if(y+44>H-14){d.addPage();y=20}
  const X=W-14-70;d.setFontSize(10);d.text('Dicetak: '+tglCetak(),X,y);d.text('Mengetahui,',X,y+7);
  d.text($('ttdNama').value.trim()||'(................................)',X,y+32);d.text($('ttdNip').value.trim()?'NIP. '+$('ttdNip').value.trim():'NIP. ...........................',X,y+38);
  const n=d.getNumberOfPages();for(let i=1;i<=n;i++){d.setPage(i);d.setFontSize(8);d.text(`Halaman ${i} dari ${n}`,W/2,H-6,{align:'center'})}
  d.save(nama()+'.pdf');
}
async function ekspor(btn,fn){
  if(!dataLap.length){$('msg').textContent='Tampilkan data dulu.';return}
  btn.disabled=true;$('msg').textContent='Menyiapkan berkas…';
  try{await fn();$('msg').textContent='Berkas diunduh.'}catch(e){$('msg').textContent=e.message}finally{btn.disabled=false}
}
$('tampilkan').onclick=muatLaporan;
$('dari').onchange=$('sampai').onchange=()=>{dataLap=[];$('ringkas').textContent='Tekan Tampilkan.';kosongDash()};
$('xlsx').onclick=e=>ekspor(e.currentTarget,excel);$('pdf').onclick=e=>ekspor(e.currentTarget,pdf);
$('keluar').addEventListener('click',()=>{dataLap=[];$('ringkas').textContent='';kosongDash();$('cari').value='';$('fSt').value=''});
