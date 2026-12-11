// tools/kitchen-sink-scan.js — layout scan of examples/kitchen-sink.html, run in the page (DevTools MCP: evaluate
// with this file as the source). Switches through the three themes and reports, per section, elements whose box
// sticks out of the main column (horizontal overflow), empty stages and blank canvases. Returns a JSON block.
//
// Elements inside a component that scrolls sideways on purpose (the connector wall, the sync plots, a table) are
// not flagged: their content is clipped by design.
async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  await sleep(600);
  const SCROLLERS = '.eu-cb-wrap, .eu-sync-scroll, .eu-table-wrap, .eu-flow, .eu-select-content, .eu-dialog, .eu-popover';
  const out = {};
  for (const theme of ['original', 'modern', 'mono']) {
    document.querySelector('[data-eu-theme] [data-eu-value="' + theme + '"]').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await sleep(700);
    const main = document.querySelector('.sink-main').getBoundingClientRect();
    const report = { docOverflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth, sections: {}, emptyStages: [], unpainted: [] };
    for (const sec of document.querySelectorAll('.sink-section')) {
      const flags = new Map();
      for (const el of sec.querySelectorAll('*')) {
        if (el.closest(SCROLLERS)) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const over = Math.max(r.right - main.right, main.left - r.left);
        if (over > 1) {
          const key = el.tagName.toLowerCase() + (el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : '');
          flags.set(key, Math.max(flags.get(key) || 0, Math.round(over)));
        }
      }
      if (flags.size) report.sections[sec.id.replace(/^k-/, '')] = [...flags].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => k + ' +' + v + 'px');
      for (const stage of sec.querySelectorAll('.sink-stage')) if (stage.children.length && stage.getBoundingClientRect().height < 2) report.emptyStages.push(sec.id);
      for (const c of sec.querySelectorAll('canvas')) {
        if (c.closest('[hidden]') || c.getBoundingClientRect().width === 0) continue;
        try {
          const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
          let lit = 0;
          for (let i = 3; i < d.length; i += 4 * 97) if (d[i] > 0) lit++;
          if (!lit) report.unpainted.push(sec.id.replace(/^k-/, '') + ':' + (c.dataset.shot || c.className));
        } catch (e) {
          report.unpainted.push(sec.id + ':ERR ' + e.message);
        }
      }
    }
    out[theme] = report;
  }
  document.querySelector('[data-eu-theme] [data-eu-value="original"]').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  return out;
}
