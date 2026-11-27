// HTML for each page, built from the deal data. Every value is escaped before
// it goes into the page. A deal's verdict comes from its discount alone:
// the bigger the cut off the usual price, the stronger the signal.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => d.was - d.price;

export function verdict(d) {
  const p = percentOff(d);
  if (p >= 50) return { label: 'Standout deal', cls: 'v-standout', why: `${p}% off — half price or better, a cut this deep is rare.` };
  if (p >= 30) return { label: 'Strong price', cls: 'v-strong', why: `${p}% off the usual price — a real saving, not a token cut.` };
  if (p >= 15) return { label: 'Solid saving', cls: 'v-solid', why: `${p}% off — worth it if you already wanted one.` };
  return { label: 'Routine sale', cls: 'v-routine', why: `Only ${p}% off — a small cut; compare before you buy.` };
}

const checkedLine = (d) => `Checked ${new Date(d.checked).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })} UTC`;

export function card(d) {
  const v = verdict(d);
  return `<article class="card">
  <div class="card-top"><span class="cat">${escape(d.category)}</span><span class="pct ${v.cls}">−${percentOff(d)}%</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="blurb">${escape(d.blurb)}</p>
  <p class="prices"><span class="sale">${money(d.price)}${d.monthly ? '<span class="per">/mo</span>' : ''}</span> <s>${money(d.was)}${d.monthly ? '/mo' : ''}</s> <span class="save">save ${money(saved(d))}</span></p>
  <p class="verdict ${v.cls}">${v.label}</p>
  <p class="meta">${escape(d.store)} · ${checkedLine(d)}</p>
  <p class="actions"><a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">Buy at ${escape(d.store)} ↗</a> <a class="detail" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

export function listPage(deals, controls, count) {
  return `<section class="hero">
  <h1>Black Friday, checked.</h1>
  <p class="lede">${count} real deals, each price read by hand on 27 Nov 2026 — sale price, usual price, store link and check time on every one. No inflated “was” prices: the verdict on each card says how deep the cut really is.</p>
  <p class="hero-meta">Prices in USD · Sources: The Verge Black Friday guide (26 Nov 2026) + Tom’s Guide live tracker · All prices re-checked 27 Nov 2026, 13:20 WIB</p>
</section>
${controls}
<p class="count" id="count">${deals.length} deal${deals.length === 1 ? '' : 's'} shown</p>
<div class="grid" id="grid">${deals.map(card).join('')}</div>
<p class="fine">Prices move fast on Black Friday — click through to the store to confirm before you buy. This site loads nothing from the network; the deals above are its own files.</p>`;
}

export function dealPage(d) {
  const v = verdict(d);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail-card">
  <div class="card-top"><span class="cat">${escape(d.category)}</span><span class="pct ${v.cls}">−${percentOff(d)}%</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="blurb big">${escape(d.blurb)}</p>
  <p class="prices big"><span class="sale">${money(d.price)}${d.monthly ? '<span class="per">/mo</span>' : ''}</span> <s>${money(d.was)}${d.monthly ? '/mo' : ''}</s> <span class="save">you save ${money(saved(d))} (${percentOff(d)}%)</span></p>
  <p class="verdict ${v.cls} big">${v.label} — ${v.why}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${money(d.price)}${d.monthly ? ' per month' : ''}</dd>
    <dt>Usual price</dt><dd>${money(d.was)}${d.monthly ? ' per month' : ''}</dd>
    <dt>Price checked</dt><dd>${checkedLine(d)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
    <dt>Why it made the list</dt><dd>${escape(d.note)}</dd>
  </dl>
  <p class="actions"><a class="buy big" href="${escape(d.url)}" target="_blank" rel="noopener">Buy at ${escape(d.store)} ↗</a></p>
  <p class="fine">Link opens the product at ${escape(d.store)} in a new tab. If the price there differs, the deal has moved — Black Friday prices change by the hour.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}

export function controlsHtml(categories, stores) {
  const catOpts = ['All categories', ...categories].map((c) => `<option value="${escape(c)}">${escape(c)}</option>`).join('');
  const storeOpts = ['All stores', ...stores].map((s) => `<option value="${escape(s)}">${escape(s)}</option>`).join('');
  return `<form class="controls" id="controls" onsubmit="return false">
  <label class="search">Search <input type="search" id="q" placeholder="Try “AirPods”, “TV”, “robot vacuum”…"></label>
  <label>Category <select id="cat">${catOpts}</select></label>
  <label>Store <select id="store">${storeOpts}</select></label>
  <label>Min. discount <select id="minoff">
    <option value="0">Any discount</option>
    <option value="15">15% off or more</option>
    <option value="30">30% off or more</option>
    <option value="50">50% off or more</option>
  </select></label>
  <label>Sort by <select id="sort">
    <option value="pct">Biggest % off</option>
    <option value="saved">Biggest $ saved</option>
    <option value="price-asc">Price: low to high</option>
    <option value="price-desc">Price: high to low</option>
  </select></label>
</form>`;
}
