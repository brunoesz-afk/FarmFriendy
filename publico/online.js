// Fazenda Boa: modo online fora do Claude, usando o Supabase.
// Imita a pequena parte do banco do Claude que o jogo usa (documentos, coleções e
// avisos em tempo real), então o jogo funciona igual nos dois lugares.
// Configure em config.js. Sem configuração, o jogo fica no modo offline.
(function () {
  const C = window.FAZENDA_ONLINE || {};
  if (!C.url || !C.key) return;

  let ready = null, sb = null, uid = null;
  const ouvintes = new Set();
  const clone = v => JSON.parse(JSON.stringify(v));
  const partes = p => { const i = p.lastIndexOf('/'); return [p.slice(0, i), p.slice(i + 1)]; };
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  const snap = (path, row) => ({ id: partes(path)[1], exists: !!row, data: () => (row ? clone(row.data) : undefined), metadata: { fromCache: false } });
  function ok(r) {
    if (r.error) { const e = new Error(r.error.message || 'erro'); e.code = r.error.code; throw e; }
    return r.data;
  }
  const carregarLib = () => window.supabase ? Promise.resolve() : new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'vendor/supabase.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s);
  });
  // Quem grava vê a própria mudança antes de continuar (como no banco do Claude).
  function local(path) { const ps = []; ouvintes.forEach(f => { try { const r = f(path, true); if (r) ps.push(r); } catch (e) {} }); return Promise.all(ps).catch(() => {}); }
  function adiar(fn, ms) { let t = 0; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; }

  async function garantirPerfil() {
    const r = ok(await sb.from('docs').select('data').eq('path', 'profiles/' + uid).maybeSingle());
    if (r && r.data && r.data.name) return;
    let nome = '';
    try { nome = localStorage.getItem('fazendaboa-nome') || ''; } catch (e) {}
    if (!nome) { try { nome = (window.prompt('Bem-vindo à Fazenda Boa online! Como você quer ser chamado?', '') || '').trim(); } catch (e) {} }
    nome = (nome || 'Fazendeiro').slice(0, 24);
    try { localStorage.setItem('fazendaboa-nome', nome); } catch (e) {}
    ok(await sb.from('docs').upsert({ path: 'profiles/' + uid, col: 'profiles', id: uid, data: { name: nome } }, { onConflict: 'path' }));
  }

  function iniciar() {
    if (ready) return ready;
    ready = (async () => {
      await carregarLib();
      sb = window.supabase.createClient(C.url, C.key, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'fazendaboa-auth' } });
      let s = (await sb.auth.getSession()).data.session;
      if (!s) { const r = await sb.auth.signInAnonymously(); if (r.error) throw r.error; s = r.data.session; }
      uid = s.user.id;
      await garantirPerfil();
      sb.channel('docs-tudo')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'docs' }, pl => {
          const row = (pl.new && pl.new.path) ? pl.new : pl.old;
          if (!row || !row.path) return;
          ouvintes.forEach(f => { try { f(row.path); } catch (e) {} });
        })
        .subscribe();
      return true;
    })();
    ready.catch(() => { ready = null; });
    return ready;
  }

  function doc(path) {
    const d = {
      async get() { return snap(path, ok(await sb.from('docs').select('path,data').eq('path', path).maybeSingle())); },
      async set(v) { const [col, id] = partes(path); ok(await sb.from('docs').upsert({ path, col, id, data: clone(v), updated_at: new Date().toISOString() }, { onConflict: 'path' })); await local(path); },
      async update(v) { ok(await sb.rpc('doc_update', { p: path, patch: clone(v) })); await local(path); },
      async delete() { ok(await sb.from('docs').delete().eq('path', path)); await local(path); },
      onSnapshot(cb, err) {
        let vivo = true;
        const ler = () => d.get().then(s => { if (vivo) cb(s); }, e => { if (vivo && err) err(e); });
        const deb = adiar(ler, 120), f = (p, agora) => { if (p !== path) return; if (agora) return ler(); deb(); };
        ouvintes.add(f); ler();
        return () => { vivo = false; ouvintes.delete(f); };
      }
    };
    return d;
  }

  function colecao(col, q) {
    q = q || {};
    const c = {
      doc: id => doc(col + '/' + id),
      where: (campo, op, val) => colecao(col, Object.assign({}, q, { w: [campo, op, val] })),
      orderBy: (campo, dir) => colecao(col, Object.assign({}, q, { o: [campo, dir || 'asc'] })),
      limit: n => colecao(col, Object.assign({}, q, { l: n })),
      async add(v) { const id = novoId(); await doc(col + '/' + id).set(v); return { id }; },
      async get() {
        let r = sb.from('docs').select('path,data').eq('col', col);
        if (q.w) r = r.filter('data->>' + q.w[0], 'eq', String(q.w[2]));
        if (q.o) r = r.order('data->' + q.o[0], { ascending: q.o[1] !== 'desc' });
        r = r.limit(q.l || 1000);
        const rows = ok(await r) || [];
        return { docs: rows.map(x => snap(x.path, x)), empty: !rows.length, size: rows.length, metadata: { fromCache: false } };
      },
      onSnapshot(cb, err) {
        let vivo = true;
        const ler = () => c.get().then(s => { if (vivo) cb(s); }, e => { if (vivo && err) err(e); });
        const deb = adiar(ler, 200), f = (p, agora) => { if (partes(p)[0] !== col) return; if (agora) return ler(); deb(); };
        ouvintes.add(f); ler();
        return () => { vivo = false; ouvintes.delete(f); };
      }
    };
    return c;
  }

  const db = { doc, collection: p => colecao(p) };
  const user = {
    id: async () => uid,
    can: async () => true,
    async profiles(ids) {
      ids = [...new Set(ids)].filter(Boolean);
      if (!ids.length) return {};
      const rows = ok(await sb.from('docs').select('id,data').in('path', ids.map(i => 'profiles/' + i))) || [];
      const out = {};
      rows.forEach(r => { out[r.id] = { name: String((r.data && r.data.name) || '').slice(0, 24) }; });
      return out;
    }
  };

  window.fazendaOnline = {
    async use(nome) {
      if (nome !== 'db' && nome !== 'user') return null;
      try { await iniciar(); } catch (e) { console.warn('Fazenda Boa: sem conexão com o Supabase', e); return null; }
      return nome === 'db' ? db : user;
    }
  };
})();
