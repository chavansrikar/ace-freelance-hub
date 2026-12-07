#!/usr/bin/env node
/** End-to-end smoke suite against a running deployment (Firefox via Playwright). */
import { firefox } from 'playwright'

const BASE = process.env.BASE_URL || 'https://ace-freelance-hub-sandy.vercel.app'
const results = []
let browser

async function check(name, fn) {
  try { await fn(); results.push({ name, status: 'PASS' }); console.log(`PASS  ${name}`) }
  catch (e) { results.push({ name, status: 'FAIL', detail: e.message.split('\n')[0] }); console.log(`FAIL  ${name} — ${e.message.split('\n')[0]}`) }
}
const assert = (cond, msg) => { if (!cond) throw new Error(msg) }
const noOverflow = async (page) => {
  const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }))
  assert(o.sw <= o.cw + 1, `horizontal overflow ${o.sw} > ${o.cw}`)
}
const newPage = async (opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, ...opts })
  // Prevent the first-visit guided tour from covering UI during automated checks.
  await ctx.addInitScript(() => localStorage.setItem('afh_tour_seen_v1', 'true'))
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  return { ctx, page, errors }
}
const loginAs = async (page, label) => {
  await page.goto(`${BASE}/login`)
  await page.getByText(label, { exact: false }).first().click()
  await page.getByRole('button', { name: /^Sign in$/ }).click()
  await page.waitForURL(/\/admin|\/app\/dashboard/, { timeout: 15000 })
}

browser = await firefox.launch({ headless: true })

// ---- Public site ---------------------------------------------------------
{
  const { ctx, page, errors } = await newPage()
  await page.goto(BASE)
  await check('Homepage renders main headline', async () => {
    assert(await page.getByRole('heading', { name: /Turn Your Campus Skills/i }).isVisible(), 'headline missing')
  })
  await check('Header items are aligned on one row', async () => {
    const header = page.locator('header').first()
    const boxes = await header.locator('a, nav, button, span').evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().width > 0).map((e) => ({ y: e.getBoundingClientRect().y, h: e.getBoundingClientRect().height })))
    assert(boxes.length > 5, 'header items missing')
    const wraps = boxes.filter((b) => b.h > 48)
    assert(wraps.length === 0, `${wraps.length} header elements wrapped/tall`)
  })
  await check('Guest header has no campus badge', async () => {
    const text = await page.locator('header').first().innerText()
    assert(!/Your campus|Northbridge/i.test(text), `guest badge found: ${text}`)
  })
  await check('Homepage has overview nav link', async () => {
    assert(await page.locator('header').first().getByRole('link', { name: /Overview/i }).isVisible(), 'Overview link missing')
  })
  await check('Homepage no horizontal overflow', () => noOverflow(page))
  await check('Impact pitch page renders and has comparison', async () => {
    await page.goto(`${BASE}/impact`)
    assert(await page.getByRole('heading', { name: /Every campus can be its own freelance economy/i }).isVisible(), 'impact headline missing')
    assert((await page.locator('table tbody tr').count()) >= 6, 'comparison rows missing')
    assert(await page.getByText(/One-page pitch template/i).isVisible(), 'pitch template missing')
    await noOverflow(page)
  })
  await check('Speaker script page lists all slides', async () => {
    await page.goto(`${BASE}/pitch-script`)
    assert(await page.getByRole('heading', { name: /Two-minute pitch script/i }).isVisible(), 'script page missing')
    assert((await page.locator('h2').count()) >= 12, 'scripts missing')
  })
  await check('Demo guide page and reopenable tour', async () => {
    await page.goto(`${BASE}/demo-guide`)
    assert(await page.getByRole('heading', { name: /How to use ACE Freelance Hub/i }).isVisible(), 'guide page missing')
    assert((await page.locator('h2').count()) >= 8, 'guide steps missing')
    await page.getByRole('button', { name: /Open demo guide/i }).click()
    assert(await page.getByRole('button', { name: /Skip — I know how to use it/i }).isVisible(), 'tour skip missing')
    await page.getByRole('button', { name: /Skip — I know how to use it/i }).click()
  })
  await check('No homepage runtime errors', () => assert(errors.length === 0, errors.join(' | ')))
  await ctx.close()
}

