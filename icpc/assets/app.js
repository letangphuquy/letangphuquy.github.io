(() => {
'use strict';
const C = window.CONTENT, SB = window.SCOREBOARDS || [], AW = window.AWARDS || [], DOCS = window.DOCS || [],
      ARCH = window.ARCHIVE || [], MAP = window.SITEMAP || [], LINKS = window.LINKS || [];
const OLP = 'https://www.olp.vn';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const main = $('#main');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const drive = id => `https://drive.google.com/file/d/${id}/view`;
const ext = (href, text, cls = '') => `<a href="${esc(href)}" target="_blank" rel="noopener"${cls ? ` class="${cls}"` : ''}>${esc(text)}</a>`;
const src = path => ext(OLP + encodeURI(path), 'olp.vn' + path);
const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const TODAY = new Date(); TODAY.setHours(0, 0, 0, 0);
const fmtD = iso => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
const MONTHS = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
const store = { get(k, d) { try { const v = localStorage.getItem('hub-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
                set(k, v) { try { localStorage.setItem('hub-' + k, JSON.stringify(v)); } catch (e) {} } };

$('#crawled').textContent = fmtD(C.crawled);

/* ------------------------------------------------------------ derived data */
const normOrg = o => String(o || '').replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim()
  .replace(/^Ho Chi Minh City University of Science$/, 'University of Science, VNU-HCM')
  .replace(/^University of Engineering and Technology - VNU$/, 'University of Engineering and Technology - VNU');
const isHS = o => /^(HSGS|THPT|High[- ]school)/i.test(o || '');
const FOREIGN = /Singapore|Taiwan|Nanyang|KAIST|Seoul|Korea|Tokyo|Kyoto|Japan|Indonesia|Thailand|Chulalongkorn|Philippines|Ateneo|De La Salle|Bina Nusantara|Universitas|Institut Teknologi|Mahidol|Kasetsart|Yonsei|Hong Kong|Peking|Tsinghua|Osaka|Tohoku|Nagoya|Waseda|Keio|POSTECH|Sungkyunkwan|Hanyang|Sogang|Malaya|Monash|Sydney|Melbourne|Tsing Hua|Chiao Tung|Cheng Kung/i;
const vnOrgs = new Set();
SB.forEach(s => { if (!/Regional/.test(s.round)) s.rows.forEach(r => { const o = normOrg(r[2]); if (o && !FOREIGN.test(o)) vnOrgs.add(o); }); });
const sbByKey = Object.fromEntries(SB.map(s => [s.key, s]));
const ROUND_ORDER = ['National', 'Asia Regional', 'Asia Regional · THPT', 'Northern', 'Central', 'Southern', 'Northern–Central'];
const ROUND_VI = { 'National': 'Quốc gia', 'Asia Regional': 'Asia Regional', 'Asia Regional · THPT': 'Asia Regional · THPT', 'Northern': 'Miền Bắc', 'Central': 'Miền Trung', 'Southern': 'Miền Nam', 'Northern–Central': 'Bắc – Trung' };
const champ = s => s.rows.find(r => String(r[0]) === '1') || s.rows[0];
const bestVN = s => s.rows.find(r => vnOrgs.has(normOrg(r[2])));

/* ------------------------------------------------------------ router */
const routes = {};
function go() {
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  const [path, query] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  const r = parts[0] || '';
  $$('.nav a').forEach(a => a.classList.toggle('on', a.dataset.r === r || (r === 'olp' && a.dataset.r === 'olp')));
  const fn = routes[r] || routes['404'];
  main.innerHTML = '';
  fn(parts.slice(1), new URLSearchParams(query || ''));
  if (!go.keepScroll) window.scrollTo(0, 0);
  go.keepScroll = false;
  document.title = (go.title ? go.title + ' · ' : '') + 'OLP · ICPC Hub';
}
const setTitle = t => (go.title = t);
window.addEventListener('hashchange', go);

const pageHead = (eyebrow, title, lede = '', right = '') =>
  `<div class="ph"><div><span class="eyebrow">${esc(eyebrow)}</span><h1>${esc(title)}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}</div>${right}</div>`;
const panel = (title, body, opts = {}) =>
  `<div class="panel ${opts.cls || ''}">${title ? `<div class="hd"><h2>${esc(title)}</h2>${opts.link || ''}</div>` : ''}<div class="bd">${body}</div></div>`;

/* ------------------------------------------------------------ home */
routes[''] = () => {
  setTitle('');
  const s = C.season;
  const asia = C.milestones.find(m => /ICPC Asia Da Nang/.test(m.label));
  const days = Math.round((new Date(asia.date) - TODAY) / 864e5);
  const ms = C.milestones.map(m => ({ ...m, past: new Date(m.date) < TODAY }));
  const nextIdx = ms.findIndex(m => !m.past);
  const nat = sbByKey['2026/national'];
  const news = [...C.news].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  main.innerHTML = `
  <section class="hero">
    <div class="l">
      <span class="eyebrow">${esc(s.title)}</span>
      <h1>OLP’26 &amp; ICPC Asia Da Nang</h1>
      <p class="sub">${esc(s.headline)}</p>
      <dl><dt>Địa điểm</dt><dd>${esc(s.host)}<br><span class="muted">${esc(s.address)}</span></dd>
          <dt>Thời gian</dt><dd class="num">${esc(s.dates)}</dd></dl>
      <div class="linkrow">${s.links.map((l, i) => ext(l[1], l[0], i === 0 ? 'btn solid' : 'btn ghost')).join('')}</div>
    </div>
    <div class="r">
      <div><div class="lbl">${days > 0 ? 'Còn' : days === 0 ? 'Hôm nay' : 'Đã diễn ra'}</div>
        <div class="count-big">${days > 0 ? days : days === 0 ? '0' : Math.abs(days)}<span style="font-size:20px;letter-spacing:0"> ngày</span></div>
        <div class="lbl" style="margin-top:6px">tới ICPC Asia Da Nang · ${fmtD(asia.date)}</div></div>
      <div class="small" style="opacity:.8">104 đội Việt Nam + 31 đội quốc tế · 8h00 – 13h00 · Ubuntu 24.04 · notebook ≤ 25 trang A4</div>
    </div>
  </section>
  <div class="grid g-main">
    ${panel('Lịch mùa giải 2026', `<ol class="tl">${ms.map((m, i) => `
      <li class="${m.past ? 'done' : ''} ${i === nextIdx ? 'next' : ''}">
        <span class="d">${fmtD(m.date).slice(0, 5)}</span><span class="dot"></span>
        <div><div class="t">${esc(m.label)} <span class="tag">${esc(m.comp)}</span></div><div class="w">${esc(m.where)}</div></div>
      </li>`).join('')}</ol>`, { cls: 'flush', link: `<a href="#/news">Nhật ký →</a>` })}
    <div class="grid" style="align-content:start">
      ${panel('Thông báo mới', `<ul class="mini-news">${news.map(n => `
        <li><span class="d">${fmtD(n.date).slice(0, 5)}</span><a href="#/news?id=${n.date}">${esc(n.title)}</a></li>`).join('')}</ul>`,
        { cls: 'flush', link: '<a href="#/news">Tất cả →</a>' })}
      ${nat ? panel('ICPC National 2026 · Top 5', `<div class="tw"><table><tbody>${nat.rows.slice(0, 5).map(r => `
        <tr><td class="rank">${esc(r[0])}</td><td>${esc(r[1])}<div class="small muted">${esc(r[2])}</div></td><td class="r num">${esc(r[3])}</td></tr>`).join('')}</tbody></table></div>`,
        { cls: 'flush', link: '<a href="#/results/icpc/2026/national">Bảng đầy đủ →</a>' }) : ''}
    </div>
  </div>
  <section class="block">
    <h2>Bắt đầu từ đâu</h2>
    <div class="grid g4">
      ${[['Luyện thi', 'Đề OLP 2017–2024 có lời giải, 60+ bộ đề ICPC Việt Nam, môi trường thi, checklist.', '#/prepare'],
         ['Kết quả', `${SB.length} bảng điểm ICPC (2015–2026), ${AW.length} bảng giải OLP/ICPC/AI, nhà vô địch, thống kê theo trường.`, '#/results'],
         ['Quy chế', 'Các khối thi OLP, lộ trình ICPC khu vực → quốc gia → Asia → World Finals, tiêu chí chọn đội.', '#/icpc'],
         ['Tài liệu', `${DOCS.length} văn bản đính kèm trên olp.vn — lọc theo kỳ thi, loại, năm.`, '#/docs']]
        .map(([t, d, h]) => `<a class="panel" href="${h}" style="text-decoration:none;display:block"><div class="bd"><h3 style="font-size:17px;margin-bottom:6px">${t} →</h3><p class="muted small" style="margin:0">${d}</p></div></a>`).join('')}
    </div>
  </section>
  <section class="block">
    <h2>Mùa 2026 qua con số</h2>
    <div class="grid g4">
      ${[['437', 'đội dự ICPC National 2026 (263 ĐH · 174 THPT)'], ['104 + 31', 'đội VN + quốc tế dự ICPC Asia Da Nang'],
         ['87 · 24', 'trường ĐH · trường THPT tham dự OLP-ICPC 2026'], ['101 · 224 · 97', 'thí sinh Siêu CUP · Chuyên Tin · Không chuyên']]
        .map(([v, k]) => `<div class="stat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('')}
    </div>
  </section>`;
};

/* ------------------------------------------------------------ news */
routes.news = (_, q) => {
  setTitle('Thông báo');
  const comps = ['Tất cả', 'ICPC', 'OLP', 'OlpAI', 'VOAI', 'Procon'];
  let sel = q.get('c') || 'Tất cả';
  const focus = q.get('id');
  main.innerHTML = pageHead('Nhật ký thông báo', 'Thông báo',
    `Trang thông báo gốc là một trang cuộn dài ~150 KB trộn lẫn ba mùa giải. Ở đây các mục chính được tách thành từng tin, có ngày, nhãn kỳ thi và liên kết tài liệu. Nguồn: ${src('/tin-tức/olympic-icpc/thông-báo')}`) +
    `<div class="toolbar"><div class="chips" id="cf">${comps.map(c => `<button class="chip" aria-pressed="${c === sel}" data-c="${c}">${c}</button>`).join('')}</div></div><div id="nl"></div>`;
  const draw = () => {
    const items = [...C.news].sort((a, b) => b.date.localeCompare(a.date)).filter(n => sel === 'Tất cả' || n.comp.includes(sel));
    let html = '', lastM = '';
    items.forEach(n => {
      const m = n.date.slice(0, 7);
      if (m !== lastM) { html += `<div class="month">${MONTHS[+m.slice(5) - 1]} · ${m.slice(0, 4)}</div>`; lastM = m; }
      html += `<article class="news-item" id="n-${n.date}">
        <div class="when">${fmtD(n.date)}<br><span class="tag ${n.kind === 'Hạn chót' ? 'solid' : ''}">${esc(n.kind)}</span></div>
        <div><div>${n.comp.map(c => `<span class="tag">${esc(c)}</span>`).join(' ')}</div>
          <h3>${esc(n.title)}</h3><div class="body">${esc(n.body)}</div>
          ${n.links.length || n.results ? `<div class="links">${n.links.map(l => ext(l[1], l[0])).join('')}${n.results ? `<a href="#/results/icpc/${n.results}">Xem bảng điểm trong Hub</a>` : ''}</div>` : ''}
          <div class="src">Nguồn: ${src(n.src)}</div></div></article>`;
    });
    $('#nl').innerHTML = html || '<div class="empty">Không có thông báo.</div>';
  };
  $('#cf').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; sel = b.dataset.c; $$('#cf .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  draw();
  if (focus) { const el = document.getElementById('n-' + focus); if (el) { el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -120); } }
};

/* ------------------------------------------------------------ prepare */
routes.prepare = () => {
  setTitle('Luyện thi');
  const P = C.papers, E = C.environment;
  const years = Object.keys(P.years).sort((a, b) => b - a);
  const cellFor = (y, d) => {
    let v = P.years[y][d];
    if (v === undefined) return '<span class="na">—</span>';
    if (typeof v === 'string') return `<span class="na">chung đề ${esc(v)}</span>`;
    const [p, s] = v;
    return `<div class="cell-links">${ext(drive(p), 'Đề')}${s ? ext(drive(s), 'Lời giải') : '<span class="na">không lời giải</span>'}</div>`;
  };
  const archYears = [...new Set(ARCH.map(a => a.year))].sort((a, b) => b - a);
  const rounds = ['National', 'Regional', 'Northern', 'Central', 'Southern', 'Northern - Central'];
  const archCell = (y, r) => {
    const a = ARCH.find(x => x.year === y && x.round === r);
    if (!a) return '<span class="na">·</span>';
    const L = a.links, out = [];
    if (L['Scoreboard']) out.push(ext(L['Scoreboard'], 'BXH'));
    if (L['Scoreboard (HSGS)']) out.push(ext(L['Scoreboard (HSGS)'], 'THPT'));
    if (L['Full information']) out.push(ext(L['Full information'], 'Kattis'));
    if (L['Problems']) out.push(ext(L['Problems'], 'Đề'));
    if (L['Editorial']) out.push(ext(L['Editorial'], 'Editorial'));
    if (L['Solutions']) out.push(ext(L['Solutions'], 'Code'));
    if (L['Final Report']) out.push(ext(L['Final Report'], 'Báo cáo'));
    if (L['Upsolve']) out.push(ext(L['Upsolve'], 'Upsolve'));
    return `<div class="cell-links">${out.join('')}</div>`;
  };
  const nUpsolve = ARCH.filter(a => a.links.Upsolve).length, nEd = ARCH.filter(a => a.links.Editorial).length;
  main.innerHTML = pageHead('Dành cho thí sinh & coach', 'Luyện thi',
    'Mọi đề thi chính thức, lời giải và hướng dẫn môi trường thi từ olp.vn và kho lưu trữ ICPC Việt Nam, gom về một chỗ theo năm và khối thi.') +
  `<nav class="subnav">${[['checklist', 'Checklist'], ['olp', 'Đề OLP'], ['icpc', 'Đề ICPC VN'], ['other', 'AI · Procon · PMNM'], ['env', 'Môi trường thi'], ['sites', 'Nền tảng luyện']]
     .map(([id, t]) => `<a href="#/prepare" data-jump="${id}">${t}</a>`).join('')}</nav>
  <section class="block" id="s-checklist"><h2>Checklist trước kỳ thi</h2>
    ${panel('', `<ol class="steps">${C.checklist.map(c => `<li><span>${esc(c)}</span></li>`).join('')}</ol>`)}</section>

  <section class="block" id="s-olp"><h2>Đề thi OLP các năm <span class="count">${years[years.length - 1]}–${years[0]}</span></h2>
    <div class="tw"><table class="matrix"><thead><tr><th>Năm</th>${P.divisions.map(d => `<th>${esc(d)}</th>`).join('')}<th>Kết quả</th></tr></thead><tbody>
      ${years.map(y => `<tr><td class="rank">OLP’${String(y).slice(2)}</td>${P.divisions.map(d => `<td>${cellFor(y, d)}</td>`).join('')}
        <td>${AW.some(t => t.year == y && t.comp === 'olp') ? `<a href="#/results/awards/${y}" class="mono small">Bảng giải</a>` : '<span class="na">—</span>'}</td></tr>`).join('')}
    </tbody></table></div>
    <p class="small muted" style="margin-top:8px">${esc(P.note)} Nguồn: ${src(P.src)}</p></section>

  <section class="block" id="s-icpc"><h2>Kho đề ICPC Việt Nam <span class="count">${ARCH.length} kỳ thi · ${nUpsolve} có upsolve · ${nEd} có editorial</span></h2>
    <div class="tw"><table class="matrix"><thead><tr><th>Năm</th>${rounds.map(r => `<th>${esc({ 'National': 'Quốc gia', 'Regional': 'Asia Regional', 'Northern': 'Miền Bắc', 'Central': 'Miền Trung', 'Southern': 'Miền Nam', 'Northern - Central': 'Bắc–Trung' }[r])}</th>`).join('')}</tr></thead><tbody>
      ${archYears.map(y => `<tr><td class="rank">${y}</td>${rounds.map(r => `<td>${archCell(y, r)}</td>`).join('')}</tr>`).join('')}
    </tbody></table></div>
    <p class="small muted" style="margin-top:8px">BXH = bảng xếp hạng gốc · Upsolve = nộp lại trên VNOJ. Bảng điểm đã được phân tích và tra cứu được trong <a href="#/results">Kết quả</a>. Nguồn: ${ext('https://icpcvn.github.io', 'icpcvn.github.io')}</p></section>

  <section class="block" id="s-other"><h2>Bộ đề OlpAI · VOAI · Procon · PMNM</h2>
    <div class="grid g3">${C.otherSets.map(g => panel(g.group, `<ul class="rules">${g.items.map(i => `<li>${ext(i[1], i[0])}</li>`).join('')}</ul>`)).join('')}</div></section>

  <section class="block" id="s-env"><h2>Môi trường thi 2026</h2>
    <div class="grid g2">
      ${panel('Phần cứng & hệ điều hành', `<div class="kv"><div>Máy</div><div>${esc(E.hardware)}</div><div>Hệ điều hành</div><div>${esc(E.os)}</div>
        <div>IDE</div><div>${E.ides.map(esc).join(' · ')}</div><div>Hệ thống chấm</div><div>${ext(E.judgeUrl, E.judge)}</div></div>`)}
      ${panel('Team notebook (ICPC)', `<ul class="rules">
        <li>Tối đa 25 trang A4 hoặc letter, in một mặt.</li><li>Số trang ở góc phải trên, tên trường ở góc trái trên.</li>
        <li>Chữ đọc được bằng mắt thường ở khoảng cách bình thường.</li><li>Nộp cho BTC sau buổi practice (chiều 10/12/2026); được mang từ điển Anh – Việt.</li>
        <li>Thí sinh PMNM được mang laptop riêng, cài sẵn thư viện đã thông báo.</li></ul>`)}
    </div>
    <div class="tw" style="margin-top:16px"><table><thead><tr><th>Ngôn ngữ</th><th>Phiên bản</th><th>Lệnh biên dịch trên máy thi</th></tr></thead><tbody>
      ${E.compilers.map(c => `<tr><td><strong>${esc(c[0])}</strong></td><td class="mono small">${esc(c[1])}</td><td>${c[2] === '—' ? '<span class="na">—</span>' : `<code>${esc(c[2])}</code>`}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="callout">Máy chấm và máy thi có khác biệt: máy chấm chạy thêm CPython 3.12.3 bên cạnh PyPy. Nguồn: ${src(E.src)}</div></section>

  <section class="block" id="s-sites"><h2>Nền tảng luyện tập</h2>
    <div class="tw"><table><tbody>${C.practice.map(p => `<tr><td style="width:34%"><strong>${ext(p[1], p[0])}</strong></td><td class="muted">${esc(p[2])}</td></tr>`).join('')}</tbody></table></div></section>`;
  $$('[data-jump]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = $('#s-' + a.dataset.jump); t && window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 120 }); }));
};

/* ------------------------------------------------------------ results */
const prizeCls = p => /champion|vô địch|vàng|gold|nhất|first|^1$/i.test(p || '') ? 'prize top' : 'prize';
function sbTable(s, filter, limit) {
  const f = fold(filter);
  let rows = s.rows;
  if (f) rows = rows.filter(r => fold(r[1]).includes(f) || fold(r[2]).includes(f));
  const shown = limit ? rows.slice(0, limit) : rows;
  return { total: rows.length, html: `<div class="tw"><table><thead><tr><th class="r">#</th><th>Đội</th><th>Trường</th><th class="r">Bài</th><th class="r">Phạt</th></tr></thead><tbody>
    ${shown.map(r => `<tr class="${+r[0] <= 3 ? 'medal-' + r[0] : ''} ${isHS(r[2]) ? 'hs' : ''}"><td class="r rank">${esc(r[0])}</td><td>${esc(r[1])}</td><td class="small">${esc(r[2]) || '<span class="na">—</span>'}${isHS(r[2]) ? ' <span class="tag">THPT</span>' : ''}</td><td class="r num">${esc(r[3])}</td><td class="r num">${esc(r[4])}</td></tr>`).join('')}
    </tbody></table></div>` };
}
function awardTable(t, filter) {
  const f = fold(filter);
  const rows = f ? t.rows.filter(r => r.some(c => fold(c).includes(f))) : t.rows;
  const pi = t.cols.findIndex(c => /gi[ảả]i|gỉải|prize|xếp giải|khuyến khích/i.test(c));
  return { total: rows.length, html: `<div class="tw"><table><thead><tr>${t.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
    ${rows.map(r => `<tr>${r.map((c, i) => `<td class="${i === pi ? '' : /^\d+([.,]\d+)?$/.test(c) ? 'num' : ''}">${i === pi && c ? `<span class="${prizeCls(c)}">${esc(c)}</span>` : esc(c)}</td>`).join('')}</tr>`).join('')}
  </tbody></table></div>` };
}

routes.results = (parts) => {
  setTitle('Kết quả');
  const tab = parts[0] || 'icpc';
  const tabs = [['icpc', 'Bảng điểm ICPC'], ['awards', 'Giải OLP · ICPC · AI'], ['champions', 'Nhà vô địch'], ['schools', 'Theo trường']];
  main.innerHTML = pageHead('Lưu trữ kết quả', 'Kết quả các năm',
    `Hợp nhất ${SB.length} bảng điểm ICPC Việt Nam (2015–2026, ${SB.reduce((a, s) => a + s.rows.length, 0).toLocaleString('vi')} lượt đội) và ${AW.length} bảng giải chính thức OLP / ICPC Asia / Procon / PMNM / OlpAI (2021–2026) từ các file Excel BTC công bố.`) +
    `<div class="tabs" role="tablist">${tabs.map(([k, t]) => `<button role="tab" aria-selected="${k === tab}" data-t="${k}">${t}</button>`).join('')}</div><div id="rv"></div>`;
  $('.tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) location.hash = '#/results/' + b.dataset.t; });
  const rv = $('#rv');

  if (tab === 'icpc') {
    const key = parts[1] && parts[2] ? parts[1] + '/' + parts[2] : store.get('sb', '2026/national');
    const s = sbByKey[key] || SB[0];
    const years = [...new Set(SB.map(x => x.year))];
    rv.innerHTML = `<div class="toolbar">
      <select class="field" id="sbSel" aria-label="Chọn kỳ thi">${years.map(y => `<optgroup label="${y}">${SB.filter(x => x.year === y).map(x => `<option value="${x.key}" ${x.key === s.key ? 'selected' : ''}>${y} · ${ROUND_VI[x.round] || x.round} (${x.rows.length} đội)</option>`).join('')}</optgroup>`).join('')}</select>
      <input class="field grow" id="sbF" type="search" placeholder="Lọc theo tên đội hoặc trường…">
      ${ext(s.src, 'Bảng gốc ↗', 'btn ghost')}</div>
      <div class="grid g4" style="margin-bottom:16px" id="sbStats"></div><div id="sbT"></div>`;
    const c1 = champ(s), vn = bestVN(s), solvedMax = Math.max(...s.rows.map(r => +r[3] || 0));
    const orgs = new Set(s.rows.map(r => normOrg(r[2])).filter(Boolean));
    $('#sbStats').innerHTML = [[s.rows.length, 'đội trên bảng điểm'], [orgs.size || '—', 'trường / đơn vị'], [solvedMax, 'bài nhiều nhất'],
      [esc(c1?.[1] || '—'), 'hạng 1' + (c1?.[2] ? ' · ' + esc(c1[2]) : '')]]
      .map(([v, k], i) => `<div class="stat"><div class="v" style="${i === 3 ? 'font-size:18px;word-break:break-word' : ''}">${v}</div><div class="k">${k}</div></div>`).join('') +
      (/Regional/.test(s.round) && vn && vn !== c1 ? `<div class="stat" style="grid-column:1/-1"><div class="k">Đội Việt Nam xếp cao nhất: <strong style="color:var(--fg)">${esc(vn[1])}</strong> · ${esc(vn[2])} · hạng ${esc(vn[0])}</div></div>` : '');
    let lim = 100;
    const draw = () => { const r = sbTable(s, $('#sbF').value, lim); $('#sbT').innerHTML = r.html + (r.total > lim ? `<div class="more"><button class="btn" id="sbMore">Hiện tất cả ${r.total} đội</button></div>` : '');
      const m = $('#sbMore'); m && m.addEventListener('click', () => { lim = 1e9; draw(); }); };
    $('#sbSel').addEventListener('change', e => { store.set('sb', e.target.value); location.hash = '#/results/icpc/' + e.target.value; });
    $('#sbF').addEventListener('input', () => { lim = 100; draw(); });
    draw();
  }

  if (tab === 'awards') {
    const years = [...new Set(AW.map(t => t.year))].sort((a, b) => b - a);
    const y = +(parts[1] || years[0]);
    const groups = [['olp', 'OLP'], ['icpc', 'ICPC'], ['procon', 'Procon · PMNM'], ['ai', 'OlpAI']];
    const list = AW.filter(t => t.year === y);
    rv.innerHTML = `<div class="toolbar"><div class="chips" id="ay">${years.map(v => `<button class="chip" aria-pressed="${v === y}" data-y="${v}">${v}</button>`).join('')}</div>
      <input class="field grow" id="aF" type="search" placeholder="Tìm tên thí sinh, đội hoặc trường trong năm ${y}…"></div><div id="aT"></div>`;
    $('#ay').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) location.hash = '#/results/awards/' + b.dataset.y; });
    const draw = () => {
      const f = $('#aF').value;
      $('#aT').innerHTML = groups.map(([g, gt]) => {
        const ts = list.filter(t => t.comp === g); if (!ts.length) return '';
        return `<section class="block"><h2>${gt} <span class="count">${ts.length} bảng</span></h2>${ts.map(t => { const r = awardTable(t, f);
          return r.total || !f ? `<details class="panel" style="margin-bottom:10px" ${f || ts.length <= 2 ? 'open' : ''}><summary class="hd" style="cursor:pointer;list-style:none"><h3>${esc(t.label)}</h3><span class="mono small muted">${r.total} dòng${t.src ? ' · ' : ''}${t.src ? ext(drive(t.src), 'file gốc') : ''}</span></summary>
            ${t.title ? `<div class="small muted" style="padding:10px 16px;border-bottom:1px solid var(--line)">${esc(t.title)}</div>` : ''}${r.html}
            ${t.notes.length ? `<div class="small muted" style="padding:10px 16px">${t.notes.map(esc).join(' · ')}</div>` : ''}</details>` : ''; }).join('')}</section>`;
      }).join('') || '<div class="empty">Không có kết quả.</div>';
    };
    $('#aF').addEventListener('input', draw); draw();
  }

  if (tab === 'champions') {
    const years = [...new Set(SB.map(s => s.year))].sort((a, b) => b - a);
    const cols = ['National', 'Asia Regional', 'Northern', 'Central', 'Southern'];
    const cell = (y, r) => { const s = SB.find(x => x.year === y && (x.round === r || (r === 'Northern' && x.round === 'Northern–Central')));
      if (!s) return '<span class="na">·</span>'; const c = champ(s), v = bestVN(s);
      return `<a href="#/results/icpc/${s.key}" style="text-decoration:none"><strong>${esc(c[1])}</strong></a><div class="small muted">${esc(c[2] || '')} · ${esc(c[3])} bài</div>
        ${r === 'Asia Regional' && v && v !== c ? `<div class="small" style="margin-top:4px">VN: <strong>${esc(v[1])}</strong> <span class="muted">(#${esc(v[0])})</span></div>` : ''}`; };
    const olpY = [...new Set(AW.filter(t => t.comp === 'olp').map(t => t.year))].sort((a, b) => b - a);
    const first = (y, lbl) => { const t = AW.find(x => x.year === y && x.comp === 'olp' && x.label === lbl); if (!t || !t.rows.length) return '<span class="na">—</span>';
      const ni = t.cols.findIndex(c => /tên/i.test(c) && !/trường/i.test(c)), si = t.cols.findIndex(c => /trường/i.test(c)), r = t.rows[0];
      return `<strong>${esc(r[ni] ?? '')}</strong><div class="small muted">${esc(r[si] ?? '')}</div>`; };
    rv.innerHTML = `<section class="block" style="margin-top:0"><h2>ICPC Việt Nam — hạng 1 mỗi kỳ thi</h2>
      <div class="tw"><table><thead><tr><th>Năm</th>${cols.map(c => `<th>${ROUND_VI[c]}</th>`).join('')}</tr></thead><tbody>
      ${years.map(y => `<tr><td class="rank">${y}</td>${cols.map(c => `<td>${cell(y, c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="small muted" style="margin-top:8px">Tính từ bảng điểm (hạng 1, kể cả đội THPT/khách mời). Với Asia Regional, dòng "VN" là đội của trường Việt Nam xếp cao nhất. Bảng National/Regional 2017–2020 lưu trên Kattis nên không có ở đây.</p></section>
      <section class="block"><h2>OLP — thủ khoa các khối</h2><div class="tw"><table><thead><tr><th>Năm</th><th>Siêu CUP</th><th>Chuyên Tin</th><th>Không chuyên</th></tr></thead><tbody>
      ${olpY.map(y => `<tr><td class="rank">OLP’${String(y).slice(2)}</td><td>${first(y, 'Siêu CUP')}</td><td>${first(y, 'Chuyên Tin')}</td><td>${first(y, 'Không chuyên') !== '<span class="na">—</span>' ? first(y, 'Không chuyên') : first(y, 'Không chuyên & Cao đẳng')}</td></tr>`).join('')}
      </tbody></table></div></section>
      <section class="block"><h2>ICPC Asia tại Việt Nam</h2>${historyHosts()}</section>`;
  }

  if (tab === 'schools') {
    let incHS = store.get('hs', false), scope = store.get('scope', 'National');
    rv.innerHTML = `<div class="toolbar"><div class="chips" id="sc">${[['National', 'ICPC Quốc gia'], ['Regional', 'ICPC khu vực'], ['All', 'Tất cả kỳ']].map(([k, t]) => `<button class="chip" data-k="${k}" aria-pressed="${k === scope}">${t}</button>`).join('')}</div>
      <label class="small"><input type="checkbox" id="hs" ${incHS ? 'checked' : ''}> Gồm trường THPT</label><input class="field grow" id="sF" type="search" placeholder="Lọc trường…"></div><div id="sT"></div>`;
    const draw = () => {
      const pick = SB.filter(s => scope === 'All' ? !/THPT/.test(s.round) : scope === 'National' ? s.round === 'National' : /Northern|Central|Southern/.test(s.round));
      const agg = new Map();
      pick.forEach(s => { const seenTop = new Set(); s.rows.forEach(r => { const o = normOrg(r[2]); if (!o || (!incHS && isHS(o)) || !vnOrgs.has(o)) return;
        const a = agg.get(o) || { o, teams: 0, top10: 0, top3: 0, wins: 0, years: new Set(), best: 1e9 }; a.teams++; a.years.add(s.year);
        const rk = +r[0]; if (rk && rk <= 10) a.top10++; if (rk && rk <= 3) a.top3++; if (rk === 1) a.wins++; if (rk) a.best = Math.min(a.best, rk); agg.set(o, a); }); });
      const f = fold($('#sF').value);
      const rows = [...agg.values()].filter(a => !f || fold(a.o).includes(f)).sort((a, b) => b.wins - a.wins || b.top3 - a.top3 || b.top10 - a.top10 || b.teams - a.teams);
      $('#sT').innerHTML = `<p class="small muted">${pick.length} kỳ thi · năm ${[...new Set(pick.map(s => s.year))].sort().join(', ')}</p>
        <div class="tw"><table><thead><tr><th class="r">#</th><th>Trường</th><th class="r">Hạng 1</th><th class="r">Top 3</th><th class="r">Top 10</th><th class="r">Lượt đội</th><th class="r">Hạng tốt nhất</th><th class="r">Số năm</th></tr></thead><tbody>
        ${rows.slice(0, 150).map((a, i) => `<tr><td class="r num">${i + 1}</td><td>${esc(a.o)}${isHS(a.o) ? ' <span class="tag">THPT</span>' : ''}</td><td class="r num">${a.wins || ''}</td><td class="r num">${a.top3 || ''}</td><td class="r num">${a.top10 || ''}</td><td class="r num">${a.teams}</td><td class="r num">${a.best < 1e9 ? a.best : ''}</td><td class="r num">${a.years.size}</td></tr>`).join('')}
        </tbody></table></div>`;
    };
    $('#sc').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; scope = b.dataset.k; store.set('scope', scope); $$('#sc .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
    $('#hs').addEventListener('change', e => { incHS = e.target.checked; store.set('hs', incHS); draw(); });
    $('#sF').addEventListener('input', draw); draw();
  }
};

/* ------------------------------------------------------------ competitions */
routes.icpc = () => {
  setTitle('ICPC');
  const I = C.comps.ICPC;
  main.innerHTML = pageHead('Kỳ thi', I.name, esc(I.blurb), `<div class="linkrow" style="margin:0">${ext('https://icpc.global', 'icpc.global', 'btn solid')}${ext('https://icpc.jp/apac/2025-26/rules/', 'Luật APAC', 'btn ghost')}</div>`) +
  `<section class="block" style="margin-top:0"><h2>Lộ trình một mùa giải</h2><div class="pipeline">${I.path.map((p, i) => `<div><div class="n">0${i + 1}</div><h4>${esc(p.step)}</h4><p>${esc(p.note)}</p></div>`).join('')}</div></section>
  <div class="grid g2">
    ${panel('Chọn đội dự ICPC Asia Da Nang 2026', `<ul class="rules">${I.selection.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`)}
    ${panel('Quy định phòng thi', `<ul class="rules">${I.rules.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`)}
  </div>
  <section class="block"><h2>Thay đổi mùa 2026 – 2027</h2>${panel('', `<ul class="rules">
    <li>Năm 2026 có 5 regional: Nhật Bản, Hàn Quốc, Đài Loan, Indonesia, Việt Nam (bỏ Manila và Bangkok).</li>
    <li>ICPC khu vực Bắc – Trung – Nam chuyển sang thi tập trung, có lệ phí; trao giải tại khai mạc OLP-ICPC.</li>
    <li>Từ ICPC Asia Da Nang 2026 chọn 10–15 đội (gồm cả đội quốc tế) theo rank và trường vào APAC Championship.</li>
    <li>APAC Championship 2027 do University of Tokyo đăng cai (dự kiến 3/2027), ~60 đội, tối đa 3 đội/trường.</li></ul>`)}</section>
  <section class="block"><h2>Kết quả & đề</h2><div class="grid g3">
    ${SB.filter(s => s.year === 2026).map(s => `<a class="panel" style="text-decoration:none" href="#/results/icpc/${s.key}"><div class="bd"><span class="eyebrow">2026 · ${ROUND_VI[s.round]}</span><strong>${esc(champ(s)[1])}</strong><div class="small muted">${esc(champ(s)[2])} · ${s.rows.length} đội</div></div></a>`).join('')}
    <a class="panel" style="text-decoration:none" href="#/prepare"><div class="bd"><span class="eyebrow">Kho đề</span><strong>${ARCH.length} kỳ thi 2015–2026 →</strong><div class="small muted">Đề, editorial, upsolve VNOJ</div></div></a>
  </div></section>
  <p class="small muted">Nguồn: ${src(I.src)} · ${src('/icpc-asia-việt-nam/đăng-ký-icpc-vietnam')} · ${src('/icpc-asia-việt-nam/vòng-khu-vực-quốc-gia')}</p>`;
};

routes.olp = () => {
  setTitle('OLP');
  const O = C.comps.OLP;
  main.innerHTML = pageHead('Kỳ thi · từ ' + O.since, O.name, esc(O.blurb)) +
  `<div class="tw"><table><thead><tr><th>Khối</th><th>Đối tượng</th><th>Hình thức</th><th>Giải</th></tr></thead><tbody>
    ${O.divisions.map(d => `<tr><td><span class="tag solid">${d.code}</span> <strong>${esc(d.name)}</strong></td><td class="small">${esc(d.who)}</td><td class="small">${esc(d.format)}</td><td class="small">${esc(d.prizes)}</td></tr>`).join('')}
  </tbody></table></div>
  <div class="grid g2" style="margin-top:16px">
    ${panel('Điều kiện & quy định thi', `<ul class="rules">${O.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>`)}
    ${panel('Lịch OLP’26 tại VKU', `<ol class="tl">${[['08/12', 'Chung kết OlpAI · đăng ký OLP & ICPC (14h – 17h)'], ['09/12', '7h30 thử máy · 9h15 khai mạc · 14h00 – 17h00 thi Siêu CUP, Chuyên Tin, Không chuyên'],
      ['10/12', '7h30 Procon VN · 7h30 – 15h30 Hackathon PMNM · 14h30 khai mạc ICPC'], ['11/12', 'ICPC Asia Da Nang · 16h30 tổng kết, trao giải OLP – Procon – ICPC']]
      .map(([d, t]) => `<li><span class="d">${d}</span><span class="dot"></span><div class="t" style="font-weight:400">${esc(t)}</div></li>`).join('')}</ol>`, { cls: 'flush' })}
  </div>
  <section class="block"><h2>Tài liệu OLP</h2><div class="grid g3">
    <a class="panel" style="text-decoration:none" href="#/prepare"><div class="bd"><strong>Đề & lời giải 2017–2024 →</strong></div></a>
    <a class="panel" style="text-decoration:none" href="#/results/awards"><div class="bd"><strong>Bảng giải 2021–2025 →</strong></div></a>
    <a class="panel" style="text-decoration:none" href="#/docs?c=OLP"><div class="bd"><strong>Mọi văn bản OLP →</strong></div></a>
  </div></section>
  <p class="small muted">Nguồn: ${src(O.src)} · ${src('/olympic-tin-học-sinh-viên/chương-trình')}</p>`;
};
routes.procon = routes.olp;

routes.ai = () => {
  setTitle('Olympic AI');
  const A = C.comps.OlpAI, V = C.comps.VOAI;
  const aiDocs = DOCS.filter(d => d.comp === 'OlpAI' || d.comp === 'VOAI');
  main.innerHTML = pageHead('Kỳ thi', 'Olympic Trí tuệ nhân tạo', 'Hai kỳ thi AI mới do Hội Tin học Việt Nam tổ chức từ 2025: OlpAI cho sinh viên và VOAI cho học sinh THPT.') +
  `<div class="grid g2">${panel(A.name, `<p>${esc(A.blurb)}</p><p class="small muted">Nguồn: ${src(A.src)}</p>`)}${panel(V.name, `<p>${esc(V.blurb)}</p><p class="small muted">Nguồn: ${src(V.src)}</p>`)}</div>
  <section class="block"><h2>Đề & hướng dẫn</h2>${panel('', `<ul class="rules">${C.otherSets[0].items.map(i => `<li>${ext(i[1], i[0])}</li>`).join('')}</ul>`)}</section>
  <section class="block"><h2>Kết quả</h2><div class="grid g3">${AW.filter(t => t.comp === 'ai').map(t => `<a class="panel" style="text-decoration:none" href="#/results/awards/${t.year}"><div class="bd"><span class="eyebrow">${t.year}</span><strong>${esc(t.label)}</strong><div class="small muted">${t.rows.length} đội</div></div></a>`).join('')}</div></section>
  <section class="block"><h2>Văn bản <span class="count">${aiDocs.length}</span></h2>${docTable(aiDocs)}</section>`;
};

/* ------------------------------------------------------------ docs */
function docTable(list) {
  return `<div class="tw"><table><thead><tr><th>Tài liệu</th><th>Kỳ thi</th><th>Loại</th><th class="r">Năm</th></tr></thead><tbody>
    ${list.map(d => `<tr><td>${ext(drive(d.id), d.name)}<div class="small muted mono">${d.pages.map(p => esc('/' + p.replace(/_/g, '/'))).join(' · ')}</div></td><td class="small">${esc(d.comp)}</td><td class="small">${esc(d.type)}</td><td class="r num">${d.year || '<span class="na">—</span>'}</td></tr>`).join('')}
  </tbody></table></div>`;
}
routes.docs = (_, q) => {
  setTitle('Tài liệu');
  const comps = ['Tất cả', ...new Set(DOCS.map(d => d.comp))];
  const types = ['Tất cả', ...new Set(DOCS.map(d => d.type))];
  let c = q.get('c') || 'Tất cả', t = 'Tất cả';
  main.innerHTML = pageHead('Thư viện', 'Tài liệu',
    `${DOCS.length} tệp Google Drive được nhúng rải rác trên ${MAP.filter(p => p.docs).length} trang của olp.vn — gom lại, gắn nhãn kỳ thi, loại văn bản và năm.`) +
    `<div class="toolbar"><select class="field" id="dc">${comps.map(x => `<option ${x === c ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
     <select class="field" id="dt">${types.map(x => `<option>${esc(x)}</option>`).join('')}</select>
     <input class="field grow" id="df" type="search" placeholder="Tìm theo tên tệp…"><span class="mono small muted" id="dn"></span></div><div id="dl"></div>
     <section class="block"><h2>Liên kết ngoài <span class="count">${LINKS.length}</span></h2>
     <details class="panel"><summary class="hd" style="cursor:pointer"><h3>Tất cả liên kết ra ngoài trên olp.vn</h3></summary>
     <div class="tw"><table><tbody>${LINKS.map(l => `<tr><td class="small" style="word-break:break-all">${ext(l.href, l.text || l.href)}</td><td class="small muted mono">${l.refs.map(esc).join(' · ')}</td></tr>`).join('')}</tbody></table></div></details></section>`;
  const draw = () => {
    const f = fold($('#df').value);
    const list = DOCS.filter(d => (c === 'Tất cả' || d.comp === c) && (t === 'Tất cả' || d.type === t) && (!f || fold(d.name).includes(f)))
      .sort((a, b) => (b.year || 0) - (a.year || 0));
    $('#dn').textContent = list.length + ' tệp';
    $('#dl').innerHTML = list.length ? docTable(list) : '<div class="empty">Không có tài liệu phù hợp.</div>';
  };
  $('#dc').addEventListener('change', e => { c = e.target.value; draw(); });
  $('#dt').addEventListener('change', e => { t = e.target.value; draw(); });
  $('#df').addEventListener('input', draw); draw();
};

/* ------------------------------------------------------------ history */
function historyHosts() {
  return `<div class="tw"><table><thead><tr><th>Năm</th><th>Điểm thi</th><th>Trường đăng cai</th><th>Vô địch</th></tr></thead><tbody>
    ${C.icpcHosts.map(h => `<tr><td class="rank">${h[0]}</td><td>${esc(h[1])}</td><td class="small">${esc(h[2])}</td><td class="small">${esc(h[3])}</td></tr>`).join('')}</tbody></table></div>`;
}
routes.history = () => {
  setTitle('Lịch sử');
  main.innerHTML = pageHead('Giới thiệu', 'Lịch sử OLP – ICPC Việt Nam',
    'OLP bắt đầu từ năm 1992. Từ 2005, Việt Nam tham gia ICPC; từ 2006 đăng cai vòng ICPC Asia. Năm 2012 lần đầu tổ chức ICPC National; năm 2024 ĐH Công nghệ – ĐHQGHN đăng cai ICPC Asia Pacific Championship đầu tiên.') +
  `<section class="block" style="margin-top:0"><h2>ICPC Asia tại Việt Nam</h2>${historyHosts()}</section>
  <section class="block"><h2>Việt Nam tại ICPC World Finals</h2><div class="tw"><table><thead><tr><th>Thời gian</th><th>Địa điểm</th><th>Đội / ghi chú</th></tr></thead><tbody>
    ${C.worldFinals.map(w => `<tr><td class="rank">${esc(w[0])}</td><td>${esc(w[1])}</td><td class="small">${esc(w[2])}</td></tr>`).join('')}</tbody></table></div>
  <p class="small muted" style="margin-top:8px">Nguồn: ${src('/giới-thiệu/15-năm-icpc-vietnam')} · ${src('/giới-thiệu/kỷ-yếu-30-năm-olympic')}</p></section>
  <section class="block"><h2>Báo cáo tổng kết</h2>${docTable(DOCS.filter(d => d.type === 'Báo cáo · Kỷ yếu'))}</section>`;
};

/* ------------------------------------------------------------ sitemap */
routes.sitemap = () => {
  setTitle('Sơ đồ trang');
  const totalDocs = MAP.reduce((a, p) => a + p.docs, 0);
  // rebuild the original navigation tree: parents before children, siblings in nav (crawl) order
  const pages = MAP.filter(p => p.path !== '/');
  const byPath = new Map(pages.map((p, i) => [p.path, { ...p, i, kids: [] }]));
  const roots = [];
  byPath.forEach(n => { const par = n.path.slice(0, n.path.lastIndexOf('/')); (byPath.get(par)?.kids || roots).push(n); });
  const ordered = []; const walk = (ns, d) => ns.sort((a, b) => a.i - b.i).forEach(n => { ordered.push({ ...n, depth: d }); walk(n.kids, d + 1); });
  const NAV = ['/trang-chủ', '/giới-thiệu', '/tin-tức', '/olympic-tin-học-sinh-viên', '/olympic-ai-sinh-viên', '/icpc-asia-việt-nam', '/olympic-ai-cho-học-sinh', '/procon-pmmn', '/nhà-tài-trợ', '/dành-cho-thí-sinh-coach', '/hỏi-đáp', '/liên-hệ'];
  roots.forEach(r => { const k = NAV.indexOf(r.path); r.i = k < 0 ? 99 + r.i : k; });
  walk(roots, 1);
  const remap = p => { let best = ''; Object.keys(C.remap).forEach(k => { if ((p === k || p.startsWith(k + '/')) && k.length > best.length) best = k; }); return best ? C.remap[best] : '#/docs'; };
  main.innerHTML = pageHead('Cấu trúc gốc', 'Sơ đồ trang olp.vn',
    `Toàn bộ ${MAP.length} trang được crawl từ olp.vn (Google Sites), theo đúng cây điều hướng gốc, kèm số tệp nhúng mỗi trang và vị trí tương ứng trong Hub.`) +
  `<div class="grid g4" style="margin-bottom:20px">${[[MAP.length, 'trang'], [roots.length, 'mục cấp 1'], [totalDocs, 'tệp nhúng (có trùng)'], [DOCS.length, 'tệp duy nhất']]
    .map(([v, k]) => `<div class="stat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('')}</div>
  <div class="tw"><ul class="tree">${ordered.map(p => `<li class="l${p.depth <= 1 ? 0 : 1}"><div><span class="ind" style="width:${Math.max(0, p.depth - 1) * 22}px"></span>${p.depth > 1 ? '<span class="muted">└ </span>' : ''}${ext(p.url, p.title)}<span class="p" style="padding-left:${Math.max(0, p.depth - 1) * 22}px">${esc(p.path)}</span></div>
    <span class="badge">${p.docs ? p.docs + ' tệp' : ''}</span><a class="badge" href="${remap(p.path)}">→ ${esc(remap(p.path).replace('#/', '') || 'tổng quan')}</a></li>`).join('')}</ul></div>`;
};

/* ------------------------------------------------------------ about */
routes.about = () => {
  setTitle('Giới thiệu');
  main.innerHTML = pageHead('Về Hub', 'Giới thiệu & liên hệ') +
  `<div class="grid g2">${panel('Liên hệ Ban tổ chức', `<div class="kv">${C.contact.map(c => `<div>${esc(c[0])}</div><div>${esc(c[1])}</div>`).join('')}</div>
     <p class="small muted" style="margin-top:12px">Câu hỏi về quy chế gửi BTC qua email; mục Hỏi – đáp trên olp.vn lưu các trao đổi từ 2010–2013 (${src('/hỏi-đáp')}).</p>`)}
   ${panel('Cách dữ liệu được tạo', `<ul class="rules"><li>Crawl toàn bộ ${MAP.length} trang olp.vn, trích nội dung và ${DOCS.length} tệp Drive nhúng.</li>
     <li>Tải ${new Set(AW.map(t => t.src)).size} file Excel kết quả của BTC, chuyển thành ${AW.length} bảng (đã bỏ các cột dữ liệu cá nhân như ngày sinh).</li>
     <li>Phân tích ${SB.length} bảng điểm từ icpcvn.github.io (DOMjudge, VNOJ, HCMUS, Kattis…).</li>
     <li>Thông báo được tóm tắt thủ công, mỗi tin giữ liên kết về trang nguồn.</li>
     <li>Chạy lại: xem <code>tools/README.md</code>.</li></ul>`)}</div>`;
};

/* ------------------------------------------------------------ search */
routes.search = (_, q) => {
  const term = q.get('q') || ''; const f = fold(term);
  setTitle('Tìm: ' + term);
  $('#q').value = term;
  if (f.length < 2) { main.innerHTML = pageHead('Tìm kiếm', 'Nhập ít nhất 2 ký tự'); return; }
  const news = C.news.filter(n => fold(n.title + ' ' + n.body).includes(f));
  const docs = DOCS.filter(d => fold(d.name).includes(f));
  const teams = [];
  SB.forEach(s => s.rows.forEach(r => { if (fold(r[1]).includes(f) || fold(r[2]).includes(f)) teams.push([s, r]); }));
  const people = [];
  AW.forEach(t => t.rows.forEach(r => { if (r.some(c => fold(c).includes(f))) people.push([t, r]); }));
  main.innerHTML = pageHead('Tìm kiếm', `“${term}”`, `${news.length} thông báo · ${docs.length} tài liệu · ${teams.length} dòng bảng điểm · ${people.length} dòng bảng giải`) +
  `<div class="search-res">
    ${news.length ? `<h3>Thông báo</h3><ul class="mini-news panel">${news.map(n => `<li><span class="d">${fmtD(n.date)}</span><a href="#/news?id=${n.date}">${esc(n.title)}</a></li>`).join('')}</ul>` : ''}
    ${docs.length ? `<h3>Tài liệu</h3>${docTable(docs.slice(0, 50))}` : ''}
    ${teams.length ? `<h3>Bảng điểm ICPC ${teams.length > 200 ? '(200 đầu)' : ''}</h3><div class="tw"><table><thead><tr><th>Kỳ thi</th><th class="r">#</th><th>Đội</th><th>Trường</th><th class="r">Bài</th></tr></thead><tbody>
      ${teams.slice(0, 200).map(([s, r]) => `<tr><td class="small"><a href="#/results/icpc/${s.key}">${s.year} · ${ROUND_VI[s.round]}</a></td><td class="r rank">${esc(r[0])}</td><td>${esc(r[1])}</td><td class="small">${esc(r[2])}</td><td class="r num">${esc(r[3])}</td></tr>`).join('')}</tbody></table></div>` : ''}
    ${people.length ? `<h3>Bảng giải ${people.length > 200 ? '(200 đầu)' : ''}</h3><div class="tw"><table><thead><tr><th>Bảng</th><th>Dòng</th></tr></thead><tbody>
      ${people.slice(0, 200).map(([t, r]) => `<tr><td class="small"><a href="#/results/awards/${t.year}">${t.year} · ${esc(t.label)}</a></td><td class="small">${r.filter(Boolean).map(esc).join(' · ')}</td></tr>`).join('')}</tbody></table></div>` : ''}
    ${!news.length && !docs.length && !teams.length && !people.length ? '<div class="empty">Không tìm thấy kết quả.</div>' : ''}
  </div>`;
};
routes['404'] = () => { setTitle('Không tìm thấy'); main.innerHTML = pageHead('404', 'Không có trang này', '<a href="#/">Về trang chủ</a>'); };

/* ------------------------------------------------------------ chrome */
$('#searchForm').addEventListener('submit', e => { e.preventDefault(); location.hash = '#/search?q=' + encodeURIComponent($('#q').value.trim()); });
document.addEventListener('keydown', e => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); $('#q').focus(); } });
$('#themeBtn').addEventListener('click', () => {
  const root = document.documentElement;
  const cur = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  root.dataset.theme = cur === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('hub-theme', root.dataset.theme); } catch (e) {}
});
go();
})();
