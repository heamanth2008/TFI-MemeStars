import {existsSync} from 'node:fs'
import {chromium,defineConfig} from '@playwright/test'

const EDGE_PATHS=[
 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
]

function resolveChannel():string|undefined{
 if(process.env.PLAYWRIGHT_CHANNEL)return process.env.PLAYWRIGHT_CHANNEL
 try{
  if(existsSync(chromium.executablePath()))return undefined
 }catch{}
 if(EDGE_PATHS.some(path=>existsSync(path)))return 'msedge'
 return undefined
}

const port = process.env.E2E_PORT || '4181'
const baseURL = 'http://127.0.0.1:' + port

export default defineConfig({
 testDir:'./e2e',
 timeout:75000,
 workers:1,
 use:{
  baseURL,
  channel:resolveChannel(),
  launchOptions:{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},
 },
 webServer:{
  command:'node backend/dist/signaling-server.js',
  url:baseURL,
  env:{PORT:port},
  reuseExistingServer:false,
 },
})
