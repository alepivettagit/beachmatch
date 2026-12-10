document.addEventListener('DOMContentLoaded', async () => {
  if (window.__BEACHMATCH_STATIC__) {
    await initStaticHosting();
  }
  initSwapButton();
  initRadarChart();
  initCsvExport();
  initNewsletterForm();
});

function initSwapButton() {
  const btn = document.querySelector('[data-swap-destinations]');
  const selectA = document.getElementById('select-a');
  const selectB = document.getElementById('select-b');
  const form = document.querySelector('[data-compare-form]');
  if (!btn || !selectA || !selectB || !form) return;

  btn.addEventListener('click', () => {
    const tmp = selectA.value;
    selectA.value = selectB.value;
    selectB.value = tmp;
    form.submit();
  });
}

function initRadarChart() {
  const svg = document.getElementById('radar-chart');
  if (!svg) return;

  let criteria = [];
  try {
    criteria = JSON.parse(svg.dataset.criteria || '[]');
  } catch {
    return;
  }
  if (!criteria.length) return;

  const ns = 'http://www.w3.org/2000/svg';
  const cx = 180;
  const cy = 160;
  const maxR = 104;
  const n = criteria.length;

  const polar = (idx, value) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    const r = (value / 10) * maxR;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  // Concentric grid rings
  [2, 4, 6, 8, 10].forEach((level) => {
    const pts = criteria.map((_, i) => polar(i, level).join(',')).join(' ');
    const poly = document.createElementNS(ns, 'polygon');
    poly.setAttribute('points', pts);
    poly.setAttribute('fill', 'none');
    poly.setAttribute('stroke', '#E4DFD3');
    poly.setAttribute('stroke-width', level === 10 ? '1.5' : '1');
    svg.appendChild(poly);
  });

  // Axes and labels
  criteria.forEach((c, i) => {
    const [x, y] = polar(i, 10);
    const line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', cx);
    line.setAttribute('y1', cy);
    line.setAttribute('x2', x);
    line.setAttribute('y2', y);
    line.setAttribute('stroke', '#E4DFD3');
    svg.appendChild(line);

    const [lx, ly] = polar(i, 12.2);
    const text = document.createElementNS(ns, 'text');
    text.setAttribute('x', lx);
    text.setAttribute('y', ly);
    text.setAttribute('text-anchor', 'middle');
    text.setAttribute('dominant-baseline', 'middle');
    text.setAttribute('font-size', '11');
    text.setAttribute('font-weight', '600');
    text.setAttribute('fill', '#0B3C49');
    text.textContent = c.nome.split(' ')[0];
    svg.appendChild(text);
  });

  const drawShape = (key, stroke, fill) => {
    const pts = criteria.map((c, i) => polar(i, Number(c[key])).join(',')).join(' ');
    const poly = document.createElementNS(ns, 'polygon');
    poly.setAttribute('points', pts);
    poly.setAttribute('fill', fill);
    poly.setAttribute('stroke', stroke);
    poly.setAttribute('stroke-width', '2.5');
    svg.appendChild(poly);
  };

  drawShape('a', '#0E7490', 'rgba(14, 116, 144, 0.22)');
  drawShape('b', '#D95D39', 'rgba(217, 93, 57, 0.22)');
}

