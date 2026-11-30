/*
 * ブラウザで実際に動かして確かめるテスト。
 *
 *   npm i -D playwright && npm run test:ui
 *
 * 画面まわりの不具合は node のテストでは捕まらない。ここでは本物の
 * ブラウザを立ち上げ、指の操作をそのまま再現して確かめる。
 *
 * ★ アプリを作ったら「ここにアプリごとの確認を足す」に書き足すこと。
 *   直した不具合には、かならず見張り役をここに置く。
 */
const { spawn } = require('node:child_process');
const path = require('node:path');
const http = require('node:http');
const fs = require('node:fs');

const PORT = Number(process.env.PORT || 8123);
const URL = `http://localhost:${PORT}/`;
const ROOT = __dirname;
const CHROMIUM = process.env.CHROMIUM_PATH;   // 手元の Chromium を使いたいとき

let passed = 0;
let failed = 0;

function ok(condition, message) {
  if (condition) {
    passed++;
    console.log('  \x1b[32m✓\x1b[0m ' + message);
  } else {
    failed++;
    console.log('  \x1b[31m✗ FAIL\x1b[0m ' + message);
  }
}

function skip(message) {
  console.log('  \x1b[90m- とばした: ' + message + '\x1b[0m');
}

function section(name) {
  console.log('\n' + name);
}

function waitForServer() {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = () => {
      http.get(URL, (res) => { res.resume(); resolve(); })
        .on('error', () => {
          if (Date.now() - started > 10000) reject(new Error('サーバーが起動しない'));
          else setTimeout(tick, 100);
        });
    };
    tick();
  });
}

/**
 * 何かした直後に、その要素が本来の場所からどれだけずれるかを
 * 1 フレームずつ測る。「置いた瞬間に一瞬とぶ」たぐいの不具合はこれで見つかる。
 *
 * @returns {Promise<number>} 最大のずれ (px)
 */
function measureJump(page, selector, act) {
  return page.evaluate(async ({ sel, code }) => {
    const before = document.querySelector(sel).getBoundingClientRect();
    // eslint-disable-next-line no-new-func
    new Function(code)();
    let worst = 0;
    for (let i = 0; i < 12; i++) {
      await new Promise((r) => requestAnimationFrame(r));
      const el = document.querySelector(sel);
      if (!el) { worst = Infinity; break; }
      const now = el.getBoundingClientRect();
      worst = Math.max(worst, Math.abs(now.left - before.left), Math.abs(now.top - before.top));
    }
    return Math.round(worst);
  }, { sel: selector, code: act });
}

