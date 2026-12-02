import { firefox } from 'playwright'
const b=await firefox.launch({headless:true}); const p=await b.newPage()
await p.goto('https://campus-freelance-hub-sandy.vercel.app/register')
const s=await p.locator('select').evaluateAll(els=>els.map(e=>({label:e.previousElementSibling?.textContent,opts:[...e.options].map(o=>o.text)})))
console.log(JSON.stringify(s,null,1)); await b.close()