function initCsvExport() {
  const btn = document.querySelector('[data-export-csv]');
  const table = document.getElementById('compare-table');
  if (!btn || !table) return;

  btn.addEventListener('click', () => {
    const rows = Array.from(table.querySelectorAll('tr')).map((tr) => {
      return Array.from(tr.querySelectorAll('th, td'))
        .map((cell) => {
          const text = cell.innerText.replace(/\s+/g, ' ').trim();
          return `"${text.replace(/"/g, '""')}"`;
        })
        .join(',');
    });

    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = btn.dataset.filename || 'confronto-beachmatch.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
}

function initNewsletterForm() {
  const form = document.querySelector('[data-newsletter-form]');
  if (!form) return;
  const feedback = form.querySelector('.newsletter-feedback');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const payload = {
      email: formData.get('email'),
      consenso: formData.get('consenso') === 'on'
    };

    try {
      if (window.__BEACHMATCH_STATIC__) {
        const email = String(payload.email || '').trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          feedback.innerHTML = '<p class="feedback-err">Inserisci un indirizzo email valido.</p>';
          return;
        }
        if (!payload.consenso) {
          feedback.innerHTML = '<p class="feedback-err">È necessario accettare il consenso privacy per iscriversi.</p>';
          return;
        }
        const list = JSON.parse(localStorage.getItem('beachmatch_newsletter') || '[]');
        if (!list.includes(email)) list.push(email);
        localStorage.setItem('beachmatch_newsletter', JSON.stringify(list));
        feedback.innerHTML = '<p class="feedback-ok">Iscrizione confermata! Riceverai i confronti stagionali di BeachMatch.</p>';
        form.reset();
        return;
      }

      const res = await fetch('/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (feedback) {
        feedback.innerHTML = data.ok
          ? `<p class="feedback-ok">${data.message}</p>`
          : `<p class="feedback-err">${data.error}</p>`;
      }
      if (data.ok) form.reset();
    } catch {
      form.submit();
    }
  });
}