// ---- Registration --------------------------------------------------------
{
  const { ctx, page, errors } = await newPage()
  await page.goto(`${BASE}/register`)
  await check('Registration has all required fields', async () => {
    for (const label of ['Full name', 'Email address', 'Phone', 'Password', 'Confirm password', 'Short professional introduction']) {
      assert(await page.getByText(label, { exact: false }).first().isVisible(), `missing ${label}`)
    }
  })
  await check('Password fields have eye toggles', async () => {
    const eyes = page.getByRole('button', { name: /Show password/i })
    assert(await eyes.count() >= 2, `expected >=2 eye toggles, got ${await eyes.count()}`)
    await eyes.first().click()
    const pw = page.locator('input[type="text"], input[type="password"]')
    const anyText = await pw.evaluateAll((els) => els.some((e) => e.type === 'text' && e.value === ''))
    assert(anyText || (await page.getByRole('button', { name: /Hide password/i }).count()) > 0, 'password did not reveal')
  })
  await check('Cascading academic dropdowns work', async () => {
    const selects = page.locator('select')
    await selects.nth(0).selectOption({ label: 'Telangana' })
    await page.waitForTimeout(500)
    const colleges = await selects.nth(1).locator('option').allTextContents()
    assert(colleges.some((t) => /ACE Engineering College/.test(t)), `colleges: ${colleges.join(',')}`)
    await selects.nth(1).selectOption({ label: 'ACE Engineering College' })
    const courses = await selects.nth(2).locator('option').allTextContents()
    assert(courses.some((t) => /B.Tech/.test(t)), `courses: ${courses.join(',')}`)
    await selects.nth(2).selectOption({ index: 1 })
    const depts = await selects.nth(3).locator('option').allTextContents()
    assert(depts.some((t) => /Artificial Intelligence/.test(t)), `departments: ${depts.join(',')}`)
    await selects.nth(3).selectOption({ index: 2 })
    await page.waitForTimeout(500)
    const body = await page.locator('body').innerText()
    assert(/Python/.test(body) && /Machine Learning/.test(body), 'suggested skills missing')
  })
  await check('Changing college resets dependents', async () => {
    const selects = page.locator('select')
    await selects.nth(1).selectOption({ label: 'Northbridge Institute of Technology' })
    assert(await selects.nth(2).inputValue() === '', 'course not reset')
    assert(await selects.nth(3).inputValue() === '', 'department not reset')
  })
  await check('Registration no horizontal overflow', () => noOverflow(page))
  await check('No registration runtime errors', () => assert(errors.length === 0, errors.join(' | ')))
  await ctx.close()
}

// ---- Login + demo hierarchy ---------------------------------------------
{
  const { ctx, page, errors } = await newPage()
  await page.goto(`${BASE}/login`)
  await check('Login has demo quick-fill accounts', async () => {
    assert(await page.getByText('Platform Owner (demo)', { exact: false }).count() > 0, 'demo accounts missing')
    assert(await page.getByRole('button', { name: /Show password/i }).count() === 1, 'eye toggle missing')
  })
  await check('Owner login lands in administration with correct heading', async () => {
    await loginAs(page, 'Platform Owner (demo)')
    assert(/\/admin/.test(page.url()), `url ${page.url()}`)
    const text = await page.locator('header').first().innerText()
    assert(/Platform Owner/.test(text), `header: ${text}`)
    assert(/All campuses/.test(text), `scope badge missing: ${text}`)
  })
  await check('Owner sidebar has admin navigation, no student links', async () => {
    const side = await page.locator('aside').first().innerText()
    assert(/User management|Profile auditing|Audit log|Overview/.test(side), 'admin navigation missing')
    assert(!/Find work|My proposals/.test(side), `student links found: ${side}`)
  })
  for (const route of ['/admin/users', '/admin/verifications', '/admin/applications', '/admin/invitations', '/admin/audit', '/admin/profile-audit', '/admin/campuses', '/admin/settings', '/admin/analytics']) {
    await check(`Admin route ${route} loads`, async () => {
      await page.goto(`${BASE}${route}`)
      await page.waitForLoadState('networkidle')
      assert(!/Page not found|Access restricted/.test(await page.locator('body').innerText()), `bad page at ${route}`)
      await noOverflow(page)
    })
  }
  await check('No admin runtime errors', () => assert(errors.length === 0, errors.join(' | ')))
  await ctx.close()
}

