(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  /* ---------- Scroll story: one public record, cleaned in five steps ---------- */

  // Source: first row of "Online Retail" (Chen, 2015), CC BY 4.0, https://doi.org/10.24432/C5BW33
  // Original: 536365, 85123A, quantity 6, 2010-12-01 08:26, 2.55 sterling.
  // Added for the demo: the messy formatting, the duplicate and the target names. Time of day is left out.
  // Each row is [field name, value, note].
  const STORY = [
    {
      name: 'Raw', note: 'Two copies arrive, both messy.',
      rows: [['InvoiceNo', '  536365', ''], ['StockCode', '85123a', ''], ['Quantity', '6 pcs', ''], ['InvoiceDate', '1 Dec 10', ''], ['UnitPrice', '£2.55', '']]
    },
    {
      name: 'Flagged', note: 'Quality checks mark what is inconsistent.',
      rows: [['InvoiceNo', '  536365', 'Spaces'], ['StockCode', '85123a', 'Lowercase'], ['Quantity', '6 pcs', 'Has unit'], ['InvoiceDate', '1 Dec 10', 'Format'], ['UnitPrice', '£2.55', 'Symbol']]
    },
    {
      name: 'Standardized', note: 'Every value now follows one format.',
      rows: [['InvoiceNo', '536365', 'Trimmed'], ['StockCode', '85123A', 'Uppercase'], ['Quantity', '6', 'No unit'], ['InvoiceDate', '2010-12-01', 'ISO date'], ['UnitPrice', '2.55', 'No symbol']]
    },
    {
      name: 'Mapped', note: 'Names and types set. Duplicate removed.',
      rows: [['invoice_id', '536365', 'Text'], ['sku', '85123A', 'Text'], ['quantity', '6', 'Integer'], ['sold_on', '2010-12-01', 'Date'], ['price_gbp', '2.55', 'Decimal']]
    },
    {
      name: 'Loaded', note: 'One clean row, ready for forecasting.',
      rows: [['invoice_id', '536365', '✓'], ['sku', '85123A', '✓'], ['quantity', '6', '✓'], ['sold_on', '2010-12-01', '✓'], ['price_gbp', '2.55', '✓']]
    }
  ];

  const record = $('record');
  const recordSteps = record.querySelectorAll('.record-steps i');
  const recordCells = STORY[0].rows.map(() => {
    const row = el('div');
    const cells = ['k', 'v', 'n'].map((c) => el('span', '', c));
    row.append(...cells);
    $('record-rows').append(row);
    return cells;
  });
  let storyStage = -1;

  function setText(node, text, animate) {
    if (node.textContent === text) return;
    node.textContent = text;
    if (!animate) return;
    node.classList.remove('changed');
    void node.offsetWidth; // restart the animation
    node.classList.add('changed');
  }

  function showStory(stage) {
    if (stage === storyStage) return;
    const animate = storyStage !== -1;
    storyStage = stage;
    record.dataset.stage = stage;
    setText($('record-stage'), STORY[stage].name, animate);
    setText($('record-note'), STORY[stage].note, animate);
    recordSteps.forEach((s, i) => s.classList.toggle('on', i <= stage));
    STORY[stage].rows.forEach((row, r) => row.forEach((text, c) => setText(recordCells[r][c], text, animate)));
  }

  /* ---------- Scroll: line fill, stage circles, story step ---------- */

  const pipeline = $('pipeline');
  const lineFill = $('line-fill');
  const nodes = [...document.querySelectorAll('.node')];
  const groups = [...document.querySelectorAll('.job > section')];

  function onScroll() {
    const vh = innerHeight;
    const atEnd = scrollY + vh >= document.documentElement.scrollHeight - 4;
    const mark = atEnd ? vh : vh * 0.6;
    const box = pipeline.getBoundingClientRect();
    const filled = Math.min(1, Math.max(0, (mark - box.top) / box.height));
    lineFill.style.transform = `scaleY(${filled})`;
    nodes.forEach((n) => n.classList.toggle('on', n.getBoundingClientRect().top < mark));

    // On phones the record covers the top of the screen, so switch a little later.
    const trigger = vh * (innerWidth < 1000 ? 0.72 : 0.55);
    let current = -1;
    groups.forEach((g, i) => { if (g.getBoundingClientRect().top < trigger) current = i; });
    groups.forEach((g, i) => g.classList.toggle('current', i === current));
    showStory(current < 0 ? 0 : Number(groups[current].dataset.stage));
  }

  let queued = false;
  function queueScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; onScroll(); });
  }
  addEventListener('scroll', queueScroll, { passive: true });
  addEventListener('resize', queueScroll);
  onScroll();

  /* ---------- Ask with SQL: preset queries over the skills on this page ---------- */

  const tags = [...document.querySelectorAll('#skill-list li')];
  const skills = tags.map((tag) => ({
    name: tag.textContent,
    category: tag.closest('dl > div').querySelector('dt').textContent
  }));

  // Skills the resume names under each job.
  const USED_AT = {
    'Georgia State': ['Python', 'FastAPI', 'Flask', 'C#', 'Java', 'SQL', 'Spring Boot', 'Microservices', 'REST APIs', 'JSON', 'PostgreSQL', 'ETL', 'Apache Kafka', 'OAuth2', 'JWT', 'Postman', 'Docker', 'Jenkins', 'AWS'],
    'Blue Yonder': ['Python', 'Java', 'SQL', 'REST APIs', 'Snowflake', 'Linux', 'Azure Event Hub', 'Terraform', 'GitHub Actions', 'Docker', 'Kubernetes']
  };
  const usedAt = (employer) => skills.filter((s) => USED_AT[employer].includes(s.name));
  const pair = (s) => [s.name, s.category];

  const QUERIES = [
    {
      label: 'Used in both jobs',
      sql: 'SELECT name, category\nFROM skills\nJOIN job_skills USING (name)\nGROUP BY name, category\nHAVING COUNT(DISTINCT employer) = 2;',
      columns: ['name', 'category'],
      run: () => usedAt('Georgia State').filter((s) => USED_AT['Blue Yonder'].includes(s.name)).map(pair)
    },
    {
      label: 'Blue Yonder stack',
      sql: "SELECT name, category\nFROM skills\nJOIN job_skills USING (name)\nWHERE employer = 'Blue Yonder';",
      columns: ['name', 'category'],
      run: () => usedAt('Blue Yonder').map(pair)
    },
    {
      label: 'Databases I know',
      sql: "SELECT name, category\nFROM skills\nWHERE category = 'Databases';",
      columns: ['name', 'category'],
      run: () => skills.filter((s) => s.category === 'Databases').map(pair)
    },
    {
      label: 'Skills per group',
      sql: 'SELECT category, COUNT(*) AS skills\nFROM skills\nGROUP BY category\nORDER BY skills DESC;',
      columns: ['category', 'skills'],
      run: () => {
        const counts = new Map();
        skills.forEach((s) => counts.set(s.category, (counts.get(s.category) || 0) + 1));
        return [...counts].sort((a, b) => b[1] - a[1]);
      }
    }
  ];

  const KEYWORDS = /\b(SELECT|FROM|JOIN|USING|WHERE|GROUP BY|ORDER BY|HAVING|COUNT|DISTINCT|AS|DESC)\b/;

  function ask(query, animate) {
    [...$('presets').children].forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === query.label)));
    // split() with a capture group puts the keywords at odd positions.
    $('sql-code').replaceChildren(...query.sql.split(KEYWORDS).map((part, i) => (i % 2 ? el('b', part) : part)));

    const rows = query.run();
    const head = el('tr');
    query.columns.forEach((c) => { const th = el('th', c); th.scope = 'col'; head.append(th); });
    $('sql-head').replaceChildren(head);
    $('sql-body').replaceChildren(...rows.map((row, i) => {
      const tr = el('tr', undefined, animate ? 'in' : '');
      tr.style.setProperty('--i', i);
      row.forEach((value) => tr.append(el('td', value)));
      return tr;
    }));
    $('sql-count').textContent = `${rows.length} rows`;

    const names = new Set(animate ? rows.map((r) => r[0]) : []);
    tags.forEach((t) => t.classList.toggle('match', names.has(t.textContent)));
  }

  QUERIES.forEach((q) => {
    const button = el('button', q.label);
    button.type = 'button';
    button.addEventListener('click', () => ask(q, true));
    $('presets').append(button);
  });
  ask(QUERIES[0], false);
})();
