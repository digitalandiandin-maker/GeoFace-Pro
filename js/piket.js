/* GeoFace Pro · Tahap 8: Apel & Piket. Berkas baru; hanya menambah menu "Apel & Piket" untuk admin/atasan.
   Memakai fungsi aplikasi yang sudah ada (api, s, $, buka, tampil, cekPeran) tanpa mengubahnya. */
(function(){
if(typeof api!=='function'||typeof buka!=='function'||!document.getElementById('v-adm'))return;
const BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const HR=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
const KODE={P:'Pagi 08.00–13.00',S:'Siang 13.00–20.00',M:'Malam 20.00–08.00',PM:'Pagi + Malam',L:'Lepas piket'};
const ST={hadir:['Hadir','b-ok'],terlambat:['Terlambat','b-late'],tanpa:['Tanpa keterangan','b-bad'],belum:['Belum absen','b-libur'],cuti:['Cuti','b-info'],sakit:['Sakit','b-info'],izin:['Izin','b-info'],dinas:['Dinas','b-travel'],piket_nanti:['Piket (belum mulai)','b-travel'],lepas:['Lepas piket','b-libur'],libur:['Libur regu','b-libur'],libur_umum:['Libur','b-libur']};
const FILTER=[['semua','Semua',null],['hadir','Hadir',['hadir']],['terlambat','Terlambat',['terlambat']],['tanpa','Tanpa keterangan',['tanpa','belum']],['cuti','Cuti',['cuti']],['sakit','Sakit',['sakit']],['izin','Izin',['izin']],['dinas','Dinas',['dinas']],['piket','Piket',null],['lepas','Lepas piket',['lepas']],['libur','Libur',['libur','libur_umum']]];
const X={tab:'apel',tgl:'',data:null,fil:'semua',q:'',peran:{lihat:false,ubah:false},bulan:'',jd:null,kuas:'P',kotor:false,tick:null,sibuk:false};

function h(tag,at,...ch){const e=document.createElement(tag);if(at)for(const k in at){const v=at[k];if(v==null)continue;if(k.startsWith('aria-')&&typeof v==='boolean'){e.setAttribute(k,String(v));continue}if(v===false)continue;if(k==='class')e.className=v;else if(k.startsWith('on'))e[k]=v;else if(k==='text')e.textContent=v;else e.setAttribute(k,v===true?'':v)}ch.flat().forEach(c=>{if(c==null||c===false)return;e.append(c.nodeType?c:document.createTextNode(c))});return e}
const hari=()=>{const d=new Date(Date.now()+9*36e5);return d.toISOString().slice(0,10)};
const bulanIni=()=>hari().slice(0,7);
const jmlHari=b=>new Date(Date.UTC(+b.slice(0,4),+b.slice(5,7),0)).getUTCDate();
const geserBulan=(b,n)=>{const t=+b.slice(0,4)*12+ +b.slice(5,7)-1+n;return Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0')};
const nm=n=>String(n||'').replace(/\s+/g,' ');
const pa=body=>api({...body,token:s.token});
function pesan(t,bad){const m=$('pkMsg');if(!m)return;m.textContent=t||'';m.style.color=bad?'var(--t-bad)':'var(--muted)'}

/* ---------- kerangka ---------- */
const sec=h('section',{id:'v-apel',class:'page',hidden:true});
sec.append(
  h('div',{class:'pagehead'},h('div',null,h('h2',{text:'Apel & Piket'}),h('p',{text:'Siapa hadir, piket, lepas piket, cuti, dan tidak hadir pada apel pagi.'})),
    h('div',{class:'pk-tabs',role:'tablist'},
      h('button',{type:'button',role:'tab','data-t':'apel',onclick:()=>pilihTab('apel')},'Apel pagi'),
      h('button',{type:'button',role:'tab','data-t':'jadwal',onclick:()=>pilihTab('jadwal')},'Jadwal piket'))),
  h('p',{id:'pkMsg',class:'note',role:'status'}),
  h('div',{id:'pkApel'}),h('div',{id:'pkJadwal',hidden:true}),
  h('dialog',{id:'dlgPola'}));
$('v-adm').parentNode.append(sec);
VIEWS.push('apel');
const nav=h('button',{type:'button','data-v':'apel',id:'navApel',hidden:true,onclick:()=>buka('apel')},
  (()=>{const n='http://www.w3.org/2000/svg',v=document.createElementNS(n,'svg');v.setAttribute('class','ic');v.setAttribute('viewBox','0 0 24 24');
    const p=document.createElementNS(n,'path');p.setAttribute('d','M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 16l2 2 4-4');v.append(p);return v})(),'Apel');
$('nav').insertBefore(nav,$('navAcc'));
const css=document.createElement('link');css.rel='stylesheet';css.href='piket.css';document.head.append(css);

/* ---------- kaitan ke aplikasi yang sudah ada (dibungkus, tidak diubah) ---------- */
const _buka=window.buka;window.buka=async function(v){const r=_buka.apply(this,arguments);if(v==='apel'&&s)mulai();return r};
const _cp=window.cekPeran;window.cekPeran=function(){const r=_cp.apply(this,arguments);nav.hidden=true;if(!s)return r;const sesi=s;
  api({action:'piketPeran',token:s.token}).then(p=>{if(s===sesi){X.peran=p;nav.hidden=!p.lihat}}).catch(()=>{});return r};
const _tp=window.tampil;window.tampil=function(){const r=_tp.apply(this,arguments);if(!s){nav.hidden=true;X.data=null;X.jd=null;X.kotor=false;hentiTick()}return r};
if(s){api({action:'piketPeran',token:s.token}).then(p=>{X.peran=p;nav.hidden=!p.lihat}).catch(()=>{})}

function mulai(){if(!X.tgl)X.tgl=hari();if(!X.bulan)X.bulan=bulanIni();pilihTab(X.tab);runTick()}
function pilihTab(t){
  if(X.kotor&&t!==X.tab&&!confirm('Perubahan jadwal belum disimpan. Pindah tab dan buang perubahan?'))return;
  if(t!==X.tab)X.kotor=false;
  X.tab=t;
  sec.querySelectorAll('.pk-tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));
  $('pkApel').hidden=t!=='apel';$('pkJadwal').hidden=t!=='jadwal';
  if(t==='apel')muatApel();else muatJadwal();
}
function runTick(){hentiTick();X.tick=setInterval(()=>{if(sec.hidden||!s||X.tab!=='apel'||X.tgl!==hari()||document.hidden||X.sibuk)return;muatApel(true)},60000)}
function hentiTick(){if(X.tick){clearInterval(X.tick);X.tick=null}}

/* ---------- TAB APEL ---------- */
async function muatApel(diam){
  if(X.sibuk)return;X.sibuk=true;if(!diam)pesan('Memuat…');
  try{const d=await pa({action:'apel',tgl:X.tgl});X.data=d;pesan('');gambarApel()}
  catch(e){pesan(e.message,true)}finally{X.sibuk=false}
}
async function aksiApel(body,ok){
  X.sibuk=true;pesan('Memproses…');
  try{const d=await pa({...body,tgl:X.tgl});X.data=d.apel||d;pesan(ok||d.pesan||'');gambarApel()}
  catch(e){pesan(e.message,true)}finally{X.sibuk=false}
}
function cocok(r){
  const f=FILTER.find(x=>x[0]===X.fil);
  if(f&&X.fil==='piket'){if(!(r.jadwal&&r.jadwal.j==='piket'))return false}
  else if(f&&f[2]&&!f[2].includes(r.g))return false;
  const q=X.q.trim().toLowerCase();return !q||(r.nama+' '+r.nip).toLowerCase().includes(q);
}
function gambarApel(){
  const D=X.data,d=D.data,r=d.ringkas,P=X.peran,box=$('pkApel');
  const hadir=r.hadir+r.terlambat+r.dinas,tidak=r.sakit+r.cuti+r.izin+r.tanpa+r.belum,bebas=r.piket_nanti+r.lepas+r.libur;
  const kpi=(cls,n,t,f)=>h('button',{type:'button',class:'pk-k '+cls,'aria-pressed':X.fil===f,onclick:()=>{X.fil=X.fil===f?'semua':f;gambarApel()}},h('b',{text:String(n)}),h('span',{text:t}));
  const cnt=f=>f[0]==='semua'?d.pegawai.length:f[0]==='piket'?d.pegawai.filter(x=>x.jadwal&&x.jadwal.j==='piket').length:d.pegawai.filter(x=>f[2].includes(x.g)).length;
  const rows=d.pegawai.filter(cocok);
  const el=[];
  el.push(h('div',{class:'pk-bar'},
    h('input',{type:'date',value:d.tgl,'aria-label':'Tanggal apel',onchange:e=>{if(e.target.value){X.tgl=e.target.value;muatApel()}}}),
    h('button',{type:'button',class:'btn gh sm',onclick:()=>{X.tgl=hari();muatApel()}},'Hari ini'),
    h('button',{type:'button',class:'btn gh sm',onclick:()=>muatApel()},'Muat ulang'),
    h('span',{class:'grow'}),h('b',{text:d.label}),d.sekarang?h('span',{class:'muted',text:'· '+d.sekarang+' WIT'}):null));
  if(d.liburUmum)el.push(h('p',{class:'pk-stat',text:d.ketLibur+' — yang wajib hadir hanya petugas piket.'}));
  el.push(h('div',{class:'pk-kpi'},kpi('',d.jumlah,'Jumlah pegawai','semua'),kpi('ok',hadir,'Hadir','hadir'),kpi('bad',tidak,'Tidak hadir (belum absen, cuti, sakit, izin)','tanpa'),kpi('pi',bebas,'Piket / lepas piket / libur regu','piket')));
  el.push(h('div',{class:'pk-chips',role:'group','aria-label':'Saring daftar'},FILTER.filter(f=>f[0]==='semua'||cnt(f)>0).map(f=>h('button',{type:'button',class:'pk-chip','aria-pressed':X.fil===f[0],onclick:()=>{X.fil=f[0];gambarApel()}},f[1],h('i',{text:String(cnt(f))})))));
  const daftar=h('div',{class:'pk-list'},rows.length?rows.map(baris):h('p',{class:'kosong',text:'Tidak ada data pada saringan ini.'}));
  const cari=h('input',{type:'text',placeholder:'Cari nama atau NIP…',value:X.q,'aria-label':'Cari pegawai',style:'width:100%;margin-bottom:10px',oninput:e=>{X.q=e.target.value;const p=e.target.selectionStart;gambarApel();const n=$('pkApel').querySelector('input[type=text]');if(n){n.focus();n.setSelectionRange(p,p)}}});
  const kiri=h('div',{class:'card'},h('h3',{text:'Daftar apel ('+rows.length+')'}),cari,daftar);
  const kanan=h('div',{class:'stack'},kartuPiket(d),kartuWA(D));
  el.push(h('div',{class:'pk-main'},kiri,kanan));
  box.replaceChildren(...el);
}
function baris(r){
  const st=ST[r.g]||[r.g,'b-libur'],j=r.jadwal;
  const sub=[];
  if(j&&j.j==='piket')sub.push(h('span',null,h('span',{class:'pk-kode k-'+j.kode,text:j.kode}),' '+j.katNama+' · '+j.label));
  else if(j)sub.push(h('span',{text:j.label+(j.katNama?' · '+j.katNama:'')}));
  if(r.masuk)sub.push(h('span',{text:'Masuk '+r.masuk+(r.pulang?' · Pulang '+r.pulang:'')}));
  if(r.ket)sub.push(h('span',{text:r.ket}));
  if(r.izinTelat)sub.push(h('span',{class:'badge b-info',text:'Izin terlambat'}));
  if(X.peran.ubah){
    if(r.izinTelat)sub.push(h('button',{type:'button',class:'btn sm no',onclick:()=>confirm('Batalkan izin terlambat '+nm(r.nama)+'?')&&aksiApel({action:'izinTelat',nip:r.nip,batal:true},'Izin terlambat dibatalkan.')},'Batalkan izin'));
    else if(['tanpa','belum','terlambat'].includes(r.g))sub.push(h('button',{type:'button',class:'btn sm gh',onclick:()=>{const a=prompt('Beri izin terlambat untuk '+nm(r.nama)+'?\nAlasan (boleh dikosongkan):','');if(a!==null)aksiApel({action:'izinTelat',nip:r.nip,alasan:a},'Izin terlambat diberikan.')}},'Beri izin terlambat'));
  }
  return h('div',{class:'pk-row'},h('div',{class:'n'},nm(r.nama),h('small',{text:r.nip})),h('span',{class:'badge '+st[1],text:st[0]}),sub.length?h('div',{class:'sub'},sub):null);
}
function kartuPiket(d){
  const grp=(g,tanda)=>h('div',{class:'pk-grp'},h('h4',null,h('span',{class:'pk-kode k-'+g.kode,text:g.kode}),' '+g.katNama+' · '+g.label),h('ul',null,g.anggota.map(a=>h('li',{class:tanda&&a.hadir?'h':'',text:nm(a.nama)}))));
  const lep=d.lepas.length?h('div',{class:'pk-grp'},h('h4',{text:'Lepas piket ('+d.lepas.length+')'}),h('ul',null,d.lepas.map(a=>h('li',{text:nm(a.nama)+(a.katNama?' · '+a.katNama:'')+(a.oto?'':' (diatur admin)')})))):null;
  const lib=d.liburRegu.length?h('div',{class:'pk-grp'},h('h4',{text:'Libur regu'}),h('ul',null,d.liburRegu.map(x=>h('li',{text:x.katNama+': '+x.anggota.length+' orang'})))):null;
  return h('div',{class:'card'},h('h3',{text:'Piket hari ini'}),d.piket.length?d.piket.map(g=>grp(g,true)):h('p',{class:'kosong',text:'Belum ada jadwal piket untuk tanggal ini.'}),lep,lib);
}
function kartuWA(D){
  const P=X.peran,k=D.kirim,hariIni=D.data.tgl===hari();
  const kirimTxt=k.terkirim?'Terkirim '+k.jam+' WIT ('+(k.oleh==='otomatis'?'otomatis':k.oleh==='manual'?'oleh Kaur':'gagal, dikirim ke email cadangan')+')':(k.mode==='manual'?'Belum terkirim — menunggu Kaur menekan Kirim.':'Belum terkirim — otomatis pukul '+(k.jamApel||'08.01')+' WIT.');
  const ct=h('textarea',{maxlength:300,placeholder:'Catatan Kaur untuk laporan hari ini (opsional)',disabled:!P.ubah||!hariIni},k.catatan||'');
  const kids=[h('h3',{text:'Laporan WhatsApp'}),h('p',{class:'pk-stat'+(k.terkirim?' ok':''),text:kirimTxt}),h('pre',{class:'pk-pre',text:D.pesan})];
  const aks=[h('button',{type:'button',class:'btn gh sm',onclick:async e=>{try{await navigator.clipboard.writeText(D.pesan);e.target.textContent='Tersalin ✓'}catch(_){pesan('Tidak bisa menyalin otomatis. Pilih teks lalu salin manual.',true)}}},'Salin pesan')];
  if(P.ubah){
    aks.push(h('button',{type:'button',class:'btn sm',disabled:!hariIni,onclick:()=>{if(confirm(k.terkirim?'Laporan hari ini sudah terkirim. Kirim ulang ke WhatsApp?':'Kirim laporan apel ini ke WhatsApp sekarang?'))aksiApel({action:'rekapKirim',ulang:k.terkirim},'Laporan terkirim ke WhatsApp.')}},k.terkirim?'Kirim ulang':'Kirim ke WhatsApp'));
    kids.push(h('div',{class:'pk-bar'},aks),
      h('div',{class:'pk-bar'},h('span',{class:'muted',text:'Pengiriman:'}),h('div',{class:'pk-seg'},
        h('button',{type:'button','aria-pressed':k.mode==='otomatis',onclick:()=>aksiApel({action:'rekapMode',mode:'otomatis'},'Mode otomatis '+(k.jamApel||'08.01')+'.')},'Otomatis '+(k.jamApel||'08.01')),
        h('button',{type:'button','aria-pressed':k.mode==='manual',onclick:()=>aksiApel({action:'rekapMode',mode:'manual'},'Mode manual: Kaur yang mengirim.')},'Manual (Kaur)'))),
      ct,h('div',{class:'pk-bar'},h('button',{type:'button',class:'btn gh sm',disabled:!hariIni,onclick:()=>aksiApel({action:'rekapCatatan',catatan:ct.value},'Catatan disimpan.')},'Simpan catatan')),
      !k.grup?h('p',{class:'note',text:'Grup WhatsApp kantor belum diatur (properti WA_GRUP). Laporan hanya ke nomor penerima.'}):null);
  }else kids.push(h('div',{class:'pk-bar'},aks));
  return h('div',{class:'card'},kids);
}

/* ---------- TAB JADWAL ---------- */
async function muatJadwal(diam){
  if(X.sibuk)return;X.sibuk=true;if(!diam)pesan('Memuat jadwal…');
  try{X.jd=await pa({action:'piketBaca',bulan:X.bulan});X.kotor=false;pesan('');gambarJadwal()}
  catch(e){pesan(e.message,true)}finally{X.sibuk=false}
}
let melukis=false;
function gambarJadwal(){
  const J=X.jd,ub=X.peran.ubah,N=jmlHari(J.bulan),hi=hari(),box=$('pkJadwal'),el=[];
  const ganti=n=>{if(X.kotor&&!confirm('Perubahan belum disimpan. Pindah bulan dan buang perubahan?'))return;X.bulan=geserBulan(X.bulan,n);muatJadwal()};
  el.push(h('div',{class:'pk-bar'},
    h('button',{type:'button',class:'btn gh sm','aria-label':'Bulan sebelumnya',onclick:()=>ganti(-1)},'‹'),
    h('b',{text:BLN[+J.bulan.slice(5)-1]+' '+J.bulan.slice(0,4)}),
    h('button',{type:'button',class:'btn gh sm','aria-label':'Bulan berikutnya',onclick:()=>ganti(1)},'›'),
    h('input',{type:'month',value:J.bulan,'aria-label':'Pilih bulan',onchange:e=>{if(!e.target.value)return;if(X.kotor&&!confirm('Perubahan belum disimpan. Pindah bulan dan buang perubahan?')){e.target.value=J.bulan;return}X.bulan=e.target.value;muatJadwal()}}),
    h('span',{class:'grow'}),
    ub?[h('button',{type:'button',class:'btn gh sm',onclick:salinBulan},'Salin dari bulan lain'),h('button',{type:'button',class:'btn sm',disabled:!X.kotor,onclick:simpanJadwal},X.kotor?'Simpan perubahan':'Tersimpan')]:null));
  el.push(h('div',{class:'pk-leg'},Object.entries(KODE).map(([k,t])=>h('span',null,h('span',{class:'pk-kode k-'+k,text:k}),' '+t)),h('span',{text:'Kosong = tidak ada jadwal piket (kerja kantor biasa; anggota regu = libur regu).'})));
  if(ub)el.push(h('div',{class:'pk-brush'},h('b',{text:'Kuas:'}),['P','S','M','PM','L',''].map(k=>h('button',{type:'button',class:'k-'+k,'aria-pressed':X.kuas===k,title:k?KODE[k]:'Hapus kode',onclick:()=>{X.kuas=k;gambarJadwal()}},k||'Hapus')),h('span',{class:'muted',text:'Pilih kuas, lalu ketuk atau seret di kotak tanggal.'})));
  else el.push(h('p',{class:'note',text:'Tampilan saja. Jadwal diubah oleh admin (Kaur Kepegawaian).'}));
  J.kategori.forEach(kat=>el.push(seksi(kat,N,hi,ub)));
  box.replaceChildren(...el);
}
function seksi(kat,N,hi,ub){
  const b=X.jd.bulan,tgl=d=>b+'-'+String(d).padStart(2,'0');
  const head=h('tr',null,h('th',{class:'nm',text:'Nama'}),Array.from({length:N},(_,i)=>{const d=i+1,w=new Date(tgl(d)+'T00:00:00Z').getUTCDay();return h('th',{class:(w===0||w===6?'w ':'')+(tgl(d)===hi?'ini':'')},String(d),h('small',{text:HR[w]}))}),ub?h('th',{text:''}):null);
  const body=kat.anggota.map((a,ai)=>h('tr',null,h('td',{class:'nm',title:nm(a.nama)},nm(a.nama)),
    Array.from({length:N},(_,i)=>{const d=i+1,w=new Date(tgl(d)+'T00:00:00Z').getUTCDay(),k=a.h[i]||'';
      const c=h('button',{type:'button',class:'pk-c k-'+k,'data-k':k,'aria-label':nm(a.nama)+' tanggal '+d+(k?': '+KODE[k]:': kosong'),disabled:!ub,
        onpointerdown:ub?e=>{if(e.pointerType==='mouse'){melukis=true;lukis(kat,ai,i);e.preventDefault()}}:null,onclick:ub?()=>lukis(kat,ai,i):null,
        onpointerenter:ub?e=>{if(melukis&&e.pointerType==='mouse')lukis(kat,ai,i)}:null});
      c.textContent=k;return h('td',{class:(w===0||w===6?'w ':'')+(tgl(d)===hi?'ini':'')},c)}),
    ub?h('td',null,h('div',{class:'pk-tools'},h('button',{type:'button',title:'Isi pola berulang untuk '+nm(a.nama),onclick:()=>dialogPola(kat,ai)},'Pola'),h('button',{type:'button',class:'pk-x',title:'Keluarkan dari bagian ini','aria-label':'Keluarkan '+nm(a.nama),onclick:()=>{if(confirm('Keluarkan '+nm(a.nama)+' dari '+kat.nama+' bulan ini?')){kat.anggota.splice(ai,1);X.kotor=true;gambarJadwal()}}},'×'))):null));
  const tambah=ub?h('div',{class:'pk-add'},(()=>{const sel=h('select',{'aria-label':'Tambah anggota ke '+kat.nama},h('option',{value:'',text:'+ Tambah anggota…'}),X.jd.pegawai.filter(p=>!kat.anggota.some(a=>a.nip===p.nip)).map(p=>h('option',{value:p.nip,text:nm(p.nama)})));
    sel.onchange=()=>{if(!sel.value)return;const p=X.jd.pegawai.find(x=>x.nip===sel.value);kat.anggota.push({nip:p.nip,nama:p.nama,h:Array(31).fill('')});X.kotor=true;gambarJadwal()};return sel})(),
    kat.anggota.length?h('button',{type:'button',class:'btn gh sm',onclick:()=>dialogPola(kat,-1)},'Isi pola untuk semua anggota'):null):null;
  return h('div',{class:'card pk-sec'+(ub?' ed':'')},h('h3',null,kat.nama,h('span',{class:'badge b-libur',text:kat.anggota.length+' orang'}),kat.shift?h('span',{class:'badge b-info',text:'regu jaga: hari kosong = libur regu'}):null),
    kat.anggota.length?h('div',{class:'pk-sc'+(ub?' ed':'')},h('table',{class:'pk-g'},h('thead',null,head),h('tbody',null,body))):h('p',{class:'kosong',text:'Belum ada anggota bulan ini.'}),tambah);
}
document.addEventListener('pointerup',()=>{melukis=false});
function lukis(kat,ai,i){const a=kat.anggota[ai];if(!a||a.h[i]===X.kuas)return;a.h[i]=X.kuas;X.kotor=true;
  const td=document.querySelectorAll('#pkJadwal .pk-sec')[X.jd.kategori.indexOf(kat)].querySelectorAll('tbody tr')[ai].children[i+1],c=td.firstChild;
  c.className='pk-c k-'+X.kuas;c.dataset.k=X.kuas;c.textContent=X.kuas;
  const sv=$('pkJadwal').querySelector('.pk-bar .btn:not(.gh)');if(sv){sv.disabled=false;sv.textContent='Simpan perubahan'}}
async function simpanJadwal(){
  const anggota=[];X.jd.kategori.forEach(k=>k.anggota.forEach(a=>anggota.push({nip:a.nip,kat:k.id,h:a.h})));
  X.sibuk=true;pesan('Menyimpan…');
  try{X.jd=await pa({action:'piketSimpan',bulan:X.jd.bulan,anggota});X.kotor=false;pesan('Jadwal '+BLN[+X.jd.bulan.slice(5)-1]+' '+X.jd.bulan.slice(0,4)+' tersimpan.');gambarJadwal()}
  catch(e){pesan(e.message,true)}finally{X.sibuk=false}
}
async function salinBulan(){
  const dari=prompt('Salin jadwal dari bulan (format tttt-bb), misalnya '+geserBulan(X.bulan,-1)+':',geserBulan(X.bulan,-1));
  if(!dari)return;if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(dari))return pesan('Format bulan harus tttt-bb, contoh 2026-12.',true);
  try{const o=await pa({action:'piketBaca',bulan:dari});const total=o.kategori.reduce((n,k)=>n+k.anggota.length,0);
    if(!total)return pesan('Bulan '+dari+' belum punya jadwal.',true);
    if(!confirm('Ganti seluruh jadwal bulan ini dengan salinan dari '+dari+' ('+total+' orang)? Anda masih bisa mengubahnya sebelum menyimpan.'))return;
    X.jd.kategori.forEach((k,i)=>{k.anggota=o.kategori[i].anggota.map(a=>({nip:a.nip,nama:a.nama,h:a.h.slice()}))});X.kotor=true;gambarJadwal();pesan('Disalin dari '+dari+'. Periksa lalu tekan Simpan perubahan.')}
  catch(e){pesan(e.message,true)}
}
function dialogPola(kat,ai){
  const dlg=$('dlgPola'),N=jmlHari(X.jd.bulan);
  const pol=h('input',{type:'text',value:kat.shift?'S,PM,-,-':'P,-,-,-,-,-,-,-',required:true}),mul=h('input',{type:'number',min:1,max:N,value:1,required:true});
  const f=h('form',{method:'dialog'},h('h3',{text:'Isi pola berulang'}),
    h('p',{class:'note',text:(ai<0?'Seluruh anggota '+kat.nama:nm(kat.anggota[ai].nama))+'. Tulis kode per hari dipisah koma; "-" berarti kosong. Pola diulang sepanjang bulan.'}),
    h('label',null,'Pola (kode: P, S, M, PM, L)',pol),h('label',null,'Tanggal berapa pola dimulai dari awal (kode pertama jatuh pada tanggal ini)',mul),
    h('div',{class:'ak'},h('button',{type:'button',class:'btn gh sm',onclick:()=>dlg.close()},'Batal'),h('button',{class:'btn sm',text:'Terapkan'})));
  f.onsubmit=e=>{e.preventDefault();
    const p=pol.value.split(',').map(x=>x.trim().toUpperCase()).map(x=>x==='-'?'':x);
    if(!p.length||p.some(x=>x&&!KODE[x]))return alert('Kode tidak dikenal. Pakai P, S, M, PM, L atau "-".');
    const st=Number(mul.value);if(!(st>=1&&st<=N))return alert('Tanggal mulai di luar bulan.');
    const tgt=ai<0?kat.anggota:[kat.anggota[ai]];
    if(!confirm('Timpa jadwal '+tgt.length+' orang bulan ini dengan pola tersebut?'))return;
    tgt.forEach(a=>{for(let d=1;d<=31;d++)a.h[d-1]=d<=N?p[(((d-st)%p.length)+p.length)%p.length]:''});
    X.kotor=true;dlg.close();gambarJadwal()};
  dlg.replaceChildren(f);dlg.showModal();
}
window.muatApel=muatApel;
})();
