const fs=require('node:fs'),sharp=require('sharp')
const files=Object.keys(JSON.parse(fs.readFileSync('index.html','utf8').split('const faceMap=')[1].split(';')[0])).slice(0,59)
const anchors=[
 [45,66],[24,96],[27,95],[76,65],[26,95],[26,89],[82,90],
 [32,95],[45,65],[30,70],[72,107],[77,100],[31,55],[42,54],[31,94],[32,65],
 [27,93],[64,59],[33,70],[37,52],[30,66],[36,103],[76,96],[27,97],
 [23,71],[34,67],[33,92],[73,67],[28,57],[28,75],[37,61],[26,69],
 [37,90],[68,44],[31,76],[81,67],[25,83],[71,82],[76,82],[40,73],
 [28,89],[35,72],[36,61],[28,80],[73,97],[27,100],[32,60],[29,86],
 [27,82],[20,94],[36,62],[75,93],[65,88],[33,56],[25,75],[27,80],
 [38,55],[29,77],[73,88]]
const W=576,H=768,N=16
async function make(i){
 const path=files[i],file=path.split('/').pop()
 const base=await sharp(path).ensureAlpha().resize(W,H,{fit:'fill'}).raw().toBuffer()
 let [x,y]=anchors[i];x=Math.round(x*W/101);y=Math.round(y*H/134)
 const frames=[]
 for(let step=0;step<N;step++){
  const dst=Buffer.from(base),t=step*2*Math.PI/N
  for(let j=Math.max(0,y-110);j<Math.min(H,y+110);j++)for(let k=Math.max(7,x-98);k<Math.min(W-7,x+98);k++){
    const r=1-((j-y)/110)**2-((k-x)/98)**2
    if(r<=0)continue
    const wave= Math.sin(t+(y-j)*.019)+.25*Math.sin(2*t+(x-k)*.027)
    const sx=k+r*r*4.5*wave,sy=j+1.8*r*r*Math.sin(t+.6)
    const a=Math.floor(sx),b=Math.floor(sy),u=sx-a,v=sy-b
    const p=(b*W+a)*4,d=(j*W+k)*4
    for(let c=0;c<4;c++){
      const m=p+c
      dst[d+c]=Math.round((1-v)*((1-u)*base[m]+u*base[m+4])+v*((1-u)*base[m+4*W]+u*base[m+4*W+4]))
    }
  }
  frames.push(dst)
 }
 await sharp(Buffer.concat(frames),{raw:{width:W,height:H*N,channels:4,pageHeight:H}}).webp({quality:86,alphaQuality:95,effort:2,loop:0,delay:Array(N).fill(130)}).toFile('assets/live/'+file)
 console.log(i,file,fs.statSync('assets/live/'+file).size)
}
fs.mkdirSync('assets/live',{recursive:true})
let i=0
async function run(){while(i<files.length)await make(i++)}
Promise.all([run(),run(),run()]).catch(e=>{console.error(e);process.exitCode=1})
