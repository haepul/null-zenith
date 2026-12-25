'use strict';
// Pre-render the short, original one-shots once per audio context.
// duration, low sweep, end frequency, click, noise, master gain, retrigger interval, polyphony
const cues12={
 air:    [.108,280,95,0,.96,.051,.045,2],
 hit:    [.118,325,83,1290,.42,.138,.035,2],
 smash:  [.228,148,42,1690,.39,.208,.060,2],
 block:  [.139,902,742,2140,.12,.079,.040,2],
 wind:   [.114,655,269,0,.87,.059,.065,2],
 cutAir: [.073,835,394,0,.76,.062,.052,2],
 defeat: [.135,322,99,638,.20,.070,.072,2],
 awaken: [.504,330,660,988,.06,.095,.180,1],
 boom:   [.305,98,35,812,.36,.219,.110,1],
 flame:  [.196,173,52,526,.71,.147,.080,2],
 hurt:   [.165,214,71,367,.43,.118,.065,2],
 echo:   [.170,579,197,885,.25,.094,.080,2]
};
const voiceBanks=new WeakMap();
function soundBank(ac){
 if(voiceBanks.has(ac))return voiceBanks.get(ac);
 const bus=ac.createDynamicsCompressor();
 bus.threshold.value=-10;bus.knee.value=5;bus.ratio.value=6;bus.attack.value=.002;bus.release.value=.08;
 bus.connect(ac.destination);
 const bank={bus,clips:{},playing:[],roll:rng(37129)};
 const rate=ac.sampleRate,roll=rng(1309);
 for(const [id,[d,f,end,click,noise]] of Object.entries(cues12)){
  const clip=ac.createBuffer(1,Math.ceil(d*rate),rate),buf=clip.getChannelData(0);
  let phase=0,low=0,detail=0;
  for(let i=0;i<buf.length;i++){
   const t=i/rate,u=t/d,raw=2*roll()-1;
   low+=(raw-low)*.11;detail+=(raw-detail)*.34;
   const pitch=end+(f-end)*Math.exp(-u*5);
   phase+=TAU*pitch/rate;
   const envelope=Math.min(1,t*1300)*Math.exp(-4*u)*(1-u**4);
   const grit=(detail-low)*2.8;
   const body=Math.sin(phase)+.26*Math.sin(phase*1.986);
   let y=(1-noise*.85)*body+noise*grit;
   if(id==='air'||id==='wind'||id==='cutAir')y*=Math.sin(Math.PI*u)*2;
   if(id==='block')y=Math.sin(t*TAU*f)*.83+Math.sin(t*TAU*click)*.41+grit*.17;
   else if(id==='awaken')y=(Math.sin(t*TAU*f)+Math.sin(t*TAU*end)*.55+Math.sin(t*TAU*click)*u)*Math.sin(Math.PI*u)*2;
   else if(click)y+=Math.sin(t*TAU*click)*Math.exp(-t*137)*(id==='smash'?.98:.54);
   buf[i]=Math.tanh(y)*envelope
  }
  bank.clips[id]=clip
 }
 voiceBanks.set(ac,bank);return bank
}
function playCue(id){
 if(!audio||!$('sound').checked)return;
 const t=audio.currentTime,b=soundBank(audio);
 b.playing=b.playing.filter(o=>o.end>t);
 const [d,,,,,volumeBase,spacing,limit]=cues12[id];
 const instances=b.playing.filter(o=>o.id===id);
 if(instances.length>=limit||instances.some(o=>t-o.t<spacing))return;
 const priority=['smash','boom','hurt','block','hit'].includes(id);
 if(b.playing.length>=(priority?9:6))return;
 const src=audio.createBufferSource(),gain=audio.createGain();
 src.buffer=b.clips[id];
 const rate=1+(b.roll()-.5)*.075;
 src.playbackRate.value=rate;
 gain.gain.value=volumeBase*volume()*(.96+.08*b.roll())/(1+.18*instances.length);
 src.connect(gain).connect(b.bus);
 src.onended=()=>{src.disconnect();gain.disconnect()};
 b.playing.push({id,t,end:t+d/rate});src.start(t)
}
