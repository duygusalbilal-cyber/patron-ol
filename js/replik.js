import {sohbet} from './sohbet.js';
import {lines} from './metin.js';
import {voices} from './ses50.js';
Object.assign(lines,sohbet,voices);
let game, player, timer, turn={},last=0, utterance=null;
const synth=window.speechSynthesis;
const male=/(ahmet|cem\b|tolga|emre|kerem|murat|mehmet|erkek|\bmale)/i;
const female=/(yelda|emel|seda|filiz|zeynep|female|kad[ıi]n)/i;
function pickVoice(){
 const tr=(synth?.getVoices()||[]).filter(v=>/^tr(-|_|$)/i.test(v.lang));
 const males=tr.filter(v=>male.test(v.name)&&!female.test(v.name));
 return males.find(v=>/ahmet/i.test(v.name)&&/natural|neural|online/i.test(v.name))||males.find(v=>/natural|neural|online/i.test(v.name))||males[0]||tr.find(v=>/natural|neural|online/i.test(v.name))||tr[0];
}
export function stopVoice(){
  clearTimeout(timer);
  player?.pause();
  if(utterance){utterance=null;synth?.cancel();}
  document.getElementById('caption').hidden=true;
}
export function setupVoice(g){
  game=g;
  synth?.getVoices();
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()});
  document.getElementById('fleet').addEventListener('close',()=>{
    document.body.append(document.getElementById('caption'));
  });
}
export function speak(event,preview=false,dialogue=false){
  if(!game||!game.meta.sound||game.meta.speech==='off'||document.hidden||document.body.classList.contains('ezanda'))return;
  if(!preview&&(utterance||(player&&!player.paused&&!player.ended)))return;
  if(!preview&&performance.now()-last< (event==='work'||event==='cash'?10000:2100)&&last)return;
  if(!dialogue&&document.querySelector("#foot.busy"))return;
  const pool=dialogue?[event]:Object.keys(lines).filter(k=>k.replace(/\d/g,'')===event);
  if(!pool.length||!lines[pool[0]])return;
  const id=pool[(turn[event]??(sohbet[pool[0]]?Math.floor(Math.random()*pool.length):0))%pool.length];
  turn[event]=pool.indexOf(id)+1;
  stopVoice();
  last=performance.now();
  const [actor,line]=lines[id],label=document.getElementById('caption');
  const fleet=document.getElementById('fleet');
  (document.getElementById('phone').open?document.getElementById('phone'):fleet.open?fleet:document.body).append(label);
  label.textContent=actor+'  ·  '+line;
  label.hidden=false;
  timer=setTimeout(()=>label.hidden=true,4400);
  if(game.meta.speech==='text')return;
  const v=pickVoice();
  if(synth&&v&&typeof SpeechSynthesisUtterance!=='undefined'){
    const u=new SpeechSynthesisUtterance(line);
    u.voice=v;u.lang=v.lang;u.pitch=male.test(v.name)&&!female.test(v.name)?0.3:0.2;u.rate=0.82;u.volume=0.84;
    utterance=u;
    u.onend=u.onerror=()=>{if(utterance===u)utterance=null;};
    synth.speak(u);return;
  }
  player=new Audio(window.localAudio?.[id]||'./assets/ses/'+id+'.mp3');
  player.volume=.84;
  player.play().catch(()=>{});
}
export function cast(){
 return '<div class="card"><h3>Şehrin sesleri</h3><p>Karaktere dokunarak repliklerini sırayla dinle.</p><div class="cast">'+
 [['build','Usta'],['open','Esnaf'],['work','Çalışan'],['no','İsyan'],['hire','Müdür'],['sail','Kaptan'],['win','Başarı'],['claim','Liman'],['cash','Kasa']].map(([id,name])=>'<button class="btn dark" data-a="listen" data-m="'+id+'">▷ '+name+'</button>').join('')+'</div></div>';
}
