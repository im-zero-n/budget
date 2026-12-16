// Browser persistence is synchronous. Only verified local writes may commit a restore.
function createBrowserStorage(host, isolated) {
  const cache = new Map();
  const volatile = new Set();
  const prefix = '__BUDGET_WIN_STORE__:';
  function durableRead(key) {
    if (isolated()) return null;
    return host.localStorage.getItem(key);
  }
  function read(key) {
    if (isolated()) return null;
    if (volatile.has(key)) return cache.get(key);
    try {
      const value = durableRead(key);
      if (value != null) return value;
    } catch {}
    try {
      if (host.name.startsWith(prefix)) {
        const data = JSON.parse(host.name.slice(prefix.length));
        if (data && Object.hasOwn(data, key)) return String(data[key]);
      }
    } catch {}
    return cache.get(key) ?? null;
  }
  function mirror(entries) {
    try {
      const data = host.name.startsWith(prefix) ? JSON.parse(host.name.slice(prefix.length)) : {};
      for (const [key, value] of entries) {
        if (value === null) delete data[key];
        else data[key] = value;
      }
      const text = prefix + JSON.stringify(data);
      if (text.length < 1500000) {
        host.name = text;
        return host.name === text;
      }
    } catch {}
    return false;
  }
  function write(key, input, strict = false) {
    if (isolated()) return strict ? false : 'memory';
    const value = String(input);
    let durable = false;
    try {
      host.localStorage.setItem(key, value);
      durable = durableRead(key) === value;
    } catch {}
    if (strict && !durable) return false;
    cache.set(key, value);
    if (durable) volatile.delete(key);
    else volatile.add(key);
    const temporary = mirror([[key, value]]);
    return durable ? 'durable' : temporary ? 'temporary' : 'memory';
  }
  function disconnected(configKey, urlKey, value) {
    if (isolated()) return;
    cache.set(configKey, value);
    cache.set(urlKey, '');
    volatile.delete(configKey);
    volatile.delete(urlKey);
    mirror([[configKey, value], [urlKey, null]]);
  }
  return {read, write, durableRead, disconnected, isVolatile: key => volatile.has(key)};
}

// Keep device-only navigation separate from changes that should reach a remote store.
function createLedgerWriter({storage, key, isolated, report, sync}) {
  return function persistLedger(state, options = {}) {
    if (isolated()) return;
    const result = storage.write(key, JSON.stringify(state));
    report(result);
    if (!options.localOnly) sync(options);
    return result;
  };
}
