// 把 art/ 的原圖去背、裁邊、縮小到 src/art/。用法：node scripts/art.mjs [預覽圖輸出路徑]
import { spawn, execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const preview = process.argv[2]
const names = readdirSync('art').filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5))
mkdirSync('src/art', { recursive: true })

// 在瀏覽器內執行
async function run(names, wantPreview) {
  const rule = (n) => {
    if (/^fx-(explosion|fire|lightning)$/.test(n)) return { key: 'black', trim: true, max: n === 'fx-lightning' ? 640 : 320 }
    if (n.startsWith('bg-')) return { max: 1344, q: 0.78 }
    if (n === 'wall') return { key: 'magenta', max: 1200 }
    if (n === 'ui-silk') return { max: 512, q: 0.75 }
    if (n === 'ui-cell') return { key: 'white', max: 128 }
    if (n === 'ui-icon') return { key: 'white', max: 128, png: true }
    if (n.startsWith('ui-button')) return { key: 'magenta', trim: true, max: 600 }
    if (n.startsWith('enemy-')) return { key: 'magenta', trim: true, max: /King|General|Mother/.test(n) ? 440 : 300 }
    if (n.startsWith('fx-')) return { key: 'magenta', trim: true, max: 256 }
    return { key: 'magenta', trim: true, max: 360 }
  }

  const keyMagenta = (d, w, h) => {
    const key = Math.min(d[0], d[2]) - d[1]
    const hi = key * 0.8
    const lo = key * 0.35
    for (let i = 0; i < d.length; i += 4) {
      const m = Math.min(d[i], d[i + 2]) - d[i + 1]
      if (m > lo) d[i + 3] = Math.max(0, Math.min(1, (hi - m) / (hi - lo))) * 255
    }
    // 只在邊緣兩像素內去除洋紅溢色，保留內部的紫色
    const alpha = new Uint8Array(w * h)
    for (let i = 0; i < alpha.length; i++) alpha[i] = d[i * 4 + 3]
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const p = y * w + x
        if (!alpha[p]) continue
        let edge = false
        for (let dy = -2; dy <= 2 && !edge; dy++)
          for (let dx = -2; dx <= 2; dx++)
            if (alpha[(y + dy) * w + x + dx] < 250) {
              edge = true
              break
            }
        if (!edge) continue
        const i = p * 4
        const spill = Math.max(0, Math.min(d[i], d[i + 2]) - d[i + 1])
        d[i] -= spill
        d[i + 2] -= spill
      }
  }

  const keyBlack = (d) => {
    for (let i = 0; i < d.length; i += 4) {
      const a = Math.max(d[i], d[i + 1], d[i + 2])
      if (a < 14) d[i + 3] = 0
      else {
        for (let c = 0; c < 3; c++) d[i + c] = (d[i + c] * 255) / a
        d[i + 3] = Math.min(255, (a - 14) * 1.2)
      }
    }
  }

  const bounds = (w, h, solid) => {
    let [x0, y0, x1, y1] = [w, h, 0, 0]
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (solid((y * w + x) * 4)) {
          x0 = Math.min(x0, x)
          y0 = Math.min(y0, y)
          x1 = Math.max(x1, x)
          y1 = Math.max(y1, y)
        }
    return [x0, y0, x1 - x0 + 1, y1 - y0 + 1]
  }

  const done = []
  for (const name of names) {
    const { key, trim, max, q = 0.86, png } = rule(name)
    const bmp = await createImageBitmap(await (await fetch(`/art/${name}.webp`)).blob())
    const src = new OffscreenCanvas(bmp.width, bmp.height)
    const sx = src.getContext('2d', { willReadFrequently: true })
    sx.drawImage(bmp, 0, 0)
    const img = sx.getImageData(0, 0, src.width, src.height)
    const d = img.data
    if (key === 'magenta') keyMagenta(d, src.width, src.height)
    if (key === 'black') keyBlack(d)
    sx.putImageData(img, 0, 0)
    let box = [0, 0, src.width, src.height]
    if (trim) box = bounds(src.width, src.height, (i) => d[i + 3] > 24)
    if (key === 'white') box = bounds(src.width, src.height, (i) => Math.min(d[i], d[i + 1], d[i + 2]) < 200)
    const s = Math.min(1, max / Math.max(box[2], box[3]))
    const w = Math.round(box[2] * s)
    const h = Math.round(box[3] * s)
    const small = await createImageBitmap(src, ...box, { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' })
    const out = new OffscreenCanvas(w, h)
    out.getContext('2d').drawImage(small, 0, 0)
    const blob = await out.convertToBlob({ type: png ? 'image/png' : 'image/webp', quality: q })
    await fetch(`/save/${name}.${png ? 'png' : 'webp'}`, { method: 'POST', body: blob })
    done.push({ name, w, h, kb: Math.round(blob.size / 1024), bmp: out })
  }

  if (wantPreview) {
    const cols = 8
    const size = 190
    const sheet = new OffscreenCanvas(cols * size, Math.ceil(done.length / cols) * size)
    const c = sheet.getContext('2d')
    c.fillStyle = '#8fb89a'
    c.fillRect(0, 0, sheet.width, sheet.height)
    done.forEach((it, i) => {
      const x = (i % cols) * size
      const y = Math.floor(i / cols) * size
      const s = Math.min((size - 20) / it.w, (size - 20) / it.h)
      c.drawImage(it.bmp, x + (size - it.w * s) / 2, y + 4, it.w * s, it.h * s)
      c.fillStyle = '#000'
      c.font = '13px sans-serif'
      c.fillText(it.name, x + 4, y + size - 4)
    })
    await fetch('/preview', { method: 'POST', body: await sheet.convertToBlob({ type: 'image/png' }) })
  }
  await fetch('/done', { method: 'POST', body: JSON.stringify(done.map(({ name, w, h, kb }) => ({ name, w, h, kb }))) })
}

const browser = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find(existsSync)
let child

const server = createServer((req, res) => {
  const chunks = []
  req.on('data', (c) => chunks.push(c))
  req.on('end', () => {
    const body = Buffer.concat(chunks)
    const [, route, file] = req.url.split('/')
    if (route === 'art') return res.writeHead(200, { 'content-type': 'image/webp' }).end(readFileSync(join('art', file)))
    if (route === 'save') writeFileSync(join('src/art', file), body)
    if (route === 'preview') writeFileSync(preview, body)
    if (route === 'done') {
      const list = JSON.parse(body)
      for (const i of list) console.log(i.name.padEnd(20), `${i.w}x${i.h}`.padEnd(10), `${i.kb} KB`)
      console.log(`共 ${list.length} 張，${list.reduce((n, i) => n + i.kb, 0)} KB`)
      res.end()
      return finish(0)
    }
    if (route === 'error') {
      console.error(body.toString())
      return finish(1)
    }
    res.writeHead(200, { 'content-type': 'text/html' })
    res.end(route ? '' : `<script>(${run})(${JSON.stringify(names)}, ${!!preview}).catch((e) => fetch('/error', { method: 'POST', body: String(e.stack) }))</script>`)
  })
})

function finish(code) {
  try {
    execFileSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' })
  } catch {}
  process.exit(code)
}

server.listen(0, '127.0.0.1', () => {
  const profile = mkdtempSync(join(tmpdir(), 'art-'))
  child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, `http://127.0.0.1:${server.address().port}/`], { stdio: 'ignore' })
  setTimeout(() => {
    console.error('逾時')
    finish(1)
  }, 180000)
})
