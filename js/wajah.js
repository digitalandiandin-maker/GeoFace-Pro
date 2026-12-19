let wajahTerakhir=null,modelSiap=null;
const WAJAH_URL='https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.13';
function siapkanModel(){
  return modelSiap||(modelSiap=pustaka(WAJAH_URL+'/dist/face-api.js').then(()=>Promise.all(['tinyFaceDetector','faceLandmark68Net','faceRecognitionNet'].map(n=>faceapi.nets[n].loadFromUri(WAJAH_URL+'/model/')))).catch(e=>{modelSiap=null;throw e}));
}
async function bacaWajah(video){
  await siapkanModel();
  const r=await faceapi.detectSingleFace(video,new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceDescriptor();
  return r?Array.from(r.descriptor):null;
}
$('daftarW').onclick=e=>{
  if(!confirm('Data wajah Anda disimpan untuk mencocokkan absensi. Setuju?'))return;
  jalankan(e.target,async()=>{
    await ambilFoto({coords:{latitude:0,longitude:0,accuracy:0}});
    alert(await api({action:'daftarWajah',wajah:wajahTerakhir,token:s.token}));
  });
};
siapkanModel().catch(()=>{});
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js');
