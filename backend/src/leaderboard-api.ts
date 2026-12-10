import type {IncomingMessage,ServerResponse} from 'node:http'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {deriveDailyChallenge,VALID_FIGHTER_IDS} from './daily.js'
import type {LeaderboardEntry} from './protocol.js'

const postRate = new Map<string, number>()

const scores:LeaderboardEntry[]=[]
const defaultStoreFile=join(tmpdir(),'tfi-fightkaro-leaderboard.json')
let loadedPath:string|null=null
let activeLoadPath:string|null=null
let loadPromise:Promise<void>|null=null
let saveQueue:Promise<void>=Promise.resolve()

function getStorePath():string{
 return process.env.LEADERBOARD_FILE||defaultStoreFile
}

function isValidEntry(value:unknown):value is LeaderboardEntry{
 if(!value||typeof value!=='object')return false
 const entry=value as Record<string,unknown>
 return(
  typeof entry.displayName==='string'&&
  typeof entry.fighterId==='string'&&
  typeof entry.score==='number'&&
  Number.isSafeInteger(entry.score)&&
  entry.score>=0&&
  entry.score<=100000
 )
}

async function ensureLoaded(filePath:string):Promise<void>{
 if(loadedPath===filePath)return
 if(!loadPromise||activeLoadPath!==filePath){
  activeLoadPath=filePath
  loadPromise=(async()=>{
   try{
    const raw=await readFile(filePath,'utf8')
    const parsed:unknown=JSON.parse(raw)
    if(Array.isArray(parsed)){
     const valid=parsed.filter(isValidEntry).map(entry=>({
      displayName:entry.displayName.trim().slice(0,32),
      fighterId:entry.fighterId.slice(0,40),
      score:entry.score
     }))
     valid.sort((a,b)=>b.score-a.score)
     scores.splice(0,scores.length,...valid.slice(0,50))
    }else if(loadedPath!==null){
     scores.length=0
    }
   }catch{
    if(loadedPath!==null)scores.length=0
   }
   loadedPath=filePath
  })()
 }
 await loadPromise
}

function saveScores(filePath:string):Promise<void>{
 const payload=JSON.stringify(scores)
 saveQueue=saveQueue.then(async()=>{
  try{
   await mkdir(dirname(filePath),{recursive:true})
   await writeFile(filePath,payload,'utf8')
  }catch{
   // Keep in-memory leaderboard if persistence fails (e.g. read-only environment).
  }
 })
 return saveQueue
}

export async function api(req:IncomingMessage,res:ServerResponse){
 const url=req.url?.split('?')[0]
 if(url!=='/api/leaderboard'&&url!=='/api/daily')return false
 const json=(code:number,data:unknown)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
 if(url==='/api/daily'){json(200,await deriveDailyChallenge());return true}
 const storePath=getStorePath()
 await ensureLoaded(storePath)
 if(req.method==='GET'){json(200,scores);return true}
 if(req.method!=='POST'){json(405,{error:'Use GET or POST'});return true}
 const clientIp=String(req.headers['x-forwarded-for']??req.socket?.remoteAddress??'local').split(',')[0].trim()
 const now=Date.now()
 if(now-(postRate.get(clientIp)??0)<2000){json(429,{error:'Too many submissions'});return true}
 postRate.set(clientIp,now)
 try{let raw='';for await(const part of req){raw+=part;if(raw.length>2048){json(413,{error:'Entry too large'});return true}}
 const entry=JSON.parse(raw);const cleanName=typeof entry.displayName==='string'?entry.displayName.trim().slice(0,32):'';const cleanFighter=typeof entry.fighterId==='string'?entry.fighterId.trim().slice(0,40):'';if(!cleanName||!VALID_FIGHTER_IDS.has(cleanFighter)||!Number.isSafeInteger(entry.score)||entry.score<0||entry.score>100000){json(400,{error:'Invalid score'});return true}
 const inserted:LeaderboardEntry={displayName:cleanName,fighterId:cleanFighter,score:entry.score}
 scores.push(inserted);scores.sort((a,b)=>b.score-a.score);scores.splice(50)
 const rank=scores.indexOf(inserted)+1
 await saveScores(storePath)
 json(201,{rank})
 }catch{json(400,{error:'Invalid entry'})}return true
}
