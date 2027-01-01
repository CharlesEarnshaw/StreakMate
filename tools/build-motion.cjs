const sharp=require('sharp')
require('node:fs').mkdirSync('assets/characters/motion',{recursive:true})
const faces=[
[345,[71,155,136,168,17],[226,181,182,188,16]],
[390,[70,123,133,138,21],[238,164,186,165,20]],
[320,[65,114,129,129,21],[237,159,181,158,20]],
[403,[89,60,128,49,12],[182,29,161,45,11]],
[431,[88,108,130,86,13],[195,53,168,71,13]],
[420,[49,158,119,165,21],[233,170,179,174,20]],
[397,[108,59,151,52,13],[207,35,183,52,12]]
]
async function build(i){
 const [left,...eyes]=faces[i-1],name='pose-0'+i+'.webp'
 const {data,info:{width:w,height:h}}=await sharp('assets/characters/poses/'+name).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 async function draw(f,wink=false){
 let buf=Buffer.from(data),svg=''
 for(const [k,[ax,ay,bx,by,r]] of eyes.entries()){
 if(wink&&k===1)continue
 const x=left+ax,y=100+ay,dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,sign=Math.sign(dx)
 const lid=t=>r*(.02+(1.5*f-1.05)*4*t*(1-t)+.29*f)
 for(let j=y-50;j<=y+50;j++)for(let m=x-90;m<x+90;m++){
 let t=((m-x)*ux+(j-y)*uy)/L,v=sign*((j-y)*ux-(m-x)*uy)
 let d=Math.hypot((t-.50)/.54,(v/r-.14)/1.05)
 if(d>1.22)continue
 let a=Math.min(1,(1.22-d)/.29,Math.max(0,(1.29-v/r)*5))
 if(f<1)a*=Math.max(0,Math.min(1,(lid(t)-v+2)/3))
 const l=Math.max(0,Math.min(1,t)),tone=i===5?[253,180,177]:[255,206,199]
 const p=(j*w+m)*4
 for(let c=0;c<3;c++){
 const val=tone[c]+[0,24,23][c]*l-([78,89,88][c]*(1-l)**3)-Math.max(0,-v/r)*[5,24,20][c]
 buf[p+c]=Math.round(buf[p+c]*(1-a)+val*a)
 }
 }
 const pt=(t,off=0)=>[x+dx*t-sign*uy*(lid(t)+off*r),y+dy*t+sign*ux*(lid(t)+off*r)].join(',')
 svg+='<path fill="#461921" d="M'+pt(-.135,-.14)+' Q'+pt(.35,.22*(1.5*f-1.05)-.13)+' '+pt(1)+' Q'+pt(.36,.52*(1.5*f-1.05)+.32)+' '+pt(-.135,-.14)+'Z"/>'
 for(const a of [.05,.14,.24])svg+='<path fill="#421321" d="M'+pt(a+.11)+' Q'+pt(a,.23)+' '+pt(a-.14,-.32)+' Q'+pt(a,-.04)+' '+pt(a+.11,-.05)+'Z"/>'
 }
 return sharp(buf,{raw:{width:w,height:h,channels:4}}).composite([{input:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'">'+svg+'</svg>')}]).raw().toBuffer()
 }
 const closed=await draw(1),half=await draw(.55)
 async function resize(b){return sharp(b,{raw:{width:w,height:h,channels:4}}).resize(768,1024,{fit:'fill'}).raw().toBuffer()}
 const a=await resize(data),b=await resize(half),c=await resize(closed)
 await sharp(c,{raw:{width:768,height:1024,channels:4}}).webp({quality:90}).toFile('assets/characters/motion/rest-0'+i+'.webp')
 const frames=[a,b,c,b]
 await sharp(Buffer.concat(frames),{raw:{width:768,height:1024*frames.length,channels:4,pageHeight:1024}}).webp({quality:89,effort:4,loop:0,delay:[3400+i*136,55,115,72]}).toFile('assets/characters/motion/'+name)
 await sharp(await draw(1,true),{raw:{width:w,height:h,channels:4}}).resize(768,1024).webp({quality:89}).toFile('assets/characters/motion/wink-0'+i+'.webp')
}
(async()=>{for(let i=1;i<=7;i++)await build(i)})()
