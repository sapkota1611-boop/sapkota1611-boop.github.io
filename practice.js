/* =====================================================================
   MED PASS PRACTICE: game logic.
   Scenario content lives in practice-data.js.
   Scoring: each medication = 2 points for the decision + 1 for the
   question below it. Every other question = 2 points.
   ===================================================================== */
(function () {
  const sc = SCENARIOS.fluids1;
  const KEY = 'medpass-' + sc.id;
  const app = document.getElementById('app');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Saved progress (this browser only) ---------- */
  const fresh = () => ({ step: -1, a: {}, sent: false });
  let st = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && saved.a && Number.isInteger(saved.step) && saved.step >= -1 && saved.step <= sc.steps.length) st = saved;
  } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };

  /* ---------- Scoring ---------- */
  const followRight = (m, v) => v !== undefined && v !== '' && Number(v) === (m.follow.options ? m.follow.answer : m.follow.number);
  function grade() {
    const r = { meds: [0, 0], why: [0, 0], judge: [0, 0], harm: [] };
    for (const s of sc.steps) {
      if (s.type === 'meds') {
        for (const m of s.meds) {
          const a = st.a[m.id] || {};
          r.meds[1] += 2; r.why[1] += 1;
          if (a.d === m.answer) r.meds[0] += 2; else if (m.critical) r.harm.push(m.critical);
          if (followRight(m, a.f)) r.why[0] += 1;
        }
      } else {
        r.judge[1] += 2;
        if (st.a[s.id] === s.answer) r.judge[0] += 2; else if (s.critical) r.harm.push(s.critical);
      }
    }
    r.got = r.meds[0] + r.why[0] + r.judge[0];
    r.max = r.meds[1] + r.why[1] + r.judge[1];
    r.pct = Math.round(100 * r.got / r.max);
    return r;
  }

  /* ---------- Screens ---------- */
  function render() {
    if (st.step < 0) start();
    else if (st.step >= sc.steps.length) debrief();
    else play();
  }
  function go(n) {
    st.step = n; save(); render();
    window.scrollTo(0, 0);
    const h = app.querySelector('[data-focus]');
    if (h) h.focus({ preventScroll: true });
  }

  function start() {
    app.innerHTML = `<div class="start">
      <p class="meta">${esc(sc.topic)}, ${esc(sc.minutes)} minutes</p>
      <h1 tabindex="-1" data-focus>${esc(sc.title)}</h1>
      <p>${esc(sc.intro)}</p>
      <ul>${sc.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
      <div class="row"><button class="btn main" id="begin" type="button">Start the shift</button></div>
      <p class="small">You will see your results and the reasoning at the end. Walter Briggs is not a real person. This is for study only: follow your instructor, your facility's policies and current drug references when caring for patients.</p>
      <p class="small">Made by a nursing student. An instructor has not reviewed it yet.</p>
    </div>`;
    document.getElementById('begin').onclick = () => go(0);
  }

  function chart(show) {
    const c = sc.chart, cols = c.times.slice(0, show);
    const open = !window.matchMedia('(max-width: 900px)').matches;
    return `<details class="chart" ${open ? 'open' : ''}><summary>Patient chart: ${esc(c.name)}</summary><div class="in">
      <div class="who">${esc(c.age)}, room ${esc(c.room)}, ${esc(c.weight)}, ${esc(c.code)}</div>
      <div class="allergy">Allergy: ${esc(c.allergy)}</div>
      <div><b>Admitted for:</b> ${esc(c.dx)}</div>
      <div><b>History:</b> ${esc(c.history)}</div>
      <h3>Labs and vital signs</h3>
      <table><thead><tr><th scope="col">Test</th>${cols.map(t => `<th scope="col">${esc(t)}</th>`).join('')}</tr></thead>
      <tbody>${c.trend.map(([n, u, range, vals, flags]) => `<tr>
        <th scope="row">${esc(n)}<small>${esc([range, u].filter(Boolean).join(' '))}</small></th>
        ${cols.map((_, i) => `<td class="${flags[i] ? 'flag' : ''}">${esc(vals[i])}${{ L: ' low', H: ' high' }[flags[i]] || ''}</td>`).join('')}</tr>`).join('')}
      </tbody></table>
      <h3>Morning notes</h3>
      <dl>${c.notes.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    </div></details>`;
  }

  const radios = (name, options, chosen) => options.map((o, i) =>
    `<label class="opt"><input type="radio" name="${name}" value="${i}" ${chosen === i ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('');

  const medDone = m => { const a = st.a[m.id] || {}; return !!a.d && a.f !== undefined && a.f !== ''; };
  const medState = m => {
    const a = st.a[m.id] || {};
    if (medDone(m)) return a.d === 'give' ? 'Give' : 'Hold and call';
    return a.d ? 'Answer the question' : 'Not decided';
  };

  function medCard(m, open) {
    const a = st.a[m.id] || {};
    return `<details class="med" data-med="${m.id}" ${open ? 'open' : ''}>
      <summary><span><b>${esc(m.name)}</b><small>${esc(m.order)}</small></span><span class="state ${medDone(m) ? 'done' : ''}">${medState(m)}</span></summary>
      <div class="in">
        <p class="small" style="margin-top:12px">${esc(m.note)}</p>
        <fieldset><legend>What will you do?</legend><div class="two">
          <label class="opt"><input type="radio" name="d-${m.id}" value="give" ${a.d === 'give' ? 'checked' : ''}><span>Give</span></label>
          <label class="opt"><input type="radio" name="d-${m.id}" value="hold" ${a.d === 'hold' ? 'checked' : ''}><span>Hold and call</span></label>
        </div></fieldset>
        <fieldset><legend>${esc(m.follow.q)}</legend>
          ${m.follow.options ? radios('f-' + m.id, m.follow.options, a.f)
            : `<div class="num"><input type="number" inputmode="decimal" min="0" step="any" name="f-${m.id}" value="${esc(a.f ?? '')}" aria-label="${esc(m.follow.q)}"><span>${esc(m.follow.unit)}</span></div>`}
        </fieldset>
      </div></details>`;
  }

  function play() {
    const s = sc.steps[st.step], last = st.step === sc.steps.length - 1;
    app.innerHTML = `<div class="play">${chart(s.show)}
      <section class="task">
        <div class="where"><span>${esc(s.time)}</span><span>Part ${st.step + 1} of ${sc.steps.length}</span></div>
        <div class="bar"><i style="width:${100 * (st.step + 1) / sc.steps.length}%"></i></div>
        <h2 tabindex="-1" data-focus>${esc(s.label)}</h2>
        <p class="story">${esc(s.story)}</p>
        ${s.type === 'meds' ? s.meds.map((m, i) => medCard(m, i === 0)).join('')
          : `<fieldset><legend>${esc(s.q)}</legend>${radios('q', s.options, st.a[s.id])}</fieldset>`}
        <div class="row"><button class="btn main" id="next" type="button">${last ? 'See my results' : 'Continue'}</button><span class="msg" id="msg" role="alert"></span></div>
        <p class="small" style="margin-top:12px">You can't come back to this part after you continue.</p>
      </section></div>`;

    const task = app.querySelector('.task'), msg = document.getElementById('msg');
    task.addEventListener('input', e => {
      const el = e.target;
      msg.textContent = '';
      if (el.name === 'q') st.a[s.id] = Number(el.value);
      else {
        const id = el.name.slice(2), m = s.meds.find(x => x.id === id);
        const a = st.a[id] || (st.a[id] = {});
        if (el.name[0] === 'd') a.d = el.value;
        else a.f = el.type === 'radio' ? Number(el.value) : el.value;
        const tag = task.querySelector(`[data-med="${id}"] .state`);
        tag.textContent = medState(m); tag.classList.toggle('done', medDone(m));
      }
      save();
    });
    document.getElementById('next').onclick = () => {
      if (s.type === 'meds') {
        const left = s.meds.filter(m => !medDone(m));
        if (left.length) {
          msg.textContent = `Still to finish: ${left.map(m => m.name).join(', ')}.`;
          const d = task.querySelector(`[data-med="${left[0].id}"]`);
          d.open = true; d.scrollIntoView({ block: 'center' });
          return;
        }
      } else if (st.a[s.id] === undefined) { msg.textContent = 'Choose an answer to continue.'; return; }
      go(st.step + 1);
    };
  }

  function debrief() {
    const r = grade(), say = { give: 'Give', hold: 'Hold and call' };
    const head = r.harm.length ? 'Your patient was put at risk' : r.pct >= 85 ? 'You kept your patient safe' : 'Your patient is safe, with gaps to review';
    const item = (title, mark, cls, ans, why) => `<div class="item"><h3>${esc(title)}<span class="mark ${cls}">${mark}</span></h3>${ans.map(x => `<p class="ans">${x}</p>`).join('')}<p>${esc(why)}</p></div>`;

    const rows = sc.steps.map(s => {
      if (s.type === 'meds') return `<h2>Medication pass</h2>` + s.meds.map(m => {
        const a = st.a[m.id] || {}, dOk = a.d === m.answer, fOk = followRight(m, a.f), f = m.follow;
        const show = v => f.options ? f.options[v] : v + ' ' + f.unit;
        const ans = [dOk ? `You chose: ${say[a.d]}.` : `You chose: ${say[a.d] || 'no answer'}. Best choice: ${say[m.answer]}.`,
          fOk ? `${f.options ? 'Reason' : 'Pump rate'}: ${esc(show(a.f))}.`
              : `${f.options ? 'Your reason' : 'Your pump rate'}: ${esc(show(a.f))}. ${f.options ? 'Better reason' : 'Correct rate'}: ${esc(show(f.options ? f.answer : f.number))}.`];
        return item(m.name, dOk && fOk ? 'Correct' : dOk ? 'Partly correct' : 'Missed', dOk && fOk ? 'y' : dOk ? 'p' : 'n', ans, m.why);
      }).join('') + '<h2>During the shift</h2>';
      const ok = st.a[s.id] === s.answer;
      return (s === sc.steps[0] ? '<h2>First look</h2>' : '') + item(s.label, ok ? 'Correct' : 'Missed', ok ? 'y' : 'n',
        ok ? [`You chose: ${esc(s.options[s.answer])}`] : [`You chose: ${esc(s.options[st.a[s.id]] ?? 'no answer')}`, `Best choice: ${esc(s.options[s.answer])}`], s.why);
    }).join('');

    app.innerHTML = `<div class="end">
      <h1 tabindex="-1" data-focus>${head}</h1>
      <p class="score">You scored <b>${r.got} of ${r.max}</b> (${r.pct}%).</p>
      <div class="parts">
        <div><b>${r.meds[0] / 2} of ${r.meds[1] / 2}</b><span>medication decisions</span></div>
        <div><b>${r.why[0]} of ${r.why[1]}</b><span>reasons and pump rates</span></div>
        <div><b>${r.judge[0] / 2} of ${r.judge[1] / 2}</b><span>judgment questions</span></div>
      </div>
      ${r.harm.length ? `<div class="harm"><h2>Review these first</h2><ul>${r.harm.map(h => `<li>${esc(h)}</li>`).join('')}</ul></div>` : ''}
      ${rows}
      <h2>What to remember</h2>
      <ul class="keep">${sc.takeaways.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <div class="row"><button class="btn main" id="again" type="button">Try again</button></div>
      ${survey()}
      <p class="small" style="margin-top:28px">For study only. Follow your instructor, your facility's policies and current drug references when caring for patients.</p>
    </div>`;
    document.getElementById('again').onclick = () => { const sent = st.sent; st = fresh(); st.sent = sent; go(0); };
    wireSurvey(r);
  }

  /* ---------- Anonymous feedback, emailed through Web3Forms ---------- */
  const pick = (name, q, opts) => `<fieldset><legend>${q}</legend><div class="pick">${opts.map(o =>
    `<label class="opt"><input type="radio" name="${name}" value="${o}"><span>${o}</span></label>`).join('')}</div></fieldset>`;
  function survey() {
    if (st.sent) return '<div class="survey"><h2>Thank you for your feedback</h2></div>';
    return `<form class="survey" id="survey" novalidate>
      <h2>Help me make this better</h2>
      <p class="small" style="margin-top:6px">This sends your answers below and your score. It doesn't ask for your name.</p>
      ${pick('useful', 'How useful was this for studying?', ['Very', 'Somewhat', 'Not very'])}
      ${pick('level', 'How hard was it?', ['Too easy', 'About right', 'Too hard'])}
      ${pick('would_pay', 'Would you pay $10 for 15 more scenarios like this?', ['Yes', 'Maybe', 'No'])}
      <label class="lab" for="note">What confused you, or what topic should come next? (optional)</label>
      <textarea id="note" name="comment" maxlength="1000"></textarea>
      <input class="hp" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="row"><button class="btn" type="submit">Send feedback</button><span id="smsg" role="status"></span></div>
    </form>`;
  }
  function wireSurvey(r) {
    const f = document.getElementById('survey');
    if (!f) return;
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const out = document.getElementById('smsg'), btn = f.querySelector('button');
      const d = Object.fromEntries(new FormData(f));
      if (!d.useful || !d.level || !d.would_pay) { out.className = 'msg'; out.textContent = 'Please answer the three questions first.'; return; }
      btn.disabled = true; out.className = ''; out.textContent = 'Sending…';
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: '68e2b556-6ba5-49b4-9c77-f59c5133c4ac', subject: 'Med Pass Practice feedback', from_name: 'Med Pass Practice', scenario: sc.title, score: `${r.got} of ${r.max} (${r.pct}%)`, ...d }),
        });
        if (!(await res.json()).success) throw new Error('not accepted');
        st.sent = true; save();
        f.outerHTML = survey();
      } catch (err) {
        btn.disabled = false; out.className = 'msg'; out.textContent = 'That didn\'t send. Check your connection and try again.';
      }
    });
  }

  document.getElementById('theme').onclick = () => {
    const root = document.documentElement, next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  };
  render();
})();
