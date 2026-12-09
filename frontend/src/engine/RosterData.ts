import cast from './Cast.json'
import {moves} from './FighterState'
import {FIGHTER_META,FIGHTER_PATTERNS,PROJECTILE_BEHAVIORS,type VoiceSpec} from './CharacterBehaviors'
import {health,type FighterId,type FighterStateSnapshot,type MoveDefinition,type MoveId} from './Types'
export const ids=Object.keys(health) as FighterId[]
const voiceSpecs:Record<FighterId,Record<'forwardKick'|'downPunch'|'downKick'|'ex'|'taunt'|'super',VoiceSpec>>={
 kill_bill_pandu:{
  forwardKick:{voiceKey:'pandu_sp1_gajala',subtitleText:'Gajala from Washington DC! Suitcase catch!',faceExpression:'attack'},
  downPunch:{voiceKey:'pandu_sp2_nannu_kottaru',subtitleText:'NANNU KOTTARU ENTI?!',faceExpression:'shocked'},
  downKick:{voiceKey:'pandu_sp3_sambar',subtitleText:'Bhattu hot sambar spill!',faceExpression:'smug'},
  ex:{voiceKey:'pandu_ex_gajala',subtitleText:'Triple Gajala Express! Packup!',faceExpression:'attack'},
  taunt:{voiceKey:'pandu_taunt',subtitleText:'Choodu! Nenu kooda hero ne!',faceExpression:'smug'},
  super:{voiceKey:'pandu_super',subtitleText:'EVADU RA NAAKU OPPOSITE?! PACKUP!',faceExpression:'attack'},
 },
 simham_babai:{
  forwardKick:{voiceKey:'simham_sp1_sumo',subtitleText:'Tata Sumo incoming! Side ivvandi!',faceExpression:'attack'},
  downPunch:{voiceKey:'simham_sp2_dont_trouble',subtitleText:"Don't trouble the trouble! I'm the truth!",faceExpression:'smug'},
  downKick:{voiceKey:'simham_sp3_slam',subtitleText:'Rayalaseema thunder slam!',faceExpression:'attack'},
  ex:{voiceKey:'simham_ex_sumo',subtitleText:'Dheeniamma Jeevitham! Full Sumo charge!',faceExpression:'attack'},
  taunt:{voiceKey:'simham_taunt',subtitleText:'Flute jinka mundu oodu... SIMHAM MUNDU KAADU!',faceExpression:'smug'},
  super:{voiceKey:'simham_super',subtitleText:'AKHANDA SIMHA TANDAVAM!',faceExpression:'attack'},
 },
 pushpa_raju:{
  forwardKick:{voiceKey:'pushpa_sp1_axe',subtitleText:'Sandalwood axe boomerang — Thaggedhe Le!',faceExpression:'attack'},
  downPunch:{voiceKey:'pushpa_sp2_fire',subtitleText:'Pushpa ante flower anukunnava? FIRE-U!',faceExpression:'attack'},
  downKick:{voiceKey:'pushpa_sp3_lungi',subtitleText:'Eyy bidda, idi naa lungi slide!',faceExpression:'smug'},
  ex:{voiceKey:'pushpa_ex_axe',subtitleText:'Twin Syndicate axes! Thaggedhe Le!',faceExpression:'attack'},
  taunt:{voiceKey:'pushpa_taunt',subtitleText:'Pushpa ante flower anukunnava? FIRE-U!',faceExpression:'smug'},
  super:{voiceKey:'pushpa_super',subtitleText:'THAGGEDHE LE: SYNDICATE SMASH!',faceExpression:'attack'},
 },
 deadpan_babu:{
  forwardKick:{voiceKey:'babu_sp1_coin',subtitleText:'Coin flip shot — Mind Block!',faceExpression:'neutral'},
  downPunch:{voiceKey:'babu_sp2_sidestep',subtitleText:'Bullet time sidestep. Too slow.',faceExpression:'smug'},
  downKick:{voiceKey:'babu_sp3_pokiri',subtitleText:'Pokiri low sweep — zero blink!',faceExpression:'neutral'},
  ex:{voiceKey:'babu_ex_coin',subtitleText:'Triple ricochet! Mind Block!',faceExpression:'attack'},
  taunt:{voiceKey:'babu_taunt',subtitleText:'Okka sari commit aithe... naa maata nene vinanu.',faceExpression:'smug'},
  super:{voiceKey:'babu_super',subtitleText:'Gun chudali anuko... bullet chudali anukoku!',faceExpression:'attack'},
 },
 tiger_chari:{
  forwardKick:{voiceKey:'chari_sp1_ladle',subtitleText:'Chari temple ladle uppercut!',faceExpression:'attack'},
  downPunch:{voiceKey:'chari_sp2_rage',subtitleText:'Nannu aapukuntunnav kadhara?! AARAMBHUM!',faceExpression:'attack'},
  downKick:{voiceKey:'chari_sp3_pulihora',subtitleText:'Hot Pulihora Prasad incoming!',faceExpression:'confused'},
  ex:{voiceKey:'chari_ex_ladle',subtitleText:'Mantra + Tiger pounce combo!',faceExpression:'attack'},
  taunt:{voiceKey:'chari_taunt',subtitleText:'Ayyo Devuda! Ee fight ento, ee gola ento!',faceExpression:'confused'},
  super:{voiceKey:'chari_super',subtitleText:'CHARI RAGE: YAMADONGA TANDAVAM!',faceExpression:'attack'},
 },
 power_gabbar:{
  forwardKick:{voiceKey:'gabbar_sp1_antakshari',subtitleText:'SARIGAMA! Antakshari mic blast!',faceExpression:'attack'},
  downPunch:{voiceKey:'gabbar_sp2_cheppanu',subtitleText:'Cheppanu Brother!',faceExpression:'smug'},
  downKick:{voiceKey:'gabbar_sp3_tornado',subtitleText:'Red gamcha tornado spin!',faceExpression:'attack'},
  ex:{voiceKey:'gabbar_ex_antakshari',subtitleText:'Full orchestra Kevvu Keka wave!',faceExpression:'attack'},
  taunt:{voiceKey:'gabbar_taunt',subtitleText:'Naaku konchem tikkundi... kani daniko lekkundi!',faceExpression:'smug'},
  super:{voiceKey:'gabbar_super',subtitleText:'GABBAR ANTAKSHARI FINALE! Kevvu Keka!',faceExpression:'attack'},
 },
 mahishmati_rebel:{
  forwardKick:{voiceKey:'rebel_sp1_chariot',subtitleText:'Golden Bull Chariot! Jai Mahishmati!',faceExpression:'attack'},
  downPunch:{voiceKey:'rebel_sp2_catapult',subtitleText:'Coconut-tree catapult launch!',faceExpression:'attack'},
  downKick:{voiceKey:'rebel_sp3_shieldwall',subtitleText:'Royal Shield-Wall spin!',faceExpression:'attack'},
  ex:{voiceKey:'rebel_ex_chariot',subtitleText:'Armored Mahishmati Charge — Hi Darling!',faceExpression:'attack'},
  taunt:{voiceKey:'rebel_taunt',subtitleText:'JAI MAHISHMATI! Hi Darling!',faceExpression:'smug'},
  super:{voiceKey:'rebel_super',subtitleText:'KATTAPPA NI EVADU CHAMPADU?! MAHISHMATI SMASH!',faceExpression:'attack'},
 },
 megaboss_indra:{
  forwardKick:{voiceKey:'indra_sp1_veena',subtitleText:'Veena Step sonic slide!',faceExpression:'smug'},
  downPunch:{voiceKey:'indra_sp2_sandstorm',subtitleText:'Indra desert sandstorm spin!',faceExpression:'attack'},
  downKick:{voiceKey:'indra_sp3_heeldrop',subtitleText:'Megastar graceful heel-drop!',faceExpression:'attack'},
  ex:{voiceKey:'indra_ex_veena',subtitleText:'4-Hit Royal Veena Step!',faceExpression:'attack'},
  taunt:{voiceKey:'indra_taunt',subtitleText:'Mokke kada ani peekeste... PEEKA KOSTHA!',faceExpression:'smug'},
  super:{voiceKey:'indra_super',subtitleText:'Boss is Back! VEENA STEP EARTHQUAKE!',faceExpression:'attack'},
 },
 mass_khiladi:{
  forwardKick:{voiceKey:'khiladi_sp1_scooter',subtitleText:'Bokka le! Scooter wheelie crash!',faceExpression:'attack'},
  downPunch:{voiceKey:'khiladi_sp2_whistle',subtitleText:'Jinthatha police whistle — hype stolen!',faceExpression:'smug'},
  downKick:{voiceKey:'khiladi_sp3_jinthatha',subtitleText:'Jinthatha chitha chitha multi-kick!',faceExpression:'attack'},
  ex:{voiceKey:'khiladi_ex_scooter',subtitleText:'Confetti scooter blast! Full Kick!',faceExpression:'attack'},
  taunt:{voiceKey:'khiladi_taunt',subtitleText:'Naaku Kick kaavali! KICK!',faceExpression:'smug'},
  super:{voiceKey:'khiladi_super',subtitleText:'FULL KICK: JINTHATHA CARNIVAL!',faceExpression:'attack'},
 },
 burning_star_sampoo:{
  forwardKick:{voiceKey:'sampoo_sp1_banana',subtitleText:'Singham 123 Banana Boomerang!',faceExpression:'attack'},
  downPunch:{voiceKey:'sampoo_sp2_heart',subtitleText:'Hrudaya Kaleyam spare heart transplant!',faceExpression:'confused'},
  downKick:{voiceKey:'sampoo_sp3_somersault',subtitleText:'Physics ki kooda dorakanu! Zero-G spin!',faceExpression:'attack'},
  ex:{voiceKey:'sampoo_ex_banana',subtitleText:'Hyper Banana Blade! Newton shocked!',faceExpression:'attack'},
  taunt:{voiceKey:'sampoo_taunt',subtitleText:'AREY EVARARRA MEERANTHA?!',faceExpression:'confused'},
  super:{voiceKey:'sampoo_super',subtitleText:'BURNING STAAAAR! BANANA NUCLEAR SLASH!',faceExpression:'attack'},
 },
 techie_kishore:{
  forwardKick:{voiceKey:'kishore_sp1_biryani',subtitleText:'Surf-Excel Biryani! Toxic kitchen fail!',faceExpression:'confused'},
  downPunch:{voiceKey:'kishore_sp2_zoomlag',subtitleText:'Zoom call lag! Reconnecting...',faceExpression:'shocked'},
  downKick:{voiceKey:'kishore_sp3_chair',subtitleText:'Swivel office-chair panic dash!',faceExpression:'attack'},
  ex:{voiceKey:'kishore_ex_biryani',subtitleText:'Extra Detergent Biryani Cloud!',faceExpression:'confused'},
  taunt:{voiceKey:'kishore_taunt',subtitleText:'Excuse me! Idi corporate culture kaadu!',faceExpression:'smug'},
  super:{voiceKey:'kishore_super',subtitleText:'DEADLINE PANIC! SENT TO HR!',faceExpression:'shocked'},
 },
 boondi_sunil:{
  forwardKick:{voiceKey:'sunil_sp1_boondi',subtitleText:'Spicy Boondi machine-gun! Catch!',faceExpression:'attack'},
  downPunch:{voiceKey:'sunil_sp2_ardham',subtitleText:'Naaku ardham kaledu sir — accidental counter!',faceExpression:'confused'},
  downKick:{voiceKey:'sunil_sp3_stumble',subtitleText:'Banana-slip stumble rush!',faceExpression:'shocked'},
  ex:{voiceKey:'sunil_ex_boondi',subtitleText:'Extra mirchi Boondi barrage!',faceExpression:'attack'},
  taunt:{voiceKey:'sunil_taunt',subtitleText:'Naaku ardham kaledu sir... Malli cheppandi!',faceExpression:'confused'},
  super:{voiceKey:'sunil_super',subtitleText:'BOONDI STORM: RUBBER-FACE CHAOS!',faceExpression:'shocked'},
 },
 boss_director_spoof:{
  forwardKick:{voiceKey:'spoof_sp1_camera',subtitleText:'Roll camera! Spoof take one!',faceExpression:'smug'},
  downPunch:{voiceKey:'spoof_sp2_parody',subtitleText:'Cheap prop megaphone blast! Cut!',faceExpression:'attack'},
  downKick:{voiceKey:'spoof_sp3_slate',subtitleText:'Budget jump-cut teleport!',faceExpression:'smug'},
  ex:{voiceKey:'spoof_ex_camera',subtitleText:'EX Director Cut — double parody!',faceExpression:'attack'},
  taunt:{voiceKey:'spoof_taunt',subtitleText:'Action! Idi remake kaadu, remix!',faceExpression:'smug'},
  super:{voiceKey:'spoof_super',subtitleText:'BOX OFFICE SPOOF CLIMAX! PACKUP!',faceExpression:'attack'},
 },
 boss_box_office_titan:{
  forwardKick:{voiceKey:'titan_sp1_reel',subtitleText:'1000-Crore Golden Reel Charge!',faceExpression:'attack'},
  downPunch:{voiceKey:'titan_sp2_paparazzi',subtitleText:'Paparazzi flash storm! All-time record!',faceExpression:'attack'},
  downKick:{voiceKey:'titan_sp3_collection',subtitleText:'Housefull collection pillars!',faceExpression:'attack'},
  ex:{voiceKey:'titan_ex_reel',subtitleText:'Armored Producer Juggernaut!',faceExpression:'attack'},
  taunt:{voiceKey:'titan_taunt',subtitleText:'First Day First Show Record Breaking!',faceExpression:'smug'},
  super:{voiceKey:'titan_super',subtitleText:'1000-CRORE INDUSTRY HIT FINALE!',faceExpression:'attack'},
 },
 farmhouse_boss:{
  forwardKick:{voiceKey:'farmhouse_sp1_chill',subtitleText:'Evaru emanna anukoni... Farmhouse lo chill!',faceExpression:'smug'},
  downPunch:{voiceKey:'farmhouse_sp2_slang',subtitleText:'Em matladutunnav ra bhai?! Udtharakodtham!',faceExpression:'attack'},
  downKick:{voiceKey:'farmhouse_sp3_convoy',subtitleText:'Desh ki neta! Side please!',faceExpression:'attack'},
  ex:{voiceKey:'farmhouse_ex_chill',subtitleText:'EX Pink Convoy Masterstroke!',faceExpression:'attack'},
  taunt:{voiceKey:'farmhouse_taunt',subtitleText:'Khabaddar! Lekka correct ga untadi!',faceExpression:'smug'},
  super:{voiceKey:'farmhouse_super',subtitleText:'FARMHOUSE LO KURCHUNI GAME CHANGED!',faceExpression:'attack'},
 },
 global_techie:{
  forwardKick:{voiceKey:'global_sp1_metro',subtitleText:'Hyderabad Global City! Flyover incoming!',faceExpression:'attack'},
  downPunch:{voiceKey:'global_sp2_tweet',subtitleText:'Bro, check facts before tweeting!',faceExpression:'smug'},
  downKick:{voiceKey:'global_sp3_startup',subtitleText:'AI, Blockchain, T-Hub Punch!',faceExpression:'attack'},
  ex:{voiceKey:'global_ex_metro',subtitleText:'EX Global Express Flyover!',faceExpression:'attack'},
  taunt:{voiceKey:'global_taunt',subtitleText:'Global standard ante idi!',faceExpression:'smug'},
  super:{voiceKey:'global_super',subtitleText:'WELCOME TO GLOBAL HYDERABAD!',faceExpression:'attack'},
 },
 dhammu_chief:{
  forwardKick:{voiceKey:'dhammu_sp1_challenge',subtitleText:'Dhammu unte raa! Stage meedaki raa!',faceExpression:'attack'},
  downPunch:{voiceKey:'dhammu_sp2_bus',subtitleText:'Express Bus Entry! Side ivvandi!',faceExpression:'attack'},
  downKick:{voiceKey:'dhammu_sp3_roar',subtitleText:'Lekka telustha! Okkokkariki!',faceExpression:'attack'},
  ex:{voiceKey:'dhammu_ex_challenge',subtitleText:'EX Praja Guarantee Charge!',faceExpression:'attack'},
  taunt:{voiceKey:'dhammu_taunt',subtitleText:'Taggede ledu... Guarantee!',faceExpression:'smug'},
  super:{voiceKey:'dhammu_super',subtitleText:'DHAMMU UNTE AAPU! MASS GUARANTEE!',faceExpression:'attack'},
 },
 button_master:{
  forwardKick:{voiceKey:'button_sp1_nokkaanu',subtitleText:'Button nokkaanu... direct account lo padindi!',faceExpression:'smug'},
  downPunch:{voiceKey:'button_sp2_vintunna',subtitleText:'Nenu vintunna... nenu unna!',faceExpression:'smug'},
  downKick:{voiceKey:'button_sp3_yatra',subtitleText:'Yatra start! Aagede ledu!',faceExpression:'attack'},
  ex:{voiceKey:'button_ex_nokkaanu',subtitleText:'EX Double Transfer Drop!',faceExpression:'smug'},
  taunt:{voiceKey:'button_taunt',subtitleText:'11 kadu... 175 level idi!',faceExpression:'smug'},
  super:{voiceKey:'button_super',subtitleText:'DIRECT BENEFIT TRANSFER — BOOM!',faceExpression:'attack'},
 },
 vision_senior:{
  forwardKick:{voiceKey:'vision_sp1_senior',subtitleText:'I am senior most! Naa antha experience ledu!',faceExpression:'smug'},
  downPunch:{voiceKey:'vision_sp2_cycle',subtitleText:'Raa! Kadilosthaara?! Vision 2099!',faceExpression:'attack'},
  downKick:{voiceKey:'vision_sp3_hologram',subtitleText:'AI Power! Data Analytics!',faceExpression:'attack'},
  ex:{voiceKey:'vision_ex_senior',subtitleText:'EX Cyber Cycle Firewall!',faceExpression:'attack'},
  taunt:{voiceKey:'vision_taunt',subtitleText:'Cellphone techi nene! Internet techi nene!',faceExpression:'smug'},
  super:{voiceKey:'vision_super',subtitleText:'CYBERABAD TO AMARAVATI — HYPER VISION!',faceExpression:'attack'},
 },
 peace_apostle:{
  forwardKick:{voiceKey:'paul_sp1_burra',subtitleText:'Buddhi unda? Burra unda? What is this man?!',faceExpression:'shocked'},
  downPunch:{voiceKey:'paul_sp2_peace',subtitleText:'Peace! World Peace! Stop the fight!',faceExpression:'confused'},
  downKick:{voiceKey:'paul_sp3_intlo',subtitleText:'Intlo padukovatam kaadhu... manavatvam undha?!',faceExpression:'attack'},
  ex:{voiceKey:'paul_ex_burra',subtitleText:'EX Chopper Summit Blitz!',faceExpression:'attack'},
  taunt:{voiceKey:'paul_taunt',subtitleText:'Trump kooda naa friend eh!',faceExpression:'smug'},
  super:{voiceKey:'paul_super',subtitleText:'I SOLVED ALL WARS! WORLD PEACE NUKE!',faceExpression:'attack'},
 },
 paalammina_star:{
  forwardKick:{voiceKey:'malla_sp1_milk',subtitleText:'Paalammina, poolammina... chaala famous aina!',faceExpression:'smug'},
  downPunch:{voiceKey:'malla_sp2_sneeze',subtitleText:'Nenu thummithe tuphan!',faceExpression:'shocked'},
  downKick:{voiceKey:'malla_sp3_english',subtitleText:'Very happy students! AI, Machine Learning!',faceExpression:'smug'},
  ex:{voiceKey:'malla_ex_milk',subtitleText:'EX Mega Dairy Tuphan!',faceExpression:'attack'},
  taunt:{voiceKey:'malla_taunt',subtitleText:'Chaala famous aina!',faceExpression:'smug'},
  super:{voiceKey:'malla_super',subtitleText:'NENU THUMMITHE TUPHAN RA! CHAALA FAMOUS!',faceExpression:'attack'},
 },
 blade_bhakth:{
  forwardKick:{voiceKey:'bandla_sp1_thappa',subtitleText:'Aadhi thappa?! Cheppandi! Aadhi thappa?!',faceExpression:'shocked'},
  downPunch:{voiceKey:'bandla_sp2_blade',subtitleText:"Gelavakapothe 7 O'Clock blade tho...!",faceExpression:'attack'},
  downKick:{voiceKey:'bandla_sp3_tears',subtitleText:'Naa daivam! Naa praanaam!',faceExpression:'confused'},
  ex:{voiceKey:'bandla_ex_thappa',subtitleText:'EX Blockbuster Producer Oath!',faceExpression:'attack'},
  taunt:{voiceKey:'bandla_taunt',subtitleText:'Aadhi thappa?!',faceExpression:'smug'},
  super:{voiceKey:'bandla_super',subtitleText:'AADHI THAPPA?! INDUSTRY BLOCKBUSTER!',faceExpression:'attack'},
 },
}
const SUPER_COUNTS:Partial<Record<FighterId,number>>={kill_bill_pandu:13,simham_babai:4,pushpa_raju:5,deadpan_babu:1,tiger_chari:16,power_gabbar:8,mahishmati_rebel:4,megaboss_indra:5,mass_khiladi:7,burning_star_sampoo:3,techie_kishore:9,boondi_sunil:8,boss_director_spoof:4,boss_box_office_titan:5,farmhouse_boss:6,global_techie:5,dhammu_chief:5,button_master:4,vision_senior:5,peace_apostle:6,paalammina_star:5,blade_bhakth:6}
const PUNCH_STARTUPS:Partial<Record<FighterId,number>>={simham_babai:5,mahishmati_rebel:6,megaboss_indra:5,mass_khiladi:3,burning_star_sampoo:5,boss_director_spoof:5,boss_box_office_titan:6,farmhouse_boss:5,button_master:5}
export const deputyTauntVoice:VoiceSpec={voiceKey:'gabbar_taunt_deputy',subtitleText:'Question Chestha! Pithapuram Style!',faceExpression:'smug'}
export const roster=Object.fromEntries(ids.map((id,i)=>{
 const data=cast[i],meta=FIGHTER_META[id],pat=FIGHTER_PATTERNS[id]
 const book={} as Record<MoveId,MoveDefinition>
 const vs=voiceSpecs[id]
 for(const key of Object.keys(moves) as MoveId[]){
 const base=moves[key],index=['forwardKick','downPunch','downKick'].indexOf(key)
 const behavior=key==='sweep'?'sweep':key==='flurry'?'multi':key==='ex'?pat[0]:index>=0?pat[index]:key==='super'?'finale':'strike'
 const count=key==='super'?(SUPER_COUNTS[id]??5):behavior==='pellets'||behavior==='multi'?(id==='boondi_sunil'&&key==='downKick'?4:5):behavior==='catapult'||behavior==='pillars'||behavior==='arcTrap'?3:behavior==='boomerang'&&key==='ex'?2:key==='ex'&&['kill_bill_pandu','deadpan_babu','global_techie','paalammina_star'].includes(id)?3:behavior==='wave'&&key==='ex'&&id==='megaboss_indra'?4:1
 const delivery=PROJECTILE_BEHAVIORS.has(behavior)?'projectile':behavior==='trap'?'trap':key==='grab'?'throw':'strike'
 const title=key==='super'?data.ultimate:key==='ex'?'EX '+data.specials[0]:key==='jumpPunch'?'Jumping Punch':key==='jumpKick'?'Jumping Kick':index>=0?data.specials[index]:(data.normals.find(l=>l.startsWith(({punch:'J',kick:'K',grab:'I',forwardPunch:'→'} as Record<string,string>)[key]))||key).split(':').slice(-1)[0].trim()
 const specialVoice=(key==='forwardKick'||key==='downPunch'||key==='downKick'||key==='ex'||key==='super')?vs[key]:null
 const punchStartup=PUNCH_STARTUPS[id]??4
 book[key]={...base,pushback:count>1?2:key==='punch'&&id==='simham_babai'?27:base.pushback,id:key,behavior,count,title,delivery,voiceCue:title,damage:key==='super'?Math.ceil(260/count):count>1?Math.ceil(95/count):base.damage,
 startup:key==='punch'?punchStartup:key==='kick'&&id==='simham_babai'?9:behavior==='stance'?15:behavior==='heal'?24:base.startup,
 active:behavior==='counter'?18:['dodge','reflect','teleCounter','shield'].includes(behavior)?14:delivery==='strike'&&count>1?count*3:base.active,
 hitboxes:base.hitboxes.map(b=>({...b,w:key==='super'?380:behavior==='charge'?155:b.w})),hasArmor:(key==='forwardPunch'&&id==='simham_babai')||(key==='ex'&&id==='mahishmati_rebel')||(id==='farmhouse_boss'&&key==='forwardKick'),
 isLow:behavior==='sweep'||behavior==='slide'||behavior==='trap'||behavior==='pillars',isOverhead:behavior==='overhead'||base.isOverhead,launchVelocity:behavior==='uppercut'?17:key==='ex'&&id==='simham_babai'?24:base.launchVelocity,comicWord:key==='ex'?'BAM!':key==='downPunch'?'KOTTA!':key==='downKick'?(i%2?'BAM!':'KOTTA!'):base.comicWord,
 isSpecialOrSuper:Boolean(specialVoice),voiceKey:specialVoice?specialVoice.voiceKey:`${id}_${key}`,subtitleText:specialVoice?specialVoice.subtitleText:'',faceExpression:specialVoice?specialVoice.faceExpression:key==='grab'?'smug':'attack'}
 }
 const tauntVoice={...vs.taunt,durationFrames:75}
 return [id,{...data,id,index:i,color:meta.color,speed:meta.speed,chapter:meta.chapter,team:meta.team,skins:meta.skins,hp:health[id],moves:book,tauntVoice}]
})) as Record<FighterId,typeof cast[number]&{id:FighterId;index:number;color:string;speed:number;chapter:1|2|'boss';team:string;skins:string[];hp:number;moves:Record<MoveId,MoveDefinition>;tauntVoice:VoiceSpec&{durationFrames:number}}>
export function profile(f:FighterStateSnapshot,key:MoveId){return f.copied && (key==='forwardKick'||key==='ex')?roster[f.copied.id].moves[f.copied.key]:roster[f.id].moves[key]}
