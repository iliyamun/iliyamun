import fs from 'node:fs'
const read=name=>fs.readFileSync(name,'utf8')
const counts=JSON.parse(read('counts.js').split('=')[1].split(';')[0])
const days=Object.entries(counts)
const total=Object.values(counts).reduce((a,b)=>a+b,0)
const data=await fetch('https://api.lanyard.rest/v1/users/765228614257475625',{signal:AbortSignal.timeout(12000)}).then(r=>r.json()).then(r=>r.data).catch(()=>null)
if(!data)throw Error('Presence unavailable; preserving previous image')
const song=data?.listening_to_spotify && data.spotify
const clean=(s,n)=>Array.from(s).slice(0,n).join('').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+(Array.from(s).length>n?'…':'')
const date=s=>new Date(s).toLocaleDateString('en-US',{month:'short',year:'numeric',timeZone:'UTC'})
const cells=days.map(([day,n],i)=>'<rect x="'+(32+16*Math.floor(i/7))+'" y="'+(283+16*(i%7))+'" width="13" height="13" rx="2" fill="'+(n>=15?'#fff':n>=7?'#ccc':n>=3?'#999':n?'#666':'#262626')+'"/>').join('')
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="910" height="198" viewBox="0 0 910 198"><rect width="910" height="198" fill="#090909" rx="12"/><g transform="translate(0 -223)" font-family="Arial,sans-serif" fill="white"><text x="32" y="259" font-size="21">${total.toLocaleString('en-US')} contributions</text><text x="878" y="259" text-anchor="end" fill="#bbb" font-size="16">${date(days[0][0])} – ${date(days.at(-1)[0])}</text>${cells}</g></svg>`
fs.writeFileSync('profile.svg',svg)
const track=song?clean(song.song,36)+' — '+clean(song.artist,25):data?'No track shared':'Playback unavailable'
fs.writeFileSync('spotify.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="780" height="48"><rect width="780" height="48" rx="8" fill="#13171b"/><circle cx="22" cy="24" r="6" fill="#1ed760"/><text x="42" y="30" font-family="Arial,sans-serif" font-size="18" fill="white">${track}</text></svg>`)
