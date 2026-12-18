{
// ================== CÀI ĐẶT — sửa ở đây ==================
// Bỏ ảnh vào thư mục images/ rồi ghi tên file, ví dụ ["images/1.jpg", "images/2.jpg"].
// Để trống thì trang tự tạo ảnh mẫu.
const PHOTOS = Array.from({length: 15}, (_, i) => `images/${i + 1}.jpg`);
const WISHES = ["Ấm áp mùa đông ❄️", "Kỷ niệm thật đẹp 🎁", "Bình an & yêu thương ♡", "Luôn rạng rỡ nhé 🎄",
  "Merry Christmas! 🎁", "Mùa Noel thật vui 🌟", "Giáng sinh an lành ✨", "Ước mơ thành thật ✨", "Mùa đông ấm áp ❄️",
  "Luôn mỉm cười nhé 😊", "Happy Holidays 🎅", "Cười thật nhiều nha 💫", "Mọi điều tốt đẹp nhất 🍀", "Đêm Noel lung linh 🕯️",
  "Bên nhau thật lâu ♡", "Năm mới thật rực rỡ 🎆", "Hạnh phúc trọn vẹn 💝", "Sức khỏe dồi dào 🌿", "Ấm lòng mỗi ngày ☕",
  "Tuyết rơi, nhớ cậu ❄️", "Ông già Noel ghé thăm 🎅", "Có tớ ở đây rồi 🤍", "Mọi ước mơ đều thành sự thật 🌠",
  "Jingle bells, jingle all the way 🔔", "Cảm ơn vì đã xuất hiện 💌", "Merry Xmas 🦌", "Dịu dàng như tuyết đầu mùa ❄️",
  "Vui vẻ cả mùa đông ⛄", "Mãi là cô gái đáng yêu 🌸", "Christmas vibes 🎶"];
// Nhạc: để trống = trang tự chơi Jingle Bells và We Wish You a Merry Christmas.
// Muốn dùng bài riêng thì bỏ file mp3 vào thư mục music/ và ghi, ví dụ "music/noel.mp3".
const PASSCODE = "2412";                       // mật mã 4 số để mở quà
const HINT = "Gợi ý: ngày Giáng sinh (ngày + tháng)";
const AVATAR = "images/1.jpg";                             // ảnh trên màn mật khẩu, để trống = ảnh đầu tiên trong PHOTOS
// Nhạc, theo thứ tự ưu tiên: file mp3 riêng -> bài trên YouTube -> nhạc tự tạo (Jingle Bells).
const MUSIC_FILE = "";                 // ví dụ "music/noel.mp3"; để trống nếu không có file
const MUSIC_YOUTUBE = "F074LkX6zr4";   // MV chính thức "Hoà Nhịp Giáng Sinh" (MIN x Vincom) trên kênh MIN OFFICIAL
const MUSIC_START = 58.5;              // giây bắt đầu: câu "Ta đến với nhau không cách rời" (~0:58 trong MV)
const MUSIC_END = 0;                   // giây kết thúc đoạn rồi quay lại MUSIC_START; 0 = phát hết bài rồi lặp lại
const LETTER = `Ngoài kia gió đông đã khẽ về, ánh đèn Giáng sinh cũng bắt đầu thắp sáng khắp phố phường. Gửi cậu bức thư nhỏ này cùng thật nhiều hơi ấm giữa mùa đông se lạnh.

Chúc cậu một mùa Giáng sinh thật bình an, luôn giữ được nụ cười rạng rỡ trên môi và có những khoảnh khắc thật trọn vẹn bên gia đình, người thương.

Mong rằng dưới ánh sao đêm Noel, mọi điều dịu dàng nhất và những ước mơ cậu ấp ủ sẽ nhẹ nhàng trở thành hiện thực. Giáng sinh an lành nhé! ❄️✨`;
const SIGN = "With love, 🎄";
// ==========================================================

const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const DPR = Math.min(devicePixelRatio || 1, 1.25);
let W = innerWidth, H = innerHeight;
let state = 'lock';            // lock -> tree -> reading -> gift
let t0 = performance.now();

// ---------- Ảnh mẫu ----------
function samplePhoto(i){
  const c = document.createElement('canvas'); c.width = 300; c.height = 400; const x = c.getContext('2d');
  const hs = [[95,40],[20,340],[200,160],[45,15],[150,110],[320,280],[180,210],[0,30]][i % 8];
  const g = x.createLinearGradient(0,0,0,400); g.addColorStop(0, `hsl(${hs[0]},45%,70%)`); g.addColorStop(1, `hsl(${hs[1]},40%,40%)`);
  x.fillStyle = g; x.fillRect(0,0,300,400);
  x.fillStyle = 'rgba(255,255,255,.35)';
  for (let k=0;k<26;k++){ x.beginPath(); x.arc((k*97 + i*41) % 300, (k*53 + i*29) % 260, 2 + k % 3, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(255,255,255,.9)';
  x.beginPath(); x.arc(150,170,42,0,7); x.fill();
  x.beginPath(); x.ellipse(150,335,82,98,0,Math.PI,0); x.fill();
  x.font = '44px serif'; x.textAlign = 'center'; x.fillText(['🎄','🎁','⛄','❄️','🦌','🔔','⭐','🎅'][i % 8], 238, 64);
  x.fillStyle = 'rgba(40,40,40,.75)'; x.font = '600 24px Lora, serif'; x.fillText('Ảnh ' + (i+1), 150, 388);
  return c.toDataURL('image/jpeg', .82);
}
const photos = PHOTOS.length ? PHOTOS : Array.from({length: 24}, (_, i) => samplePhoto(i));

// ---------- Canvas ----------
const sky = $('sky'), sk = sky.getContext('2d');
const tree = $('tree'), tc = tree.getContext('2d');
const fly = $('fly'), fc = fly.getContext('2d');
function resize(){
  W = innerWidth; H = innerHeight;
  for (const c of [sky, tree, fly, ground]){ c.width = W*DPR; c.height = H*DPR; c.getContext('2d').setTransform(DPR,0,0,DPR,0,0); }
  layoutTree(); paintStars();
  if (typeof falling !== 'undefined' && falling) layoutLanes();
}

// ---------- Bầu trời: sao + tuyết ----------
const stars = Array.from({length: 220}, () => ({x: Math.random(), y: Math.random()*.85, r: rand(.3, 1.1), p: rand(0, 6)}));
const snow = Array.from({length: 70}, () => ({x: Math.random(), y: Math.random(), r: rand(.6, 1.8), v: rand(.00025, .0008), w: rand(0, 6)}));
const starLayer = document.createElement('canvas');
function paintStars(){
  starLayer.width = W*DPR; starLayer.height = H*DPR; const x = starLayer.getContext('2d'); x.scale(DPR, DPR); x.fillStyle = '#dfe9f5';
  stars.forEach((s, i) => { if (i % 6){ x.globalAlpha = .25 + .4*Math.random(); x.fillRect(s.x*W, s.y*H, s.r*1.6, s.r*1.6); } });
}
function drawSky(t){
  sk.clearRect(0,0,W,H);
  sk.drawImage(starLayer, 0, 0, W, H);
  sk.fillStyle = '#dfe9f5';
  for (let i = 0; i < stars.length; i += 6){ const s = stars[i]; sk.globalAlpha = .35 + .35*Math.sin(t/700 + s.p); sk.fillRect(s.x*W, s.y*H, s.r*1.8, s.r*1.8); }
  for (const f of snow){ f.y += f.v; f.w += .01; if (f.y > 1) { f.y = -.02; f.x = Math.random(); }
    sk.globalAlpha = .55; sk.fillStyle = '#fff'; sk.fillRect(f.x*W + Math.sin(f.w)*12, f.y*H, f.r*1.5, f.r*1.5); }
  sk.globalAlpha = 1;
}

// ---------- Cây thông 3D bằng hạt ----------
const TEALS = ['#a9e3cf','#c4efe0','#8fd6bf','#dff7ee','#b8e8f0','#9ccfc0'];
let T = {}, dots = [], orns = [], gifts = [], lights = [];
// ảnh quầng sáng vẽ sẵn cho từng màu đèn (vẽ ảnh nhanh hơn nhiều so với tô gradient mỗi khung hình)
const LIGHT_COLORS = ['#fff4d6', '#ffd36b', '#ff6b81', '#7cc8ff', '#ff9ee0', '#9dffb8', '#ffb067'];
const glowSprite = {};
for (const c of LIGHT_COLORS){
  const cv = document.createElement('canvas'); cv.width = cv.height = 48; const x = cv.getContext('2d');
  const g = x.createRadialGradient(24, 24, 0, 24, 24, 24);
  g.addColorStop(0, '#ffffff'); g.addColorStop(.12, c); g.addColorStop(.35, c + '88'); g.addColorStop(1, c + '00');
  x.fillStyle = g; x.fillRect(0, 0, 48, 48); glowSprite[c] = cv;
}
const GROW = 3.6;              // giây để cây mọc xong
const TINSEL_TIME = GROW;      // dải kim tuyến chạy từ gốc lên ngọn cùng lúc với cây mọc
const TINSEL_REPEAT = 0;       // nghỉ bao nhiêu giây rồi chạy lại; 0 = chỉ chạy một lần
let rot = 0, rotVel = .006, dragX = null;   // góc xoay quanh thân cây
const TILT = .22;              // nhìn hơi từ trên xuống
function radiusAt(h){ const tier = (h*5) % 1; return T.BW * (1 - h) * (.8 + .22*(1 - tier)); }
function layoutTree(){
  const baseY = frontY(W/2) + 2;
  const TH = Math.min(H*.6, W*1.05);
  const BW = TH*.36;
  T = {cx: W/2, baseY, TH, BW, topY: baseY - TH};
  const n = W < 600 ? 3200 : 5200;
  dots = Array.from({length: n}, () => {
    const h = Math.pow(Math.random(), 1.2) * .97 + .015;
    const bright = Math.random() < .07;
    return { h, ang: rand(0, 6.283), rf: .45 + .55*Math.sqrt(Math.random()), dy: rand(-4, 4),
      r: bright ? rand(1.8, 2.8) : rand(.9, 1.9),
      c: bright ? pick(['#fff6d8','#ffd98a','#ffc2d6','#d6f2ff']) : pick(TEALS),
      a: bright ? 1 : rand(.65, 1), p: rand(0, 6), sx: 0, sy: 0, vx: 0, vy: 0 };
  }).sort((a, b) => a.c < b.c ? -1 : 1);
  // dây kim tuyến: xoắn ốc quanh cây
  orns = Array.from({length: Math.round(TH/6)}, () => ({ h: rand(.06, .9), ang: rand(0, 6.283), rf: .97, r: rand(2.2, 3.8),
    c: pick(['#ff9ec0','#ffd98a','#9fd8ff','#f5f5ff','#e7a6ff']), bow: Math.random() < .5 }));
  // đèn nhấp nháy ngẫu nhiên trên cây
  lights = Array.from({length: W < 600 ? 55 : 90}, () => ({ h: rand(.04, .92), ang: rand(0, 6.283), rf: rand(.88, 1.02),
    c: pick(LIGHT_COLORS), sp: rand(.6, 2.2), p: rand(0, 6.283), size: rand(.8, 1.4), steady: Math.random() < .35 }));
  const gw = BW*.17;
  gifts = [[-2.4,.9],[-1.3,1.1],[-.2,.8],[1,1.15],[2.2,.9],[3.1,.7]].map(([o, s], i) => ({ x: T.cx + o*gw*.95 - gw/2, w: gw*s, h: gw*s*(.8 + (i%2)*.25), c: i % 2 ? '#f1e6c8' : '#e9eef7' }));
}
// chiếu một điểm 3D (h, góc, tỉ lệ bán kính) ra màn hình
function proj(h, ang, rf, dy = 0){
  const r = radiusAt(h) * rf, X = r*Math.cos(ang + rot), Z = r*Math.sin(ang + rot), Y = h*T.TH;
  const f = T.TH*2.6, k = f / (f + Z);
  const cy0 = T.baseY - T.TH*.5;
  return { x: T.cx + X*k, y: cy0 + ((T.baseY - Y + dy) - cy0)*k + Z*TILT*.35, k, depth: Z / (T.BW || 1) };   // depth -1 = gần, 1 = xa
}
let burst = 0;
function drawTree(t){
  tc.clearRect(0,0,W,H);
  if (state === 'lock') return;
  const sec = (t - t0)/1000;
  const grow = Math.min(1, sec / GROW);
  const fade = burst ? Math.max(0, 1 - (t - burst)/2200) : 1;
  if (burst && fade <= 0) return;
  if (!burst && dragX === null) rot += rotVel;
  if (dragX === null) rotVel += (.006*Math.sign(rotVel || 1) - rotVel) * .02;   // quán tính rồi về tốc độ tự xoay
  const {cx, baseY, TH, BW, topY} = T;

  if (!burst){
    tc.globalAlpha = Math.min(1, sec*3);
    tc.fillStyle = '#6b4a2f'; tc.fillRect(cx - BW*.045, baseY - TH*.07, BW*.09, TH*.08);
    tc.fillStyle = '#a07650';
    for (let k=0;k<20;k++) tc.fillRect(cx - BW*.04 + (k%4)*BW*.022, baseY - TH*.065 + Math.floor(k/4)*TH*.014, 1.4, 1.4);
  }
  let lastC = '';
  for (const d of dots){
    const k = Math.min(1, (grow*1.08 - d.h) * 6);
    if (k <= 0) continue;
    let x, y, shade = 1, size = d.r;
    if (burst){ if (!d.sx) continue; d.sx += d.vx; d.sy += d.vy; d.vy -= .015; d.vx *= .99; x = d.sx; y = d.sy; }
    else {
      const q = proj(d.h, d.ang, d.rf, d.dy + (1 - k)*18);
      x = d.sx = q.x; y = d.sy = q.y; shade = .45 + .55*(1 - (q.depth + 1)/2); size = d.r*q.k;
    }
    tc.globalAlpha = d.a * k * fade * shade * (.7 + .3*Math.sin(t/380 + d.p));
    if (d.c !== lastC){ tc.fillStyle = lastC = d.c; } tc.fillRect(x - size/2, y - size/2, size, size);
  }
  if (burst){ tc.globalAlpha = 1; return; }

  for (const o of orns){
    const k = Math.min(1, (grow*1.08 - o.h) * 5); if (k <= 0) continue;
    const q = proj(o.h, o.ang, o.rf), r = o.r*q.k;
    tc.globalAlpha = k * (.2 + .8*(1 - (q.depth + 1)/2)) * (.75 + .25*Math.sin(t/300 + o.ang*9));
    tc.strokeStyle = o.c; tc.lineWidth = 1.2;
    if (o.bow){ tc.beginPath(); tc.ellipse(q.x - r*.7, q.y, r*.7, r*.5, 0, 0, 7); tc.ellipse(q.x + r*.7, q.y, r*.7, r*.5, 0, 0, 7); tc.stroke(); }
    else { tc.fillStyle = o.c; tc.beginPath(); tc.arc(q.x, q.y, r*.8, 0, 7); tc.fill(); }
  }
  // dải kim tuyến vàng: chạy xoắn ốc từ gốc lên ngọn, đuôi thu dần rồi tan vào ngôi sao
  let starBoost = 0;
  const TAIL = .45, period = TINSEL_REPEAT > 0 ? TINSEL_TIME*(1 + TAIL) + TINSEL_REPEAT : Infinity;
  const local = sec;                                           // bắt đầu cùng lúc cây mọc
  if (local > 0){
    const x = (local % period) / TINSEL_TIME;                  // 0..1: đầu dải đi lên; 1..1.45: đuôi rút vào sao
    if (x < 1 + TAIL){
      const head = Math.min(1, x), tail = Math.max(0, x - TAIL);
      const buckets = [[], [], [], [], []]; let prev = null;
      for (let u = tail; u <= head; u += .004){
        const q = proj(.03 + u*.95, u*Math.PI*2*5, 1.06);
        const life = Math.pow((u - (x - TAIL)) / TAIL, 1.4);        // sáng ở đầu, mờ dần về đuôi
        const a = Math.max(0, Math.min(1, life)) * (.3 + .7*(1 - (q.depth + 1)/2));
        if (prev) buckets[Math.min(4, Math.floor(a * 5))].push(prev.x, prev.y, q.x, q.y);
        prev = q;
      }
      tc.lineCap = 'round';
      buckets.forEach((seg, i) => {
        if (!seg.length) return;
        tc.beginPath(); for (let j = 0; j < seg.length; j += 4){ tc.moveTo(seg[j], seg[j+1]); tc.lineTo(seg[j+2], seg[j+3]); }
        const a = (i + .5)/5;
        tc.globalAlpha = a*.3; tc.strokeStyle = '#ffd98a'; tc.lineWidth = 6; tc.stroke();
        tc.globalAlpha = a; tc.strokeStyle = '#ffe3a0'; tc.lineWidth = 2; tc.stroke();
      });
      if (x < 1 && prev){                                          // đốm sáng ở đầu dải
        const g = tc.createRadialGradient(prev.x, prev.y, 0, prev.x, prev.y, 10);
        g.addColorStop(0, 'rgba(255,245,210,.95)'); g.addColorStop(1, 'rgba(255,220,140,0)');
        tc.globalAlpha = 1; tc.fillStyle = g; tc.beginPath(); tc.arc(prev.x, prev.y, 10, 0, 7); tc.fill();
      }
      if (x > .9) starBoost = Math.sin(Math.min(1, (x - .9) / (TAIL + .1)) * Math.PI);   // sao loé sáng khi dải tan vào
    }
  }
  // đèn: mỗi bóng sáng lên rồi tắt theo nhịp riêng, một số bóng sáng dịu liên tục
  const LS = Math.max(16, TH*.06);
  tc.globalCompositeOperation = 'lighter';
  for (const L of lights){
    const k = Math.min(1, (grow*1.08 - L.h) * 5); if (k <= 0) continue;
    const q = proj(L.h, L.ang, L.rf), front = 1 - (q.depth + 1)/2;
    const blink = Math.pow(Math.max(0, Math.sin(t/1000*L.sp + L.p)), 3);
    const a = k * (.25 + .75*front) * (L.steady ? .55 + .3*Math.sin(t/700*L.sp + L.p) : .15 + .85*blink);
    if (a < .02) continue;
    const sz = LS * L.size * q.k * (.75 + .35*blink);
    tc.globalAlpha = Math.min(1, a); tc.drawImage(glowSprite[L.c], q.x - sz/2, q.y - sz/2, sz, sz);
  }
  tc.globalCompositeOperation = 'source-over';
  const gk = Math.min(1, Math.max(0, (sec - GROW*.9) / 1));
  if (gk > 0){
    tc.globalAlpha = gk * .9; tc.lineWidth = 1.2;
    for (const g of gifts){
      const y = baseY + 2 - g.h;
      tc.strokeStyle = g.c; tc.strokeRect(g.x, y, g.w, g.h);
      tc.beginPath(); tc.moveTo(g.x + g.w/2, y); tc.lineTo(g.x + g.w/2, y + g.h); tc.moveTo(g.x, y + g.h*.3); tc.lineTo(g.x + g.w, y + g.h*.3); tc.stroke();
      tc.beginPath(); tc.ellipse(g.x + g.w/2 - 4, y - 3, 4, 3, 0, 0, 7); tc.ellipse(g.x + g.w/2 + 4, y - 3, 4, 3, 0, 0, 7); tc.stroke();
    }
  }
  const sk2 = Math.min(1, Math.max(0, (sec - GROW) / .8));
  if (sk2 > 0){
    const top = proj(.985, 0, 0), sx = top.x, sy = top.y - 6, R = Math.max(9, TH*.03) * (1 + .06*Math.sin(t/260) + .45*starBoost);
    const g = tc.createRadialGradient(sx, sy, 0, sx, sy, R*3.2);
    g.addColorStop(0, `rgba(255,225,150,${.55 + .4*starBoost})`); g.addColorStop(1, 'rgba(255,225,150,0)');
    tc.globalAlpha = sk2; tc.fillStyle = g; tc.beginPath(); tc.arc(sx, sy, R*3.2, 0, 7); tc.fill();
    tc.fillStyle = '#ffdc7a'; tc.beginPath();
    const spin = Math.cos(rot*1.5);                       // sao xoay theo cây (dẹt lại khi quay nghiêng)
    for (let i=0;i<10;i++){ const r = i%2 ? R*.45 : R, a = -Math.PI/2 + i*Math.PI/5; tc.lineTo(sx + r*Math.cos(a)*(.35 + .65*Math.abs(spin)), sy + r*Math.sin(a)); }
    tc.fill();
  }
  tc.globalAlpha = 1;
}
// kéo để xoay cây
tree.addEventListener('pointerdown', e => { if (state !== 'tree') return; dragX = e.clientX; tree.setPointerCapture(e.pointerId); tree.classList.add('drag'); });
tree.addEventListener('pointermove', e => { if (dragX === null) return; const dx = e.clientX - dragX; rot += dx*.008; rotVel = Math.max(-.08, Math.min(.08, dx*.004)) || rotVel; dragX = e.clientX; });
const endDrag = () => { dragX = null; tree.classList.remove('drag'); };
tree.addEventListener('pointerup', endDrag); tree.addEventListener('pointercancel', endDrag);
addEventListener('keydown', e => { if (state !== 'tree') return; if (e.key === 'ArrowLeft') rotVel = -.05; if (e.key === 'ArrowRight') rotVel = .05; });

// ---------- Mặt đất tuyết sống động ----------
const ground = $('ground'), gc = ground.getContext('2d');
const hillH = () => Math.max(90, Math.min(H*.17, 170));
// mặt đồi trước (cố định, cây đứng trên đó) và đồi sau (lượn chậm)
const frontY = x => { const u = x / W; return H - hillH()*(.7 + .12*Math.cos((u - .5)*Math.PI*2) + .035*Math.sin(u*11 + 1)); };
const backY = (x, t) => { const u = x / W; return H - hillH()*(.98 + .14*Math.sin(u*Math.PI*2.2 + t/6000) + .05*Math.sin(u*9 - t/3500)); };
const glints = Array.from({length: 110}, () => ({u: Math.random(), d: Math.random(), sp: rand(.5, 2.2), p: rand(0, 6.28)}));
let drifts = [];
function drawGround(t){
  gc.clearRect(0, 0, W, H);
  const step = Math.max(8, W/90);
  // đồi sau
  gc.beginPath(); gc.moveTo(0, H);
  for (let x = 0; x <= W + step; x += step) gc.lineTo(x, backY(x, t));
  gc.lineTo(W, H); gc.closePath();
  let g = gc.createLinearGradient(0, H - hillH()*1.15, 0, H); g.addColorStop(0, '#dfe8f2'); g.addColorStop(1, '#b3c3d5');
  gc.globalAlpha = .7; gc.fillStyle = g; gc.fill();
  // đồi trước
  gc.beginPath(); gc.moveTo(0, H);
  for (let x = 0; x <= W + step; x += step) gc.lineTo(x, frontY(x));
  gc.lineTo(W, H); gc.closePath();
  g = gc.createLinearGradient(0, H - hillH()*.85, 0, H); g.addColorStop(0, '#f6f9fd'); g.addColorStop(.5, '#dbe5f0'); g.addColorStop(1, '#a9bacd');
  gc.globalAlpha = 1; gc.fillStyle = g; gc.fill();
  // viền sáng mép đồi
  gc.beginPath(); for (let x = 0; x <= W + step; x += step) x ? gc.lineTo(x, frontY(x) + 1) : gc.moveTo(x, frontY(x) + 1);
  gc.strokeStyle = 'rgba(255,255,255,.9)'; gc.lineWidth = 1.5; gc.stroke();
  // tuyết lấp lánh trên mặt đất
  for (const s of glints){
    const x = s.u * W, y = frontY(x) + 4 + s.d * (H - frontY(x) - 8);
    const a = Math.pow(Math.max(0, Math.sin(t/1000*s.sp + s.p)), 6);
    if (a < .05) continue;
    const r = 1 + a*2.2;
    gc.globalAlpha = a; gc.fillStyle = '#ffffff';
    gc.fillRect(x - r, y - .5, r*2, 1); gc.fillRect(x - .5, y - r, 1, r*2);
  }
  // gió thổi tuyết bay là là trên mặt đồi
  if (drifts.length < (W < 600 ? 25 : 45) && Math.random() < .35)
    drifts.push({x: W + rand(0, 40), off: rand(-6, 10), v: rand(.6, 1.8), r: rand(.7, 1.9), p: rand(0, 6), a: rand(.4, .85), life: 0});
  gc.fillStyle = '#ffffff';
  drifts = drifts.filter(d => d.x > -20);
  for (const d of drifts){
    d.x -= d.v; d.life += .016;
    const y = frontY(d.x) - 3 - Math.abs(Math.sin(d.x/38 + d.p))*14 + d.off*.3;
    gc.globalAlpha = d.a * Math.min(1, d.life*2);
    gc.beginPath(); gc.arc(d.x, y, d.r, 0, 7); gc.fill();
  }
  gc.globalAlpha = 1;
}

// ---------- Bướm nét sáng ----------
const bflies = Array.from({length: 9}, (_, i) => ({
  x: rand(.05, .95), y: rand(.08, .7), a: rand(0, 6.28), s: rand(12, 19), sp: rand(.0006, .0012),
  f: rand(5, 8), p: rand(0, 6), c: ['#d8c8ff','#cfe3ff','#ffd98a','#f3c4ff','#e9eaff'][i % 5] }));
let flyAlpha = 0;
function drawFlies(t){
  fc.clearRect(0,0,W,H);
  if (state === 'lock') return;
  const sec = (t - t0)/1000;
  const target = state === 'gift' ? 0 : sec > GROW + .4 ? 1 : 0;
  flyAlpha += (target - flyAlpha) * .03;
  if (flyAlpha < .01) return;
  fc.lineWidth = 1.3; fc.lineJoin = 'round';
  for (const b of bflies){
    b.a += Math.sin(t/900 + b.p) * .03;
    b.x += Math.cos(b.a) * b.sp; b.y += Math.sin(b.a) * b.sp * .8;
    if (b.x < .03 || b.x > .97) b.a = Math.PI - b.a;
    if (b.y < .05 || b.y > .75) b.a = -b.a;
    b.x = Math.min(.97, Math.max(.03, b.x)); b.y = Math.min(.75, Math.max(.05, b.y));
    const x = b.x*W, y = b.y*H, flap = .25 + .75*Math.abs(Math.sin(t/1000*b.f + b.p)), s = b.s * Math.min(1.2, Math.max(.75, W/1100));
    fc.save(); fc.translate(x, y); fc.rotate(Math.cos(b.a)*.35);
    fc.strokeStyle = b.c;
    for (const side of [-1, 1]){
      fc.save(); fc.scale(side*flap, 1); fc.beginPath();
      fc.moveTo(0, 0); fc.bezierCurveTo(s*.2, -s*1.2, s*1.1, -s*1.05, s*.75, -s*.15); fc.closePath();
      fc.moveTo(0, 0); fc.bezierCurveTo(s*.85, s*.05, s*.85, s*.85, s*.25, s*.7); fc.closePath();
      fc.globalAlpha = flyAlpha*.22; fc.lineWidth = 4; fc.stroke();
      fc.globalAlpha = flyAlpha*.95; fc.lineWidth = 1.3; fc.stroke(); fc.restore();
    }
    fc.beginPath(); fc.moveTo(0, -s*.35); fc.lineTo(0, s*.45); fc.stroke();
    fc.restore();
  }
  fc.globalAlpha = 1;
}

// ---------- Thư ----------
$('letterText').textContent = LETTER;
$('sign').textContent = SIGN;
$('mail').addEventListener('click', () => {
  state = 'reading'; $('mail').classList.remove('hint');
  document.body.classList.add('reading'); $('letterWrap').classList.add('show'); $('openGift').focus({preventScroll: true});
});
function closeLetter(){ state = 'tree'; document.body.classList.remove('reading'); $('letterWrap').classList.remove('show'); }
$('closeLetter').addEventListener('click', closeLetter);
$('letterWrap').addEventListener('click', e => { if (e.target === e.currentTarget) closeLetter(); });
addEventListener('keydown', e => { if (e.key === 'Escape'){ if ($('lightbox').classList.contains('show')){ $('lightbox').classList.remove('show'); paused = false; } else if (state === 'reading') closeLetter(); } });

// ---------- Mở quà: cây tan ra, ảnh + lời chúc trôi 3D ----------
$('openGift').addEventListener('click', () => {
  $('letterWrap').classList.remove('show'); document.body.classList.remove('reading');
  state = 'gift'; burst = performance.now();
  for (const d of dots){ const a = rand(0, 6.28), sp = rand(.3, 2.2); d.vx = Math.cos(a)*sp; d.vy = Math.sin(a)*sp - .6; }
  setTimeout(buildMemories, 1600);
});
const mem = $('memories'); let items = [];
// Ảnh và lời chúc rơi theo từng cột chia đều màn hình. Trong một cột mọi thứ rơi cùng tốc độ
// và cách nhau đều, nên không chồng lên nhau; chạm đáy thì quay lại đỉnh cột: vòng lặp vô hạn.
let lanes = [];
function layoutLanes(){
  const photoW = items.find(i => !i.wish)?.el.offsetWidth || 110;
  const cols = Math.max(3, Math.min(9, Math.round(W / (photoW * 1.65))));
  const laneW = W / cols;
  const depthPattern = [1.12, .86, 1.04, .8, 1.18, .92, 1, .84, 1.1];
  // chia ảnh rồi lời chúc lần lượt vào các cột, ảnh và chữ xen kẽ trong mỗi cột
  const phs = items.filter(i => !i.wish), ws = items.filter(i => i.wish);
  lanes = Array.from({length: cols}, (_, c) => ({ x: (c + .5) * laneW, z: depthPattern[c % depthPattern.length], list: [] }));
  const perLane = Array.from({length: cols}, () => ({p: [], w: []}));
  phs.forEach((it, i) => perLane[i % cols].p.push(it));
  ws.forEach((it, i) => perLane[(i + 1) % cols].w.push(it));
  perLane.forEach((pl, c) => { const L = lanes[c].list; while (pl.p.length || pl.w.length){ if (pl.p.length) L.push(pl.p.shift()); if (pl.w.length) L.push(pl.w.shift()); } });
  for (const lane of lanes){
    lane.v = (.5 + lane.z*.55) * (H/800 + .45);
    for (const it of lane.list){
      if (it.wish){ it.el.style.maxWidth = Math.round(laneW*.92 / lane.z) + 'px'; it.el.style.whiteSpace = 'normal'; it.el.style.textAlign = 'center'; }
      it.w = it.el.offsetWidth; it.h = it.el.offsetHeight;
      it.z = lane.z; it.sw = Math.min(12, laneW*.06); it.sp = rand(.4, .9); it.p = rand(0, 6); it.r0 = it.wish ? 0 : rand(-9, 9);
      it.el.style.zIndex = Math.round(lane.z*100);
    }
    // khoảng cách giữa tâm hai tấm liền nhau = nửa chiều cao (đã phóng) của mỗi tấm + 50px
    const n = lane.list.length, gap = k => (lane.list[k].h + lane.list[(k + 1) % n].h) * lane.z / 2 + 50;
    const need = lane.list.reduce((a, _, k) => a + gap(k), 0);
    lane.len = Math.max(H + 300, need);
    const extra = (lane.len - need) / n;
    let c = rand(0, lane.len);                                              // mỗi cột lệch pha ngẫu nhiên
    lane.list.forEach((it, k) => { it.c = c; c -= gap(k) + extra; });
    const bottom = H + 30 + 150;                                              // giữ mọi tâm trong một vòng [bottom - len, bottom]
    for (const it of lane.list){ while (it.c > bottom) it.c -= lane.len; while (it.c < bottom - lane.len) it.c += lane.len; it.y = it.c - it.h/2; }
  }
}
// Tạo sẵn ảnh + lời chúc ngay khi mở trang (ẩn), để ảnh tải trước trong lúc nhập mật khẩu và xem cây
function prepareMemories(){
  const small = W < 600, nPh = Math.max(small ? 14 : 24, photos.length);
  const list = [...Array.from({length: nPh}, (_, i) => ({ph: photos[i % photos.length]})), ...(small ? WISHES.slice(0, 16) : WISHES).map(w => ({w}))]
    .sort(() => Math.random() - .5);
  mem.innerHTML = list.map(o => o.ph ? `<div class="m ph"><img alt="Ảnh kỷ niệm"></div>` : `<div class="m wish"></div>`).join('');
  items = [...mem.children].map((el, i) => {
    const o = list[i];
    if (o.ph){ const img = el.querySelector('img'); img.loading = 'eager'; img.decoding = 'async'; img.src = o.ph; }
    else el.textContent = o.w;
    return {el, wish: !!o.w};
  });
}
let falling = false;
function buildMemories(){
  falling = true;
  layoutLanes();
  document.body.classList.add('gift');
}
let paused = false;
function drawMemories(t){
  if (!falling || paused) return;
  for (const lane of lanes) for (const it of lane.list){
    it.y += lane.v;
    if (it.y + it.h/2 > H + 180) it.y -= lane.len;                                  // quay lại đỉnh, giữ nguyên khoảng cách
    const x = lane.x + Math.sin(t/1000*it.sp + it.p)*it.sw;
    const r = it.wish ? Math.sin(t/1500*it.sp + it.p)*3 : it.r0 + Math.sin(t/1200*it.sp + it.p)*6;
    it.el.style.transform = `translate(${x - it.w/2}px,${it.y}px) rotate(${r.toFixed(1)}deg) scale(${it.z})`;
    it.el.style.opacity = (.6 + .4*(it.z - .8)/.38).toFixed(2);
  }
}
mem.addEventListener('click', e => {
  const hit = e.target.closest('.ph');
  if (hit){ $('lightImg').src = hit.querySelector('img').src; $('lightImg').alt = 'Ảnh kỷ niệm phóng to'; $('lightbox').classList.add('show'); paused = true; }
});
$('lightbox').addEventListener('click', () => { $('lightbox').classList.remove('show'); paused = false; });


// ---------- Nhạc Giáng sinh ----------
// Tự tổng hợp bằng Web Audio (hai bài dân gian, không có bản quyền): giai điệu + chuông + bass + tiếng lục lạc.
const NOTE = n => { const m = n.match(/^([A-G])(#?)(\d)$/); const i = {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]] + (m[2] ? 1 : 0); return 440 * Math.pow(2, (i + (m[3] - 4)*12 - 9)/12); };
const parse = str => str.trim().split(/\s+/).map(t => { const [n, d] = t.split(':'); return [n === 'R' ? 0 : NOTE(n), parseFloat(d)]; });
const SONGS = [
  { bpm: 168, bass: 'C3:2 C3:2 C3:2 C3:2 C3:2 C3:2 C3:2 C3:2 F3:2 F3:2 C3:2 C3:2 D3:2 D3:2 G3:2 G3:2 C3:2 C3:2 C3:2 C3:2 C3:2 C3:2 C3:2 C3:2 F3:2 F3:2 C3:2 C3:2 G3:2 G3:2 C3:4',
    mel: 'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1 F5:1 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4' },
  { bpm: 150, bass: 'G2:1 G3:3 C3:3 A2:3 D3:3 B2:3 E3:3 C3:1.5 D3:1.5 G3:3 R:1',
    mel: 'D5:1 G5:1 G5:.5 A5:.5 G5:.5 F#5:.5 E5:1 C5:1 E5:1 A5:1 A5:.5 B5:.5 A5:.5 G5:.5 F#5:1 D5:1 D5:1 B5:1 B5:.5 C6:.5 B5:.5 A5:.5 G5:1 E5:1 D5:.5 D5:.5 E5:1 A5:1 F#5:1 G5:3 R:1' }
];
let actx = null, master = null, songIx = 0, nextTimer = null, playing = false, audioEl = null;
function tone(f, t, dur, type, vol, decay){
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01);
  g.gain.exponentialRampToValueAtTime(.0008, t + (decay || dur));
  o.connect(g).connect(master); o.start(t); o.stop(t + (decay || dur) + .05);
}
function jingle(t){
  const len = actx.sampleRate * .08, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0);
  for (let i=0;i<len;i++) d[i] = (Math.random()*2 - 1) * Math.pow(1 - i/len, 3);
  const src = actx.createBufferSource(), hp = actx.createBiquadFilter(), g = actx.createGain();
  hp.type = 'highpass'; hp.frequency.value = 6500; g.gain.value = .09;
  src.buffer = buf; src.connect(hp).connect(g).connect(master); src.start(t);
}
function playSong(){
  const song = SONGS[songIx % SONGS.length]; songIx++;
  const beat = 60 / song.bpm, start = actx.currentTime + .1;
  let t = start;
  for (const [f, d] of parse(song.mel)){
    if (f){ tone(f, t, d*beat*.9, 'triangle', .16, d*beat*.95); tone(f*2, t, .5, 'sine', .05, .9); }   // giai điệu + tiếng chuông
    t += d*beat;
  }
  const end = t; t = start;
  for (const [f, d] of parse(song.bass)){ if (f) tone(f, t, d*beat, 'sine', .14, d*beat*.9); t += d*beat; }
  for (let b = start; b < end; b += beat) jingle(b);
  nextTimer = setTimeout(() => playing && playSong(), (end - actx.currentTime + 1.4) * 1000);
}

// --- YouTube: trình phát ẩn, chỉ lấy tiếng ---
let ytPlayer = null, ytReady = false, ytFailed = !MUSIC_YOUTUBE, ytLoop = null;
if (MUSIC_YOUTUBE){
  const box = document.createElement('div'); box.id = 'ytBox';
  box.style.cssText = 'position:fixed;left:0;bottom:0;width:200px;height:200px;opacity:0;pointer-events:none;z-index:-1';
  box.innerHTML = '<div id="ytPlayer"></div>'; document.body.appendChild(box);
  window.onYouTubeIframeAPIReady = () => {
    try {
      ytPlayer = new YT.Player('ytPlayer', { width: 200, height: 200, videoId: MUSIC_YOUTUBE,
        playerVars: { start: Math.floor(MUSIC_START), controls: 0, playsinline: 1, disablekb: 1, rel: 0 },
        events: {
          onReady: () => { ytReady = true; if (playing && !actx) ytPlay(); },
          onError: () => { ytFailed = true; if (playing){ playing = false; startMusic(); } },
          onStateChange: e => { if (e.data === 0 && playing) ytPlay(); }       // hết bài -> lặp lại từ MUSIC_START
        } });
    } catch (err) { ytFailed = true; }
  };
  const tag = document.createElement('script'); tag.src = 'https://www.youtube.com/iframe_api';
  tag.onerror = () => { ytFailed = true; };
  document.head.appendChild(tag);
  setTimeout(() => { if (!ytReady) ytFailed = true; }, 8000);   // bị chặn (ví dụ trong bản xem trước) thì dùng nhạc tự tạo
}
let ytStarted = false;
function ytPlay(){
  if (!ytStarted || ytPlayer.getPlayerState() === 0){ ytPlayer.seekTo(MUSIC_START, true); ytStarted = true; }
  ytPlayer.setVolume(80); ytPlayer.playVideo();
  clearInterval(ytLoop);
  if (MUSIC_END) ytLoop = setInterval(() => { if (playing && ytPlayer.getCurrentTime() >= MUSIC_END) ytPlayer.seekTo(MUSIC_START, true); }, 300);
}
async function startMusic(){
  if (playing) return;
  playing = true; $('music').classList.add('on'); $('music').setAttribute('aria-label', 'Tắt nhạc');
  try {
    if (MUSIC_FILE){
      if (!audioEl){
        audioEl = new Audio(MUSIC_FILE); audioEl.preload = 'auto';
        audioEl.addEventListener('loadedmetadata', () => { audioEl.currentTime = MUSIC_START; }, {once: true});
        // lặp lại đúng đoạn đã chọn
        audioEl.addEventListener('timeupdate', () => { if (MUSIC_END && audioEl.currentTime >= MUSIC_END) audioEl.currentTime = MUSIC_START; });
        audioEl.addEventListener('ended', () => { audioEl.currentTime = MUSIC_START; audioEl.play(); });
      }
      try { await audioEl.play(); return; }
      catch (err) { audioEl = null; }   // không mở được file thì dùng nhạc tự tạo
    }
    if (!ytFailed){
      if (ytReady) ytPlay();
      else setTimeout(() => { if (playing && !ytReady){ ytFailed = true; playing = false; startMusic(); } }, 8000);
      return;
    }
    actx = new (window.AudioContext || window.webkitAudioContext)();
    master = actx.createGain(); master.gain.value = .55; master.connect(actx.destination);
    await actx.resume(); playSong();
  } catch (e) { stopMusic(); }
}
function stopMusic(){
  playing = false; $('music').classList.remove('on'); $('music').setAttribute('aria-label', 'Bật nhạc');
  clearTimeout(nextTimer);
  if (audioEl) audioEl.pause();
  if (ytPlayer && ytReady) ytPlayer.pauseVideo();
  clearInterval(ytLoop);
  if (actx){ actx.close(); actx = null; }
}
$('music').addEventListener('click', e => { e.stopPropagation(); playing ? stopMusic() : startMusic(); });


// ---------- Màn nhập mật khẩu ----------
$('avatar').src = AVATAR || photos[0];
$('hint').textContent = HINT;
let code = '', busy = false;
const dotsEl = $('pin'), display = $('display');
const renderPin = () => { dotsEl.innerHTML = [0,1,2,3].map(i => `<b class="${i < code.length ? 'on' : ''}"></b>`).join(''); };
renderPin();
$('keys').innerHTML = ['1','2','3','4','5','6','7','8','9','C','0','⌫'].map(k =>
  `<button type="button" data-k="${k}" aria-label="${k === '⌫' ? 'Xóa một số' : k === 'C' ? 'Xóa hết' : k}">${k}</button>`).join('');
$('keys').addEventListener('click', e => { const b = e.target.closest('button'); if (b) press(b.dataset.k); });
addEventListener('keydown', e => {
  if (state !== 'lock') return;
  if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('⌫'); else if (e.key === 'Escape') press('C');
});
function press(k){
  if (state !== 'lock' || busy) return;
  if (k === 'C') code = ''; else if (k === '⌫') code = code.slice(0, -1); else if (code.length < 4) code += k;
  renderPin();
  if (code.length < 4) return;
  busy = true;
  if (code === PASSCODE){
    startMusic();                       // bật nhạc ngay trong lần bấm (trình duyệt chỉ cho phát nhạc khi người xem vừa chạm)
    display.classList.add('ok');
    setTimeout(unlock, 700);
  } else {
    display.classList.remove('shake'); void display.offsetWidth; display.classList.add('shake');
    setTimeout(() => { code = ''; busy = false; renderPin(); }, 500);
  }
}
function unlock(){
  $('lock').classList.add('gone');
  document.body.classList.add('open');
  state = 'tree'; t0 = performance.now();          // cây bắt đầu mọc từ lúc mở khóa
  setTimeout(() => state === 'tree' && $('mail').classList.add('hint'), (GROW + 1.2)*1000);
}

// tải trước mọi ảnh ngay khi mở trang
photos.forEach(src => { const im = new Image(); im.decoding = 'async'; im.src = src; });
prepareMemories();

// ---------- Vòng lặp ----------
addEventListener('resize', resize); resize();
// khi đang đọc thư, nền bị làm mờ nên dừng vẽ cảnh phía sau cho nhẹ máy
(function loop(t){ if (state !== 'reading'){ drawSky(t); drawTree(t); drawFlies(t); drawMemories(t); drawGround(t); } requestAnimationFrame(loop); })(performance.now());
}
