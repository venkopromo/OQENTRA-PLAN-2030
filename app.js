/* ==========================================================================
   OQENTRA — PLAN 2030 | Interactive Financial OS (PWA + Offline Ready)
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'oqentra_plan_2030_v2';

  const DEFAULT_ROADMAP = [
    {
      year: '2027',
      cls: 'y2027',
      title: '2027 · Година на основата',
      sub: 'Цел: стабилност, бюджет и първи приходи',
      tasks: [
        { id: 't27_1', text: 'Създай отделна спестовна сметка (spořicí účet) за резерва', done: false },
        { id: 't27_2', text: 'Намали месечните „течове“ с 300 – 500 Kč', done: false },
        { id: 't27_3', text: 'Обучи се в чешки език, AI инструменти и дигитален маркетинг', done: false },
        { id: 't27_4', text: 'Разработи първия дигитален продукт / OQENTRA проект', done: false },
        { id: 't27_5', text: 'Публикувай редовно съдържание и търси по-добре платена позиция', done: false }
      ]
    },
    {
      year: '2028',
      cls: 'y2028',
      title: '2028 · Година на растежа',
      sub: 'Цел: пълен 6-месечен резерв (90 000 Kč) и втори доход',
      tasks: [
        { id: 't28_1', text: 'Достигни пълния 6-месечен авариен резерв (90 000 Kč на 18-ия месец)', done: false },
        { id: 't28_2', text: 'Изгради устойчив онлайн доход (3 000 – 6 000 Kč / мес.)', done: false },
        { id: 't28_3', text: 'Разшири аудиторията в YouTube и TikTok', done: false },
        { id: 't28_4', text: 'Създай втори дигитален продукт и автоматизирай процесите', done: false },
        { id: 't28_5', text: 'Насочи спестяванията след 18-ия месец към фонд за развитие / инвестиции', done: false }
      ]
    },
    {
      year: '2029',
      cls: 'y2029',
      title: '2029 · Година на мащаба',
      sub: 'Цел: 6 000 – 12 000 Kč / мес. доп. доход и оптимизация',
      tasks: [
        { id: 't29_1', text: 'Мащабирай дигиталния бизнес (OQENTRA) и продуктовата линия', done: false },
        { id: 't29_2', text: 'Инвестирай редовно и разумно без риск за основните нужди', done: false },
        { id: 't29_3', text: 'Укрепи финансовия резерв и ревизирай годишните разходи', done: false },
        { id: 't29_4', text: 'Оптимизирай данъците в Чехия (OSVČ / vedlejší činnost)', done: false }
      ]
    },
    {
      year: '2030',
      cls: 'y2030',
      title: '2030 · Година на свободата',
      sub: 'Цел: 240 000 Kč капитал + 10 000 – 20 000 Kč/мес. доп. доход',
      tasks: [
        { id: 't30_1', text: 'Натрупани 240 000+ Kč (90 000 Kč защитен резерв + 150 000+ Kč капитал)', done: false },
        { id: 't30_2', text: 'Нула потребителски кредити и стабилен общ доход 40 000+ Kč/мес.', done: false },
        { id: 't30_3', text: 'Работещ дигитален бизнес и дългосрочни инвестиции към FIRE целта', done: false },
        { id: 't30_4', text: 'Повече спокойствие, сигурност и свобода на избор за семейството', done: false }
      ]
    }
  ];

  const DEFAULT_STATE = {
    currency: 'CZK',
    eurRate: 25.2,
    mode: 'personal', // 'personal' | 'family'
    saved: 0,
    monthlyGoal: 5000,
    income: 22000,
    partnerIncome: 20000,
    expense: 15000,
    reserveMonths: 6,
    strategy: 'pdf', // 'pdf' | '702010'
    showYieldCurve: true,
    deposits: [],
    expenses: [
      { id: 'e1', category: 'Абонаменти', amount: 349, note: 'Стрийминг / облак (провери дали ползваш)', date: 'Пример' },
      { id: 'e2', category: 'Кафе и навън', amount: 420, note: 'Импулсивни покупки през седмицата', date: 'Пример' }
    ],
    sideIncomes: [],
    kanban: [
      { id: 'k1', title: 'Настрой автоматичен превод 5 000 Kč в деня на заплатата', tag: 'Финанси', col: 'doing' },
      { id: 'k2', title: 'План за първия OQENTRA дигитален продукт', tag: 'OQENTRA', col: 'todo' },
      { id: 'k3', title: 'Сценарий за 3 кратки видеа (AI + лични финанси)', tag: 'YouTube/TikTok', col: 'todo' }
    ],
    roadmap: DEFAULT_ROADMAP,
    streakDays: [false, false, false, false, false, false, false],
    focusMinutes: 0,
    stressScenario: 'exp20',
    sim: {
      deposit: 5000,
      bankRate: 3.5,
      invRate: 7.5,
      sideInv: 4000,
      years: 10
    },
    firebaseUrl: '',
    syncKey: ''
  };

  let state = loadState();
  let charts = { trajectory: null, allocation: null, expenses: null, simulator: null };
  let deferredInstallPrompt = null;

  // Focus timer runtime
  let timerTotalSec = 30 * 60;
  let timerLeftSec = 30 * 60;
  let timerInterval = null;
  let timerRunning = false;

  // ---- State Persistence ----
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        sim: { ...DEFAULT_STATE.sim, ...(parsed.sim || {}) },
        roadmap: Array.isArray(parsed.roadmap) && parsed.roadmap.length === 4 ? parsed.roadmap : structuredClone(DEFAULT_ROADMAP),
        streakDays: Array.isArray(parsed.streakDays) && parsed.streakDays.length === 7 ? parsed.streakDays : [false, false, false, false, false, false, false]
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Storage error:', err);
    }
  }

  // ---- Formatting Helpers ----
  function fmt(czkValue, decimals = 0) {
    const val = state.currency === 'EUR' ? czkValue / (state.eurRate || 25.2) : czkValue;
    const rounded = decimals > 0 ? val.toFixed(decimals) : Math.round(val);
    const numStr = Number(rounded).toLocaleString('bg-BG', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
    return state.currency === 'EUR' ? `${numStr} €` : `${numStr} Kč`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2800);
  }

  // ---- Computed Core Metrics ----
  function getEffectiveIncome() {
    return state.mode === 'family' ? (Number(state.income) + Number(state.partnerIncome)) : Number(state.income);
  }

  function getReserveTarget() {
    return Number(state.expense) * Number(state.reserveMonths);
  }

  function getGoal48() {
    return Number(state.monthlyGoal) * 48;
  }

  function getSideIncomeTotal() {
    return state.sideIncomes.reduce((acc, item) => acc + Number(item.amount || 0), 0);
  }

  function getStreakCount() {
    return state.streakDays.filter(Boolean).length;
  }

  // ---- Golden Confetti Burst ----
  function launchConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#F8CE62', '#FFF5D1', '#38BDF8', '#34D399', '#D59624'];
    const particles = Array.from({ length: 65 }, () => ({
      x: canvas.width * (0.3 + Math.random() * 0.4),
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 10 - 3,
      size: 4 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      life: 1
    }));

    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vrot;
        p.life -= 0.015;
        if (p.life > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          ctx.restore();
        }
      }
      if (alive) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    requestAnimationFrame(frame);
  }

  // ---- Gentle Web Audio Chime ----
  function playChime() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + i * 0.12 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.12);
        osc.stop(ctx.currentTime + i * 0.12 + 0.5);
      });
    } catch { /* audio optional */ }
  }

  // ---- 48-Month Calculation Helper ----
  function calc48Series(monthlyDeposit, reserveTarget, bankRate = 0.035, invRate = 0.07) {
    const labels = [];
    const baseData = [];
    const yieldData = [];
    let reserveBal = 0;
    let invBal = 0;

    for (let m = 1; m <= 48; m++) {
      labels.push(`М${m}`);
      baseData.push(m * monthlyDeposit);

      if (reserveBal < reserveTarget) {
        const needed = reserveTarget - reserveBal;
        const toReserve = Math.min(monthlyDeposit, needed);
        const toInv = monthlyDeposit - toReserve;
        reserveBal = (reserveBal + toReserve) * (1 + bankRate / 12);
        invBal = (invBal + toInv) * (1 + invRate / 12);
      } else {
        reserveBal = reserveBal * (1 + bankRate / 12);
        invBal = (invBal + monthlyDeposit) * (1 + invRate / 12);
      }
      yieldData.push(Math.round(reserveBal + invBal));
    }
    return { labels, baseData, yieldData };
  }

  // ---- Tab Switching ----
  function switchTab(tabName) {
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    const target = document.getElementById(`tab-${tabName}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-tab, .dock-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Resize visible charts cleanly
    setTimeout(() => {
      Object.values(charts).forEach((c) => { if (c) c.resize(); });
    }, 60);
  }

  // ---- Render All ----
  function renderAll() {
    renderHeader();
    renderDashboard();
    renderBudget();
    renderIncomeAndOSVC();
    renderSimulatorAndStress();
    renderPlanAndKanban();
    renderSettings();
  }

  function renderHeader() {
    document.getElementById('btnCurrCZK').classList.toggle('active', state.currency === 'CZK');
    document.getElementById('btnCurrEUR').classList.toggle('active', state.currency === 'EUR');
    document.getElementById('btnModePersonal').classList.toggle('active', state.mode === 'personal');
    document.getElementById('btnModeFamily').classList.toggle('active', state.mode === 'family');

    const modeTxt = state.mode === 'family' ? 'Семеен режим' : 'Чехия';
    document.getElementById('headerSubtitle').textContent = `${modeTxt} · ${fmt(state.monthlyGoal)} / мес. · 48 месеца`;
  }

  function renderDashboard() {
    const goal48 = getGoal48();
    const reserveTarget = getReserveTarget();
    const saved = Math.max(0, Number(state.saved));
    const remaining = Math.max(0, goal48 - saved);
    const pctTotal = goal48 > 0 ? Math.min(100, (saved / goal48) * 100) : 0;
    const pctReserve = reserveTarget > 0 ? Math.min(100, (saved / reserveTarget) * 100) : 0;

    // Stage Eyebrow
    const stageEl = document.getElementById('heroStageLabel');
    if (saved >= goal48) {
      stageEl.textContent = `🏆 ЦЕЛТА 2030 Е ПОСТИГНАТА (${fmt(goal48)})`;
    } else if (saved >= reserveTarget) {
      stageEl.textContent = `ЕТАП 2 · КАПИТАЛ И ИНВЕСТИЦИИ (РЕЗЕРВЪТ Е ЗАЩИТЕН)`;
    } else {
      stageEl.textContent = `ЕТАП 1 · АВАРИЕН РЕЗЕРВ (0 → ${fmt(reserveTarget)})`;
    }

    document.getElementById('heroSaved').textContent = fmt(saved);
    document.getElementById('heroTarget').textContent = fmt(goal48);
    document.getElementById('heroRemaining').textContent = fmt(remaining);

    document.getElementById('reserveProgressText').textContent = `${fmt(Math.min(saved, reserveTarget))} / ${fmt(reserveTarget)} (${Math.round(pctReserve)}%)`;
    document.getElementById('reserveBar').style.width = `${pctReserve}%`;

    // Quick button label matches monthly goal
    document.getElementById('btnQuickDeposit5k').textContent = `+ ${fmt(state.monthlyGoal)} вноска`;
    document.getElementById('btnQuickDeposit1k').textContent = `+ ${fmt(1000)}`;

    // SVG Ring (r=74 => circumference = 464.96)
    const circ = 2 * Math.PI * 74;
    const offset = circ - (pctTotal / 100) * circ;
    document.getElementById('heroRingFill').style.strokeDashoffset = offset.toFixed(2);
    document.getElementById('heroRingPct').textContent = `${Math.round(pctTotal)}%`;

    // Streak
    document.getElementById('streakBadge').textContent = `🔥 Серия: ${getStreakCount()} / 7 дни`;

    // KPIs
    const monthsLeft = state.monthlyGoal > 0 ? Math.ceil(remaining / state.monthlyGoal) : 0;
    document.getElementById('kpiMonthlyGoal').textContent = fmt(state.monthlyGoal);
    document.getElementById('kpiMonthsLeft').textContent = remaining > 0 ? `${monthsLeft} мес. до ${fmt(goal48)}` : 'Целта е постигната!';

    const coveredMonths = state.expense > 0 ? saved / state.expense : 0;
    document.getElementById('kpiReserveMonths').textContent = `${coveredMonths.toFixed(1)} мес.`;
    document.getElementById('kpiReserveHint').textContent = `Цел: ${state.reserveMonths}.0 месеца (${fmt(reserveTarget)})`;

    const sideTotal = getSideIncomeTotal();
    const sidePct = state.expense > 0 ? Math.min(100, (sideTotal / state.expense) * 100) : 0;
    document.getElementById('kpiSideIncome').textContent = fmt(sideTotal);
    document.getElementById('kpiSideCoverage').textContent = `${Math.round(sidePct)}% от разходите`;

    const fireTarget = state.expense * 12 * 25; // 4% rule
    const firePct = fireTarget > 0 ? (saved / fireTarget) * 100 : 0;
    document.getElementById('kpiFireTarget').textContent = fmt(fireTarget);
    document.getElementById('kpiFirePct').textContent = `${firePct.toFixed(2)}% постигнато`;

    // Trajectory Chart
    document.getElementById('toggleYieldCurve').checked = !!state.showYieldCurve;
    renderTrajectoryChart(reserveTarget);

    // Achievements
    renderAchievements(saved, reserveTarget, goal48, sideTotal);
  }

  function renderTrajectoryChart(reserveTarget) {
    if (typeof Chart === 'undefined') return;
    const ctx = document.getElementById('chartTrajectory').getContext('2d');
    const { labels, baseData, yieldData } = calc48Series(state.monthlyGoal, reserveTarget, 0.035, 0.07);
    const mult = state.currency === 'EUR' ? 1 / (state.eurRate || 25.2) : 1;
    const unit = state.currency === 'EUR' ? '€' : 'Kč';

    const datasets = [
      {
        label: `Базов план (${fmt(state.monthlyGoal)}/мес.)`,
        data: baseData.map((v) => Math.round(v * mult)),
        borderColor: '#38BDF8',
        backgroundColor: 'rgba(56, 189, 248, 0.12)',
        fill: true,
        tension: 0.32,
        borderWidth: 2.4,
        pointRadius: 0,
        pointHoverRadius: 5
      }
    ];

    if (state.showYieldCurve) {
      datasets.push({
        label: 'С лихва (3.5% резерв / 7% инв.)',
        data: yieldData.map((v) => Math.round(v * mult)),
        borderColor: '#F8CE62',
        backgroundColor: 'rgba(248, 206, 98, 0.12)',
        fill: true,
        tension: 0.32,
        borderWidth: 2.6,
        pointRadius: 0,
        pointHoverRadius: 5
      });
    }

    if (charts.trajectory) charts.trajectory.destroy();
    charts.trajectory = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { color: '#cbd5e1', font: { family: 'Plus Jakarta Sans', size: 11 } } },
          tooltip: {
            backgroundColor: '#0b1224',
            borderColor: 'rgba(248,206,98,0.4)',
            borderWidth: 1,
            callbacks: {
              label: (c) => `${c.dataset.label}: ${Number(c.parsed.y).toLocaleString('bg-BG')} ${unit}`
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: '#94a3b8', maxTicksLimit: 9 }
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: {
              color: '#94a3b8',
              callback: (v) => `${Number(v).toLocaleString('bg-BG')} ${unit}`
            }
          }
        }
      }
    });
  }

  function renderAchievements(saved, reserveTarget, goal48, sideTotal) {
    const halfReserve = state.expense * 3;
    const badges = [
      { ico: '🚀', name: 'Първа крачка', desc: 'Първа записана вноска', ok: saved > 0 },
      { ico: '💎', name: 'Първи 10 000 Kč', desc: 'Начален импулс', ok: saved >= 10000 },
      { ico: '🛡️', name: '3-месечен щит', desc: `Резерв ≥ ${fmt(halfReserve)}`, ok: saved >= halfReserve },
      { ico: '🏰', name: 'Пълен резерв', desc: `6 мес. (${fmt(reserveTarget)})`, ok: saved >= reserveTarget },
      { ico: '💰', name: 'Първи страничен доход', desc: 'Доход ≥ 1 000 Kč/мес.', ok: sideTotal >= 1000 },
      { ico: '📈', name: 'Клуб 100 000+', desc: 'Шестцифрен капитал', ok: saved >= 100000 },
      { ico: '🔥', name: 'Желязна седмица', desc: '7/7 дни дневна рутина', ok: getStreakCount() >= 7 },
      { ico: '👑', name: 'PLAN 2030 Покорен', desc: `Цел ${fmt(goal48)}`, ok: saved >= goal48 }
    ];

    const unlocked = badges.filter((b) => b.ok).length;
    document.getElementById('badgesCount').textContent = `${unlocked} / ${badges.length} отключени`;

    document.getElementById('achievementsGrid').innerHTML = badges
      .map((b) => `
        <div class="achieve-item ${b.ok ? 'unlocked' : ''}">
          <div class="achieve-ico">${b.ico}</div>
          <div class="achieve-name">${b.name}</div>
          <div class="achieve-desc">${b.desc}</div>
        </div>
      `)
      .join('');
  }

  // ---- TAB 2: BUDGET & EXPENSES ----
  function renderBudget() {
    document.getElementById('partnerIncomeWrap').style.display = state.mode === 'family' ? 'flex' : 'none';

    document.getElementById('rngIncome').value = state.income;
    document.getElementById('rngPartnerIncome').value = state.partnerIncome;
    document.getElementById('rngExpense').value = state.expense;
    document.getElementById('rngSave').value = state.monthlyGoal;

    document.getElementById('lblBudgetIncome').textContent = fmt(state.income);
    document.getElementById('lblPartnerIncome').textContent = fmt(state.partnerIncome);
    document.getElementById('lblBudgetExpense').textContent = fmt(state.expense);
    document.getElementById('lblBudgetSave').textContent = fmt(state.monthlyGoal);

    const effIncome = getEffectiveIncome();
    const freeCash = effIncome - state.expense - state.monthlyGoal;
    const freeEl = document.getElementById('affordFreeCash');
    freeEl.textContent = `${freeCash >= 0 ? '+' : ''}${fmt(freeCash)}`;
    freeEl.className = `kpi-val ${freeCash < 0 ? 'text-err' : freeCash < 1500 ? 'text-gold' : 'text-ok'}`;

    const badge = document.getElementById('affordStatus');
    const advice = document.getElementById('affordAdvice');
    if (freeCash < 0) {
      badge.className = 'badge badge-err';
      badge.textContent = 'Над бюджета';
      advice.textContent = `Недостиг от ${fmt(Math.abs(freeCash))}. Намали временно вноската до ${fmt(Math.max(0, effIncome - state.expense))} — никога не ползвай кредит.`;
    } else if (freeCash < 1500) {
      badge.className = 'badge badge-warn';
      badge.textContent = 'Тънък буфер';
      advice.textContent = 'Планът е изпълним, но буферът е малък. Проследи „течовете“ по-долу за още 300 – 500 Kč въздух.';
    } else {
      badge.className = 'badge badge-ok';
      badge.textContent = 'Здравословен баланс';
      advice.textContent = `Чудесно! Доходът ти (${fmt(effIncome)}) покрива спокойно разходите, спестяването и оставя буфер.`;
    }

    // Allocation Strategy
    document.getElementById('btnStratPdf').classList.toggle('active', state.strategy === 'pdf');
    document.getElementById('btnStrat702010').classList.toggle('active', state.strategy === '702010');

    const reserveTarget = getReserveTarget();
    let allocLabels, allocVals, allocColors, summaryHtml;

    if (state.strategy === 'pdf') {
      if (state.saved < reserveTarget) {
        allocLabels = ['Авариен резерв (100% до 90 000 Kč)'];
        allocVals = [state.monthlyGoal];
        allocColors = ['#F8CE62'];
        summaryHtml = `<strong>Стратегия от актуализирания PDF:</strong> Първите 18 месеца 100% (${fmt(state.monthlyGoal)}) отиват в защитен авариен резерв. След достигане на ${fmt(reserveTarget)} вноската преминава към фонд за развитие и инвестиции.`;
      } else {
        allocLabels = ['Инвестиции / Дългосрочен капитал (75%)', 'Бизнес & Умения OQENTRA (25%)'];
        allocVals = [state.monthlyGoal * 0.75, state.monthlyGoal * 0.25];
        allocColors = ['#34D399', '#38BDF8'];
        summaryHtml = `<strong>Резервът ти е запълнен!</strong> Вече можеш безопасно да насочваш новите ${fmt(state.monthlyGoal)}/мес. към капитал и развитие.`;
      }
    } else {
      allocLabels = ['Аварийни спестявания (70%)', 'Умения и бизнес (20%)', 'Инвестиции (10%)'];
      allocVals = [state.monthlyGoal * 0.7, state.monthlyGoal * 0.2, state.monthlyGoal * 0.1];
      allocColors = ['#38BDF8', '#34D399', '#F8CE62'];
      summaryHtml = `<strong>Класически модел 70/20/10:</strong> ${fmt(allocVals[0])} резерв · ${fmt(allocVals[1])} умения/OQENTRA · ${fmt(allocVals[2])} инвестиции.`;
    }
    document.getElementById('allocSummary').innerHTML = summaryHtml;

    if (typeof Chart !== 'undefined') {
      const mult = state.currency === 'EUR' ? 1 / (state.eurRate || 25.2) : 1;
      const ctxAlloc = document.getElementById('chartAllocation').getContext('2d');
      if (charts.allocation) charts.allocation.destroy();
      charts.allocation = new Chart(ctxAlloc, {
        type: 'doughnut',
        data: {
          labels: allocLabels,
          datasets: [{
            data: allocVals.map((v) => Math.round(v * mult)),
            backgroundColor: allocColors,
            borderColor: '#0b1121',
            borderWidth: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '64%',
          plugins: {
            legend: { position: 'bottom', labels: { color: '#cbd5e1', font: { size: 11 } } }
          }
        }
      });
    }

    // Expense list & chart
    const expContainer = document.getElementById('expenseList');
    if (state.expenses.length === 0) {
      expContainer.innerHTML = '<div class="muted">Няма записани разходи за месеца.</div>';
    } else {
      expContainer.innerHTML = state.expenses.slice(0, 8).map((e) => `
        <div class="list-item">
          <div>
            <div style="font-size:0.84rem; font-weight:700;">${escapeHtml(e.category)}</div>
            <div class="muted">${escapeHtml(e.note || e.date)}</div>
          </div>
          <div class="row">
            <span class="mono text-gold">${fmt(e.amount)}</span>
            <button class="btn btn-danger btn-sm" data-del-exp="${e.id}">✕</button>
          </div>
        </div>
      `).join('');
    }

    // Aggregate expenses by category
    const byCat = {};
    let leakSum = 0;
    state.expenses.forEach((e) => {
      byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount);
      if (e.category === 'Абонаменти' || e.category === 'Кафе и навън') leakSum += Number(e.amount);
    });
    const leakEl = document.getElementById('leakAlertText');
    if (leakSum > 0) {
      leakEl.innerHTML = `Открити потенциални „течове“ (абонаменти/кафе): <strong class="text-gold">${fmt(leakSum)}</strong> — цел за свиване: 300–500 Kč.`;
    } else {
      leakEl.textContent = 'Няма засечени „течове“ в абонаменти и кафе.';
    }

    if (typeof Chart !== 'undefined') {
      const catLabels = Object.keys(byCat);
      const mult = state.currency === 'EUR' ? 1 / (state.eurRate || 25.2) : 1;
      const catVals = catLabels.map((k) => Math.round(byCat[k] * mult));
      const ctxExp = document.getElementById('chartExpenses').getContext('2d');
      if (charts.expenses) charts.expenses.destroy();
      charts.expenses = new Chart(ctxExp, {
        type: 'doughnut',
        data: {
          labels: catLabels.length ? catLabels : ['Няма данни'],
          datasets: [{
            data: catVals.length ? catVals : [1],
            backgroundColor: catVals.length ? ['#38BDF8', '#34D399', '#A78BFA', '#F8CE62', '#FB7185', '#94A3B8'] : ['rgba(255,255,255,0.08)'],
            borderColor: '#0b1121',
            borderWidth: 3
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '62%',
          plugins: {
            legend: { position: 'bottom', labels: { color: '#cbd5e1', font: { size: 11 } } }
          }
        }
      });
    }

    // Deposit History
    const depEl = document.getElementById('depositHistoryList');
    if (state.deposits.length === 0) {
      depEl.innerHTML = '<div class="muted">Все още нямаш записани вноски. Използвай бутона на Таблото.</div>';
    } else {
      depEl.innerHTML = state.deposits.slice(0, 6).map((d) => `
        <div class="list-item">
          <div>
            <div style="font-size:0.82rem; font-weight:600;">${escapeHtml(d.note || 'Вноска към PLAN 2030')}</div>
            <div class="muted">${escapeHtml(d.date)}</div>
          </div>
          <span class="mono ${d.amount >= 0 ? 'text-ok' : 'text-err'}">${d.amount >= 0 ? '+' : ''}${fmt(d.amount)}</span>
        </div>
      `).join('');
    }
  }

  // ---- TAB 3: SIDE INCOME & OSVC ----
  function renderIncomeAndOSVC() {
    const total = getSideIncomeTotal();
    document.getElementById('sideIncomeTotalBadge').textContent = `${fmt(total)} / мес.`;

    const covPct = state.expense > 0 ? Math.min(100, (total / state.expense) * 100) : 0;
    document.getElementById('sideCoveragePct').textContent = `${Math.round(covPct)}%`;
    document.getElementById('sideCoverageBar').style.width = `${covPct}%`;

    const listEl = document.getElementById('sideIncomeList');
    if (state.sideIncomes.length === 0) {
      listEl.innerHTML = '<div class="muted">Добави първия си страничен доход (OQENTRA, YouTube, AI, фрийланс).</div>';
    } else {
      listEl.innerHTML = state.sideIncomes.map((item) => `
        <div class="list-item">
          <div>
            <div style="font-size:0.84rem; font-weight:700;">${escapeHtml(item.source)}</div>
            <div class="muted">${escapeHtml(item.note || 'Месечен приход')}</div>
          </div>
          <div class="row">
            <span class="mono text-ok">+${fmt(item.amount)}</span>
            <button class="btn btn-danger btn-sm" data-del-inc="${item.id}">✕</button>
          </div>
        </div>
      `).join('');
    }

    // Annual milestones from PLAN 2030
    const milestones = [
      { year: '2027 (Основа)', target: 2000, range: '1 000 – 3 000 Kč / мес.' },
      { year: '2028 (Растеж)', target: 4500, range: '3 000 – 6 000 Kč / мес.' },
      { year: '2029 (Мащаб)', target: 9000, range: '6 000 – 12 000 Kč / мес.' },
      { year: '2030 (Свобода)', target: 15000, range: '10 000 – 20 000 Kč / мес.' }
    ];
    document.getElementById('sideMilestones').innerHTML = milestones.map((m) => {
      const pct = Math.min(100, Math.round((total / m.target) * 100));
      return `
        <div>
          <div class="between" style="margin-bottom:4px;">
            <span style="font-size:0.82rem; font-weight:600;">${m.year} · <span class="muted">${m.range}</span></span>
            <span class="mono text-gold">${pct}%</span>
          </div>
          <div class="progress-track"><div class="progress-fill ${pct >= 100 ? 'emerald' : 'gold'}" style="width:${pct}%"></div></div>
        </div>
      `;
    }).join('');

    // OSVC Calculator
    updateOSVC();
  }

  function updateOSVC() {
    const rev = Number(document.getElementById('osvcRevenue').value || 0);
    const pausal = Number(document.getElementById('osvcPausal').value || 0.6);
    const profit = Math.max(0, rev * (1 - pausal));
    const tax = profit * 0.15;
    document.getElementById('osvcProfit').textContent = fmt(profit);
    document.getElementById('osvcTax').textContent = fmt(tax);

    // Approximate threshold for vedlejší činnost (~117 000 Kč profit/yr)
    const threshold = 117000;
    const hint = document.getElementById('osvcSocialHint');
    if (profit <= threshold) {
      hint.textContent = `Вероятно под ориентир прага (~${fmt(threshold)}) за задълж. социални`;
      hint.className = 'kpi-hint text-ok';
    } else {
      hint.textContent = `Над ориентир прага (~${fmt(threshold)}) — предвиди социални осигуровки`;
      hint.className = 'kpi-hint text-gold';
    }
  }

  // ---- TAB 4: SIMULATOR & STRESS TEST ----
  function renderSimulatorAndStress() {
    const s = state.sim;
    document.getElementById('simDeposit').value = s.deposit;
    document.getElementById('simBankRate').value = s.bankRate;
    document.getElementById('simInvRate').value = s.invRate;
    document.getElementById('simSideInv').value = s.sideInv;
    document.getElementById('simYears').value = s.years;

    document.getElementById('simValDeposit').textContent = fmt(s.deposit);
    document.getElementById('simValBank').textContent = `${s.bankRate}%`;
    document.getElementById('simValInv').textContent = `${s.invRate}%`;
    document.getElementById('simValSide').textContent = fmt(s.sideInv);
    document.getElementById('simValYears').textContent = `${s.years} години`;
    document.getElementById('simOutYears').textContent = s.years;

    const reserveTarget = getReserveTarget();
    const fireTarget = state.expense * 12 * 25;
    const totalMonths = s.years * 12;

    let resBal = Math.min(state.saved, reserveTarget);
    let invBal = Math.max(0, state.saved - reserveTarget);
    let plainBal = state.saved;

    const labels = [];
    const plainSeries = [];
    const compSeries = [];
    let fireMonth = null;

    for (let m = 1; m <= totalMonths; m++) {
      const extraSide = m > 18 ? s.sideInv : 0;
      const contrib = s.deposit + extraSide;
      plainBal += contrib;

      if (resBal < reserveTarget) {
        const toRes = Math.min(contrib, reserveTarget - resBal);
        const toInv = contrib - toRes;
        resBal = (resBal + toRes) * (1 + (s.bankRate / 100) / 12);
        invBal = (invBal + toInv) * (1 + (s.invRate / 100) / 12);
      } else {
        resBal = resBal * (1 + (s.bankRate / 100) / 12);
        invBal = (invBal + contrib) * (1 + (s.invRate / 100) / 12);
      }

      const tot = resBal + invBal;
      if (fireMonth === null && tot >= fireTarget) fireMonth = m;

      if (m % 12 === 0) {
        labels.push(`Год. ${m / 12}`);
        plainSeries.push(Math.round(plainBal));
        compSeries.push(Math.round(tot));
      }
    }

    const finalTotal = Math.round(resBal + invBal);
    const interestEarned = Math.max(0, finalTotal - Math.round(plainBal));
    const passiveMonthly = (finalTotal * 0.04) / 12;

    document.getElementById('simFinalTotal').textContent = fmt(finalTotal);
    document.getElementById('simInterestEarned').textContent = `+${fmt(interestEarned)} от сложна лихва`;
    document.getElementById('simPassiveMonthly').textContent = `${fmt(passiveMonthly)} / мес.`;
    document.getElementById('simYearsToFire').textContent = fireMonth
      ? `Достигаш FIRE (${fmt(fireTarget)}) за ${(fireMonth / 12).toFixed(1)} г.!`
      : `За FIRE (${fmt(fireTarget)}) увеличи хоризонта или страничния доход`;

    if (typeof Chart !== 'undefined') {
      const mult = state.currency === 'EUR' ? 1 / (state.eurRate || 25.2) : 1;
      const unit = state.currency === 'EUR' ? '€' : 'Kč';
      const ctxSim = document.getElementById('chartSimulator').getContext('2d');
      if (charts.simulator) charts.simulator.destroy();
      charts.simulator = new Chart(ctxSim, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Само вноски (0% лихва)',
              data: plainSeries.map((v) => Math.round(v * mult)),
              backgroundColor: 'rgba(56, 189, 248, 0.45)',
              borderRadius: 6
            },
            {
              label: 'С лихва + инвестиции',
              data: compSeries.map((v) => Math.round(v * mult)),
              backgroundColor: 'rgba(248, 206, 98, 0.85)',
              borderRadius: 6
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { labels: { color: '#cbd5e1', font: { size: 11 } } }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#94a3b8' } },
            y: {
              grid: { color: 'rgba(255,255,255,0.05)' },
              ticks: { color: '#94a3b8', callback: (v) => `${Number(v).toLocaleString('bg-BG')} ${unit}` }
            }
          }
        }
      });
    }

    // Stress Test Render
    renderStressOutput();
  }

  function renderStressOutput() {
    document.querySelectorAll('#stressScenarios .scenario-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.sc === state.stressScenario);
    });

    const effIncome = getEffectiveIncome();
    const exp = state.expense;
    const saved = state.saved;
    const out = document.getElementById('stressOutput');

    let title = '';
    let body = '';
    let badge = '';

    if (state.stressScenario === 'exp20') {
      const newExp = exp * 1.2;
      const newFree = effIncome - newExp;
      const safeSave = Math.max(0, Math.min(state.monthlyGoal, newFree - 1000));
      title = `Нови разходи: ${fmt(newExp)} / мес.`;
      badge = newFree >= state.monthlyGoal ? '✅ Устойчив' : '⚠️ Временна корекция';
      body = `При +20% разходи ти остават ${fmt(Math.max(0, newFree))} над разходите. Безопасна временна вноска без напрежение: <strong class="text-gold">${fmt(safeSave)} / мес.</strong>`;
    } else if (state.stressScenario === 'nojob2') {
      const needed = exp * 2;
      const runway = exp > 0 ? saved / exp : 0;
      title = `Нужен буфер за 2 месеца: ${fmt(needed)}`;
      badge = saved >= needed ? '✅ Покрито от резерва' : '⚠️ Резервът още се гради';
      body = `Текущият ти капитал (${fmt(saved)}) покрива <strong class="text-gold">${runway.toFixed(1)} месеца</strong> пълни разходи без заплата. При пълен резерв (${fmt(getReserveTarget())}) имаш ${state.reserveMonths} месеца спокойствие.`;
    } else if (state.stressScenario === 'shock25k') {
      const after = saved - 25000;
      const rebuildMonths = state.monthlyGoal > 0 ? Math.ceil(25000 / state.monthlyGoal) : 0;
      title = `След извънреден разход от ${fmt(25000)}`;
      badge = after >= 0 ? '✅ Без кредит!' : '⚠️ Недостиг';
      body = after >= 0
        ? `Остават ти <strong class="text-ok">${fmt(after)}</strong> в резерва и избягваш скъп потребителски кредит. Възстановяване за ${rebuildMonths} месеца.`
        : `В момента не достигат <strong class="text-err">${fmt(Math.abs(after))}</strong> — точно затова Етап 1 (резерв 90 000 Kč) е най-важният щит.`;
    } else {
      const total48 = 2000 * 48;
      title = `Забавен режим: ${fmt(2000)} / мес.`;
      badge = '🛡️ Навикът остава жив';
      body = `Дори при труден период, ако не спираш напълно, а внасяш по ${fmt(2000)}/мес., за 48 месеца пак натрупваш <strong class="text-gold">${fmt(total48)}</strong> и запазваш финансовата дисциплина.`;
    }

    out.innerHTML = `
      <div class="between">
        <span class="kpi-label" style="color:var(--text-primary); font-size:0.86rem;">${title}</span>
        <span class="badge badge-gold">${badge}</span>
      </div>
      <div class="muted mt-8" style="line-height:1.55;">${body}</div>
    `;
  }

  // ---- TAB 5: PLAN, KANBAN & TIMER ----
  function renderPlanAndKanban() {
    // Streak Days
    const dayLabels = ['Пон', 'Вто', 'Сря', 'Чет', 'Пет', 'Съб', 'Нед'];
    document.getElementById('streakDays').innerHTML = dayLabels.map((lbl, idx) => `
      <button class="day-pill ${state.streakDays[idx] ? 'done' : ''}" data-day="${idx}">
        ${lbl}<br/>${state.streakDays[idx] ? '✓' : '·'}
      </button>
    `).join('');
    document.getElementById('focusTotalMins').textContent = `${state.focusMinutes} мин. фокус`;

    // Kanban
    const cols = { todo: [], doing: [], done: [] };
    state.kanban.forEach((k) => { (cols[k.col] || cols.todo).push(k); });
    document.getElementById('cntTodo').textContent = cols.todo.length;
    document.getElementById('cntDoing').textContent = cols.doing.length;
    document.getElementById('cntDone').textContent = cols.done.length;

    const renderCard = (k) => `
      <div class="kanban-card">
        <div class="between" style="margin-bottom:6px;">
          <span class="badge badge-gold" style="font-size:0.65rem;">${escapeHtml(k.tag)}</span>
          <button class="btn btn-danger btn-sm" style="padding:2px 7px;" data-kdel="${k.id}">✕</button>
        </div>
        <div class="kanban-card-title">${escapeHtml(k.title)}</div>
        <div class="kanban-card-actions">
          ${k.col !== 'done' ? `<button class="btn btn-glass btn-sm" data-kfocus="${k.id}">⚡ 45м</button>` : ''}
          ${k.col === 'todo' ? `<button class="btn btn-glass btn-sm" data-kmove="${k.id}:doing">→ В работа</button>` : ''}
          ${k.col === 'doing' ? `<button class="btn btn-glass btn-sm" data-kmove="${k.id}:done">✓ Готово</button>` : ''}
          ${k.col === 'done' ? `<button class="btn btn-glass btn-sm" data-kmove="${k.id}:todo">↺ Върни</button>` : ''}
        </div>
      </div>
    `;

    document.getElementById('colTodo').innerHTML = cols.todo.map(renderCard).join('') || '<div class="muted">Няма идеи</div>';
    document.getElementById('colDoing').innerHTML = cols.doing.map(renderCard).join('') || '<div class="muted">Нищо в процес</div>';
    document.getElementById('colDone').innerHTML = cols.done.map(renderCard).join('') || '<div class="muted">Завърши първата задача!</div>';

    // 4-Year Roadmap
    let totalTasks = 0;
    let doneTasks = 0;
    document.getElementById('roadmapGrid').innerHTML = state.roadmap.map((yr, yi) => {
      const yrDone = yr.tasks.filter((t) => t.done).length;
      totalTasks += yr.tasks.length;
      doneTasks += yrDone;
      const pct = Math.round((yrDone / yr.tasks.length) * 100);
      return `
        <div class="year-card ${yr.cls}">
          <div class="between">
            <div>
              <div style="font-weight:800; font-size:0.95rem;">${yr.title}</div>
              <div class="muted">${yr.sub}</div>
            </div>
            <span class="badge badge-gold">${pct}%</span>
          </div>
          <div class="progress-track"><div class="progress-fill gold" style="width:${pct}%"></div></div>
          <div class="stack" style="gap:8px; margin-top:4px;">
            ${yr.tasks.map((t, ti) => `
              <label class="check-row ${t.done ? 'done' : ''}">
                <input type="checkbox" data-rm="${yi}:${ti}" ${t.done ? 'checked' : ''} />
                <span>${escapeHtml(t.text)}</span>
              </label>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');
    document.getElementById('roadmapSummaryBadge').textContent = `${Math.round((doneTasks / Math.max(1, totalTasks)) * 100)}% завършени (${doneTasks}/${totalTasks})`;

    // 48-Month Key Milestones Table
    const reserveTarget = getReserveTarget();
    const { baseData, yieldData } = calc48Series(state.monthlyGoal, reserveTarget, 0.035, 0.07);
    const keyMonths = [6, 9, 12, 18, 24, 30, 36, 42, 48];
    const stageDesc = {
      6: 'Старт и навик',
      9: '3 месеца резерв (при 15k)',
      12: 'Край на Година 1',
      18: '🛡️ Пълен 6-мес. резерв (90 000 Kč)',
      24: 'Начало на капитал за развитие',
      30: 'Ускоряване и втори доход',
      36: 'Край на Година 3',
      42: 'Мащабиране и инвестиции',
      48: '👑 Финална цел PLAN 2030'
    };

    document.getElementById('table48Body').innerHTML = keyMonths.map((m) => {
      const baseVal = baseData[m - 1];
      const yVal = yieldData[m - 1];
      const reached = state.saved >= baseVal;
      return `
        <tr class="${m === 18 || m === 48 ? 'milestone-row' : ''}">
          <td class="mono">Месец ${m}</td>
          <td class="mono text-gold">${fmt(baseVal)}</td>
          <td class="mono">${fmt(yVal)}</td>
          <td>${stageDesc[m]}</td>
          <td>${reached ? '<span class="badge badge-ok">✓ Постигнат</span>' : '<span class="badge badge-warn">Предстои</span>'}</td>
        </tr>
      `;
    }).join('');
  }

  // ---- Focus Timer Logic ----
  function updateTimerDisplay() {
    const mins = Math.floor(timerLeftSec / 60);
    const secs = timerLeftSec % 60;
    document.getElementById('timerDisplay').textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function setTimerPreset(minutes, label) {
    pauseTimer();
    timerTotalSec = minutes * 60;
    timerLeftSec = timerTotalSec;
    document.getElementById('timerActiveTask').textContent = label;
    document.getElementById('timerPhaseBadge').textContent = `${minutes} мин. готов`;
    updateTimerDisplay();
  }

  function startTimer() {
    if (timerRunning) return;
    timerRunning = true;
    document.getElementById('timerPhaseBadge').textContent = 'В процес...';
    timerInterval = setInterval(() => {
      if (timerLeftSec > 0) {
        timerLeftSec--;
        updateTimerDisplay();
      } else {
        pauseTimer();
        const completedMin = Math.round(timerTotalSec / 60);
        state.focusMinutes += completedMin;
        saveState();
        playChime();
        launchConfetti();
        document.getElementById('timerPhaseBadge').textContent = 'Завършен!';
        showToast(`Браво! Завърши ${completedMin} мин. фокус блок!`);
        renderPlanAndKanban();
      }
    }, 1000);
  }

  function pauseTimer() {
    timerRunning = false;
    clearInterval(timerInterval);
    document.getElementById('timerPhaseBadge').textContent = 'Пауза';
  }

  // ---- TAB 6: SETTINGS & PDF REPORT ----
  function renderSettings() {
    document.getElementById('setSaved').value = state.saved;
    document.getElementById('setMonthlyGoal').value = state.monthlyGoal;
    document.getElementById('setReserveMonths').value = state.reserveMonths;
    document.getElementById('setEurRate').value = state.eurRate;
    document.getElementById('setFirebaseUrl').value = state.firebaseUrl || '';
    document.getElementById('setSyncKey').value = state.syncKey || '';
  }

  function buildAndPrintReport() {
    const today = new Date().toLocaleDateString('bg-BG', { year: 'numeric', month: 'long', day: 'numeric' });
    const reserveTarget = getReserveTarget();
    const goal48 = getGoal48();
    const pct = Math.min(100, Math.round((state.saved / Math.max(1, goal48)) * 100));
    const sideTotal = getSideIncomeTotal();

    document.getElementById('printReportArea').innerHTML = `
      <div class="print-header">
        <div>
          <h1 style="font-size:20px; margin:0;">OQENTRA — PLAN 2030 · Месечен отчет</h1>
          <div style="font-size:12px; color:#475569;">Дата на генериране: ${today} · Режим: ${state.mode === 'family' ? 'Семеен' : 'Личен'}</div>
        </div>
        <div style="font-weight:800; font-size:16px;">${pct}% към целта</div>
      </div>

      <div class="print-grid">
        <div class="print-box">
          <div style="font-size:11px; color:#64748b;">Натрупан капитал</div>
          <div style="font-size:20px; font-weight:800;">${fmt(state.saved)}</div>
          <div style="font-size:11px;">Цел 48 мес.: ${fmt(goal48)}</div>
        </div>
        <div class="print-box">
          <div style="font-size:11px; color:#64748b;">Авариен резерв (${state.reserveMonths} мес.)</div>
          <div style="font-size:20px; font-weight:800;">${fmt(Math.min(state.saved, reserveTarget))} / ${fmt(reserveTarget)}</div>
          <div style="font-size:11px;">Месечна вноска: ${fmt(state.monthlyGoal)}</div>
        </div>
        <div class="print-box">
          <div style="font-size:11px; color:#64748b;">Допълнителен доход / мес.</div>
          <div style="font-size:18px; font-weight:800;">${fmt(sideTotal)}</div>
          <div style="font-size:11px;">Покрива ${Math.round((sideTotal / Math.max(1, state.expense)) * 100)}% от разходите</div>
        </div>
        <div class="print-box">
          <div style="font-size:11px; color:#64748b;">Дисциплина и фокус</div>
          <div style="font-size:18px; font-weight:800;">${state.focusMinutes} мин. фокус</div>
          <div style="font-size:11px;">Серия: ${getStreakCount()} / 7 дни</div>
        </div>
      </div>

      <h3 style="font-size:14px; margin:14px 0 8px;">Последни вноски</h3>
      <table>
        <thead><tr><th>Дата</th><th>Описание</th><th>Сума</th></tr></thead>
        <tbody>
          ${state.deposits.length
            ? state.deposits.slice(0, 10).map((d) => `<tr><td>${escapeHtml(d.date)}</td><td>${escapeHtml(d.note)}</td><td>${fmt(d.amount)}</td></tr>`).join('')
            : '<tr><td colspan="3">Няма записани вноски.</td></tr>'}
        </tbody>
      </table>

      <p style="font-size:11px; color:#64748b; margin-top:18px;">
        OQENTRA PLAN 2030 — Информативен личен финансов отчет. Не представлява финансов или данъчен съвет.
      </p>
    `;
    window.print();
  }

  // ---- Deposit Action ----
  function addDeposit(amount, note = 'Месечна вноска') {
    const val = Number(amount);
    if (!val || isNaN(val)) return;
    state.saved = Math.max(0, Number(state.saved) + val);
    state.deposits.unshift({
      id: 'd_' + Date.now(),
      amount: val,
      note,
      date: new Date().toLocaleDateString('bg-BG')
    });
    saveState();
    renderAll();
    if (val > 0) {
      launchConfetti();
      showToast(`+${fmt(val)} добавени към PLAN 2030!`);
    } else {
      showToast(`Записано теглене: ${fmt(val)}`);
    }
  }

  // ---- Event Listeners Setup ----
  function bindEvents() {
    // Navigation tabs
    document.querySelectorAll('.nav-tab, .dock-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Currency & Mode switches
    document.getElementById('btnCurrCZK').addEventListener('click', () => { state.currency = 'CZK'; saveState(); renderAll(); });
    document.getElementById('btnCurrEUR').addEventListener('click', () => { state.currency = 'EUR'; saveState(); renderAll(); });
    document.getElementById('btnModePersonal').addEventListener('click', () => { state.mode = 'personal'; saveState(); renderAll(); });
    document.getElementById('btnModeFamily').addEventListener('click', () => { state.mode = 'family'; saveState(); renderAll(); });

    // Dashboard Quick Actions
    document.getElementById('btnQuickDeposit5k').addEventListener('click', () => addDeposit(state.monthlyGoal, 'Редовна месечна вноска'));
    document.getElementById('btnQuickDeposit1k').addEventListener('click', () => addDeposit(1000, 'Допълнителна вноска'));
    document.getElementById('btnUndoDeposit').addEventListener('click', () => {
      if (!state.deposits.length) return showToast('Няма вноски за отмяна.');
      const last = state.deposits.shift();
      state.saved = Math.max(0, state.saved - Number(last.amount));
      saveState();
      renderAll();
      showToast('Последната вноска беше отменена.');
    });

    // Custom Deposit Modal
    const modal = document.getElementById('depositModal');
    document.getElementById('btnOpenDepositModal').addEventListener('click', () => {
      document.getElementById('customDepositAmount').value = state.monthlyGoal;
      document.getElementById('customDepositNote').value = '';
      modal.classList.add('open');
    });
    document.getElementById('btnCloseModal').addEventListener('click', () => modal.classList.remove('open'));
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
    document.getElementById('formCustomDeposit').addEventListener('submit', (e) => {
      e.preventDefault();
      const amt = Number(document.getElementById('customDepositAmount').value);
      const note = document.getElementById('customDepositNote').value.trim() || 'Ръчна вноска';
      modal.classList.remove('open');
      addDeposit(amt, note);
    });

    // Toggle Yield Curve
    document.getElementById('toggleYieldCurve').addEventListener('change', (e) => {
      state.showYieldCurve = e.target.checked;
      saveState();
      renderTrajectoryChart(getReserveTarget());
    });

    // Budget Sliders
    ['rngIncome', 'rngPartnerIncome', 'rngExpense', 'rngSave'].forEach((id) => {
      document.getElementById(id).addEventListener('input', () => {
        state.income = Number(document.getElementById('rngIncome').value);
        state.partnerIncome = Number(document.getElementById('rngPartnerIncome').value);
        state.expense = Number(document.getElementById('rngExpense').value);
        state.monthlyGoal = Number(document.getElementById('rngSave').value);
        saveState();
        renderAll();
      });
    });

    // Allocation Strategy Switch
    document.getElementById('btnStratPdf').addEventListener('click', () => { state.strategy = 'pdf'; saveState(); renderBudget(); });
    document.getElementById('btnStrat702010').addEventListener('click', () => { state.strategy = '702010'; saveState(); renderBudget(); });

    // Add Expense
    document.getElementById('formAddExpense').addEventListener('submit', (e) => {
      e.preventDefault();
      const category = document.getElementById('expCategory').value;
      const amount = Number(document.getElementById('expAmount').value);
      const note = document.getElementById('expNote').value.trim();
      if (!amount || amount <= 0) return;
      state.expenses.unshift({ id: 'e_' + Date.now(), category, amount, note, date: new Date().toLocaleDateString('bg-BG') });
      document.getElementById('expAmount').value = '';
      document.getElementById('expNote').value = '';
      saveState();
      renderBudget();
      showToast('Разходът е записан.');
    });

    // Delete Expense (delegation)
    document.getElementById('expenseList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-del-exp]');
      if (!btn) return;
      state.expenses = state.expenses.filter((x) => x.id !== btn.dataset.delExp);
      saveState();
      renderBudget();
    });

    // Side Income Add & Delete
    document.getElementById('formAddIncome').addEventListener('submit', (e) => {
      e.preventDefault();
      const source = document.getElementById('incSource').value;
      const amount = Number(document.getElementById('incAmount').value);
      const note = document.getElementById('incNote').value.trim();
      if (!amount || amount <= 0) return;
      state.sideIncomes.unshift({ id: 'i_' + Date.now(), source, amount, note });
      document.getElementById('incAmount').value = '';
      document.getElementById('incNote').value = '';
      saveState();
      renderAll();
      launchConfetti();
      showToast(`Добавен страничен доход: ${fmt(amount)}/мес.`);
    });

    document.getElementById('sideIncomeList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-del-inc]');
      if (!btn) return;
      state.sideIncomes = state.sideIncomes.filter((x) => x.id !== btn.dataset.delInc);
      saveState();
      renderAll();
    });

    // OSVC Calculator inputs
    document.getElementById('osvcRevenue').addEventListener('input', updateOSVC);
    document.getElementById('osvcPausal').addEventListener('change', updateOSVC);

    // Simulator Sliders
    ['simDeposit', 'simBankRate', 'simInvRate', 'simSideInv', 'simYears'].forEach((id) => {
      document.getElementById(id).addEventListener('input', () => {
        state.sim.deposit = Number(document.getElementById('simDeposit').value);
        state.sim.bankRate = Number(document.getElementById('simBankRate').value);
        state.sim.invRate = Number(document.getElementById('simInvRate').value);
        state.sim.sideInv = Number(document.getElementById('simSideInv').value);
        state.sim.years = Number(document.getElementById('simYears').value);
        saveState();
        renderSimulatorAndStress();
      });
    });

    // Stress Test Buttons
    document.getElementById('stressScenarios').addEventListener('click', (e) => {
      const btn = e.target.closest('.scenario-btn');
      if (!btn) return;
      state.stressScenario = btn.dataset.sc;
      saveState();
      renderStressOutput();
    });

    // Timer Controls
    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => setTimerPreset(Number(btn.dataset.preset), btn.dataset.label));
    });
    document.getElementById('btnTimerStart').addEventListener('click', startTimer);
    document.getElementById('btnTimerPause').addEventListener('click', pauseTimer);
    document.getElementById('btnTimerReset').addEventListener('click', () => {
      pauseTimer();
      timerLeftSec = timerTotalSec;
      document.getElementById('timerPhaseBadge').textContent = 'Готов';
      updateTimerDisplay();
    });

    // Streak Days
    document.getElementById('streakDays').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-day]');
      if (!btn) return;
      const idx = Number(btn.dataset.day);
      state.streakDays[idx] = !state.streakDays[idx];
      saveState();
      renderAll();
    });

    // Kanban Add & Actions
    document.getElementById('formAddKanban').addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('kanbanInput').value.trim();
      const tag = document.getElementById('kanbanTag').value;
      if (!title) return;
      state.kanban.unshift({ id: 'k_' + Date.now(), title, tag, col: 'todo' });
      document.getElementById('kanbanInput').value = '';
      saveState();
      renderPlanAndKanban();
    });

    document.getElementById('tab-plan').addEventListener('click', (e) => {
      const del = e.target.closest('[data-kdel]');
      if (del) {
        state.kanban = state.kanban.filter((k) => k.id !== del.dataset.kdel);
        saveState();
        renderPlanAndKanban();
        return;
      }
      const mov = e.target.closest('[data-kmove]');
      if (mov) {
        const [id, col] = mov.dataset.kmove.split(':');
        const card = state.kanban.find((k) => k.id === id);
        if (card) {
          card.col = col;
          if (col === 'done') launchConfetti();
          saveState();
          renderPlanAndKanban();
        }
        return;
      }
      const foc = e.target.closest('[data-kfocus]');
      if (foc) {
        const card = state.kanban.find((k) => k.id === foc.dataset.kfocus);
        if (card) {
          setTimerPreset(45, `⚡ Фокус: ${card.title}`);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          showToast('Задачата е заредена в 45-минутния таймер!');
        }
      }
    });

    // Roadmap Checkboxes
    document.getElementById('roadmapGrid').addEventListener('change', (e) => {
      const cb = e.target.closest('[data-rm]');
      if (!cb) return;
      const [yi, ti] = cb.dataset.rm.split(':').map(Number);
      state.roadmap[yi].tasks[ti].done = cb.checked;
      saveState();
      renderPlanAndKanban();
    });

    // Settings Save
    document.getElementById('btnSaveSettings').addEventListener('click', () => {
      state.saved = Math.max(0, Number(document.getElementById('setSaved').value || 0));
      state.monthlyGoal = Math.max(500, Number(document.getElementById('setMonthlyGoal').value || 5000));
      state.reserveMonths = Math.max(3, Math.min(12, Number(document.getElementById('setReserveMonths').value || 6)));
      state.eurRate = Math.max(15, Number(document.getElementById('setEurRate').value || 25.2));
      saveState();
      renderAll();
      showToast('Настройките са запазени!');
    });

    // PDF Report
    document.getElementById('btnPrintReport').addEventListener('click', buildAndPrintReport);

    // JSON Export / Import / Reset
    document.getElementById('btnExportJson').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `oqentra-plan-2030-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('JSON архивът е изтеглен.');
    });

    document.getElementById('inputImportJson').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(reader.result);
          state = { ...structuredClone(DEFAULT_STATE), ...imported };
          saveState();
          renderAll();
          showToast('Данните са импортирани успешно!');
        } catch {
          showToast('Невалиден JSON файл.');
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('btnResetAll').addEventListener('click', () => {
      if (!confirm('Сигурен ли си, че искаш да нулираш всички данни?')) return;
      state = structuredClone(DEFAULT_STATE);
      saveState();
      renderAll();
      showToast('Всички данни са нулирани.');
    });

    // Optional Firebase Realtime DB REST Sync
    async function syncFirebase(direction) {
      const rawUrl = document.getElementById('setFirebaseUrl').value.trim().replace(/\/+$/, '');
      const key = document.getElementById('setSyncKey').value.trim().replace(/[^a-zA-Z0-9_-]/g, '');
      const statusEl = document.getElementById('syncStatusText');

      if (!rawUrl || !key) {
        statusEl.textContent = 'Въведи валиден Firebase URL и ключ за профила.';
        return;
      }
      state.firebaseUrl = rawUrl;
      state.syncKey = key;
      saveState();

      const endpoint = `${rawUrl}/oqentra_plan2030/${key}.json`;
      try {
        if (direction === 'push') {
          statusEl.textContent = 'Качване в облака...';
          const res = await fetch(endpoint, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(state)
          });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          statusEl.textContent = `✅ Качено успешно (${new Date().toLocaleTimeString('bg-BG')})`;
          showToast('Данните са синхронизирани в облака!');
        } else {
          statusEl.textContent = 'Изтегляне от облака...';
          const res = await fetch(endpoint);
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const remote = await res.json();
          if (!remote) {
            statusEl.textContent = 'Няма намерени данни за този ключ.';
            return;
          }
          state = { ...structuredClone(DEFAULT_STATE), ...remote, firebaseUrl: rawUrl, syncKey: key };
          saveState();
          renderAll();
          statusEl.textContent = `✅ Изтеглено успешно (${new Date().toLocaleTimeString('bg-BG')})`;
          showToast('Данните са заредени от облака!');
        }
      } catch (err) {
        statusEl.textContent = `❌ Грешка при връзка с Firebase (${err.message}). Провери правилата за достъп.`;
      }
    }

    document.getElementById('btnSyncPush').addEventListener('click', () => syncFirebase('push'));
    document.getElementById('btnSyncPull').addEventListener('click', () => syncFirebase('pull'));

    // PWA Install Prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      document.getElementById('btnInstallApp').classList.add('visible');
    });

    document.getElementById('btnInstallApp').addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        document.getElementById('btnInstallApp').classList.remove('visible');
        showToast('Приложението се инсталира на устройството!');
      }
      deferredInstallPrompt = null;
    });
  }

  // ---- Service Worker Registration ----
  function registerSW() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('SW skipped:', err));
    }
  }

  // ---- Boot ----
  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    updateTimerDisplay();
    renderAll();
    registerSW();
  });
})();
