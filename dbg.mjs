import { firefox } from 'playwright'
const B='https://campus-freelance-hub-sandy.vercel.app'
const browser=await firefox.launch({headless:true})
const p=await browser.newPage({viewport:{width:390,height:844}})
await p.goto(B+'/login')
console.log('LOGIN BUTTONS:', await p.getByRole('button').evaluateAll(els=>els.map(e=>({t:(e.innerText||'').slice(0,60), a:e.getAttribute('aria-label')})).slice(0,20)))
await p.goto(B)
const overflow=await p.evaluate(()=>{const out=[];document.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.right>window.innerWidth+1||r.width>window.innerWidth+1)out.push({tag:e.tagName,cls:(e.className||'').toString().slice(0,120),w:Math.round(r.width),right:Math.round(r.right)})}) ;return out.slice(0,25)})
console.log('OVERFLOW:',JSON.stringify(overflow,null,1))
await p.goto(B+'/register')
const sels=await p.locator('select').evaluateAll(els=>els.map(e=>({label:e.previousElementSibling?.textContent, opts:[...e.options].map(o=>o.text).slice(0,5)})))
console.log('SELECTS:',JSON.stringify(sels,null,1))
await browser.close()
