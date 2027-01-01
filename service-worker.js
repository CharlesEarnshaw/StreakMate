const CACHE_NAME = 'streakmate-shell-v5.6.0';
const APP_SHELL = [
  './index.html',
  './manifest.webmanifest',
  './apple-touch-icon-v2.png',
  './assets/Logo.png',
  './assets/icons/icon-180.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/characters/poses/pose-01.webp'
];
const OPTIONAL_ASSETS = [
  './assets/aeri-voice.js', './audio.js', './assets/sounds.js',
  './assets/characters/motion/rest-01.webp',
  './assets/characters/motion/rest-02.webp',
  './assets/characters/motion/rest-03.webp',
  './assets/characters/motion/rest-04.webp',
  './assets/characters/motion/rest-05.webp',
  './assets/characters/motion/rest-06.webp',
  './assets/characters/motion/rest-07.webp',

  './assets/characters/motion/pose-01.webp',
  './assets/characters/motion/pose-02.webp',
  './assets/characters/motion/pose-03.webp',
  './assets/characters/motion/pose-04.webp',
  './assets/characters/motion/pose-05.webp',
  './assets/characters/motion/pose-06.webp',
  './assets/characters/motion/pose-07.webp',
  './assets/characters/motion/wink-01.webp',
  './assets/characters/motion/wink-02.webp',
  './assets/characters/motion/wink-03.webp',
  './assets/characters/motion/wink-04.webp',
  './assets/characters/motion/wink-05.webp',
  './assets/characters/motion/wink-06.webp',
  './assets/characters/motion/wink-07.webp',

  './assets/characters/poses/pose-02.webp',
  './assets/characters/poses/pose-03.webp',
  './assets/characters/poses/pose-04.webp',
  './assets/characters/poses/pose-05.webp',
  './assets/characters/poses/pose-06.webp',
  './assets/characters/poses/pose-07.webp',
  './assets/characters/milestones/day-07.webp',
  './assets/characters/milestones/day-15.webp',
  './assets/characters/milestones/day-30.webp',
  './assets/characters/milestones/day-60.webp',
  './assets/characters/milestones/day-100.webp',
  './assets/characters/milestones/day-120.webp',
  './assets/characters/milestones/day-150.webp',
  './assets/thumbs/Fairy_Dream.webp',
  './assets/thumbs/Blossom_Bride.webp',
  './assets/thumbs/Blossom_Dryad.webp',
  './assets/thumbs/Verdant_Druid.webp',
  './assets/thumbs/Amber_Mirage.webp',
  './assets/thumbs/Sapphire_Veil.webp',
  './assets/thumbs/Crystal_Oracle.webp',
  './assets/thumbs/Golden_Athena.webp',
  './assets/thumbs/Moonlit_Priestess.webp',
  './assets/thumbs/Starry_Dancer.webp',
  './assets/thumbs/Crimson_Rose.webp',
  './assets/thumbs/Lantern_Blossom.webp',
  './assets/thumbs/Moonlit_Lantern.webp',
  './assets/thumbs/Valentine_Sweetheart.webp',
  './assets/thumbs/Dutch_Charm.webp',
  './assets/thumbs/Astral_Enchantress.webp',
  './assets/thumbs/Tulip_Bride.webp',
  './assets/thumbs/Celestial_Oracle.webp',
  './assets/thumbs/Bunny_Blossom.webp',
  './assets/thumbs/Spring_Basket.webp',
  './assets/thumbs/Flame_Dancer.webp',
  './assets/thumbs/Phoenix_Empress.webp',
  './assets/thumbs/Songpyeon_Blossom.webp',
  './assets/thumbs/Royal_Hanbok.webp',
  './assets/thumbs/Azure_Masquerade.webp',
  './assets/thumbs/Venetian_Ruby.webp',
  './assets/thumbs/Goldfish_Festival.webp',
  './assets/thumbs/Sakura_Yukata.webp',
  './assets/thumbs/Marigold_Dancer.webp',
  './assets/thumbs/Catrina_Duchess.webp',
  './assets/thumbs/Forest Explorer.webp',
  './assets/thumbs/Burgundy Court.webp',
  './assets/thumbs/Bavarian Pretzel.webp',
  './assets/thumbs/Alpine Dirndl.webp',
  './assets/thumbs/Amber-Rose.webp',
  './assets/thumbs/Apricot-Bloom.webp',
  './assets/thumbs/Autumn-Muse.webp',
  './assets/thumbs/Azure-Tide.webp',
  './assets/thumbs/Bluebell.webp',
  './assets/thumbs/Blush-Dream.webp',
  './assets/thumbs/Crimson.webp',
  './assets/thumbs/Frostveil.webp',
  './assets/thumbs/Hexen.webp',
  './assets/thumbs/Holly-Bells.webp',
  './assets/thumbs/Jade-Phoenix.webp',
  './assets/thumbs/Nerd.webp',
  './assets/thumbs/Nurse.webp',
  './assets/thumbs/Peony-Waltz.webp',
  './assets/thumbs/Sakura-Veil.webp',
  './assets/thumbs/Sleepy.webp',
  './assets/thumbs/Snowfall.webp',
  './assets/thumbs/Sugar-Belle.webp'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      await cache.addAll(APP_SHELL);
      // Refresh the cached home page too, keeping downloaded outfits available offline.
      if (await cache.match('./')) await cache.put('./', await cache.match('./index.html'));
      await Promise.allSettled(OPTIONAL_ASSETS.map(asset => cache.add(asset)));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('streakmate-shell-') && key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME);
  const cached=await cache.match(req);
  if(cached)return cached;
  try{
   const response=await fetch(req);
   if(response.ok){
    try{await cache.put(req,response.clone())}catch{}
    return response;
   }
   if(!url.pathname.includes('/assets/outfits/'))return response;
  }catch{
   if(req.mode==='navigate')return (await cache.match('./index.html'))||Response.error();
  }
  if(url.pathname.includes('/assets/outfits/')){
   return (await cache.match(url.href.replace('/assets/outfits/','/assets/thumbs/')))||Response.error();
  }
  return Response.error();
 })());
});
