(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const mode = document.body.dataset.mode;
  const boards = new Map(), names = new Map(), choices = new Map();
  const hosts = {ashby:'jobs.ashbyhq.com', greenhouse:'job-boards.greenhouse.io'};
  const normalize = s => s.trim().toLowerCase().replace(/\s+/g,' ');
  for (const [name, slug, system] of window.directory) {
    const key = system+'/'+slug.toLowerCase();
    boards.set(key, {name, slug, system, url:'https://'+hosts[system]+'/'+slug});
    for (const alias of new Set([normalize(name),slug.toLowerCase()])) {
      if (!names.has(alias)) names.set(alias, []);
      names.get(alias).push(key);
    }
  }
  function match(line) {
    const name = normalize(line);
    if (names.has(name)) return {keys:names.get(name)};
    const parsed = /^(?:https?:\/\/)?(jobs\.ashbyhq\.com|(?:job-)?boards\.greenhouse\.io)\/([\w-]+)\/?(?:[?#]\S*)?$/i.exec(line);
    if (!parsed) return {keys:[]};
    const host = parsed[1].toLowerCase();
    const key = (host === hosts.ashby ? 'ashby/' : 'greenhouse/')+parsed[2].toLowerCase();
    return {keys:boards.has(key) ? [key] : [], host};
  }
  function add(parent, tag, text) {
    const item = document.createElement(tag);
    item.textContent = text;
    parent.append(item);
    return item;
  }
  function update() {
    const unique = new Map(), held = el('held'), results = el('results');
    held.replaceChildren();
    results.replaceChildren();
    let repeats = 0, pending = 0;
    const input = el('input').value.trim();
    const lines = input.split(/[\n;\t]+/).flatMap(s => names.has(normalize(s)) ? [s] : s.split(',')).map(s=>s.trim()).filter(Boolean);
    lines.forEach((line,i) => {
      const {keys,host} = match(line);
      const key = keys.length === 1 ? keys[0] : choices.get(i);
      if (!key) {
        pending++;
        const row = add(held,'div',line);
        if (!keys.length) {
          row.append(' — No directory match. Check the board URL.');
        } else {
          const select = add(row,'select','');
          select.setAttribute('aria-label','Choose a board for '+line);
          add(select,'option','Choose a board…').value = '';
          for (const k of keys) add(select,'option',boards.get(k).url).value = k;
          select.onchange = () => { if (select.value) { choices.set(i,select.value); update(); } };
        }
        return;
      }
      if (unique.has(key)) repeats++;
      else unique.set(key, new Set());
      if (host) unique.get(key).add(host);
    });
    el('counts').textContent = unique.size+' valid / '+repeats+' duplicate'+(repeats===1?'':'s')+' / '+pending+' held';
    if (!lines.length) add(results,'p','Paste a list or try an example to see matching boards here.');
    const companies = [];
    for (const type of mode==='greenhouse' ? ['greenhouse','ashby'] : ['ashby','greenhouse']) {
      const group = [...unique].filter(([key])=>boards.get(key).system===type);
      if (!group.length) continue;
      add(results,'h2',type==='ashby'?'Ashby':'Greenhouse');
      for (const [key,domains] of group) {
        const {name,url} = boards.get(key);
        companies.push(url);
        const row = add(results,'div','');
        row.className = 'row';
        const link = add(row,'a',name+' ↗');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        add(row,'small',url.slice(8));
        if (domains.size>1) add(row,'small','Mixed domains merged — boards.greenhouse.io + job-boards.greenhouse.io');
      }
    }
    const ready = companies.length>0;
    el('output').hidden = !ready;
    el('copy').disabled = !ready;
    el('status').textContent = '';
    el('json').textContent = ready ? JSON.stringify({companies,onlyNewJobs:true,monitorName:'my-boards'},null,2) : '';
    if (ready) el('run').href = window.ATS_FINDER_CONFIG.apifyLink('board-list-'+mode);
    else el('run').removeAttribute('href');
  }
  el('copy').onclick = async () => {
    const data = el('json').textContent;
    if (!data) return;
    try {
      await navigator.clipboard.writeText(data);
      if (el('json').textContent===data) el('status').textContent='Copied';
    } catch {
      el('json').parentElement.open = true;
      window.getSelection().selectAllChildren(el('json'));
      el('status').textContent='Copy the selected JSON manually.';
    }
  };
  el('input').oninput = () => { choices.clear(); update(); };
  el('clear').onclick = () => { el('input').value=''; el('input').oninput(); el('input').focus(); };
  el('example').onclick = () => { el('input').value=el('input').placeholder; el('input').oninput(); };
  update();
  el('input').disabled = el('example').disabled = false;
})();