for (const [label, expected] of [
  ['Telangana State Admin (demo)', /State Administration/],
  ['ACE Campus Admin (demo)', /Campus Administration/],
  ['ACE CSE-AIML Admin (demo)', /Department Administration/],
]) {
  const { ctx, page, errors } = await newPage()
  await check(`Demo login: ${label}`, async () => {
    await loginAs(page, label)
    const text = await page.locator('header').first().innerText()
    assert(expected.test(text), `expected ${expected} in ${text}`)
    assert(errors.length === 0, errors.join(' | '))
  })
  await ctx.close()
}

// ---- Authenticated app pages --------------------------------------------
{
  const { ctx, page, errors } = await newPage()
  await loginAs(page, 'Aarav Sharma')
  for (const route of ['/app/dashboard', '/app/projects', '/app/freelancers', '/app/services', '/app/my-proposals', '/app/my-services', '/app/profile', '/app/edit-profile', '/app/portfolio', '/app/messages', '/app/notifications', '/app/settings', '/app/quick-tasks', '/app/saved']) {
    await check(`App route ${route} loads`, async () => {
      await page.goto(`${BASE}${route}`)
      await page.waitForLoadState('networkidle')
      await noOverflow(page)
    })
  }
  await check('Student dashboard headed correctly', async () => {
    await page.goto(`${BASE}/app/dashboard`)
    assert(await page.getByText(/Recommended for you|Overview/i).first().isVisible(), 'dashboard content missing')
  })
  await check('No app runtime errors', () => assert(errors.length === 0, errors.join(' | ')))
  await ctx.close()
}

// ---- Demand intelligence -------------------------------------------------
{
  const { ctx, page, errors } = await newPage()
  await check('Unmet freelancer search records demand and shows honest empty state', async () => {
    await page.goto(`${BASE}/freelancers`)
    await page.getByPlaceholder(/Search people by name/i).fill('LangChain Developer')
    await page.getByRole('button', { name: /^Search$/ }).click()
    assert(await page.getByText(/No matching freelancers found yet/i).isVisible(), 'honest empty state missing')
  })
  await check('Platform Owner sees unmet demand and can open role detail', async () => {
    await loginAs(page, 'Platform Owner (demo)')
    await page.goto(`${BASE}/admin/demand`)
    const body = await page.locator('body').innerText()
    assert(/Generative AI Developer|LangChain Developer/i.test(body), 'demand event missing')
    assert(await page.getByText(/Total unmet searches/i).isVisible(), 'demand metrics missing')
    await page.getByRole('button', { name: /Generative AI Developer|LangChain Developer/i }).first().click()
    assert(await page.getByText(/Search phrases \(sanitized\)/i).isVisible(), 'detail view missing')
  })
  await check('State Admin sees only scoped demand', async () => {
    await page.getByRole('button', { name: /Exit|Close/i }).first().click().catch(() => {})
    await page.goto(`${BASE}/login`)
    await page.getByText('Log out', { exact: false }).first().click().catch(() => {})
    await loginAs(page, 'Telangana State Admin (demo)')
    await page.goto(`${BASE}/admin/demand`)
    assert(await page.getByRole('heading', { name: /Demand Intelligence/i }).isVisible(), 'state demand page missing')
    const body = await page.locator('body').innerText()
    assert(!/owner@acefreelancehub\.demo/.test(body), 'requester identity leaked')
  })
  await check('No demand runtime errors', () => assert(errors.length === 0, errors.join(' | ')))
  await ctx.close()
}

