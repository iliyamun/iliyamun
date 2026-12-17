import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'

const browser = await chromium.launch({executablePath: process.env.PROFILE_CHROME || '/usr/bin/google-chrome'})
try {
  const page = await browser.newPage({viewport:{width:940,height:900},deviceScaleFactor:2})
  await page.goto('https://iliyamun.github.io/live.html')
  await page.waitForFunction(() => document.querySelector('#state').textContent !== 'Connecting…')
  if (await page.locator('#state').innerText() === 'Unavailable') throw Error('Discord unavailable')
  if (await page.locator('#graph button').count() < 360) throw Error('Incomplete calendar')
  await page.evaluate(async () => {
    await Promise.all(['avatar','cover'].map(id => document.getElementById(id).decode()))
    document.querySelector('#day').textContent = 'Open the live profile to explore individual days.'
  })
  await page.addStyleTag({content:`
    body{margin:0;padding:0;width:800px}
    #cols>section{min-width:0}
    #track{min-width:0}
    #listen{font-size:14px}
    #cols+section{border-bottom:1px solid #30363d}
  `})
  await mkdir('widgets',{recursive:true})
  for (const theme of ['dark','light']) {
    if(theme==='light')await page.addStyleTag({content:`
      body{background:#fff;color:#1f2328}
      section,#cols+section{border-color:#d1d9e0}
      small{color:#59636e}a{color:#0969da}
      #graph{filter:invert(1) grayscale(1)}
    `})
    for(const [name,selector] of Object.entries({discord:'#cols>section:first-child',spotify:'#cols>section:last-child',calendar:'#cols+section'})){
      await page.locator(selector).screenshot({path:'widgets/'+name+'-'+theme+'.png'})
    }
  }
} finally { await browser.close() }