async function initStaticHosting() {
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  const params = new URLSearchParams(window.location.search);

  // Rewrite affiliate /click/:slug/:partner links to partner search URLs with localStorage tracking
  const partnerUrl = (slug, partner, da) => {
    const q = encodeURIComponent(slug.replace(/-/g, ' '));
    if (partner === 'voli') return `https://www.skyscanner.it/trasporti/voli-da/${encodeURIComponent((da || 'it').toLowerCase())}/?q=${q}`;
    if (partner === 'alloggi') return `https://www.booking.com/searchresults.html?ss=${q}`;
    if (partner === 'escursioni') return `https://www.getyourguide.it/s/?q=${q}`;
    return `https://www.discovercars.com/?q=${q}`;
  };

  const bindAffiliateLinks = () => {
    document.querySelectorAll('a[href^="/click/"]').forEach((link) => {
      if (link.dataset.staticBound) return;
      link.dataset.staticBound = '1';
      const href = link.getAttribute('href');
      const m = href.match(/^\/click\/([^/]+)\/([^?]+)(?:\?(.*))?$/);
      if (!m) return;
      const [, slug, partner, qs] = m;
      const p = new URLSearchParams(qs || '');
      link.setAttribute('href', partnerUrl(slug, partner, p.get('da')));
      link.addEventListener('click', () => {
        const clicks = JSON.parse(localStorage.getItem('beachmatch_clicks') || '[]');
        clicks.push({ slug, partner, date: new Date().toISOString() });
        localStorage.setItem('beachmatch_clicks', JSON.stringify(clicks));
      });
    });
  };
  bindAffiliateLinks();

  if (path !== '/confronta' && path !== '/spiagge' && !(path === '/' && params.get('q'))) {
    return;
  }

  let catalog;
  try {
    const res = await fetch('/data/catalog.json');
    if (!res.ok) return;
    catalog = await res.json();
  } catch {
    return;
  }

  if (path === '/spiagge') {
    const q = (params.get('q') || '').trim().toLowerCase();
    const paese = params.get('paese') || '';
    const fondale = (params.get('fondale') || '').trim().toLowerCase();

    const qInput = document.getElementById('beach-q');
    const pSelect = document.getElementById('beach-paese');
    const fSelect = document.getElementById('beach-fondale');
    if (qInput) qInput.value = params.get('q') || '';
    if (pSelect) pSelect.value = paese;
    if (fSelect) fSelect.value = params.get('fondale') || '';

    const filtered = catalog.spiagge.filter((s) => {
      if (paese && s.destinazione_paese !== paese) return false;
      if (fondale && !s.tipo_fondale.toLowerCase().includes(fondale)) return false;
      if (q) {
        const hay = `${s.nome} ${s.tipo_fondale} ${s.servizi} ${s.descrizione} ${s.destinazione_nome} ${s.destinazione_paese} ${s.destinazione_regione}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const heading = document.querySelector('.page-section .section-head h2');
    if (heading) {
      heading.textContent = (q || paese || fondale)
        ? `${filtered.length} ${filtered.length === 1 ? 'spiaggia trovata' : 'spiagge trovate'}`
        : `Tutte le ${filtered.length} spiagge nel catalogo`;
    }
    const grid = document.querySelector('.beach-results-grid');
    if (grid) {
      if (filtered.length === 0) {
        grid.outerHTML = '<div class="empty-state"><p>Nessuna spiaggia trovata con i filtri selezionati.</p><a href="/spiagge" class="btn btn-secondary">Mostra tutte le spiagge</a></div>';
      } else {
        grid.innerHTML = filtered.map((s) => `
          <article class="beach-result-card" style="border-top: 4px solid ${s.destinazione_colore}">
            <div>
              <div class="dest-meta-row">
                <span class="dest-country">${s.destinazione_paese} · ${s.destinazione_regione}</span>
                <a href="/destinazioni/${s.destinazione_slug}" class="dest-badge-link">${s.destinazione_nome}</a>
              </div>
              <h3>${s.nome}</h3>
              <p class="beach-meta"><strong>Fondale:</strong> ${s.tipo_fondale}</p>
              <p class="beach-meta"><strong>Servizi:</strong> ${s.servizi}</p>
              <p class="dest-desc">${s.descrizione}</p>
            </div>
            <div class="dest-actions mt-sm">
              <a href="/destinazioni/${s.destinazione_slug}" class="btn btn-secondary btn-sm">Scheda meta</a>
              <a href="/confronta?a=${s.destinazione_slug}&b=${s.destinazione_slug === 'nerja' ? 'zante' : 'nerja'}&da=VCE" class="btn btn-ghost btn-sm">Confronta</a>
            </div>
          </article>
        `).join('');
      }
    }
  }

  if (path === '/' && params.get('q')) {
    const q = params.get('q').trim().toLowerCase();
    const sInput = document.getElementById('search-dest');
    if (sInput) sInput.value = params.get('q');
    const destMatches = catalog.destinazioni.filter((d) => {
      const hay = `${d.nome} ${d.paese} ${d.regione} ${d.tag_ideale} ${d.spiagge.map((s) => s.nome + ' ' + s.tipo_fondale).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
    const grid = document.querySelector('.dest-grid');
    if (grid) {
      grid.innerHTML = destMatches.length
        ? destMatches.map((d) => `
          <article class="dest-card">
            <div class="dest-card-top" style="border-top: 4px solid ${d.accent_color}">
              <div class="dest-meta-row">
                <span class="dest-country">${d.paese} · ${d.regione}</span>
                <span class="score-pill">${Number(d.punteggio_medio).toFixed(1)}</span>
              </div>
              <h3><a href="/destinazioni/${d.slug}">${d.nome}</a></h3>
              <p class="dest-desc">${d.descrizione}</p>
            </div>
            <div class="dest-card-bottom">
              <div class="dest-stats">
                <span>${d.num_spiagge} spiagge</span>
                <span>~€${d.budget_medio_giorno}/giorno</span>
                <span>${d.tag_ideale}</span>
              </div>
              <div class="dest-actions">
                <a href="/destinazioni/${d.slug}" class="btn btn-secondary btn-sm">Scheda</a>
                <a href="/confronta?a=${d.slug}&b=${d.slug === 'nerja' ? 'zante' : 'nerja'}&da=VCE" class="btn btn-ghost btn-sm">Confronta</a>
              </div>
            </div>
          </article>
        `).join('')
        : '<div class="empty-state"><p>Nessuna destinazione trovata.</p><a href="/" class="btn btn-secondary">Mostra tutte</a></div>';
    }
  }

  if (path === '/confronta' && (params.get('a') || params.get('b') || params.get('da'))) {
    const slugA = params.get('a') || 'zante';
    const slugB = params.get('b') || 'nerja';
    const da = params.get('da') || 'VCE';

    const destA = catalog.destinazioni.find((d) => d.slug === slugA) || catalog.destinazioni[0];
    let destB = catalog.destinazioni.find((d) => d.slug === slugB) || catalog.destinazioni[1];
    if (destA.slug === destB.slug) destB = catalog.destinazioni.find((d) => d.slug !== destA.slug);
    const ap = catalog.aeroporti.find((a) => a.codice === da) || catalog.aeroporti[0];

    document.getElementById('select-a').value = destA.slug;
    document.getElementById('select-b').value = destB.slug;
    document.getElementById('select-da').value = ap.codice;
    document.querySelector('.compare-header-band h1').textContent = `${destA.nome} vs ${destB.nome}`;
    document.title = `${destA.nome} vs ${destB.nome} · Confronto BeachMatch`;

    const righe = destA.punteggi.map((pA) => {
      const pB = destB.punteggi.find((x) => x.codice === pA.codice) || { valore: 0 };
      const diff = Math.round((pA.valore - pB.valore) * 10) / 10;
      const vincitore = diff > 0.1 ? 'A' : (diff < -0.1 ? 'B' : 'pareggio');
      return { ...pA, valoreA: pA.valore, valoreB: pB.valore, diff, vincitore, pesoPercentuale: Math.round(pA.peso * 100) };
    });
    const mediaA = Number(destA.punteggio_medio);
    const mediaB = Number(destB.punteggio_medio);
    const scarto = Math.round((mediaA - mediaB) * 100) / 100;
    const winGen = scarto >= 0.15 ? 'A' : (scarto <= -0.15 ? 'B' : 'pareggio');

    const scoreBoxes = document.querySelectorAll('.verdict-score-box');
    if (scoreBoxes.length === 2) {
      scoreBoxes[0].classList.toggle('is-winner', winGen === 'A');
      scoreBoxes[0].querySelector('.verdict-name').textContent = destA.nome;
      scoreBoxes[0].querySelector('.verdict-num').textContent = mediaA.toFixed(2);
      scoreBoxes[1].classList.toggle('is-winner', winGen === 'B');
      scoreBoxes[1].querySelector('.verdict-name').textContent = destB.nome;
      scoreBoxes[1].querySelector('.verdict-num').textContent = mediaB.toFixed(2);
    }

    const vTitle = winGen === 'A'
      ? `${destA.nome} vince il confronto (${mediaA.toFixed(1)} vs ${mediaB.toFixed(1)})`
      : (winGen === 'B' ? `${destB.nome} vince il confronto (${mediaB.toFixed(1)} vs ${mediaA.toFixed(1)})` : `Pareggio sostanziale tra ${destA.nome} e ${destB.nome}`);
    document.querySelector('.verdict-body h2').textContent = vTitle;

    const svg = document.getElementById('radar-chart');
    if (svg) {
      svg.innerHTML = '';
      svg.dataset.criteria = JSON.stringify(righe.map((r) => ({ nome: r.criterio_nome, a: r.valoreA, b: r.valoreB })));
      const legend = document.querySelector('.radar-legend');
      if (legend) legend.innerHTML = `<span><i class="dot dot-a"></i> ${destA.nome}</span><span><i class="dot dot-b"></i> ${destB.nome}</span>`;
    }

    const colA = destA.collegamenti.find((c) => c.aeroporto_partenza === ap.codice);
    const colB = destB.collegamenti.find((c) => c.aeroporto_partenza === ap.codice);
    const travelBoxes = document.querySelectorAll('.travel-box');
    const renderTravel = (box, dest, col) => {
      if (!box || !col) return;
      box.innerHTML = `
        <div class="travel-head">
          <strong>${dest.nome}</strong>
          <span class="badge ${col.volo_diretto ? 'badge-ok' : 'badge-warn'}">${col.volo_diretto ? 'Volo diretto' : 'Con scalo / auto'}</span>
        </div>
        <p class="travel-time">${Math.floor(col.tempo_totale_min / 60)}h ${col.tempo_totale_min % 60}m totali</p>
        <p class="travel-note">${col.note} · Aeroporto: ${dest.aeroporto_locale}</p>`;
    };
    renderTravel(travelBoxes[0], destA, colA);
    renderTravel(travelBoxes[1], destB, colB);

    const tbody = document.querySelector('#compare-table tbody');
    const ths = document.querySelectorAll('#compare-table thead th');
    if (ths.length >= 3) { ths[1].textContent = destA.nome; ths[2].textContent = destB.nome; }
    if (tbody) {
      tbody.innerHTML = righe.map((r) => `
        <tr>
          <td><strong>${r.criterio_nome}</strong> <span class="weight-tag">${r.pesoPercentuale}%</span><div class="crit-desc">${r.criterio_descrizione}</div></td>
          <td class="num-cell ${r.vincitore === 'A' ? 'cell-win' : ''}"><div class="bar-cell"><span class="num-val">${r.valoreA.toFixed(1)}</span><span class="mini-bar"><i style="width:${r.valoreA * 10}%"></i></span></div></td>
          <td class="num-cell ${r.vincitore === 'B' ? 'cell-win' : ''}"><div class="bar-cell"><span class="num-val">${r.valoreB.toFixed(1)}</span><span class="mini-bar mini-bar-b"><i style="width:${r.valoreB * 10}%"></i></span></div></td>
          <td class="num-cell">${r.vincitore === 'pareggio' ? '<span class="delta-tie">Pari</span>' : (r.vincitore === 'A' ? `<span class="delta-a">+${Math.abs(r.diff).toFixed(1)} ${destA.nome}</span>` : `<span class="delta-b">+${Math.abs(r.diff).toFixed(1)} ${destB.nome}</span>`)}</td>
        </tr>
      `).join('') + `
        <tr class="total-row">
          <td><strong>Media ponderata finale</strong></td>
          <td class="num-cell"><strong>${mediaA.toFixed(2)}</strong></td>
          <td class="num-cell"><strong>${mediaB.toFixed(2)}</strong></td>
          <td class="num-cell"><strong>${winGen === 'pareggio' ? 'Pareggio' : (winGen === 'A' ? destA.nome : destB.nome)}</strong></td>
        </tr>`;
    }

    const beachPanels = document.querySelectorAll('.two-col-grid .panel');
    const renderBeachPanel = (panel, dest) => {
      if (!panel) return;
      panel.querySelector('.panel-head-action h3').textContent = `Spiagge principali di ${dest.nome}`;
      panel.querySelector('.panel-head-action a').setAttribute('href', `/destinazioni/${dest.slug}`);
      panel.querySelector('.beach-list').innerHTML = dest.spiagge.map((s) => `
        <li><strong>${s.nome}</strong><span class="beach-meta">${s.tipo_fondale} · Servizi: ${s.servizi}</span><p>${s.descrizione}</p></li>
      `).join('');
      const aff = panel.querySelector('.affiliate-row');
      aff.innerHTML = `
        <a href="/click/${dest.slug}/voli?contesto=confronto&da=${ap.codice}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Cerca voli per ${dest.nome}</a>
        <a href="/click/${dest.slug}/alloggi?contesto=confronto" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Vedi alloggi</a>
        <a href="/click/${dest.slug}/escursioni?contesto=confronto" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">Escursioni</a>`;
    };
    renderBeachPanel(beachPanels[0], destA);
    renderBeachPanel(beachPanels[1], destB);
    bindAffiliateLinks();
  }
}
