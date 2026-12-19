const lama=m=>`${Math.floor(m/60)} jam ${m%60} menit`;
let jalanL=false;
function gambarL(d){
  jalanL=d.some(x=>x.status==='Berjalan');$('lembur').textContent=jalanL?'Selesai lembur':'Mulai lembur';$('uraian').hidden=jalanL;
  isi('riwL',d.map(x=>({t:x.mulai+(x.selesai?' s.d. '+x.selesai.slice(11):''),s:x.selesai?lama(x.menit):'Sedang berjalan',badge:x.status})));
}
async function muatLembur(){if(!s)return;const sesi=s;try{const d=await api({action:'lembur',op:'status',token:s.token});if(s===sesi)gambarL(d)}catch(e){$('msg').textContent=e.message}}
$('lembur').onclick=e=>{
  if(!confirm($('lembur').textContent+' sekarang?'))return;
  jalankan(e.target,async()=>{
    const p=await ambilPosisi();
    const foto=await ambilFoto(p);
    gambarL(await api({action:'lembur',op:jalanL?'selesai':'mulai',uraian:$('uraian').value,foto,lat:p.coords.latitude,lon:p.coords.longitude,akurasi:p.coords.accuracy,token:s.token}));
    $('uraian').value='';
  });
};
async function antreanL(body){
  const el=$('antreL');kosong(el,'Memuat…');
  try{
    const d=await api({action:'lembur',token:s.token,...body});if(!d.length)return kosong(el,'Tidak ada lembur menunggu.');
    el.replaceChildren(...d.map(x=>kartu(`${x.nama} · ${lama(x.menit)}`,`${x.mulai} s.d. ${x.selesai}. ${x.uraian}`,
      [['Setujui','ok',()=>confirm('Setujui lembur '+x.nama+'?')&&antreanL({op:'putuskan',id:x.id,putusan:'Disetujui'})],
       ['Tolak','no',()=>confirm('Tolak lembur '+x.nama+'?')&&antreanL({op:'putuskan',id:x.id,putusan:'Ditolak'})]])));
  }catch(e){kosong(el,e.message)}
}
$('keluar').addEventListener('click',()=>{$('riwL').replaceChildren();$('antreL').replaceChildren();$('uraian').value=''});
muatLembur();
