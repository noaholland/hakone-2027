'use strict'
const $ = id => document.getElementById(id)
const SOURCES = ['odds.json', 'https://raw.githubusercontent.com/noaholland/hakone-2027/main/data/odds.json']
const TABS = ['win', 'day1', 'day2', 'top10']
const JA = {
  race: '第103回箱根駅伝', lang: 'English', kinds: { win: '総合優勝', day1: '往路優勝', day2: '復路優勝', top10: '10位以内' },
  kind: '優勝確率', head: t => `いまの本命は\n${t}`, leg: (t, n) => `${n}区を終えて\n本命は\n${t}`, half: t => `往路を終えて\n本命は\n${t}`, won: t => `優勝は\n${t}`,
  less: '1%未満', more: '99%以上', since: d => `12月29日は${d}`, updated: s => `日本時間${s}更新`,
  before: 'スタートは1月2日午前8時（日本時間）。', lineup1: '往路の当日変更を反映しました。', running: n => `${n}区まで終わりました。`, between: '往路が終わりました。復路は1月3日午前8時からです。', lineup2: '復路の当日変更を反映しました。', done: '大会が終わりました。',
  old: '更新が止まっています。最後に計算した時点の数字です。', fail: 'データを読み込めませんでした。1分後にもう一度試します。',
  note: '右端の数字は、12月29日からの変化（ポイント）。帯の色は各校の襷に近い色です。', moves: '優勝確率の動き', legs: n => `${n}区`, names: { final: '結果' },
  about: ['箱根、出雲、全日本の過去の記録から選手一人ずつの力を見積もり、当日の入れ替わりも予想したうえで、大会を5万回シミュレーションしています。優勝確率は、そのうち1位になった割合です。',
    '1月1日までは1日1回、日本時間の午前3時ごろに計算し直します。大会当日は、当日変更が発表されたあとと、1区間終わるごとに更新する予定です。このページは開いたままでも新しくなります。',
    '過去20大会をあとから試すと、優勝校を当てたのは10回でした。10位以内は200校のうち158校。直前の全日本の順位をそのまま写しても152校当たります。'],
  foot: '制作 Noah Holland。大会や大学とは関係のない個人の予想で、賭けのための数字ではありません。'
}
const EN = {
  race: '103rd Hakone Ekiden', lang: '日本語', kinds: { win: 'Overall', day1: 'Day 1', day2: 'Day 2', top10: 'Top 10' },
  kind: 'Chance of winning', head: t => `${t} are favourites`, leg: (t, n) => `${t} lead the odds after leg ${n}`, half: t => `${t} lead the odds after day 1`, won: t => `${t} won`,
  less: '<1%', more: '>99%', since: d => `${d} on 29 December`, updated: s => `Updated ${s} in Japan`,
  before: 'Starts 2 January, 08:00 in Japan.', lineup1: 'Race-day changes for day 1 are in.', running: n => `Leg ${n} of 10 is finished.`, between: 'Day 1 is over. Day 2 starts 3 January, 08:00 in Japan.', lineup2: 'Race-day changes for day 2 are in.', done: 'The race is over.',
  old: 'Updates have stopped. These are the last numbers calculated.', fail: 'The data did not load. Trying again in a minute.',
  note: 'The last column is the change since 29 December, in points. Bar colours are close to each university\'s sash.', moves: 'How the odds moved', legs: n => `Leg ${n}`, names: { final: 'Result' },
  about: ['Hakone is a two-day, ten-leg university relay between Tokyo and the Hakone hills. The model rates each runner from past relays, guesses the race-day substitutions, then runs the race 50,000 times. A team\'s chance is how often it finishes first.',
    'Until 1 January the odds are recalculated once a day. On race days they should update after the line-up changes and after each leg. You can leave this page open.',
    'Tested afterwards on the last 20 races, it picked 10 winners. It got 158 of 200 top-ten teams; copying the order of the All-Japan relay two months earlier gets 152.'],
  foot: 'Made by Noah Holland. A personal forecast, not connected to the race or any university, and not for betting.'
}
let data = null, tab = 'win', failed = false
let en = location.hash === '#en'
const L = () => en ? EN : JA
const name = t => en ? t.en : t.ja
const pct = p => p > .995 && p < 1 ? L().more : p >= .01 || (p === 0 && data.status === 'final') ? `${Math.round(p * 100)}%` : L().less
const paint = (s, dir) => `background:linear-gradient(to ${dir},${s[0]} 50%,${s[1] || s[0]} 50%)` + (s[2] ? `;box-shadow:inset 0 0 0 3px ${s[2]}` : '')
const jst = (t, o) => new Intl.DateTimeFormat(en ? 'en-GB' : 'ja-JP', { timeZone: 'Asia/Tokyo', ...o }).format(new Date(t))
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e }

