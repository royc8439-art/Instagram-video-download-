// script.js
const fetchBtn = document.getElementById('fetchBtn');
const urlInput = document.getElementById('urlInput');
const typeSelect = document.getElementById('typeSelect');
const status = document.getElementById('status');
const results = document.getElementById('results');

function setStatus(msg){
  status.textContent = msg;
}

function makeCard(item){
  const wrap = document.createElement('div'); wrap.className='media';
  if(item.type==='image'){
    const img = document.createElement('img'); img.src = item.url; wrap.appendChild(img);
  } else {
    const vid = document.createElement('video'); vid.src = item.url; vid.controls = true; wrap.appendChild(vid);
  }
  const meta = document.createElement('div'); meta.className='meta';
  const t = document.createElement('div'); t.className='small'; t.textContent = item.orig || '';
  const dl = document.createElement('a'); dl.className='small';
  // Use proxy endpoint to avoid CORS problems on direct downloads
  dl.href = `/api/proxy?url=${encodeURIComponent(item.url)}`;
  // For some browsers, setAttr download may not work cross-origin; proxy helps.
  dl.setAttribute('download','');
  dl.textContent = '⬇️ ডাউনলোড';
  meta.appendChild(t); meta.appendChild(dl);
  wrap.appendChild(meta);
  return wrap;
}

fetchBtn.addEventListener('click', async ()=>{
  const url = urlInput.value.trim();
  if(!url){ setStatus('URL দিন.'); return }
  setStatus('অনুসন্ধান চলছে...');
  results.innerHTML='';
  try{
    const res = await fetch('/api/fetch', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({url, type: typeSelect.value})
    });
    if(!res.ok){
      const text = await res.text();
      throw new Error(text || 'Fetch failed');
    }
    const data = await res.json();
    if(!data.media || data.media.length===0){
      setStatus('কোনো মিডিয়া পাওয়া যায়নি। সম্ভবত প্রাইভেট অ্যাকাউন্ট বা ভুল URL।');
      return;
    }
    setStatus(`মিডিয়া পাওয়া গেছে — ${data.media.length} আইটেম`);
    data.media.forEach(m=> results.appendChild(makeCard(m)));
  }catch(err){
    console.error(err);
    setStatus('ত্রুটি: '+ (err.message || err));
  }
});