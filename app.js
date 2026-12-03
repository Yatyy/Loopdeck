const STORAGE_KEY = 'loopdeck-videos-v1';
const starterVideos = [
  {id:1,title:'Git & GitHub for Beginners',url:'https://www.youtube.com/watch?v=RGOj5yH7evk',category:'Tutorials',kind:'youtube',description:'Learn the everyday Git workflow: clone, commit, push and pull.'},
  {id:2,title:'REST API Concepts',url:'https://www.youtube.com/watch?v=lsMQRaeKNDk',category:'Tutorials',kind:'youtube',description:'Understand endpoints, requests, responses and HTTP methods.'},
  {id:3,title:'SQL Joins Explained',url:'https://www.youtube.com/watch?v=9yeOJ0ZMUYw',category:'Tutorials',kind:'youtube',description:'A practical visual guide to combining relational data.'},
  {id:4,title:'React in 100 Seconds',url:'https://www.youtube.com/watch?v=Tn6-PIqc4UM',category:'Demos',kind:'youtube',description:'A concise overview of React components, props and state.'},
  {id:5,title:'How the Internet Works',url:'https://www.youtube.com/watch?v=7_LPdttKXi0',category:'Talks',kind:'youtube',description:'A clear introduction to the systems behind the web.'},
  {id:6,title:'Docker in 100 Seconds',url:'https://www.youtube.com/watch?v=Gjnup-PuquQ',category:'Demos',kind:'youtube',description:'Learn what containers are and why developers use them.'}
];
let videos = loadVideos();
const grid = document.getElementById('videoGrid');
const filter = document.getElementById('categoryFilter');
const form = document.getElementById('addForm');
const input = document.getElementById('videoLinks');
const message = document.getElementById('formMessage');

function loadVideos(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)) || starterVideos;}catch{return starterVideos;}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(videos));}
function youtubeId(url){try{const u=new URL(url);if(u.hostname.includes('youtu.be'))return u.pathname.slice(1);if(u.hostname.includes('youtube.com'))return u.searchParams.get('v') || u.pathname.split('/').filter(Boolean).pop();}catch{}return null;}
function safeTitle(url){try{const u=new URL(url);return u.hostname.replace(/^www\./,'')+' video';}catch{return 'Untitled video';}}
function render(){
  const selected=filter.value;
  const shown=videos.filter(v=>selected==='All'||v.category===selected);
  grid.innerHTML=shown.length?'':'<div class="empty">No videos in this category yet. Add a link above to get started.</div>';
  shown.forEach(v=>{
    const card=document.createElement('article');card.className='video-card';card.dataset.id=v.id;
    const media=document.createElement('div');media.className='media';
    const yt=youtubeId(v.url);
    if(yt){
      const poster=document.createElement('img');poster.src=`https://img.youtube.com/vi/${encodeURIComponent(yt)}/hqdefault.jpg`;poster.alt='Video thumbnail';poster.style.cssText='width:100%;height:100%;object-fit:cover;display:block';media.appendChild(poster);
      const hint=document.createElement('div');hint.className='play-hint';hint.innerHTML='<span>▶</span>';media.appendChild(hint);
    }else{
      const video=document.createElement('video');video.src=v.url;video.muted=true;video.playsInline=true;video.preload='metadata';video.loop=true;media.appendChild(video);
      const hint=document.createElement('div');hint.className='play-hint';hint.innerHTML='<span>▶</span>';media.appendChild(hint);
    }
    const speed=document.createElement('div');speed.className='speed-tag';speed.textContent='2× PREVIEW';media.appendChild(speed);
    const info=document.createElement('div');info.className='card-info';
    info.innerHTML=`<div class="card-top"><span class="category">${escapeHTML(v.category)}</span><span class="duration">VIDEO</span></div><h3>${escapeHTML(v.title)}</h3><p>${escapeHTML(v.description||v.url)}</p>`;
    card.append(media,info);
    card.addEventListener('mouseenter',()=>startPreview(card,v));
    card.addEventListener('mouseleave',()=>stopPreview(card));
    grid.appendChild(card);
  });
  document.getElementById('totalStat').textContent=String(videos.length).padStart(2,'0');
  document.getElementById('sideCount').textContent=String(videos.length).padStart(2,'0');
  document.getElementById('visibleCount').textContent=String(shown.length).padStart(2,'0');
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function startPreview(card,v){
  card.classList.add('is-playing');
  const video=card.querySelector('video');
  if(video){video.playbackRate=2;const p=video.play();if(p?.catch)p.catch(()=>card.classList.remove('is-playing'));return;}
  const id=youtubeId(v.url);if(!id)return;
  const media=card.querySelector('.media');const iframe=document.createElement('iframe');
  iframe.src=`https://www.youtube.com/embed/${encodeURIComponent(id)}?autoplay=1&mute=1&controls=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
  iframe.allow='autoplay; encrypted-media; picture-in-picture';iframe.title=v.title;media.querySelector('img')?.remove();media.querySelector('.play-hint')?.remove();media.insertBefore(iframe,media.firstChild);
  // YouTube's IFrame API accepts playback-rate commands once the player is ready.
  const sendRate=()=>{try{iframe.contentWindow.postMessage(JSON.stringify({event:'command',func:'setPlaybackRate',args:[2]}),'https://www.youtube.com');}catch{}};
  setTimeout(sendRate,900);
}
function stopPreview(card){
  card.classList.remove('is-playing');
  const video=card.querySelector('video');if(video){video.pause();video.currentTime=0;return;}
  const v=videos.find(x=>String(x.id)===card.dataset.id);if(v&&youtubeId(v.url)){render();}
}
form.addEventListener('submit',e=>{
  e.preventDefault();const urls=input.value.split(/\s+/).map(x=>x.trim()).filter(Boolean);
  if(!urls.length){message.textContent='Paste at least one video link.';return;}
  const category=document.getElementById('newCategory').value;let added=0;
  urls.forEach(url=>{try{const parsed=new URL(url);if(!['http:','https:'].includes(parsed.protocol))return;const yt=youtubeId(url);const isMp4=/\.mp4($|\?)/i.test(parsed.pathname+parsed.search);if(!yt&&!isMp4)return;videos.unshift({id:Date.now()+added,title:safeTitle(url),url,category,kind:yt?'youtube':'mp4',description:yt?'YouTube video':'Direct video link'});added++;}catch{}});
  if(added){save();filter.value='All';render();input.value='';message.textContent=`Added ${added} video${added===1?'':'s'} to your library.`;}else message.textContent='No supported links found. Use YouTube or direct MP4 URLs.';
});
filter.addEventListener('change',render);
render();
