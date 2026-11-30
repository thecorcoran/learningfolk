// Runs on the OLD address (thecorcoran.github.io/<app>/). Gathers this app's saved progress from the
// browser, opens learningfolk.com/move/ in a new window, hands the progress over, then forwards here
// to the app's new home. If there is nothing saved, it forwards straight away.
// Usage on the old page:  <script src="https://learningfolk.com/move/apps.js"></script>
//                         <script src="https://learningfolk.com/move/send.js" data-app="soundstudio"></script>
(function () {
  const appId = document.currentScript.dataset.app;
  const app = LF_MOVE_APPS[appId];
  const target = LF_MOVE_TO + app.path;
  const doneKey = 'lf-moved:' + appId;
  const $ = s => document.querySelector(s);

  function collectLocal() {
    const re = new RegExp(app.ls), out = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (re.test(k)) out[k] = localStorage.getItem(k); } } catch (e) {}
    return out;
  }
  function dumpDb(name) {
    return new Promise(resolve => {
      let created = false;
      const req = indexedDB.open(name);
      req.onupgradeneeded = () => { created = true; }; // it did not exist
      req.onerror = () => resolve(null);
      req.onsuccess = () => {
        const db = req.result;
        if (created || !db.objectStoreNames.length) { db.close(); if (created) indexedDB.deleteDatabase(name); resolve(null); return; }
        const dump = { name, version: db.version, stores: [] };
        const t = db.transaction([...db.objectStoreNames], 'readonly');
        for (const sn of db.objectStoreNames) {
          const os = t.objectStore(sn);
          const st = { name: sn, keyPath: os.keyPath, autoIncrement: os.autoIncrement, indexes: [], records: [] };
          for (const ix of os.indexNames) { const i = os.index(ix); st.indexes.push({ name: ix, keyPath: i.keyPath, unique: i.unique, multiEntry: i.multiEntry }); }
          os.openCursor().onsuccess = e => { const c = e.target.result; if (c) { st.records.push({ key: c.primaryKey, value: c.value }); c.continue(); } };
          dump.stores.push(st);
        }
        t.oncomplete = () => { db.close(); resolve(dump.stores.some(s => s.records.length) ? dump : null); };
        t.onerror = () => { db.close(); resolve(null); };
      };
    });
  }

  async function start() {
    let moved = false; try { moved = localStorage.getItem(doneKey) === 'yes'; } catch (e) {}
    const ls = collectLocal();
    const dbs = [];
    for (const n of app.idb) { const d = await dumpDb(n); if (d) dbs.push(d); }
    const hasData = Object.keys(ls).length > 0 || dbs.length > 0;
    if (moved || !hasData) { location.replace(target); return; }
    $('#lf-move').hidden = false;
    $('#lf-go').onclick = () => send({ ls, dbs });
    $('#lf-skip').href = target;
  }

  function send(payload) {
    const status = $('#lf-status');
    const w = window.open(LF_MOVE_TO + '/move/?app=' + encodeURIComponent(appId), 'lf-move');
    if (!w) { status.textContent = 'Your browser stopped the new window. Allow pop-ups for this page, then try again.'; return; }
    status.textContent = 'Moving…';
    const onMsg = e => {
      if (e.origin !== LF_MOVE_TO || !e.data || e.data.app !== appId) return;
      if (e.data.type === 'ready') w.postMessage({ type: 'data', app: appId, ls: payload.ls, dbs: payload.dbs }, LF_MOVE_TO);
      if (e.data.type === 'done') {
        window.removeEventListener('message', onMsg);
        try { localStorage.setItem(doneKey, 'yes'); } catch (err) {}
        status.textContent = 'All moved. Taking you to the new ' + app.name + '…';
        setTimeout(() => location.replace(target), 1200);
      }
      if (e.data.type === 'error') status.textContent = 'Something went wrong: ' + e.data.message + ' Nothing here was changed; you can try again.';
    };
    window.addEventListener('message', onMsg);
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('#lf-name').textContent = app.name;
    $('#lf-what').textContent = app.what;
    $('#lf-new').textContent = 'learningfolk.com' + app.path;
    start();
  });
})();
