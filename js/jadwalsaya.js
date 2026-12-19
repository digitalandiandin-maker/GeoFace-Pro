/* GeoFace Pro · Tahap 8 (tambahan): halaman "Jadwal Saya". Berkas baru.
   Menampilkan jadwal piket milik pegawai yang sedang login. Hanya membaca; tidak mengubah fungsi aplikasi yang sudah ada. */
(function(){
if(typeof api!=='function'||typeof buka!=='function'||!document.getElementById('v-adm'))return;
const BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const HR3=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
const HRP={MINGGU:'Minggu',SENIN:'Senin',SELASA:'Selasa',RABU:'Rabu',KAMIS:'Kamis',JUMAT:'Jumat',SABTU:'Sabtu'};
const J={bulan:'',cache:{},sibuk:false};
const hariIni=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10);
const geser=(b,n)=>{const t=+b.slice(0,4)*12+ +b.slice(5,7)-1+n;return Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0')};
const tglPanjang=t=>{const d=+t.slice(8,10);return d+' '+BLN[+t.slice(5,7)-1]+' '+t.slice(0,4)};
function h(tag,at,...ch){const e=document.createElement(tag);if(at)for(const k in at){const v=at[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k.startsWith('on'))e[k]=v;else if(k==='text')e.textContent=v;else e.setAttribute(k,v===true?'':v)}ch.flat().forEach(c=>{if(c==null||c===false)return;e.append(c.nodeType?c:document.createTextNode(c))});return e}

const st=document.createElement('style');st.textContent=`
#v-jadwal .js-bar{display:flex;align-items:center;justify-content:space-between;gap:8px}
#v-jadwal .js-bar b{font-size:17px;text-align:center;flex:1}
#v-jadwal .js-bar button{border:1px solid var(--line);background:var(--card2);color:var(--ink);border-radius:9999px;min-width:44px;min-height:44px;font-size:18px;font-weight:700;cursor:pointer}
#v-jadwal .js-next{display:grid;gap:4px}
#v-jadwal .js-next b{font-size:20px}
#v-jadwal .js-chips{display:flex;flex-wrap:wrap;gap:8px}
#v-jadwal .js-chip{font-size:13px;padding:6px 12px;border-radius:9999px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font-weight:600}
#v-jadwal .js-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
#v-jadwal .js-hd{text-align:center;font-size:12px;color:var(--muted);font-weight:700;padding:2px 0}
#v-jadwal .js-c{--c:var(--s-libur);aspect-ratio:1/1;min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--card2);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12px;line-height:1.2;color:var(--ink)}
#v-jadwal .js-c i{font-style:normal;color:var(--muted);font-size:11px}
#v-jadwal .js-c b{font-size:12px}
#v-jadwal .js-c.pk{background:color-mix(in srgb,var(--c) 24%,transparent);border-color:color-mix(in srgb,var(--c) 60%,transparent)}
#v-jadwal .js-c.ls{border-style:dashed}
#v-jadwal .js-c.now{outline:2px solid var(--pri);outline-offset:1px}
#v-jadwal .k-P{--c:var(--s-info)}#v-jadwal .k-S{--c:var(--s-late)}#v-jadwal .k-M{--c:var(--s-travel)}#v-jadwal .k-PM{--c:var(--s-ok)}
#v-jadwal .js-row{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 12px;padding:10px 12px;border:1px solid var(--line);border-radius:14px;background:var(--card2);align-items:center}
#v-jadwal .js-row.now{border-color:var(--pri)}
#v-jadwal .js-row .d{font-weight:800;font-size:15px;min-width:56px}
#v-jadwal .js-row small{display:block;color:var(--muted)}
#v-jadwal .js-list{display:grid;gap:6px}
`;document.head.append(st);

const sec=h('section',{id:'v-jadwal',class:'page',hidden:true},
  h('div',{class:'pagehead'},h('div',null,h('h2',{text:'Jadwal Saya'}),h('p',{text:'Jadwal piket Anda bulan ini dan bulan lainnya. Hanya Anda yang melihat jadwal ini.'}))),
  h('div',{class:'stack'},
    h('div',{class:'card js-bar'},
      h('button',{type:'button','aria-label':'Bulan sebelumnya',onclick:()=>muat(geser(J.bulan,-1))},'‹'),
      h('b',{id:'jsBulan',text:''}),
      h('button',{type:'button','aria-label':'Bulan berikutnya',onclick:()=>muat(geser(J.bulan,1))},'›')),
    h('p',{id:'jsMsg',class:'note',role:'status'}),
    h('div',{id:'jsIsi',class:'stack'})));
$('v-adm').parentNode.append(sec);
VIEWS.push('jadwal');
const svgNs='http://www.w3.org/2000/svg',ic=document.createElementNS(svgNs,'svg');ic.setAttribute('class','ic');ic.setAttribute('viewBox','0 0 24 24');
const pa=document.createElementNS(svgNs,'path');pa.setAttribute('d','M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z');ic.append(pa);
const nav=h('button',{type:'button','data-v':'jadwal',id:'navJadwal',onclick:()=>buka('jadwal')},ic,'Jadwal');
const ref=$('navAcc');$('nav').insertBefore(nav,ref);

/* dibungkus, fungsi lama tidak diubah */
const _buka=window.buka;window.buka=async function(v){const r=_buka.apply(this,arguments);if(v==='jadwal'&&s)muat(J.bulan||hariIni().slice(0,7));return r};
const _tp=window.tampil;window.tampil=function(){const r=_tp.apply(this,arguments);if(!s){J.cache={};J.bulan=''}return r};

function msg(t,bad){const m=$('jsMsg');m.textContent=t||'';m.style.color=bad?'var(--t-bad)':'var(--muted)'}
async function muat(b){
  J.bulan=b;$('jsBulan').textContent=BLN[+b.slice(5,7)-1]+' '+b.slice(0,4);
  if(J.cache[b]){gambar(J.cache[b]);msg('')}else{$('jsIsi').replaceChildren();msg('Memuat…')}
  if(J.sibuk&&J.sibuk===b)return;J.sibuk=b;const sesi=s;
  try{const d=await api({action:'jadwalSaya',bulan:b,token:sesi.token});if(s!==sesi)return;J.cache[b]=d;if(J.bulan===b){msg('');gambar(d)}}
  catch(e){if(J.bulan===b)msg(e.message,true)}finally{if(J.sibuk===b)J.sibuk=false}
}
function gambar(d){
  const hi=hariIni(),box=$('jsIsi'),adaPiket=d.hari.filter(x=>x.j==='piket'),out=[];
  if(d.berikut){const n=d.berikut,sama=n.tgl===hi;
    out.push(h('div',{class:'card js-next'},h('span',{class:'muted',text:sama?'Piket Anda hari ini':'Piket berikutnya'}),
      h('b',{text:(HRP[n.hr]||n.hr)+', '+tglPanjang(n.tgl)}),h('span',{text:n.label+(n.kat?' · '+n.kat:'')})))}
  else out.push(h('div',{class:'card js-next'},h('span',{class:'muted',text:'Piket berikutnya'}),h('b',{text:'Belum ada jadwal'}),h('span',{class:'muted',text:'Tidak ada piket dalam 45 hari ke depan.'})));
  out.push(h('div',{class:'js-chips'},h('span',{class:'js-chip',text:'Piket: '+d.ringkas.piket+' hari'}),h('span',{class:'js-chip',text:'Lepas piket: '+d.ringkas.lepas+' hari'}),d.ringkas.libur?h('span',{class:'js-chip',text:'Libur regu: '+d.ringkas.libur+' hari'}):null,d.kategori?h('span',{class:'js-chip',text:d.kategori}):null));
  const awal=new Date(d.bulan+'-01T00:00:00Z').getUTCDay(),g=h('div',{class:'js-grid',role:'grid','aria-label':'Kalender jadwal piket'});
  HR3.forEach(x=>g.append(h('div',{class:'js-hd',text:x})));
  for(let i=0;i<awal;i++)g.append(h('div'));
  d.hari.forEach(x=>{const k=x.j==='piket'?'pk k-'+x.kode:x.j==='lepas'?'ls':'';
    g.append(h('div',{class:'js-c '+k+(x.tgl===hi?' now':''),title:x.label||'Tidak ada jadwal piket','aria-label':x.d+' '+(x.label||'tanpa jadwal piket')},
      h('i',{text:String(x.d)}),x.j==='piket'?h('b',{text:x.kode}):x.j==='lepas'?h('b',{text:'L'}):null))});
  out.push(h('div',{class:'card stack'},h('h3',{text:'Kalender'}),g,
    h('p',{class:'muted',style:'font-size:12.5px;margin:0',text:'P pagi · S siang · M malam · PM pagi dan malam · L lepas piket'})));
  out.push(h('div',{class:'card stack'},h('h3',{text:'Daftar piket bulan ini'}),
    adaPiket.length?h('div',{class:'js-list'},adaPiket.map(x=>h('div',{class:'js-row'+(x.tgl===hi?' now':'')},
      h('div',{class:'d',text:(HRP[x.hr]||x.hr).slice(0,3)+', '+x.d}),h('div',null,h('b',{text:x.label}),h('small',{text:x.tgl===hi?'Hari ini':'Kode '+x.kode}))))):
    h('p',{class:'kosong',text:'Tidak ada jadwal piket pada bulan ini.'})));
  box.replaceChildren(...out);
}
})();