async function run() {
  let chromium;
  let devices;
  try {
    ({ chromium, devices } = require('playwright'));
  } catch (e) {
    console.error('playwright が必要です:  npm i -D playwright');
    process.exit(1);
  }

  const server = spawn(process.execPath, [path.join(ROOT, 'serve.js'), String(PORT)], {
    stdio: 'ignore'
  });
  await waitForServer();

  const browser = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {});
  const errors = [];

  try {
    // ------------------------------------------------ スマホで開く
    section('スマホで開く');
    const context = await browser.newContext({ ...devices['iPhone 13'] });
    const phone = await context.newPage();
    phone.on('pageerror', (e) => errors.push('スマホ: ' + e.message));
    phone.on('console', (m) => { if (m.type() === 'error') errors.push('スマホ: ' + m.text()); });
    await phone.goto(URL, { waitUntil: 'load' });
    ok(true, 'ページが開く');

    const fit = await phone.evaluate(() => ({
      wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      title: document.title.trim(),
      painted: document.body.innerText.trim().length + document.querySelectorAll('canvas, svg, img').length
    }));
    ok(fit.wide <= 1, 'スマホ幅で横スクロールが出ない');
    ok(fit.title.length > 0, `ページの名前 (title) がある (${fit.title})`);
    ok(fit.painted > 0, '画面に何か出ている (真っ白ではない)');

    // ホーム画面から開いたとき、時計や電池の帯の下まで描く指定がそろっている
    // (無いと、画面のいちばん上が theme-color の板になる。帯そのものは実機でしか見られない)
    const bar = await phone.evaluate(() => {
      const meta = (n) => (document.querySelector(`meta[name="${n}"]`) || {}).content || '';
      return {
        capable: meta('apple-mobile-web-app-capable'),
        style: meta('apple-mobile-web-app-status-bar-style'),
        cover: /viewport-fit=cover/.test(meta('viewport')),
        theme: meta('theme-color')
      };
    });
    ok(bar.capable === 'yes' && bar.style === 'black-translucent' && bar.cover,
      `ホーム画面から開くと帯の下まで描く指定がある (${JSON.stringify(bar)})`);
    ok(/^#[0-9a-f]{6}$/i.test(bar.theme), `帯の色 (theme-color) が決めてある (${bar.theme})`);

    // ------------------------------------------------ ここにアプリごとの確認を足す
    section('アプリの操作 (まるガン)');
    // 対象は iPhone 16 Plus (430x932)。窓の大きさで確かめる
    const mg = await browser.newContext({ viewport: { width: 430, height: 932 }, hasTouch: true });
    const mp = await mg.newPage();
    mp.on('pageerror', (e) => errors.push('まるガン: ' + e.message));
    await mp.goto(URL, { waitUntil: 'load' });
    await mp.waitForTimeout(300);
    // ホーム画面から開いたときの帯対策: 根っこが 100vh・入れ物は absolute で、キャンバスはその大きさから取る
    const geo = await mp.evaluate(() => ({ cv: [document.getElementById('c').clientWidth, document.getElementById('c').clientHeight], sz: window.__app.size(), pos: getComputedStyle(document.getElementById('c')).position, scr: getComputedStyle(document.getElementById('sMenu')).position, body: getComputedStyle(document.body).position }));
    ok(geo.cv[0] === 430 && geo.cv[1] === 932 && geo.sz.W === 430 && geo.sz.H === 932 && geo.pos === 'absolute' && geo.scr === 'absolute' && geo.body === 'relative',
      `キャンバスは画面いっぱいで、大きさを canvas から取る (${geo.cv.join('x')} / ${geo.sz.W}x${geo.sz.H}・${geo.pos})`);
    // はじめの札が、上下の安全域 (上 59・下 34) を足しても画面に収まる
    const fitM = await mp.evaluate(() => { document.getElementById('sMenu').style.paddingBottom = '34px'; /* 実機の下の安全域 (chromium では 0) を差し込む */ const c = document.querySelector('#sMenu .card').getBoundingClientRect(), t = document.querySelector('#sMenu h1').getBoundingClientRect(); const v = { top: Math.round(t.top), bottom: Math.round(c.bottom) }; document.getElementById('sMenu').style.paddingBottom = ''; return v; });
    ok(fitM.top >= 59 && fitM.bottom <= 932 - 34, `はじめの札が安全域の内側に収まる (題字の上 ${fitM.top}・札の下 ${fitM.bottom})`);
    // スタート → ステージ 1 → あそべる
    await mp.tap('#bStart');
    await mp.tap('#stList .stg[data-i="0"]');
    await mp.waitForTimeout(500);
    const st0 = await mp.evaluate(() => ({ run: window.__app.run, hud: getComputedStyle(document.getElementById('hud')).display, x: window.__app.G.p.x, y: window.__app.G.p.y }));
    ok(st0.run && st0.hud === 'block', `スタートしてステージ 1 を選ぶと、あそびが始まる (HUD ${st0.hud})`);
    // 指でなぞると動く。指をキャンバスの外 (画面の端) まで滑らせても、離すまでついてくる (setPointerCapture)
    const cvb = await mp.evaluate(() => { const r = document.getElementById('c').getBoundingClientRect(); return { x: r.width / 2, y: r.height * 0.6 }; });
    const cdp = await mg.newCDPSession(mp);
    const tp = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
    await tp('touchStart', cvb.x, cvb.y);
    for (let k = 1; k <= 10; k++) { await tp('touchMove', cvb.x + k * 8, cvb.y); await mp.waitForTimeout(30); }
    await mp.waitForTimeout(800);
    const mid = await mp.evaluate(() => ({ x: window.__app.G.p.x, joy: !!window.__app.joy }));
    await tp('touchEnd');
    await mp.waitForTimeout(200);
    const end = await mp.evaluate(() => ({ joy: !!window.__app.joy }));
    ok(mid.x - st0.x > 30 && mid.joy && !end.joy, `指を右へなぞると右へ動き、離すと止まる (${Math.round(st0.x)} → ${Math.round(mid.x)})`);
    // 時間がたつと敵が出て、弾を自動でうつ
    await mp.waitForTimeout(3000);
    const live = await mp.evaluate(() => ({ en: window.__app.G.en.length, bu: window.__app.G.bu.length, t: window.__app.G.t }));
    ok(live.en > 0 && live.t > 2, `敵が出てくる (敵 ${live.en}・弾 ${live.bu}・${live.t.toFixed(1)} 秒)`);
    // まおうが画面の外にいると、紫の「こっちだよ」の印が画面のふちに出る (どこにいるか分からないと言われた)
    const mk = await mp.evaluate(async () => {
      const A = window.__app, G = A.G, m = A.spawn('maou'); G.maou = m; m.x = G.p.x + 1600; m.y = G.p.y; m.born = 0; m.sp = 0;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const far = A.bossMarks().length;
      // 印は右のふちの真ん中あたり。紫の画素を数える
      const c = document.getElementById('c'), x = c.getContext('2d'), dpr = c.width / c.clientWidth, W = c.clientWidth, H = c.clientHeight;
      const d = x.getImageData(Math.round((W - 70) * dpr), Math.round((H / 2 - 60) * dpr), Math.round(70 * dpr), Math.round(160 * dpr)).data; let pur = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i] > 80 && d[i + 2] > 140 && d[i + 1] < d[i] * .75) pur++;
      m.x = G.p.x + 60; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const near = A.bossMarks().length; m.hp = 0; G.maou = null;
      return { far, near, pur };
    });
    ok(mk.far === 1 && mk.near === 0 && mk.pur > 300, `まおうが画面の外にいると紫の印が出て、近づくと消える (遠い ${mk.far}・近い ${mk.near}・紫の点 ${mk.pur})`);
    // ポーズ → つづける
    await mp.tap('#pz');
    const pz = await mp.evaluate(() => ({ p: window.__app.paused, on: document.getElementById('sPause').classList.contains('on') }));
    await mp.tap('#bResume');
    const rz = await mp.evaluate(() => window.__app.paused);
    ok(pz.p && pz.on && !rz, 'ポーズの札が出て、「つづける」で戻る');
    // 1 コマ目の時間が負でも、ものが飛ばない (落とし穴の表「1 コマ目の dt が負」)
    await mg.close();

    // ------------------------------------------------ 明るい画面・暗い画面
    section('明るい画面と暗い画面');
    for (const scheme of ['light', 'dark']) {
      const themed = await browser.newContext({ ...devices['iPhone 13'], colorScheme: scheme });
      const page = await themed.newPage();
      page.on('pageerror', (e) => errors.push(scheme + ': ' + e.message));
      await page.goto(URL, { waitUntil: 'load' });
      const colors = await page.evaluate(() => ({
        bg: getComputedStyle(document.body).backgroundColor,
        fg: getComputedStyle(document.body).color
      }));
      ok(colors.bg !== colors.fg, `${scheme}: 文字と背景の色が違う (${colors.bg} / ${colors.fg})`);
      await themed.close();
    }

    // ------------------------------------------------ アイコン (用意していれば)
    section('アイコン');
    const desk = await browser.newPage();
    await desk.goto(URL);
    const apple = await desk.evaluate(() =>
      document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href'));
    // 対象は iPhone のホーム画面から開く使い方なので、無ければとばさずに落とす
    // (とばしにしていたら、れんだメーターでアイコンが無いまま公開した。CLAUDE.md の落とし穴)
    ok(!!apple, 'ホーム画面用のアイコン (apple-touch-icon) の指定がある');
    if (apple) {
      // iOS は SVG のアイコンを使えない
      ok(apple.endsWith('.png'), `ホーム画面用アイコンが PNG (${apple})`);
      const res = await desk.request.get(URL + apple.replace('./', ''));
      ok(res.ok(), `${apple} が配信される`);
    }

    // ------------------------------------------------ 更新とオフライン (sw.js があれば)
    section('更新とオフライン');
    if (!fs.existsSync(path.join(ROOT, 'sw.js'))) {
      skip('サービスワーカーはまだ無い (オフライン対応するときに用意する)');
    } else {
      const swCtx = await browser.newContext();
      const swPage = await swCtx.newPage();
      await swPage.goto(URL, { waitUntil: 'load' });
      ok(await swPage.evaluate(() => navigator.serviceWorker.ready.then((r) => !!r.active).catch(() => false)),
        'サービスワーカーが動く');
      await swPage.waitForTimeout(800);

      // 直したものが 1 回のリロードで出るか (キャッシュ優先だと古い画面が出る)
      const indexPath = path.join(ROOT, 'index.html');
      const original = fs.readFileSync(indexPath, 'utf8');
      // 画面を JS で描くアプリもあるので、<h1> ではなく <title> を書き換えて見る
      const marker = original.match(/<title[^>]*>([^<]*)<\/title>/);
      fs.writeFileSync(indexPath, original.replace(marker[0], '<title>こうしんかくにん</title>'));
      await swPage.reload();
      await swPage.waitForTimeout(400);
      const title = await swPage.title();
      fs.writeFileSync(indexPath, original);
      ok(title.trim() === 'こうしんかくにん', `直したものが 1 回のリロードで出る (${title.trim()})`);

      await swPage.reload();
      await swPage.waitForTimeout(500);
      await swCtx.setOffline(true);
      await swPage.reload().catch(() => {});
      await swPage.waitForTimeout(400);
      // 画面が絵だけで字が無いアプリもあるので、字の量ではなくページの名前で見る (はんにんダンスで踏んだ)
      ok(await swPage.evaluate(() => document.title.length > 0 && document.body.children.length > 0).catch(() => false),
        'ネットにつながらなくても開ける');
      await swCtx.setOffline(false);
    }

    section('エラー');
    ok(errors.length === 0, errors.length ? '画面のエラー: ' + errors.join(' / ') : 'JS エラーなし');
  } finally {
    await browser.close();
    server.kill();
  }

  console.log(`\n${passed} 件合格 / ${failed} 件失敗`);
  process.exit(failed ? 1 : 0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
