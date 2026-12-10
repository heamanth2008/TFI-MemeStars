import {test,expect,type Page} from '@playwright/test'
import {readFile} from 'node:fs/promises'
function errors(page:Page){const seen:string[]=[];page.on('pageerror',e=>seen.push(e.message));page.on('console',m=>{if(m.type()==='error')seen.push(m.text())});return seen}
async function enter(page:Page,action:RegExp){await page.goto('/');await expect(page.locator('.lobby-stage-canvas')).toBeVisible();await page.getByRole('button',{name:action,exact:true}).click();await expect(page.locator('.canvas-host canvas')).toBeVisible();await expect(page.locator('.veil')).toHaveCount(0)}
async function hold(page:Page,key:string,ms:number){await page.keyboard.down(key);await page.waitForTimeout(ms);await page.keyboard.up(key)}
for(const [width,height] of [[1280,720],[844,390]]){
 test('Live Lobby, Quick Fight and Dojo at '+width+'×'+height,async({page})=>{
  const err=errors(page);await page.setViewportSize({width,height})
  await page.goto('/')
  await expect(page.locator('.lobby-stage-canvas')).toBeVisible()
  await expect(page.getByText('SELECT YOUR MEMESTAR')).toBeVisible()
  await expect(page.getByText('CHAPTER 1 • TFI CINEMA STARS')).toBeVisible()
  await expect(page.getByText('CHAPTER 2 • TELANGANA & AP NETAS')).toBeVisible()
  await page.getByRole('button',{name:/Pawan Kalyan/i}).click()
  const lookBtn=page.locator('.nameplate.p1 .new-look-pill')
  await lookBtn.click();await lookBtn.click();await lookBtn.click()
  await expect(lookBtn).toContainText(/DEPUTY POWER/i)
  await page.getByRole('button',{name:'AP ASSEMBLY'}).click()
  await page.getByRole('button',{name:/Brahmanandam/i}).click()
  await page.getByRole('button',{name:'FIGHT!',exact:true}).click()
  await expect(page.locator('.canvas-host canvas')).toBeVisible();await expect(page.locator('.veil')).toHaveCount(0)
  await hold(page,'d',450);await hold(page,'j',90);await hold(page,'k',130);await hold(page,'t',120);await page.getByRole('button',{name:'Pause',exact:true}).click()
  await expect(page.getByText('Intermission')).toBeVisible();await page.getByRole('button',{name:'Resume match'}).click()
  await enter(page,/^TRAINING$/)
  await page.getByRole('button',{name:/Hitboxes off/}).click();await expect(page.getByRole('button',{name:/Hitboxes on/})).toHaveAttribute('aria-pressed','true')
  await hold(page,'d',600);await hold(page,'l',90)
  await expect(page.locator('.ticker')).toContainText(/FRUSTRATION/i)
  if(width===844){await expect(page.locator('.pad')).toBeVisible();await page.getByRole('button',{name:'Adjust HUD'}).click();await expect(page.locator('.adjuster')).toBeVisible()}
  const dl=page.waitForEvent('download');await page.getByRole('button',{name:'Export practice GIF'}).click();const file=await dl;expect(file.suggestedFilename()).toMatch(/\.gif$/);const data=await readFile((await file.path())!);expect(data.subarray(0,3).toString()).toBe('GIF');expect(data.readUInt16LE(6)).toBe(640);expect(data.readUInt16LE(8)).toBe(360);expect(err).toEqual([])
 })
}
test('room link connects two peers and a spectator, shows damage and disconnect',async({browser,page})=>{
 const err=errors(page);await page.goto('/');await page.getByRole('button',{name:'PLAY WITH A FRIEND',exact:true}).click();await page.getByRole('button',{name:'Create room'}).click()
 const link=page.getByLabel('Invite link');await expect(link).toBeVisible();const url=await link.inputValue(),guest=await browser.newPage(),watch=await browser.newPage()
 const guestErrors=errors(guest);await guest.goto(url);await guest.getByLabel('Room fighter').selectOption('granite_gopal');await guest.getByRole('button',{name:'Join room'}).click()
 await expect(page.locator('.canvas-host canvas')).toBeVisible();await expect(guest.locator('.canvas-host canvas')).toBeVisible()
 await watch.goto(url);await watch.getByRole('button',{name:'Spectate'}).click();await expect(watch.locator('.canvas-host canvas')).toBeVisible({timeout:20000})
 await page.bringToFront();await hold(page,'d',1400)
 for(let i=0;i<6;i++){await hold(page,'j',120);await page.waitForTimeout(250)}
 await expect(page.locator('.side1 small')).not.toContainText('1200 HP');await expect(watch.locator('.side1 small')).not.toContainText('1200 HP');await expect(guest.locator('.side1 small')).not.toContainText('1200 HP')
 await guest.close();await expect(page.getByRole('heading',{name:'Opponent disconnected'})).toBeVisible();await watch.close();expect(err).toEqual([]);expect(guestErrors).toEqual([])
})
test('Chapter 2 Netas fight, Meme Studio, and new political arenas run with zero console/404 errors',async({page})=>{
 const err=errors(page);const badResponses:string[]=[]
 page.on('response',res=>{if(res.status()>=400)badResponses.push(`${res.status()} ${res.url()}`)})
 await page.goto('/')
 await expect(page).toHaveTitle(/TFI MemeStars/i)
 await page.getByRole('button',{name:'MEME STUDIO',exact:true}).click()
 const dialog=page.getByRole('dialog',{name:'Meme Studio'})
 await expect(dialog).toBeVisible()
 await dialog.getByLabel('Studio fighter').selectOption('dryland_dada')
 await expect(dialog.locator('.face-slot')).toHaveCount(6)
 await dialog.getByRole('tab',{name:/Special Move Meme Voices/i}).click()
 await expect(dialog.locator('.voice-row')).toHaveCount(6)
 await dialog.locator('.voice-row button',{hasText:'Test Play'}).first().click()
 await dialog.getByRole('button',{name:'Close'}).click()
 await page.getByRole('button',{name:/KCR - Farmhouse Boss/i}).click()
 await page.getByRole('tab',{name:/CPU FIGHT AGAINST/i}).click()
 await page.getByRole('button',{name:/Revanth Reddy - Dhammu Chief/i}).click()
 await page.getByRole('button',{name:'AMARAVATI CYBER'}).click()
 await page.getByRole('button',{name:'FIGHT!',exact:true}).click()
 await expect(page.locator('.canvas-host canvas')).toBeVisible();await expect(page.locator('.veil')).toHaveCount(0)
 await hold(page,'d',150);await page.keyboard.down('d');await page.keyboard.down('k');await page.waitForTimeout(90);await page.keyboard.up('k');await page.keyboard.up('d')
 await page.waitForTimeout(250)
 await hold(page,'t',90)
 expect(badResponses).toEqual([])
 expect(err).toEqual([])
})