// ---- Onboarding approval + credentials audit ------------------------------
{
  const { ctx, page, errors } = await newPage()
  await check('State Admin approves a campus and receives a secure login invitation', async () => {
    await loginAs(page, 'Telangana State Admin (demo)')
    await page.goto(`${BASE}/admin/applications`)
    await page.getByRole('button', { name: /Review/ }).first().click()
    await page.getByRole('button', { name: /Approve & invite/i }).click()
    assert(await page.getByText(/Campus administrator invitation/i).isVisible(), 'invitation modal missing')
    assert(await page.getByText(/invite\//i).first().isVisible(), 'invitation link missing')
    assert(!/password\s*[:=]\s*\S+/i.test(await page.locator('body').innerText()), 'password exposed')
    await page.getByRole('button', { name: /^Close$/ }).last().click()
  })
  await check('Owner sees approval and credential events in audit', async () => {
    await loginAs(page, 'Platform Owner (demo)')
    await page.goto(`${BASE}/admin/audit`)
    await page.locator('select').first().selectOption('onboarding')
    const text = await page.locator('body').innerText()
    assert(/Approved campus application|Generated campus admin invitation/i.test(text), 'onboarding audit missing')
    await page.goto(`${BASE}/admin`)
    assert(await page.getByText(/Onboarding & credentials/i).isVisible(), 'owner onboarding card missing')
  })
  await check('No onboarding runtime errors', () => assert(errors.length === 0, errors.join(' | ')))
  await ctx.close()
}

// ---- Pitch deck + PWA ----------------------------------------------------
{
  const { ctx, page, errors } = await newPage()
  await page.goto(`${BASE}/overview`)
  await check('Overview lists 16 slides', async () => {
    assert((await page.locator('[id^="slide-"]').count()) === 16, 'slide count wrong')
  })
  await check('Presentation mode has two-minute autoplay controls', async () => {
    await page.getByRole('button', { name: /Present deck/i }).click()
    assert(await page.getByText(/2 min auto-deck/i).isVisible(), 'auto badge missing')
    assert(await page.getByRole('button', { name: /Pause/i }).isVisible(), 'pause control missing')
    await page.getByRole('button', { name: /Speaker notes/i }).click()
    assert(await page.getByText(/What to say · Slide 1/i).isVisible(), 'speaker notes missing')
    const before = (await page.locator('body').innerText()).match(/\d+ \/ 16/)?.[0]
    await page.getByRole('button', { name: /Next/i }).click()
    const after = (await page.locator('body').innerText()).match(/\d+ \/ 16/)?.[0]
    assert(before !== after, `next did not advance: ${before} -> ${after}`)
    await page.keyboard.press('Escape')
  })
  await check('Manifest served correctly', async () => {
    const res = await page.request.get(`${BASE}/manifest.webmanifest`)
    const json = await res.json()
    assert(json.name === 'ACE Freelance Hub' && json.display === 'standalone', 'manifest invalid')
  })
  await check('Offline page and icons served', async () => {
    for (const path of ['/offline.html', '/icon-192.png', '/icon-512.png', '/sw.js']) {
      const r = await page.request.get(`${BASE}${path}`)
      assert(r.ok(), `${path} ${r.status()}`)
    }
  })
  await check('No overview runtime errors', () => assert(errors.length === 0, errors.join(' | ')))
  await ctx.close()
}

// ---- Mobile --------------------------------------------------------------
{
  const { ctx, page, errors } = await newPage({ viewport: { width: 390, height: 844 } })
  for (const route of ['/', '/register', '/login', '/projects', '/freelancers', '/overview', '/impact', '/campus/apply']) {
    await check(`Mobile ${route} no overflow`, async () => {
      await page.goto(`${BASE}${route}`)
      await page.waitForLoadState('networkidle')
      await noOverflow(page)
    })
  }
  await check('Mobile menu opens', async () => {
    await page.goto(BASE)
    await page.getByRole('button', { name: /Menu/i }).click()
    assert(await page.getByRole('link', { name: /Join Now/i }).last().isVisible(), 'mobile menu missing Join Now')
  })
  await check('Mobile registration stacks single column', async () => {
    await page.goto(`${BASE}/register`)
    const grid = await page.locator('form > div').first().evaluate((e) => getComputedStyle(e).gridTemplateColumns)
    assert(grid.split(' ').length === 1, `grid columns: ${grid}`)
  })
  for (const route of ['/app/dashboard', '/app/projects', '/app/messages', '/app/profile']) {
    await check(`Mobile ${route} no overflow`, async () => {
      await loginAs(page, 'Aarav Sharma')
      await page.goto(`${BASE}${route}`)
      await page.waitForLoadState('networkidle')
      await noOverflow(page)
    })
  }
  await check('Mobile bottom navigation works', async () => {
    const nav = page.locator('nav.fixed.bottom-0')
    assert(await nav.isVisible(), 'bottom nav missing')
    assert((await nav.locator('a').count()) === 4, 'bottom nav items missing')
    const heights = await nav.locator('a').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)))
    assert(heights.every((h) => h >= 44), `touch targets too small: ${heights}`)
  })
  await check('No mobile runtime errors', () => assert(errors.length === 0, errors.join(' | ')))
  await ctx.close()
}

await browser.close()
const failed = results.filter((r) => r.status === 'FAIL')
console.log(`\nTOTAL ${results.length} | PASS ${results.length - failed.length} | FAIL ${failed.length}`)
if (failed.length) { console.log(failed.map((f) => `- ${f.name}: ${f.detail}`).join('\n')); process.exit(1) }