function hero() {
  const t = [...data.teams].sort((a, b) => b.win - a.win)[0], n = data.legs_done, s = data.status, p = $('p')
  const f = s === 'final' ? L().won : n === 5 && s !== 'day2' ? L().half : n ? x => L().leg(x, n) : L().head
  $('head').textContent = f(name(t))
  p.textContent = ''
  if (t.win > .995 && t.win < 1) p.append(el('span', 'less', L().more)); else p.append(String(Math.round(t.win * 100)), el('small', '', '%'))
  $('bar').style.cssText = paint(t.sash, 'right')
  $('bar').style.height = `${Math.round(t.win * ($('head').parentElement.clientHeight - 130))}px`
  $('kind').textContent = L().kind
  $('when').textContent = L().updated(jst(data.updated, { month: en ? 'short' : 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }))
  $('since').textContent = L().since(pct(t.start.win))
}

function state() {
  const s = data.status, n = data.legs_done, now = Date.now(), age = (now - new Date(data.updated)) / 36e5
  const racing = [['2027-01-01T23:00Z', '2027-01-02T05:00Z'], ['2027-01-02T23:00Z', '2027-01-03T05:00Z']].some(([a, b]) => now > new Date(a).getTime() + 54e5 && now < new Date(b))
  const stuck = failed ? L().fail : s !== 'final' && ((racing && s !== 'between' && age > 2) || age > 30) ? L().old : ''
  $('state').className = stuck ? 'old' : ''
  $('state').textContent = stuck || (s === 'final' ? L().done : s === 'between' ? L().between : s === 'day2' ? (n > 5 ? L().running(n) : L().lineup2) : s === 'day1' ? (n ? L().running(n) : L().lineup1) : L().before)
}

function list() {
  const o = $('list'), max = tab === 'top10' ? 1 : Math.max(...data.teams.map(t => t[tab]), .05)
  $('tabs').replaceChildren(...TABS.map(k => {
    const b = el('button', '', L().kinds[k]); b.type = 'button'; b.role = 'tab'; b.setAttribute('aria-selected', k === tab)
    b.onclick = () => { tab = k; list() }
    return b
  }))
  o.replaceChildren(...[...data.teams].sort((a, b) => b[tab] - a[tab] || b.top10 - a.top10).map(t => {
    const li = el('li'), box = el('span'), bar = el('div', 'b'), d = Math.round(t[tab] * 100) - Math.round(t.start[tab] * 100)
    bar.style.cssText = paint(t.sash, 'bottom') + `;width:${(t[tab] / max * 100).toFixed(1)}%`
    box.append(bar)
    li.append(el('span', 'n', en ? t.en : t.short), box, el('span', 'v', pct(t[tab])), el('span', `d ${d > 0 ? 'up' : d < 0 ? 'down' : ''}`, d ? (d > 0 ? '+' : '-') + Math.abs(d) : ''))
    return li
  }))
  $('listnote').textContent = L().note
}

