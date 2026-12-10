/* ==========================================================================
   TỰ DO XÁC THỰC — TRIỂN LÃM TƯƠNG TÁC MỘT CHẠM (5 PHÒNG + DẤU LẶNG)
   Dữ liệu thực nghiệm N = 263 học sinh THPT, N = 50 workshop, 8 phỏng vấn sâu.
   ========================================================================== */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs = {}, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  };
  const fmt = (n, d = 3) => n.toFixed(d).replace('.', ',');

  const NAMES = [
    'Mở đầu',
    'Chiếc lồng thuật toán',
    'Kính soi Ngụy tín',
    'Sợi dây cộng hưởng',
    'Chiếc gương năm trục',
    'Tấm thẻ nghỉ ngơi',
  ];
  const TOTAL_ROOMS = 5;
  const rooms = $$('.room');
  const state = {
    cur: 0,
    busy: false,
    visited: [true, false, false, false, false, false],
    done: [true, false, false, false, false, false],
  };

  const hud = $('#hudBottom');
  const where = $('#where');
  const tickBtns = $$('#ticks button');
  const prevBtn = $('#prevBtn');
  const nextBtn = $('#nextBtn');
  const curtain = $('#curtain');
  const curtainKicker = $('#curtainKicker');
  const curtainText = $('#curtainText');
  const pointer = { x: innerWidth * 0.55, y: innerHeight * 0.48 };

  /* ---------- Chuyển phòng mượt bằng rèm mực ---------- */
  function enterRoom(i, delay = 0) {
    const r = rooms[i];
    gsap.fromTo(
      $$('.line > span', r),
      { yPercent: 118 },
      { yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: 0.08, delay }
    );
    gsap.fromTo(
      $$('[data-in]', r),
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.85, ease: 'expo.out', delay: delay + 0.22, stagger: 0.07 }
    );

    if (i === 1) {
      gsap.fromTo(
        $$('.frame', r),
        { clipPath: 'inset(0 0 100% 0)', opacity: 0 },
        { clipPath: 'inset(0 0 0% 0)', opacity: 1, duration: 1.0, ease: 'expo.out', delay: delay + 0.22, stagger: 0.09, clearProps: 'clipPath,opacity' }
      );
    }
    if (i === 2) {
      gsap.fromTo(
        $('#msCard'),
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.95, ease: 'expo.out', delay: delay + 0.25 }
      );
    }
    if (i === 3) {
      gsap.fromTo($$('.edge', r), { opacity: 0 }, { opacity: 0.18, duration: 0.9, stagger: 0.03, delay: delay + 0.2 });
      gsap.fromTo($$('.node', r), { opacity: 0 }, { opacity: 1, duration: 0.85, stagger: 0.06, delay: delay + 0.24 });
    }
    if (i === 5) {
      gsap.fromTo($('#ticket'), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 1.0, ease: 'expo.out', delay: delay + 0.24 });
    }
  }

  function updateHud() {
    const c = state.cur;
    hud.classList.toggle('is-on', c > 0);
    where.textContent = c > 0 ? `Phòng ${c} / ${TOTAL_ROOMS} — ${NAMES[c]}` : '';
    tickBtns.forEach((btn, idx) => {
      const rm = idx + 1;
      btn.classList.toggle('current', rm === c);
      btn.classList.toggle('visited', state.visited[rm] && rm !== c);
    });
    prevBtn.hidden = c === 0;
    nextBtn.textContent = c === TOTAL_ROOMS ? 'Về sảnh mở đầu' : 'Phòng tiếp theo';
    /* Phòng 1 giữ khóa nhẹ cho tới khi tự tay ngắt luồng; các phòng khác mở thoáng để tự do khám phá */
    const locked = c === 1 && !state.done[1];
    nextBtn.disabled = locked;
    document.body.classList.toggle('is-dark', c === 1 && cage.on && !cage.broken);
  }

  function swapRoom(n) {
    rooms[state.cur].classList.remove('is-active');
    rooms[n].classList.add('is-active');
    state.cur = n;
    state.visited[n] = true;
    if (n !== 1) state.done[n] = true;
    updateHud();

    if (n === 1) startCageLoop(); else stopCageLoop();
    if (n === 2) startXrayLoop(); else stopXrayLoop();
    enterRoom(n, 0.66);
  }

  function goTo(n) {
    if (state.busy || n === state.cur || n < 0 || n > TOTAL_ROOMS) return;
    state.busy = true;
    curtainKicker.textContent = n === 0 ? 'Sảnh mở đầu' : `Phòng ${n} trên ${TOTAL_ROOMS}`;
    curtainText.textContent = n === 0 ? 'Tự Do Xác Thực' : NAMES[n];
    gsap.set(curtain, { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set([curtainKicker, curtainText], { opacity: 0, y: 14 });
    gsap.timeline({ onComplete: () => { state.busy = false; } })
      .to(curtain, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'expo.inOut' })
      .to([curtainKicker, curtainText], { opacity: 1, y: 0, duration: 0.42, stagger: 0.05, ease: 'expo.out' }, '-=0.22')
      .add(() => swapRoom(n), '+=0.08')
      .to([curtainKicker, curtainText], { opacity: 0, duration: 0.22 }, '+=0.18')
      .to(curtain, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'expo.inOut' });
  }

  function unlockRoom(i) {
    if (state.done[i]) return;
    state.done[i] = true;
    if (state.cur === i) {
      nextBtn.disabled = false;
      nextBtn.classList.remove('is-ready');
      void nextBtn.offsetWidth;
      nextBtn.classList.add('is-ready');
    }
  }

  nextBtn.addEventListener('click', () => goTo(state.cur === TOTAL_ROOMS ? 0 : state.cur + 1));
  prevBtn.addEventListener('click', () => goTo(state.cur - 1));
  tickBtns.forEach((btn) => btn.addEventListener('click', () => goTo(+btn.dataset.room)));
  $('#brandHome').addEventListener('click', (e) => { e.preventDefault(); goTo(0); });
  $('#startBtn').addEventListener('click', () => goTo(1));
  addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; });

  /* ---------- Sảnh mở đầu (Phòng 0): Vòng đồng tâm kiến trúc ---------- */
  const art = $('#coverArt');
  const artG = mk('g', {}, art);
  for (let i = 0; i < 13; i++) {
    mk('circle', { cx: i * 5 - 30, cy: 0, r: 40 + i * 34, class: i === 8 ? 'hot' : '' }, artG);
  }
  gsap.fromTo(
    $$('circle', artG),
    { scale: 0.55, opacity: 0, svgOrigin: '0 0' },
    { scale: 1, opacity: 1, svgOrigin: '0 0', duration: 2.3, ease: 'expo.out', stagger: 0.055, delay: 0.1 }
  );
  gsap.to(artG, { rotation: 360, svgOrigin: '0 0', duration: 210, ease: 'none', repeat: -1 });
  const artX = gsap.quickTo(art, 'x', { duration: 1.3, ease: 'power3.out' });
  const artY = gsap.quickTo(art, 'y', { duration: 1.3, ease: 'power3.out' });
  addEventListener('pointermove', (e) => {
    if (state.cur !== 0) return;
    artX((e.clientX / innerWidth - 0.5) * -34);
    artY((e.clientY / innerHeight - 0.5) * -34);
  });

  /* ==========================================================================
     PHÒNG 1: CHIẾC LỒNG THUẬT TOÁN (Đổi được khung + Thử lại được)
     ========================================================================== */
  const room1 = $('#room-1');
  const orbitSvg = $('#orbit'), orbitG = $('#orbitG'), ring1 = $('#ring1'), ring2 = $('#ring2');
  const tp1 = $('#tp1'), tp2 = $('#tp2');
  const cageTitle = $('#cageTitle'), cageSub = $('#cageSub'), cageAfter = $('#cageAfter');
  const cage = { on: false, broken: false, mx: innerWidth / 2, my: innerHeight / 2, s: 1.48, a: 0, rot: 0 };
  let cageRaf = null;

  function fitRing(tp, unit, target) {
    tp.removeAttribute('letter-spacing');
    tp.textContent = unit;
    const w = tp.getComputedTextLength() || 200;
    const rep = Math.max(1, Math.floor(target / w));
    tp.textContent = unit.repeat(rep);
    const len = tp.getComputedTextLength();
    tp.setAttribute('letter-spacing', ((target - len) / (unit.length * rep)).toFixed(3));
  }
  function setRingText(phrase) {
    const unit = phrase + '   —   ';
    fitRing(tp1, unit, 2 * Math.PI * 204 - 8);
    fitRing(tp2, unit, 2 * Math.PI * 244 - 8);
  }
  function cageTick() {
    cage.mx += (pointer.x - cage.mx) * 0.14;
    cage.my += (pointer.y - cage.my) * 0.14;
    cage.rot += 0.22;
    orbitG.setAttribute('transform', `translate(${cage.mx.toFixed(1)} ${cage.my.toFixed(1)}) scale(${cage.s.toFixed(3)})`);
    ring1.setAttribute('transform', `rotate(${cage.rot.toFixed(2)})`);
    ring2.setAttribute('transform', `rotate(${(-cage.rot * 0.72).toFixed(2)})`);
    orbitSvg.style.opacity = cage.a;
    room1.style.setProperty('--mx', cage.mx.toFixed(1) + 'px');
    room1.style.setProperty('--my', cage.my.toFixed(1) + 'px');
    room1.style.setProperty('--r', (cage.s * 244 * 1.52).toFixed(1) + 'px');
    cageRaf = requestAnimationFrame(cageTick);
  }
  function startCageLoop() { if (!cageRaf) cageRaf = requestAnimationFrame(cageTick); }
  function stopCageLoop() { if (cageRaf) { cancelAnimationFrame(cageRaf); cageRaf = null; } }

  function engageFrame(frame) {
    if (cage.broken) return;
    $$('.frame').forEach((f) => f.classList.toggle('is-picked', f === frame));
    setRingText(frame.dataset.phrase);
    cageSub.textContent = frame.dataset.note;

    if (!cage.on) {
      cage.on = true;
      cage.mx = pointer.x;
      cage.my = pointer.y;
      cage.s = 1.48;
      room1.classList.add('is-caged');
      document.body.classList.add('is-dark');
      cageTitle.textContent = 'Buồng vang đang khép dần quanh con trỏ.';
      gsap.to(cage, { a: 1, duration: 0.85, ease: 'power2.out' });
      gsap.to(cage, { s: 0.62, duration: 8.5, ease: 'power1.inOut' });
    }
  }
  $$('.frame').forEach((f) => {
    f.addEventListener('pointerenter', () => engageFrame(f));
    f.addEventListener('click', () => engageFrame(f));
  });

  function breakCage() {
    if (cage.broken) return;
    cage.broken = true;
    gsap.killTweensOf(cage, 's');
    gsap.to(cage, { s: 3.5, duration: 1.4, ease: 'expo.out' });
    gsap.to(cage, { a: 0, duration: 0.95, ease: 'power2.out' });
    room1.classList.remove('is-caged');
    document.body.classList.remove('is-dark');
    $$('.frame').forEach((f) => f.classList.remove('is-picked'));
    cageTitle.textContent = 'Bạn vừa tự tay ngắt luồng đề xuất.';
    cageSub.textContent = 'Suy nghĩ vẫn còn đó, nhưng buồng vang không còn tự động dẫn dắt mắt bạn nữa. Giờ bạn có thể sang Phòng 2.';
    cageAfter.hidden = false;
    gsap.fromTo(cageTitle, { yPercent: 115 }, { yPercent: 0, duration: 1.0, ease: 'expo.out' });
    gsap.fromTo(cageSub, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.85, ease: 'expo.out', delay: 0.16 });
    unlockRoom(1);
  }

  const holdBtn = $('#holdBtn'), holdProg = $('#holdProg');
  const hold = { p: 0 };
  let holdTw = null;
  const CIRC = 232.5;
  const renderHold = () => { holdProg.style.strokeDashoffset = CIRC * (1 - hold.p); };
  function holdStart() {
    if (!cage.on || cage.broken) return;
    if (holdTw) holdTw.kill();
    holdTw = gsap.to(hold, { p: 1, duration: 2.0, ease: 'none', onUpdate: renderHold, onComplete: breakCage });
  }
  function holdCancel() {
    if (cage.broken) return;
    if (holdTw) holdTw.kill();
    holdTw = gsap.to(hold, { p: 0, duration: 0.45, ease: 'power3.out', onUpdate: renderHold });
  }
  holdBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); holdStart(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => holdBtn.addEventListener(t, holdCancel));
  holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());

  $('#replayCage').addEventListener('click', () => {
    cage.on = false;
    cage.broken = false;
    cage.s = 1.48;
    cage.a = 0;
    hold.p = 0;
    renderHold();
    cageAfter.hidden = true;
    cageTitle.textContent = 'Đưa chuột dừng lại ở một suy nghĩ.';
    cageSub.textContent = 'Thuật toán không biết điều gì tốt cho bạn — nó chỉ nhân bản bất cứ thứ gì giữ mắt bạn đứng yên lâu nhất. Bạn có thể chuyển sang khung khác để thử đổi luồng.';
  });

  /* ==========================================================================
     PHÒNG 2: KÍNH SOI NGỤY TÍN (X-RAY LENS)
     ========================================================================== */
  const PLATES = [
    {
      no: 'Bản thảo 01 trên 03',
      scene: 'Lời tự nhủ lúc 02:00 sáng',
      quote: '“Không ai bắt mình thức khuya cả. Mình tự muốn ngồi vào bàn học thêm hai tiếng nữa vì sợ tụt lại.”',
      surface: 'Bề mặt ý thức: Tự chủ học tập',
      theory: 'Byung-Chul Han — Xã hội hiệu suất (2010/2015)',
      stat: 'Thang D: M = 3,06 · SD = 0,69 · α = 0,79',
      title: 'Tự áp bức hiệu suất (Self-Exploitation)',
      desc: 'Khi không còn ai cầm roi đứng sau lưng, chủ thể tự biến mình thành cả người học lẫn kẻ giám sát khắt khe. Khi giờ nghỉ ngơi hợp lý cũng sinh ra cảm giác tội lỗi, sự tự do ấy đã biến thành tự bóc lột êm ái.',
      voice: 'Phỏng vấn HS03 (Khối 11): Mở máy thấy vlog học lúc 4–5 giờ sáng nên thấy có lỗi khi đi ngủ, phải bật dậy học tiếp dù đã rã rời.',
    },
    {
      no: 'Bản thảo 02 trên 03',
      scene: 'Lời tự nhủ khi cầm điện thoại giải lao',
      quote: '“Mình chỉ lướt xem các bạn luyện đề đạt 950+ và IELTS 8.0 để lấy thêm động lực phấn đấu thôi.”',
      surface: 'Bề mặt ý thức: Tìm kiếm nguồn cảm hứng',
      theory: 'Swart (2021) & Leon Festinger (1954)',
      stat: 'Thang B cao nhất: M = 3,52 · r(B,C) = 0,450',
      title: 'Buồng vang thuật toán & So sánh hướng lên',
      desc: 'Mạng xã hội trưng bày những lát cắt chói lọi nhất (“highlight reel”) như thể đó là mức trung bình của mọi người. Càng dừng lại xem vì lo lắng, luồng đề xuất càng vây kín bạn bằng chuẩn mực thành tích ngoại lệ.',
      voice: 'Khảo sát N = 263: Môi trường thuật toán đạt trung bình cao nhất trong 5 biến (M = 3,52/5,00), liên hệ thuận chiều chặt với FOMO (p < 0,001).',
    },
    {
      no: 'Bản thảo 03 trên 03',
      scene: 'Lời tự nhủ trước ánh nhìn bạn bè',
      quote: '“Ai hỏi mình cũng cười bảo vẫn ổn, lịch học kín tuần này là do chính mình chọn nên phải gồng cho trọn.”',
      surface: 'Bề mặt ý thức: Bản lĩnh chịu áp lực',
      theory: 'Jean-Paul Sartre — Ngụy tín (1943/1956)',
      stat: 'Đỉnh tương quan toàn mẫu: r(C,E) = 0,608',
      title: 'Ngụy tín học đường (Academic Bad Faith)',
      desc: 'Khác với nói dối người khác, Ngụy tín là tự thuyết phục chính mình rằng mình đang tự do lựa chọn, trong khi thực chất đang gồng giữ một vai diễn hoàn hảo để đổi lấy sự công nhận bên ngoài và lảng tránh cơn kiệt sức thật.',
      voice: 'Phỏng vấn HS06 (Khối 12): Chụp bàn học đẹp đăng story nhận lời khen “học bá”, nhưng tắt màn hình thì thấy trống rỗng cùng cực (r(E,F) = 0,564).',
    },
  ];

  const msCard = $('#msCard');
  const plateTabBtns = $$('#plateTabs button');
  const toggleFullXray = $('#toggleFullXray');
  const xrLens = { x: 260, y: 190, tx: 260, ty: 190, hover: false, t: 0 };
  let xrayRaf = null;

  function renderPlate(idx) {
    const p = PLATES[idx];
    plateTabBtns.forEach((b, i) => b.setAttribute('aria-selected', String(i === idx)));
    $('#msNo').textContent = p.no;
    $('#msScene').textContent = p.scene;
    $('#msQuote').textContent = p.quote;
    $('#msSurface').textContent = p.surface;
    $('#xrTheory').textContent = p.theory;
    $('#xrStat').textContent = p.stat;
    $('#xrTitle').textContent = p.title;
    $('#xrDesc').textContent = p.desc;
    $('#xrVoice').textContent = p.voice;
    gsap.fromTo([$('#msQuote'), $('#xrTitle'), $('#xrDesc')], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.55, ease: 'expo.out', stagger: 0.04 });
  }
  plateTabBtns.forEach((btn) => btn.addEventListener('click', () => renderPlate(+btn.dataset.idx)));
  renderPlate(0);

  toggleFullXray.addEventListener('click', () => {
    const on = !msCard.classList.contains('is-full');
    msCard.classList.toggle('is-full', on);
    toggleFullXray.setAttribute('aria-pressed', String(on));
    toggleFullXray.textContent = on ? 'Thu nhỏ lại thành kính soi' : 'Mở toàn bộ lớp X-quang';
  });

  function setXrayTarget(e) {
    const rect = msCard.getBoundingClientRect();
    xrLens.hover = true;
    xrLens.tx = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    xrLens.ty = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
  }
  msCard.addEventListener('pointerenter', setXrayTarget);
  msCard.addEventListener('pointermove', setXrayTarget);
  msCard.addEventListener('pointerdown', setXrayTarget);
  msCard.addEventListener('pointerleave', () => { xrLens.hover = false; });

  function xrayTick() {
    const rect = msCard.getBoundingClientRect();
    if (rect.width > 0) {
      if (!xrLens.hover) {
        xrLens.t += 0.016;
        xrLens.tx = rect.width * (0.5 + 0.3 * Math.cos(xrLens.t));
        xrLens.ty = rect.height * (0.52 + 0.18 * Math.sin(xrLens.t * 1.4));
      }
      xrLens.x += (xrLens.tx - xrLens.x) * 0.16;
      xrLens.y += (xrLens.ty - xrLens.y) * 0.16;
      const rad = Math.min(205, Math.max(138, rect.width * 0.32));
      msCard.style.setProperty('--xx', xrLens.x.toFixed(1) + 'px');
      msCard.style.setProperty('--xy', xrLens.y.toFixed(1) + 'px');
      msCard.style.setProperty('--xr', rad.toFixed(0) + 'px');
    }
    xrayRaf = requestAnimationFrame(xrayTick);
  }
  function startXrayLoop() { if (!xrayRaf) xrayRaf = requestAnimationFrame(xrayTick); }
  function stopXrayLoop() { if (xrayRaf) { cancelAnimationFrame(xrayRaf); xrayRaf = null; } }

  /* ==========================================================================
     PHÒNG 3: SỢI DÂY CỘNG HƯỞNG (Sạch dấu tiếng Việt + Bấm được cả nút lẫn dây)
     ========================================================================== */
  const VARS = [
    {
      k: 'B', n: 'Thuật toán MXH', full: 'Môi trường thuật toán mạng xã hội', m: 3.52, sd: 0.63, a: 0.78,
      desc: 'Tần suất học sinh bắt gặp luồng đề xuất về thành tích, lịch học khắc nghiệt và kỳ thi trên mạng xã hội — đạt điểm trung bình cao nhất trong 5 biến.',
      q: { t: 'Những lúc đầu óc bế tắc, em chỉ biết nằm bấm điện thoại… Em càng lướt thì thuật toán lại càng gợi ý bài viết về phương pháp học tập, về kỳ thi sắp tới.', c: 'Trích phỏng vấn sâu HS01 (Khối 11)' },
    },
    {
      k: 'C', n: 'So sánh & FOMO', full: 'So sánh xã hội và nỗi sợ bị bỏ lại', m: 3.10, sd: 0.74, a: 0.76,
      desc: 'Trạng thái bất an khi đo giá trị bản thân bằng lát cắt hào nhoáng của người khác — tâm điểm kết nối mạnh nhất với Ngụy tín và Tự áp bức.',
      q: { t: 'Mở TikTok lên là thấy các bạn đăng vlog dậy từ 4, 5 giờ sáng học bài, làm đề 900, 1000… Tự nhiên em thấy mình có lỗi khi nghỉ ngơi.', c: 'Trích phỏng vấn sâu HS03 (Khối 11)' },
    },
    {
      k: 'D', n: 'Tự áp bức', full: 'Tự áp bức hiệu suất', m: 3.06, sd: 0.69, a: 0.79,
      desc: 'Tự đặt chỉ tiêu khắc nghiệt và cảm thấy tội lỗi ngay cả trong giờ nghỉ hợp lý — biểu hiện của “chủ thể hiệu suất” tự bóc lột chính mình.',
      q: { t: 'Cảm giác bất an đó khiến em không thể ngủ được, phải bật dậy ngồi vào bàn học dù đầu óc đã thực sự kiệt sức.', c: 'Trích phỏng vấn sâu HS03 (Khối 11)' },
    },
    {
      k: 'E', n: 'Ngụy tín', full: 'Ngụy tín học đường', m: 3.00, sd: 0.75, a: 0.79,
      desc: 'Gồng giữ vai diễn “học sinh chăm chỉ, luôn ổn” để nhận sự công nhận bên ngoài, trong khi né tránh sự mệt mỏi và mong muốn thật bên trong.',
      q: { t: 'Em đang học không phải vì mình muốn học, mà vì sợ nếu dừng lại hoặc điểm kém, mọi người sẽ vỡ mộng về em.', c: 'Trích phỏng vấn sâu HS06 (Khối 12)' },
    },
    {
      k: 'F', n: 'Kiệt sức', full: 'Kiệt sức học đường', m: 2.95, sd: 0.67, a: 0.77,
      desc: 'Cạn kiệt năng lượng cảm xúc, hoài nghi ý nghĩa việc học và cảm giác không đủ năng lực sau chuỗi ngày tự ép buộc kéo dài.',
      q: { t: 'Nhìn thấy mấy bài thi cử đó, em vừa sợ vừa kiệt sức, muốn buông xuôi nhưng không dám buông, cứ thế thức đến 1–2 giờ sáng.', c: 'Trích phỏng vấn sâu HS01 (Khối 11)' },
    },
  ];

  const R = {
    BC: 0.450, BD: 0.417, BE: 0.460, BF: 0.432,
    CD: 0.591, CE: 0.608, CF: 0.481,
    DE: 0.517, DF: 0.440, EF: 0.564,
  };

  const PAIR_NOTE = {
    BC: 'Tiếp xúc dày đặc với nội dung thành tích do thuật toán phân phối đi kèm với mức độ so sánh xã hội và FOMO cao hơn.',
    BD: 'Luồng nội dung hiệu suất liên tục trên màn hình liên hệ thuận chiều với xu hướng tự ép bản thân và áy náy khi nghỉ ngơi.',
    BE: 'Càng bị bao phủ bởi chuẩn mực thành tích trên mạng, học sinh càng dễ rơi vào áp lực phải đóng tròn vai hoàn hảo.',
    BF: 'Mức độ ngập trong luồng đề xuất học tập – thi cử đi cùng dấu hiệu cạn kiệt năng lượng học đường.',
    CD: 'Liên hệ mạnh thứ hai toàn mẫu: áp lực so sánh và sợ tụt lại gắn chặt với hành vi tự thúc ép bản thân quá ngưỡng.',
    CE: 'Đỉnh tương quan của nghiên cứu (r = 0,608): càng so sánh mình với lát cắt của người khác, học sinh càng dễ khoác chiếc mặt nạ Ngụy tín.',
    CF: 'Nỗi bất an sợ bị bỏ lại phía sau đi kèm rõ rệt với cảm giác quá tải và kiệt sức vì việc học.',
    DE: 'Tự bóc lột hiệu suất và việc gồng giữ hình ảnh trước mắt người khác thường xuyên song hành cùng nhau.',
    DF: 'Khi tự tước đi quyền được nghỉ ngơi hợp lý, trạng thái kiệt sức học đường gia tăng tương ứng.',
    EF: 'Liên hệ mạnh thứ ba toàn mẫu: khoảng cách giữa vai diễn hoàn hảo bên ngoài và sự rỗng kiệt bên trong gắn chặt với kiệt sức.',
  };

  const web = $('#web'), placard = $('#placard');
  const CX = 340, CY = 324, RAD = 198;
  const pos = VARS.map((_, i) => {
    const a = (-90 + i * 72) * Math.PI / 180;
    return { x: CX + RAD * Math.cos(a), y: CY + RAD * Math.sin(a) };
  });

  /* Đặt vị trí viên nhãn r lệch nhẹ khỏi điểm giao cắt để không bao giờ chồng đè lên nhau */
  const PILL_T = {
    BC: 0.5, CD: 0.5, DE: 0.5, EF: 0.5, BF: 0.5,
    BD: 0.36, BE: 0.36, CE: 0.56, CF: 0.5, DF: 0.64,
  };

  const gEdges = mk('g', {}, web);
  const gNodes = mk('g', {}, web);
  const gPills = mk('g', {}, web);
  const edges = [];

  for (let i = 0; i < 5; i++) {
    for (let j = i + 1; j < 5; j++) {
      const key = VARS[i].k + VARS[j].k;
      const r = R[key];
      const a = pos[i], b = pos[j];
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
      const t = PILL_T[key] || 0.5;
      const px = a.x + dx * t, py = a.y + dy * t;
      const o = { i, j, key, r, a, b, nx: -dy / len, ny: dx / len, off: 0, px, py };
      o.el = mk('path', { class: 'edge' }, gEdges);
      o.hit = mk('path', { class: 'edge-hit' }, gEdges);

      const pill = mk('g', { class: 'edge-pill', transform: `translate(${px.toFixed(1)} ${py.toFixed(1)})` }, gPills);
      mk('rect', { x: -27, y: -12, width: 54, height: 24 }, pill);
      const txt = mk('text', { x: 0, y: 0 }, pill);
      txt.textContent = fmt(r);
      o.pill = pill;

      const pickPair = () => focusPair(o);
      o.hit.addEventListener('click', pickPair);
      pill.addEventListener('click', pickPair);

      drawEdge(o);
      edges.push(o);
    }
  }

  function drawEdge(o) {
    const mx = (o.a.x + o.b.x) / 2 + o.nx * o.off;
    const my = (o.a.y + o.b.y) / 2 + o.ny * o.off;
    const d = `M${o.a.x.toFixed(1)} ${o.a.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${o.b.x.toFixed(1)} ${o.b.y.toFixed(1)}`;
    o.el.setAttribute('d', d);
    o.hit.setAttribute('d', d);
  }

  const nodes = VARS.map((v, i) => {
    const p = pos[i];
    const g = mk('g', { class: 'node', tabindex: 0, role: 'button', 'aria-label': `${v.k}. ${v.full}, trung bình ${fmt(v.m, 2)}` }, gNodes);

    /* Nền giấy sạch dưới nhãn tên biến để không sợi dây nào cắt ngang chữ tiếng Việt */
    const ly = i === 0 ? p.y - 58 : p.y + 48;
    mk('rect', { class: 'n-plate', x: p.x - 74, y: ly - 15, width: 148, height: 40 }, g);
    const nm = mk('text', { class: 'n-name', x: p.x, y: ly }, g);
    nm.textContent = v.n;
    const mn = mk('text', { class: 'n-mean', x: p.x, y: ly + 17 }, g);
    mn.textContent = `M = ${fmt(v.m, 2)}`;

    mk('circle', { cx: p.x, cy: p.y, r: 46, fill: 'transparent', stroke: 'none' }, g);
    mk('circle', { class: 'n-ring', cx: p.x, cy: p.y, r: 28 }, g);
    const t = mk('text', { class: 'n-letter', x: p.x, y: p.y }, g);
    t.textContent = v.k;

    const act = () => { stopChainTimer(); focusNode(i); };
    g.addEventListener('click', act);
    g.addEventListener('pointerenter', () => { if (!chainTimer) focusNode(i); });
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    return g;
  });

  function pluckEdge(o, dir = 1) {
    gsap.killTweensOf(o, 'off');
    gsap.fromTo(
      o,
      { off: dir * 24 },
      { off: 0, duration: 1.5, ease: 'elastic.out(1, 0.32)', onUpdate: () => drawEdge(o) }
    );
  }

  function focusNode(k) {
    $$('.chip-btn').forEach((b) => b.classList.remove('is-on'));
    nodes.forEach((n, i) => n.classList.toggle('on', i === k));
    let best = null;
    edges.forEach((o) => {
      const on = o.i === k || o.j === k;
      o.el.classList.toggle('on', on);
      o.el.classList.toggle('off', !on);
      o.pill.classList.toggle('on', on);
      o.pill.classList.remove('focus');
      if (on) {
        o.el.style.strokeWidth = (2.6 + ((o.r - 0.4) / 0.21) * 5.6).toFixed(1);
        if (!best || o.r > best.r) best = o;
        pluckEdge(o, o.i === k ? 1 : -1);
      } else {
        o.el.style.strokeWidth = '';
      }
    });

    const v = VARS[k];
    placard.innerHTML =
      `<span class="p-name">${v.k}. ${v.full}</span>` +
      `<span class="p-r">M = ${fmt(v.m, 2)} · SD = ${fmt(v.sd, 2)} · α = ${fmt(v.a, 2)} · Mạnh nhất: ${VARS[best.i].k}–${VARS[best.j].k} (r = ${fmt(best.r)})</span>` +
      `<span class="p-desc">${v.desc}</span>` +
      `<blockquote>“${v.q.t}”<cite>${v.q.c}</cite></blockquote>`;
    gsap.fromTo(placard.children, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.55, ease: 'expo.out', stagger: 0.05 });
  }

  function focusPair(o) {
    stopChainTimer();
    nodes.forEach((n, i) => n.classList.toggle('on', i === o.i || i === o.j));
    edges.forEach((e) => {
      const isMe = e === o;
      e.el.classList.toggle('on', isMe);
      e.el.classList.toggle('off', !isMe);
      e.pill.classList.toggle('on', isMe);
      e.pill.classList.toggle('focus', isMe);
      e.el.style.strokeWidth = isMe ? '7.5' : '';
    });
    pluckEdge(o, 1);
    const va = VARS[o.i], vb = VARS[o.j];
    placard.innerHTML =
      `<span class="p-name">Cặp liên hệ ${va.k} – ${vb.k}: ${va.n} &amp; ${vb.n}</span>` +
      `<span class="p-r">Hệ số tương quan Pearson r = ${fmt(o.r)} (p &lt; 0,001, N = 263)</span>` +
      `<span class="p-desc">${PAIR_NOTE[o.key]}</span>` +
      `<span class="p-note">Lưu ý khoa học: Thiết kế cắt ngang cho biết hai hiện tượng biến thiên cùng chiều, không kết luận chiều nhân quả một chiều.</span>`;
    gsap.fromTo(placard.children, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.55, ease: 'expo.out', stagger: 0.05 });
  }

  let chainTimer = null;
  function stopChainTimer() {
    if (chainTimer) { clearInterval(chainTimer); chainTimer = null; }
    $('#btnTraceChain').textContent = 'Chạy thử chuỗi 5 biến';
    $('#btnTraceChain').classList.remove('is-on');
  }

  $('#btnPeakPair').addEventListener('click', () => {
    stopChainTimer();
    const ce = edges.find((e) => e.key === 'CE');
    if (ce) focusPair(ce);
    $('#btnPeakPair').classList.add('is-on');
  });

  $('#btnTraceChain').addEventListener('click', () => {
    if (chainTimer) { stopChainTimer(); return; }
    $('#btnPeakPair').classList.remove('is-on');
    $('#btnTraceChain').classList.add('is-on');
    $('#btnTraceChain').textContent = 'Đang chạy chuỗi B → F...';
    let step = 0;
    focusNode(0);
    chainTimer = setInterval(() => {
      step++;
      if (step >= 5) { stopChainTimer(); return; }
      focusNode(step);
    }, 1900);
  });

  /* Khởi tạo sẵn biến C để người xem vừa bước vào đã hiểu ngay cách đọc sơ đồ */
  focusNode(1);

  /* ==========================================================================
     PHÒNG 4: CHIẾC GƯƠNG NĂM TRỤC (Từng câu + Chạm từng đỉnh để xem chi tiết)
     ========================================================================== */
  const QS = [
    {
      k: 'B',
      axis: 'Trục 1 / 5 — Môi trường thuật toán (M mẫu = 3,52)',
      t: 'Mạng xã hội gợi ý đúng thứ mình đang lo về điểm số, và mình cứ thế lướt tiếp.',
      a: 'Thử “tẩy trắng mục Đề xuất” 5 phút tối nay: bấm “Không quan tâm” vào 5 video gây lo âu liên tiếp và tắt thông báo ứng dụng sau 22:00.',
    },
    {
      k: 'C',
      axis: 'Trục 2 / 5 — So sánh xã hội & FOMO (M mẫu = 3,10)',
      t: 'Nhìn thấy lịch học hay điểm thử của người khác làm mình thấy bản thân đang chậm lại.',
      a: 'Trong 3 ngày ôn tập tới, tạm ẩn bảng tin thành tích của người lạ và chỉ đo tiến độ với chính mình của tuần trước.',
    },
    {
      k: 'D',
      axis: 'Trục 3 / 5 — Tự áp bức hiệu suất (M mẫu = 3,06)',
      t: 'Khi nằm nghỉ hoặc đi ngủ đúng giờ, mình vẫn lấn cấn cảm giác tội lỗi như đang lười biếng.',
      a: 'Đặt sẵn “giờ đóng sách cố định” trước khi ngồi vào bàn. Khi đồng hồ chạm mốc đó, nghỉ ngơi là hoàn thành kế hoạch chứ không phải bỏ cuộc.',
    },
    {
      k: 'E',
      axis: 'Trục 4 / 5 — Ngụy tín học đường (M mẫu = 3,00)',
      t: 'Mình cố tỏ ra ổn và chăm chỉ đúng kiểu mọi người khen, dù bên trong đang rất mệt.',
      a: 'Tự viết ra một mục tiêu học tập nhỏ mà bạn không định kể hay đăng lên mạng cho bất kỳ ai biết.',
    },
    {
      k: 'F',
      axis: 'Trục 5 / 5 — Kiệt sức học đường (M mẫu = 2,95)',
      t: 'Cuối ngày học, mình thấy cạn sạch năng lượng và đờ người ra trước đống bài vở.',
      a: 'Thiết lập 20 phút “Vùng không màn hình” ngay sau giờ học chiều để hệ thần kinh kịp hạ nhiệt trước buổi tối.',
    },
  ];
  const MEAN = { B: 3.52, C: 3.10, D: 3.06, E: 3.00, F: 2.95 };
  const mirrorAsk = $('#mirrorAsk'), mirrorRes = $('#mirrorRes');
  const mq = $('#mirrorQ'), mcount = $('#mirrorCount'), maxis = $('#mirrorAxis'), mback = $('#mirrorBackQ');
  const ans = [];

  function showQuestion(i) {
    mcount.textContent = `Tuần vừa qua — Câu ${i + 1} trên 5`;
    maxis.textContent = QS[i].axis;
    mq.textContent = QS[i].t;
    mback.hidden = i === 0;
    gsap.fromTo([maxis, mq], { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.75, ease: 'expo.out', stagger: 0.05 });
  }

  mback.addEventListener('click', () => {
    if (ans.length === 0) return;
    ans.pop();
    showQuestion(ans.length);
  });

  $$('#scale button').forEach((b) => b.addEventListener('click', () => {
    if (ans.length >= 5) return;
    ans.push(+b.dataset.v);
    b.blur();
    if (ans.length < 5) {
      gsap.to(mq, { opacity: 0, y: -12, duration: 0.2, ease: 'power2.in', onComplete: () => showQuestion(ans.length) });
    } else {
      showMirrorResult();
    }
  }));

  function blobPath(pts) {
    const n = pts.length;
    let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
      const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
      d += ` C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d + 'Z';
  }

  function showMirrorResult() {
    const svg = $('#shape');
    svg.innerHTML = '';
    const SX = 310, SY = 252;
    const rad = (v) => 22 + v * 28;
    const ang = (i) => (-90 + i * 72) * Math.PI / 180;
    const ptsFor = (vals, k = 1) => vals.map((v, i) => ({
      x: SX + rad(v) * k * Math.cos(ang(i)),
      y: SY + rad(v) * k * Math.sin(ang(i)),
    }));

    for (let i = 0; i < 5; i++) {
      mk('line', { class: 's-axis', x1: SX, y1: SY, x2: SX + 166 * Math.cos(ang(i)), y2: SY + 166 * Math.sin(ang(i)) }, svg);
    }
    mk('path', { class: 's-ref', d: blobPath(ptsFor(VARS.map((v) => MEAN[v.k]))) }, svg);
    const echoes = [0.76, 0.52, 0.3].map((s) => mk('path', { class: 's-echo', transform: `translate(${SX} ${SY}) scale(${s}) translate(${-SX} ${-SY})` }, svg));
    const main = mk('path', { class: 's-main' }, svg);
    const dots = VARS.map((_, i) => {
      const c = mk('circle', { class: 's-dot', r: 6 }, svg);
      c.addEventListener('click', () => inspectAxis(i));
      return c;
    });

    VARS.forEach((v, i) => {
      const cx = Math.cos(ang(i)), cy = Math.sin(ang(i));
      const anchor = cx > 0.3 ? 'start' : cx < -0.3 ? 'end' : 'middle';
      const lx = SX + 188 * cx;
      const ly = SY + 188 * cy + (cy < -0.5 ? -10 : cy > 0.5 ? 16 : 2);
      const t = mk('text', { class: 's-lab', x: lx, y: ly, 'text-anchor': anchor }, svg);
      t.textContent = v.n;
      t.addEventListener('click', () => inspectAxis(i));
      const sub = mk('text', { class: 's-sub', x: lx, y: ly + 16, 'text-anchor': anchor }, svg);
      sub.textContent = `Bạn: ${ans[i]}/5 · Mẫu: ${fmt(MEAN[v.k], 2)}`;
    });

    const prog = { k: 0 };
    const draw = () => {
      const pts = ptsFor(ans, prog.k);
      const d = blobPath(pts);
      main.setAttribute('d', d);
      echoes.forEach((e) => e.setAttribute('d', d));
      pts.forEach((p, i) => { dots[i].setAttribute('cx', p.x); dots[i].setAttribute('cy', p.y); });
    };
    draw();

    const diffs = QS.map((q, i) => ans[i] - MEAN[q.k]);
    const peakIdx = diffs.indexOf(Math.max(...diffs));

    function inspectAxis(idx) {
      dots.forEach((d, i) => {
        d.classList.toggle('is-sel', i === idx);
        d.setAttribute('r', i === idx ? '8' : '6');
      });
      const v = VARS[idx], q = QS[idx];
      const diff = ans[idx] - MEAN[q.k];
      const cmp = diff > 0.15
        ? `cao hơn mức trung bình của 263 học sinh (${fmt(MEAN[q.k], 2)})`
        : diff < -0.15
          ? `thấp hơn mức trung bình của 263 học sinh (${fmt(MEAN[q.k], 2)})`
          : `tương đương mức trung bình của 263 học sinh (${fmt(MEAN[q.k], 2)})`;
      const resText = $('#resText');
      resText.innerHTML =
        `<span class="res-line">Trục đang xem: <strong>${v.full}</strong> — bạn chọn <strong>${ans[idx]}/5</strong>, ${cmp}.</span>` +
        `<span class="res-act">${q.a}</span>` +
        `<span class="res-fine">Vòng nét đứt là hình dáng trung bình của 263 học sinh THPT. Kết quả chỉ phục vụ tự quan sát cá nhân.</span>`;
    }

    mirrorAsk.style.display = 'none';
    mirrorRes.hidden = false;
    inspectAxis(peakIdx);

    gsap.fromTo($$('.line > span', mirrorRes), { yPercent: 118 }, { yPercent: 0, duration: 1.0, ease: 'expo.out' });
    gsap.fromTo(prog, { k: 0 }, { k: 1, duration: 2.0, ease: 'elastic.out(1, 0.52)', delay: 0.12, onUpdate: draw });
  }

  $('#redoMirror').addEventListener('click', () => {
    ans.length = 0;
    mirrorRes.hidden = true;
    mirrorAsk.style.display = '';
    showQuestion(0);
  });
  showQuestion(0);

  /* ==========================================================================
     PHÒNG 5: TẤM THẺ NGHỈ NGƠI (Lời chọn + Tự viết + Nhịp thực hành + Nghiêng 3D)
     ========================================================================== */
  const permBtns = $$('#perms button');
  const customQuote = $('#customQuote');
  const ritualBtns = $$('#ritualPills button');
  const tQuote = $('#tQuote'), tName = $('#tName'), tRitual = $('#tRitual'), nameIn = $('#cardName');
  const stamp = $('#stamp'), stampBtn = $('#stampBtn'), saveBtn = $('#saveBtn'), cardTitle = $('#cardTitle');
  const ticket = $('#ticket'), cardStage = $('#cardStage');
  let chosen = '', ritual = '', stamped = false, dateStr = '';

  function resetStampIfChanged() {
    if (!stamped) return;
    stamped = false;
    gsap.set(stamp, { opacity: 0 });
    saveBtn.hidden = true;
  }

  permBtns.forEach((b) => b.addEventListener('click', () => {
    permBtns.forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    customQuote.value = '';
    chosen = b.dataset.q;
    tQuote.textContent = chosen;
    gsap.fromTo(tQuote, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.55, ease: 'expo.out' });
    stampBtn.disabled = false;
    resetStampIfChanged();
  }));

  customQuote.addEventListener('input', () => {
    const val = customQuote.value.trim();
    if (val) {
      permBtns.forEach((x) => x.setAttribute('aria-checked', 'false'));
      chosen = val;
      tQuote.textContent = val;
      stampBtn.disabled = false;
    } else if (!chosen) {
      tQuote.textContent = 'Chọn hoặc viết một lời cho phép ở bên cạnh.';
      stampBtn.disabled = true;
    }
    resetStampIfChanged();
  });

  ritualBtns.forEach((b) => b.addEventListener('click', () => {
    const already = b.getAttribute('aria-pressed') === 'true';
    ritualBtns.forEach((x) => x.setAttribute('aria-pressed', 'false'));
    if (already) {
      ritual = '';
      tRitual.textContent = '';
    } else {
      b.setAttribute('aria-pressed', 'true');
      ritual = b.dataset.r;
      tRitual.textContent = `Nhịp tối nay: ${ritual}`;
    }
  }));

  nameIn.addEventListener('input', () => { tName.textContent = nameIn.value.trim(); });

  /* Nghiêng thẻ 3D nhẹ nhàng theo chuột trên máy tính */
  cardStage.addEventListener('pointermove', (e) => {
    if (innerWidth <= 900) return;
    const rect = cardStage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    gsap.to(ticket, { rotateY: nx * 14, rotateX: -ny * 10, duration: 0.6, ease: 'power2.out' });
  });
  cardStage.addEventListener('pointerleave', () => {
    if (innerWidth <= 900) return;
    gsap.to(ticket, { rotateY: -5, rotateX: 1.5, duration: 0.9, ease: 'expo.out' });
  });

  stampBtn.addEventListener('click', () => {
    if (!chosen) return;
    stamped = true;
    const d = new Date();
    dateStr = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    $('#stampDate').textContent = dateStr;
    gsap.fromTo(stamp, { scale: 2.5, opacity: 0, rotate: -28 }, { scale: 1, opacity: 0.92, rotate: -12, duration: 0.28, ease: 'power4.in' });
    gsap.fromTo(cardStage, { y: 0 }, { y: 6, duration: 0.065, delay: 0.28, yoyo: true, repeat: 3, ease: 'power1.inOut' });
    saveBtn.hidden = false;
    gsap.fromTo(saveBtn, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.45, ease: 'expo.out' });
    cardTitle.textContent = 'Tấm thẻ của bạn đã đóng dấu.';
    gsap.fromTo(cardTitle, { yPercent: 115 }, { yPercent: 0, duration: 0.95, ease: 'expo.out', delay: 0.25 });
  });

  function wrapLines(ctx, text, maxW) {
    const words = text.split(' '), lines = [];
    let line = '';
    words.forEach((w) => {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }

  saveBtn.addEventListener('click', async () => {
    try {
      await document.fonts.load('500 88px Newsreader');
      await document.fonts.load('italic 400 44px Newsreader');
      await document.fonts.load('500 34px "Be Vietnam Pro"');
    } catch (e) { /* font hệ thống dự phòng */ }
    const W = 1080, H = 1920, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = '#F5F2EB'; x.fillRect(0, 0, W, H);
    x.strokeStyle = '#1C1917'; x.lineWidth = 3; x.strokeRect(70, 70, W - 140, H - 140);
    x.strokeStyle = '#D4CCC0'; x.lineWidth = 2; x.strokeRect(96, 96, W - 192, H - 192);

    x.textAlign = 'center';
    x.fillStyle = '#5F5750';
    x.font = 'italic 400 46px Newsreader, Georgia, serif';
    x.fillText('Thẻ cho phép nghỉ ngơi', W / 2, 230);

    x.fillStyle = '#1C1917';
    x.font = '500 84px Newsreader, Georgia, serif';
    const lines = wrapLines(x, chosen, W - 260), lh = 108;
    let y = H / 2 - (lines.length * lh) / 2 + 10;
    lines.forEach((l) => { x.fillText(l, W / 2, y); y += lh; });

    if (ritual) {
      x.fillStyle = '#234E3D';
      x.font = '500 35px "Be Vietnam Pro", Arial, sans-serif';
      x.fillText(`Nhịp tối nay: ${ritual}`, W / 2, H - 640);
    }
    const nm = nameIn.value.trim();
    if (nm) {
      x.fillStyle = '#5F5750';
      x.font = '400 50px Newsreader, Georgia, serif';
      x.fillText(nm, W / 2, H - 560);
    }

    x.save();
    x.translate(W - 310, H - 355);
    x.rotate(-12 * Math.PI / 180);
    x.strokeStyle = '#7C2D12'; x.fillStyle = '#7C2D12';
    x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 148, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 132, 0, Math.PI * 2); x.stroke();
    x.font = '600 48px Newsreader, Georgia, serif';
    x.fillText('Đã cho', 0, -12);
    x.fillText('phép', 0, 42);
    x.font = '600 26px "Be Vietnam Pro", Arial, sans-serif';
    x.fillText(dateStr, 0, 92);
    x.restore();

    x.fillStyle = '#5F5750';
    x.font = '400 31px "Be Vietnam Pro", Arial, sans-serif';
    x.fillText('Tự Do Xác Thực — Giáo dục tâm lý học đường', W / 2, H - 150);

    c.toBlob((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'The_Nghi_Ngoi_Tu_Do_Xac_Thuc.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, 'image/png');
  });

  /* ==========================================================================
     KHÔNG GIAN DẤU LẶNG 60 GIÂY (Hơi thở 4-4-6 + Âm mưa Web Audio)
     ========================================================================== */
  const zenModal = $('#zenModal');
  const zenCircle = $('#zenBreathCircle');
  const zenPhase = $('#zenPhase');
  const zenSec = $('#zenSec');
  const toggleRainBtn = $('#toggleRain');
  let zenTimer = null;
  let audioCtx = null, rainNode = null, rainGain = null, rainOn = false;

  const BREATH = [
    { label: 'Hít vào chậm', sec: 4, scale: 1.48 },
    { label: 'Giữ hơi nhẹ', sec: 4, scale: 1.48 },
    { label: 'Thở ra thật hết', sec: 6, scale: 1.0 },
  ];

  function startBreathing() {
    let pIdx = 0, left = BREATH[0].sec;
    const applyPhase = () => {
      const ph = BREATH[pIdx];
      zenPhase.textContent = ph.label;
      zenSec.textContent = left;
      gsap.to(zenCircle, { scale: ph.scale, duration: ph.sec, ease: 'sine.inOut' });
    };
    gsap.set(zenCircle, { scale: 1 });
    applyPhase();
    zenTimer = setInterval(() => {
      left--;
      if (left <= 0) {
        pIdx = (pIdx + 1) % BREATH.length;
        left = BREATH[pIdx].sec;
        applyPhase();
      } else {
        zenSec.textContent = left;
      }
    }, 1000);
  }

  function stopRain() {
    if (rainGain && audioCtx) {
      rainGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.15);
    }
    setTimeout(() => {
      if (rainNode) { try { rainNode.stop(); rainNode.disconnect(); } catch (e) { /* bỏ qua */ } rainNode = null; }
    }, 220);
    rainOn = false;
    toggleRainBtn.setAttribute('aria-pressed', 'false');
    toggleRainBtn.textContent = 'Bật tiếng mưa rơi nhẹ';
  }

  function startRain() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const len = audioCtx.sampleRate * 3;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      data[i] = (b0 + b1 + b2 + w * 0.018) * 0.35;
    }
    rainNode = audioCtx.createBufferSource();
    rainNode.buffer = buf;
    rainNode.loop = true;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 950;
    rainGain = audioCtx.createGain();
    rainGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    rainGain.gain.exponentialRampToValueAtTime(0.18, audioCtx.currentTime + 0.8);
    rainNode.connect(filter);
    filter.connect(rainGain);
    rainGain.connect(audioCtx.destination);
    rainNode.start();
    rainOn = true;
    toggleRainBtn.setAttribute('aria-pressed', 'true');
    toggleRainBtn.textContent = 'Tắt tiếng mưa rơi';
  }

  toggleRainBtn.addEventListener('click', () => { if (rainOn) stopRain(); else startRain(); });

  function openZen() {
    zenModal.hidden = false;
    zenModal.setAttribute('aria-hidden', 'false');
    gsap.fromTo(zenModal, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power2.out' });
    startBreathing();
    $('#closeZen').focus();
  }
  function closeZen() {
    if (zenTimer) { clearInterval(zenTimer); zenTimer = null; }
    gsap.killTweensOf(zenCircle);
    if (rainOn) stopRain();
    zenModal.hidden = true;
    zenModal.setAttribute('aria-hidden', 'true');
    $('#openZen').focus();
  }
  $('#openZen').addEventListener('click', openZen);
  $('#closeZen').addEventListener('click', closeZen);

  /* ==========================================================================
     HỒ SƠ HỘI ĐỒNG & PHÍM TẮT BÀN PHÍM
     ========================================================================== */
  const dossier = $('#dossier'), scrim = $('#scrim');
  function openDossier() {
    scrim.hidden = false;
    requestAnimationFrame(() => scrim.classList.add('is-on'));
    dossier.classList.add('is-open');
    dossier.setAttribute('aria-hidden', 'false');
    $('#closeDossier').focus();
  }
  function closeDossier() {
    scrim.classList.remove('is-on');
    dossier.classList.remove('is-open');
    dossier.setAttribute('aria-hidden', 'true');
    setTimeout(() => { scrim.hidden = true; }, 450);
    $('#openDossier').focus();
  }
  $('#openDossier').addEventListener('click', openDossier);
  $('#closeDossier').addEventListener('click', closeDossier);
  scrim.addEventListener('click', closeDossier);

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!zenModal.hidden) return closeZen();
      if (dossier.classList.contains('is-open')) return closeDossier();
    }
    if (!zenModal.hidden || dossier.classList.contains('is-open')) return;
    if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;

    if (e.key === ' ' && state.cur === 1 && cage.on && !cage.broken && !e.repeat) {
      e.preventDefault();
      holdStart();
      return;
    }
    if (e.key === 'ArrowRight' && !nextBtn.disabled && state.cur > 0) {
      goTo(state.cur === TOTAL_ROOMS ? 0 : state.cur + 1);
    }
    if (e.key === 'ArrowLeft' && state.cur > 0) {
      goTo(state.cur - 1);
    }
  });
  addEventListener('keyup', (e) => {
    if (e.key === ' ' && state.cur === 1) holdCancel();
  });

  /* ---------- Khởi động ---------- */
  updateHud();
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => enterRoom(0, 0.12));
})();
