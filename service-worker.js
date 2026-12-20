const CACHE_NAME='streakmate-shell-v4.16';
const APP_SHELL=[
 './index.html',
 './manifest.webmanifest',
 './apple-touch-icon-v2.png',
 './assets/Logo.png',
 './assets/icons/icon-180.png',
 './assets/icons/icon-192.png',
 './assets/icons/icon-512.png',
 './assets/characters/poses/pose-01.webp'
];
const OPTIONAL_ASSETS=[
 './assets/characters/poses/pose-02.webp',
 './assets/characters/poses/pose-03.webp',
 './assets/characters/poses/pose-04.webp',
 './assets/characters/poses/pose-05.webp',
 './assets/characters/poses/pose-06.webp',
'./assets/characters/milestones/day-60.webp',
 './assets/characters/milestones/day-100.webp',
 './assets/characters/milestones/day-120.webp',
 './assets/characters/milestones/day-150.webp',
 './assets/outfits/Sleepy.webp',
 './assets/outfits/Nerd.webp',
 './assets/outfits/Nurse.webp',
 './assets/outfits/Frostveil.webp',
 './assets/outfits/Hexen.webp',
 './assets/outfits/Crimson.webp',
 './assets/outfits/Jade-Phoenix.webp',
 './assets/outfits/Apricot-Bloom.webp',
 './assets/outfits/Peony-Waltz.webp',
 './assets/outfits/Sakura-Veil.webp',
 './assets/outfits/Holly-Bells.webp',
 './assets/outfits/Snowfall.webp',
 './assets/outfits/Sugar-Belle.webp',
 './assets/outfits/Autumn-Muse.webp',
 './assets/outfits/Amber-Rose.webp',
 './assets/outfits/Azure-Tide.webp',
 './assets/outfits/Bluebell.webp',
 './assets/outfits/Blush-Dream.webp'
];
self.addEventListener('install',event=>{
 event.waitUntil(
  caches.open(CACHE_NAME).then(async cache=>{
   await cache.addAll(APP_SHELL);
   await Promise.allSettled(OPTIONAL_ASSETS.map(asset=>cache.add(asset)));
  }).then(()=>self.skipWaiting())
 );
}); './assets/characters/poses/pose-07.webp',
 './assets/characters/milestones/day-07.webp',
 './assets/characters/milestones/day-15.webp',
 './assets/characters/milestones/day-30.webp',
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{
  if(response&&response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}
  return response;
 }).catch(()=>{
  if(request.mode==='navigate')return caches.match('./index.html');
  throw new Error('Offline resource unavailable');
 })));
});