function chart() {
  const H = data.history
  $('moves').hidden = H.length < 3                                       // two points say nothing
  if (H.length < 3) return
  const W = $('moves').clientWidth, h = Math.round(Math.min(340, W * .72)), x0 = 40, x1 = W - (en ? 88 : 70), y0 = 14, y1 = h - 34, keep = [...data.teams].sort((a, b) => b.win - a.win).slice(0, 5)
  const top = Math.min(1, Math.ceil((Math.max(...H.flatMap(q => keep.map(t => q.win[t.id]))) + .05) * 5) / 5)
  const X = i => x0 + (x1 - x0) * i / (H.length - 1), Y = p => y1 - (y1 - y0) * p / top, NS = 'http://www.w3.org/2000/svg'
  const s = document.createElementNS(NS, 'svg'), put = (tag, a, text) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); if (text) e.textContent = text; s.append(e) }
  s.setAttribute('viewBox', `0 0 ${W} ${h}`); s.setAttribute('role', 'img'); s.setAttribute('aria-label', L().moves)
  for (let p = 0; p <= top + 1e-9; p += .2) { put('line', { x1: x0, x2: x1, y1: Y(p), y2: Y(p), stroke: '#dfe1e4' }); put('text', { x: x0 - 8, y: Y(p) + 5, 'text-anchor': 'end' }, `${Math.round(p * 100)}%`) }
  const step = Math.ceil(H.length / ((x1 - x0) / 44))
  H.forEach((q, i) => { if (i % step && i !== H.length - 1) return; if (i !== H.length - 1 && H.length - 1 - i < step) return
    put('text', { x: X(i), y: h - 10, 'text-anchor': 'middle' }, q.leg ? (q.leg === 10 ? L().names.final : L().legs(q.leg)) : jst(q.t, { month: 'numeric', day: 'numeric' })) })
  const lab = keep.map(t => ({ t, y: Y(H.at(-1).win[t.id]) })).sort((a, b) => a.y - b.y)
  lab.forEach((l, i) => { if (i) l.y = Math.max(l.y, lab[i - 1].y + 18) })
  const over = lab.at(-1).y - y1; if (over > 0) for (let i = lab.length - 1, lim = y1; i >= 0; i--) { lab[i].y = Math.min(lab[i].y, lim); lim = lab[i].y - 18 }
  for (const t of [...keep].reverse()) put('polyline', { points: H.map((q, i) => `${X(i).toFixed(1)},${Y(q.win[t.id]).toFixed(1)}`).join(' '), fill: 'none', stroke: t.sash[2] || t.sash[0], 'stroke-width': t === keep[0] ? 7 : 4, 'stroke-linejoin': 'round' })
  for (const l of lab) put('text', { x: x1 + 10, y: l.y + 5, class: 'nm' }, en ? l.t.en.split(' ')[0] : l.t.short)
  $('chart').replaceChildren(s)
}

function draw() {
  document.documentElement.lang = en ? 'en' : 'ja'
  $('race').textContent = L().race; $('lang').textContent = L().lang; $('moves-h').textContent = L().moves
  $('about').replaceChildren(...L().about.map(x => el('p', '', x))); $('foot').textContent = L().foot
  if (!data) { $('state').textContent = failed ? L().fail : ''; return }
  hero(); state(); list(); chart()
}

async function load() {
  let ok = 0
  await Promise.all(SOURCES.map(async u => {                          // the page's own copy waits for a rebuild, the repository's copy doesn't
    try {
      const r = await fetch(`${u}?t=${Math.floor(Date.now() / 6e4)}`, { cache: 'no-store', signal: AbortSignal.timeout(15000) })
      if (!r.ok) return
      const d = await r.json()
      if (d.teams.length !== 20) return
      ok++; failed = false
      if (!data || d.updated > data.updated) { data = d; draw() }     // an older copy never replaces a newer one
    } catch (e) {}
  }))
  failed = !ok
  draw()
}

$('lang').onclick = () => { en = !en; history.replaceState(null, '', en ? '#en' : '#ja'); draw() }
addEventListener('resize', () => { if (data) { hero(); chart() } })
addEventListener('hashchange', () => { en = location.hash === '#en'; draw() })
document.addEventListener('visibilitychange', () => { if (!document.hidden) load() })
load()
setInterval(load, 6e4)
