import type {GameEvent,MatchSnapshot} from '../engine/Types'
export class Ticker{
  headline='Ticket prices hiked for this match • No refunds for Utter Flop fighters'
  private last=['',''];private repeats=[0,0];private hits=[0,0]
  update(s:MatchSnapshot,events:readonly GameEvent[]){for(const e of events){const f=s.fighters[e.actor],v=1-e.actor
  if(e.type==='hit'){this.hits[v]++;if(s.fighters[v].id==='ledger_lallu'&&this.hits[v]%3===0)this.headline='ALERT · Why Did You Hit Me? asks Lallu for the fourth time today';if(s.fighters[v].combo===5)this.headline='Super Hit Combo!';if(s.fighters[v].combo===10)this.headline='INDUSTRY HIT! Records Baddhalu!'}
  if(e.type==='start'){this.repeats[e.actor]=this.last[e.actor]===e.move?this.repeats[e.actor]+1:1;this.last[e.actor]=e.move??'';if(this.repeats[e.actor]===4)this.headline='FAN WATCH · Repeated button-mashing detected! Idhe naa strategy?';if(f.id==='lantern_lad'&&e.move==='forwardKick')this.headline="SCIENCE NEWS · Lantern Lad's banana just defeated 3 laws of Newton"}
  if(e.type==='super')this.headline=f.id==='granite_gopal'?'TRAFFIC UPDATE · 6 Sumo wrestlers spotted flying over RTC X Roads':e.cue
  if(e.type==='twist')this.headline='INTERVAL BANG RA IDI! Twist Expect Chesara?!'
  if(e.type==='round')this.headline='Censor Board Cut! Result Out!'}}}