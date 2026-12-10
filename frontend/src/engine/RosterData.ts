import cast from './Cast.json'
import {moves} from './FighterState'
import {FIGHTER_META,FIGHTER_PATTERNS,PROJECTILE_BEHAVIORS,type VoiceSpec} from './CharacterBehaviors'
import {health,type FighterId,type FighterStateSnapshot,type MoveDefinition,type MoveId} from './Types'
export const ids=Object.keys(health) as FighterId[]
const voiceSpecs:Record<FighterId,Record<'forwardKick'|'downPunch'|'downKick'|'ex'|'taunt'|'super',VoiceSpec>>={
  ledger_lallu:{
    forwardKick:{voiceKey:'lallu_sp1_case',subtitleText:'Courier case from the capital! Catch!',faceExpression:'attack'},
    downPunch:{voiceKey:'lallu_sp2_hit_me',subtitleText:'WHY DID YOU HIT ME?!',faceExpression:'shocked'},
    downKick:{voiceKey:'lallu_sp3_stew',subtitleText:'Spicy stew spill incoming!',faceExpression:'smug'},
    ex:{voiceKey:'lallu_ex_case',subtitleText:'Triple Case Express! Wrap up!',faceExpression:'attack'},
    taunt:{voiceKey:'lallu_taunt',subtitleText:'Watch this! I am a hero too!',faceExpression:'smug'},
    super:{voiceKey:'lallu_super',subtitleText:'WHO DARES OPPOSE ME?! WRAP UP!',faceExpression:'attack'},
  },
  granite_gopal:{
    forwardKick:{voiceKey:'gopal_sp1_sumo',subtitleText:'Sumo charge incoming! Move aside!',faceExpression:'attack'},
    downPunch:{voiceKey:'gopal_sp2_dont_trouble',subtitleText:"Don't trouble trouble! I'm the truth!",faceExpression:'smug'},
    downKick:{voiceKey:'gopal_sp3_slam',subtitleText:'Thunder ground slam!',faceExpression:'attack'},
    ex:{voiceKey:'gopal_ex_sumo',subtitleText:'Full Sumo charge! Life lesson!',faceExpression:'attack'},
    taunt:{voiceKey:'gopal_taunt',subtitleText:'Flute plays... LION STANDS TALL!',faceExpression:'smug'},
    super:{voiceKey:'gopal_super',subtitleText:'UNBROKEN LION DANCE!',faceExpression:'attack'},
  },
  orchard_outrider:{
    forwardKick:{voiceKey:'outrider_sp1_axe',subtitleText:'Axe boomerang \u2014 UNYIELDING!',faceExpression:'attack'},
    downPunch:{voiceKey:'outrider_sp2_fire',subtitleText:'Thought I was a flower? FLAME ON!',faceExpression:'attack'},
    downKick:{voiceKey:'outrider_sp3_slide',subtitleText:'Hey kid, this is my slide!',faceExpression:'smug'},
    ex:{voiceKey:'outrider_ex_axe',subtitleText:'Twin axes! UNYIELDING!',faceExpression:'attack'},
    taunt:{voiceKey:'outrider_taunt',subtitleText:'Thought I was a flower? FLAME ON!',faceExpression:'smug'},
    super:{voiceKey:'outrider_super',subtitleText:'UNYIELDING: SYNDICATE SMASH!',faceExpression:'attack'},
  },
  quiet_quartermaster:{
    forwardKick:{voiceKey:'quartermaster_sp1_coin',subtitleText:'Coin flip shot \u2014 Mind Block!',faceExpression:'neutral'},
    downPunch:{voiceKey:'quartermaster_sp2_sidestep',subtitleText:'Bullet time sidestep. Too slow.',faceExpression:'smug'},
    downKick:{voiceKey:'quartermaster_sp3_tackle',subtitleText:'Low sweep \u2014 zero blink!',faceExpression:'neutral'},
    ex:{voiceKey:'quartermaster_ex_coin',subtitleText:'Triple ricochet! Mind Block!',faceExpression:'attack'},
    taunt:{voiceKey:'quartermaster_taunt',subtitleText:'Once committed... I only listen to myself.',faceExpression:'smug'},
    super:{voiceKey:'quartermaster_super',subtitleText:'Thought you needed a gun... BULLET DODGE THIS!',faceExpression:'attack'},
  },
  tiffin_tempest:{
    forwardKick:{voiceKey:'tempest_sp1_ladle',subtitleText:'Temple ladle uppercut!',faceExpression:'attack'},
    downPunch:{voiceKey:'tempest_sp2_rage',subtitleText:'You are pushing it! BEGIN!',faceExpression:'attack'},
    downKick:{voiceKey:'tempest_sp3_rice',subtitleText:'Hot rice offering incoming!',faceExpression:'confused'},
    ex:{voiceKey:'tempest_ex_ladle',subtitleText:'Mantra + Pounce combo!',faceExpression:'attack'},
    taunt:{voiceKey:'tempest_taunt',subtitleText:'Oh no! This fight, this chaos!',faceExpression:'confused'},
    super:{voiceKey:'tempest_super',subtitleText:'TEMPEST RAGE: DANCE OF FURY!',faceExpression:'attack'},
  },
  meter_maharaja:{
    forwardKick:{voiceKey:'maharaja_sp1_antakshari',subtitleText:'SARIGAMA! Mic blast!',faceExpression:'attack'},
    downPunch:{voiceKey:'maharaja_sp2_tell_you',subtitleText:'Tell you, brother!',faceExpression:'smug'},
    downKick:{voiceKey:'maharaja_sp3_tornado',subtitleText:'Red towel tornado spin!',faceExpression:'attack'},
    ex:{voiceKey:'maharaja_ex_antakshari',subtitleText:'Full orchestra wave!',faceExpression:'attack'},
    taunt:{voiceKey:'maharaja_taunt',subtitleText:'Got a little spice... but that has kick!',faceExpression:'smug'},
    super:{voiceKey:'maharaja_super',subtitleText:'MAHARAJA ANTAKSHARI FINALE!',faceExpression:'attack'},
  },
  rivet_rani:{
    forwardKick:{voiceKey:'rani_sp1_chariot',subtitleText:'Golden Chariot! Hail the Kingdom!',faceExpression:'attack'},
    downPunch:{voiceKey:'rani_sp2_catapult',subtitleText:'Coconut catapult launch!',faceExpression:'attack'},
    downKick:{voiceKey:'rani_sp3_shieldwall',subtitleText:'Royal Shield-Wall spin!',faceExpression:'attack'},
    ex:{voiceKey:'rani_ex_chariot',subtitleText:'Armored Charge \u2014 Hi Darling!',faceExpression:'attack'},
    taunt:{voiceKey:'rani_taunt',subtitleText:'HAIL THE KINGDOM! Hi Darling!',faceExpression:'smug'},
    super:{voiceKey:'rani_super',subtitleText:'BETRAYAL? NO \u2014 KINGDOM SMASH!',faceExpression:'attack'},
  },
  monsoon_marshal:{
    forwardKick:{voiceKey:'marshal_sp1_veena',subtitleText:'Veena Step sonic slide!',faceExpression:'smug'},
    downPunch:{voiceKey:'marshal_sp2_sandstorm',subtitleText:'Desert sandstorm spin!',faceExpression:'attack'},
    downKick:{voiceKey:'marshal_sp3_heeldrop',subtitleText:'Graceful heel-drop!',faceExpression:'attack'},
    ex:{voiceKey:'marshal_ex_veena',subtitleText:'4-Hit Royal Veena Step!',faceExpression:'attack'},
    taunt:{voiceKey:'marshal_taunt',subtitleText:'Call me weak... I will show you PEAK!',faceExpression:'smug'},
    super:{voiceKey:'marshal_super',subtitleText:'Marshal is Back! VEENA STEP EARTHQUAKE!',faceExpression:'attack'},
  },
  carnival_comet:{
    forwardKick:{voiceKey:'comet_sp1_scooter',subtitleText:'Scooter wheelie crash!',faceExpression:'attack'},
    downPunch:{voiceKey:'comet_sp2_whistle',subtitleText:'Whistle dizzy wave \u2014 hype stolen!',faceExpression:'smug'},
    downKick:{voiceKey:'comet_sp3_kick',subtitleText:'Multi-kick combo!',faceExpression:'attack'},
    ex:{voiceKey:'comet_ex_scooter',subtitleText:'Confetti scooter blast! Full Kick!',faceExpression:'attack'},
    taunt:{voiceKey:'comet_taunt',subtitleText:'I NEED A KICK! KICK!',faceExpression:'smug'},
    super:{voiceKey:'comet_super',subtitleText:'FULL KICK: CARNIVAL!',faceExpression:'attack'},
  },
  lantern_lad:{
    forwardKick:{voiceKey:'lad_sp1_banana',subtitleText:'Banana Boomerang!',faceExpression:'attack'},
    downPunch:{voiceKey:'lad_sp2_heart',subtitleText:'Spare heart transplant!',faceExpression:'confused'},
    downKick:{voiceKey:'lad_sp3_somersault',subtitleText:'Physics denied! Zero-G spin!',faceExpression:'attack'},
    ex:{voiceKey:'lad_ex_banana',subtitleText:'Hyper Banana Blade! Newton shocked!',faceExpression:'attack'},
    taunt:{voiceKey:'lad_taunt',subtitleText:'WHY YOU PEOPLE?!',faceExpression:'confused'},
    super:{voiceKey:'lad_super',subtitleText:'WHY YOU PEOPLE?! BANANA NUCLEAR SLASH!',faceExpression:'attack'},
  },
  deadline_dev:{
    forwardKick:{voiceKey:'dev_sp1_biryani',subtitleText:'Biryani bowl toss! Kitchen fail!',faceExpression:'confused'},
    downPunch:{voiceKey:'dev_sp2_lag',subtitleText:'Call lag! Reconnecting...',faceExpression:'shocked'},
    downKick:{voiceKey:'dev_sp3_chair',subtitleText:'Office-chair panic dash!',faceExpression:'attack'},
    ex:{voiceKey:'dev_ex_biryani',subtitleText:'Extra spicy biryani cloud!',faceExpression:'confused'},
    taunt:{voiceKey:'dev_taunt',subtitleText:'Excuse me! This is not corporate culture!',faceExpression:'smug'},
    super:{voiceKey:'dev_super',subtitleText:'DEADLINE PANIC! SENT TO HR!',faceExpression:'shocked'},
  },
  pocket_pavan:{
    forwardKick:{voiceKey:'pavan_sp1_snack',subtitleText:'Spicy snack machine-gun! Catch!',faceExpression:'attack'},
    downPunch:{voiceKey:'pavan_sp2_dunno',subtitleText:'Didn\u0027t get it \u2014 accidental counter!',faceExpression:'confused'},
    downKick:{voiceKey:'pavan_sp3_stumble',subtitleText:'Slip stumble rush!',faceExpression:'shocked'},
    ex:{voiceKey:'pavan_ex_snack',subtitleText:'Extra spicy snack barrage!',faceExpression:'attack'},
    taunt:{voiceKey:'pavan_taunt',subtitleText:'Didn\u0027t get it sir... Say again!',faceExpression:'confused'},
    super:{voiceKey:'pavan_super',subtitleText:'SNACK STORM: RUBBER-FACE CHAOS!',faceExpression:'shocked'},
  },
  retake_raja:{
    forwardKick:{voiceKey:'raja_sp1_camera',subtitleText:'Roll camera! Spoof take one!',faceExpression:'smug'},
    downPunch:{voiceKey:'raja_sp2_parody',subtitleText:'Prop megaphone blast! Cut!',faceExpression:'attack'},
    downKick:{voiceKey:'raja_sp3_slate',subtitleText:'Budget jump-cut teleport!',faceExpression:'smug'},
    ex:{voiceKey:'raja_ex_camera',subtitleText:'EX Director Cut \u2014 double parody!',faceExpression:'attack'},
    taunt:{voiceKey:'raja_taunt',subtitleText:'Action! Not a remake, a remix!',faceExpression:'smug'},
    super:{voiceKey:'raja_super',subtitleText:'FINAL CUT CLIMAX! WRAP UP!',faceExpression:'attack'},
  },
  ticket_titan:{
    forwardKick:{voiceKey:'titan_sp1_reel',subtitleText:'1000-Crore Golden Reel Charge!',faceExpression:'attack'},
    downPunch:{voiceKey:'titan_sp2_flash',subtitleText:'Flash storm! All-time record!',faceExpression:'attack'},
    downKick:{voiceKey:'titan_sp3_collection',subtitleText:'Collection pillars!',faceExpression:'attack'},
    ex:{voiceKey:'titan_ex_reel',subtitleText:'Armored Producer Juggernaut!',faceExpression:'attack'},
    taunt:{voiceKey:'titan_taunt',subtitleText:'First Day First Show Record Breaking!',faceExpression:'smug'},
    super:{voiceKey:'titan_super',subtitleText:'1000-CRORE INDUSTRY HIT FINALE!',faceExpression:'attack'},
  },
  dryland_dada:{
    forwardKick:{voiceKey:'dada_sp1_chill',subtitleText:'Whatever they think... farmhouse chill!',faceExpression:'smug'},
    downPunch:{voiceKey:'dada_sp2_slang',subtitleText:'What are you saying?! Masterstroke!',faceExpression:'attack'},
    downKick:{voiceKey:'dada_sp3_convoy',subtitleText:'Leader of the land! Side please!',faceExpression:'attack'},
    ex:{voiceKey:'dada_ex_chill',subtitleText:'EX Pink Convoy Masterstroke!',faceExpression:'attack'},
    taunt:{voiceKey:'dada_taunt',subtitleText:'Watch it! Numbers are correct!',faceExpression:'smug'},
    super:{voiceKey:'dada_super',subtitleText:'FARMHOUSE MASTERPLAN!',faceExpression:'attack'},
  },
  cloud_clerk:{
    forwardKick:{voiceKey:'clerk_sp1_metro',subtitleText:'Global City! Flyover incoming!',faceExpression:'attack'},
    downPunch:{voiceKey:'clerk_sp2_tweet',subtitleText:'Check facts before posting!',faceExpression:'smug'},
    downKick:{voiceKey:'clerk_sp3_startup',subtitleText:'AI, Blockchain, Hub Punch!',faceExpression:'attack'},
    ex:{voiceKey:'clerk_ex_metro',subtitleText:'EX Global Express Flyover!',faceExpression:'attack'},
    taunt:{voiceKey:'clerk_taunt',subtitleText:'Global standard is THIS!',faceExpression:'smug'},
    super:{voiceKey:'clerk_super',subtitleText:'WELCOME TO GLOBAL CITY!',faceExpression:'attack'},
  },
  drumbeat_dara:{
    forwardKick:{voiceKey:'dara_sp1_challenge',subtitleText:'Drumbeat calls! Stage awaits!',faceExpression:'attack'},
    downPunch:{voiceKey:'dara_sp2_bus',subtitleText:'Express Bus Entry! Move aside!',faceExpression:'attack'},
    downKick:{voiceKey:'dara_sp3_roar',subtitleText:'Numbers known! For everyone!',faceExpression:'attack'},
    ex:{voiceKey:'dara_ex_challenge',subtitleText:'EX Guarantee Charge!',faceExpression:'attack'},
    taunt:{voiceKey:'dara_taunt',subtitleText:'No compromise... Guarantee!',faceExpression:'smug'},
    super:{voiceKey:'dara_super',subtitleText:'DRUMBEAT CALLS! MASS GUARANTEE!',faceExpression:'attack'},
  },
  switchboard_shashi:{
    forwardKick:{voiceKey:'shashi_sp1_button',subtitleText:'Button pressed... direct deposit!',faceExpression:'smug'},
    downPunch:{voiceKey:'shashi_sp2_listen',subtitleText:'I listen... I exist!',faceExpression:'smug'},
    downKick:{voiceKey:'shashi_sp3_yatra',subtitleText:'Journey starts! No stopping!',faceExpression:'attack'},
    ex:{voiceKey:'shashi_ex_button',subtitleText:'EX Double Transfer Drop!',faceExpression:'smug'},
    taunt:{voiceKey:'shashi_taunt',subtitleText:'Not 11... 175 LEVEL!',faceExpression:'smug'},
    super:{voiceKey:'shashi_super',subtitleText:'DIRECT BENEFIT TRANSFER \u2014 BOOM!',faceExpression:'attack'},
  },
  prism_planner:{
    forwardKick:{voiceKey:'planner_sp1_senior',subtitleText:'I am senior most! Experience unmatched!',faceExpression:'smug'},
    downPunch:{voiceKey:'planner_sp2_cycle',subtitleText:'Hey! Falling behind?! Vision forever!',faceExpression:'attack'},
    downKick:{voiceKey:'planner_sp3_laser',subtitleText:'AI Power! Data Analytics!',faceExpression:'attack'},
    ex:{voiceKey:'planner_ex_senior',subtitleText:'EX Cyber Cycle Firewall!',faceExpression:'attack'},
    taunt:{voiceKey:'planner_taunt',subtitleText:'Phone by me! Internet by me!',faceExpression:'smug'},
    super:{voiceKey:'planner_super',subtitleText:'CYBER TO CAPITAL \u2014 HYPER VISION!',faceExpression:'attack'},
  },
  garden_mediator:{
    forwardKick:{voiceKey:'mediator_sp1_poke',subtitleText:'Got brains? Got sense? What is this?!',faceExpression:'shocked'},
    downPunch:{voiceKey:'mediator_sp2_peace',subtitleText:'Peace! World Peace! Stop the fight!',faceExpression:'confused'},
    downKick:{voiceKey:'mediator_sp3_spin',subtitleText:'Not just sitting inside... humanity exists?!',faceExpression:'attack'},
    ex:{voiceKey:'mediator_ex_poke',subtitleText:'EX Chopper Summit Blitz!',faceExpression:'attack'},
    taunt:{voiceKey:'mediator_taunt',subtitleText:'Even the leaders know me!',faceExpression:'smug'},
    super:{voiceKey:'mediator_super',subtitleText:'I SOLVED ALL WARS! WORLD PEACE DUNK!',faceExpression:'attack'},
  },
  bridge_builder_bala:{
    forwardKick:{voiceKey:'bala_sp1_splash',subtitleText:'Bridge, pool... quite famous!',faceExpression:'smug'},
    downPunch:{voiceKey:'bala_sp2_sneeze',subtitleText:'I sneeze, typhoon comes!',faceExpression:'shocked'},
    downKick:{voiceKey:'bala_sp3_buzz',subtitleText:'Very happy students! AI, Machine Learning!',faceExpression:'smug'},
    ex:{voiceKey:'bala_ex_splash',subtitleText:'EX Mega Typhoon!',faceExpression:'attack'},
    taunt:{voiceKey:'bala_taunt',subtitleText:'Quite famous, isn\u0027t it!',faceExpression:'smug'},
    super:{voiceKey:'bala_super',subtitleText:'I SNEEZE TYPHOON! QUITE FAMOUS!',faceExpression:'attack'},
  },
  chrome_courier:{
    forwardKick:{voiceKey:'courier_sp1_counter',subtitleText:'Wrong again?! Tell me! Wrong again?!',faceExpression:'shocked'},
    downPunch:{voiceKey:'courier_sp2_baton',subtitleText:'If you win, 7 O\u0027Clock baton...!',faceExpression:'attack'},
    downKick:{voiceKey:'courier_sp3_tears',subtitleText:'My god! My life!',faceExpression:'confused'},
    ex:{voiceKey:'courier_ex_counter',subtitleText:'EX Blockbuster Oath!',faceExpression:'attack'},
    taunt:{voiceKey:'courier_taunt',subtitleText:'Wrong again?!',faceExpression:'smug'},
    super:{voiceKey:'courier_super',subtitleText:'WRONG AGAIN?! INDUSTRY BLOCKBUSTER!',faceExpression:'attack'},
  },
}
const SUPER_COUNTS:Partial<Record<FighterId,number>>={ledger_lallu:13,granite_gopal:4,orchard_outrider:5,quiet_quartermaster:1,tiffin_tempest:16,meter_maharaja:8,rivet_rani:4,monsoon_marshal:5,carnival_comet:7,lantern_lad:3,deadline_dev:9,pocket_pavan:8,retake_raja:4,ticket_titan:5,dryland_dada:6,cloud_clerk:5,drumbeat_dara:5,switchboard_shashi:4,prism_planner:5,garden_mediator:6,bridge_builder_bala:5,chrome_courier:6}
const PUNCH_STARTUPS:Partial<Record<FighterId,number>>={granite_gopal:5,rivet_rani:6,monsoon_marshal:5,carnival_comet:3,lantern_lad:5,retake_raja:5,ticket_titan:6,dryland_dada:5,switchboard_shashi:5}
export const deputyTauntVoice:VoiceSpec={voiceKey:'maharaja_taunt_deputy',subtitleText:'Question asked! Capital Style!',faceExpression:'smug'}
export const roster=Object.fromEntries(ids.map((id,i)=>{
  const data=cast[i],meta=FIGHTER_META[id],pat=FIGHTER_PATTERNS[id]
  const book={} as Record<MoveId,MoveDefinition>
  const vs=voiceSpecs[id]
  for(const key of Object.keys(moves) as MoveId[]){
  const base=moves[key],index=['forwardKick','downPunch','downKick'].indexOf(key)
  const behavior=key==='sweep'?'sweep':key==='flurry'?'multi':key==='ex'?pat[0]:index>=0?pat[index]:key==='super'?'finale':'strike'
  const count=key==='super'?(SUPER_COUNTS[id]??5):behavior==='pellets'||behavior==='multi'?(id==='pocket_pavan'&&key==='downKick'?4:5):behavior==='catapult'||behavior==='pillars'||behavior==='arcTrap'?3:behavior==='boomerang'&&key==='ex'?2:key==='ex'&&['ledger_lallu','quiet_quartermaster','cloud_clerk','bridge_builder_bala'].includes(id)?3:behavior==='wave'&&key==='ex'&&id==='monsoon_marshal'?4:1
  const delivery=PROJECTILE_BEHAVIORS.has(behavior)?'projectile':behavior==='trap'?'trap':key==='grab'?'throw':'strike'
  const title=key==='super'?data.ultimate:key==='ex'?'EX '+data.specials[0]:key==='jumpPunch'?'Jumping Punch':key==='jumpKick'?'Jumping Kick':index>=0?data.specials[index]:(data.normals.find(l=>l.startsWith(({punch:'J',kick:'K',grab:'I',forwardPunch:'\u2192'} as Record<string,string>)[key]))||key).split(':').slice(-1)[0].trim()
  const specialVoice=(key==='forwardKick'||key==='downPunch'||key==='downKick'||key==='ex'||key==='super')?vs[key]:null
  const punchStartup=PUNCH_STARTUPS[id]??4
  book[key]={...base,pushback:count>1?2:key==='punch'&&id==='granite_gopal'?27:base.pushback,id:key,behavior,count,title,delivery,voiceCue:title,damage:key==='super'?Math.ceil(260/count):count>1?Math.ceil(95/count):base.damage,
  startup:key==='punch'?punchStartup:key==='kick'&&id==='granite_gopal'?9:behavior==='stance'?15:behavior==='heal'?24:base.startup,
  active:behavior==='counter'?18:['dodge','reflect','teleCounter','shield'].includes(behavior)?14:delivery==='strike'&&count>1?count*3:base.active,
  hitboxes:base.hitboxes.map(b=>({...b,w:key==='super'?380:behavior==='charge'?155:b.w})),hasArmor:(key==='forwardPunch'&&id==='granite_gopal')||(key==='ex'&&id==='rivet_rani')||(id==='dryland_dada'&&key==='forwardKick'),
  isLow:behavior==='sweep'||behavior==='slide'||behavior==='trap'||behavior==='pillars',isOverhead:behavior==='overhead'||base.isOverhead,launchVelocity:behavior==='uppercut'?17:key==='ex'&&id==='granite_gopal'?24:base.launchVelocity,comicWord:key==='ex'?'BAM!':key==='downPunch'?'KOTTA!':key==='downKick'?(i%2?'BAM!':'KOTTA!'):base.comicWord,
  isSpecialOrSuper:Boolean(specialVoice),voiceKey:specialVoice?specialVoice.voiceKey:`${id}_${key}`,subtitleText:specialVoice?specialVoice.subtitleText:'',faceExpression:specialVoice?specialVoice.faceExpression:key==='grab'?'smug':'attack'}
  }
  const tauntVoice={...vs.taunt,durationFrames:75}
  return [id,{...data,id,index:i,color:meta.color,speed:meta.speed,chapter:meta.chapter,team:meta.team,skins:meta.skins,hp:health[id],moves:book,tauntVoice}]
})) as Record<FighterId,typeof cast[number]&{id:FighterId;index:number;color:string;speed:number;chapter:1|2|'boss';team:string;skins:string[];hp:number;moves:Record<MoveId,MoveDefinition>;tauntVoice:VoiceSpec&{durationFrames:number}}>
export function profile(f:FighterStateSnapshot,key:MoveId){return f.copied && (key==='forwardKick'||key==='ex')?roster[f.copied.id].moves[f.copied.key]:roster[f.id].moves[key]}