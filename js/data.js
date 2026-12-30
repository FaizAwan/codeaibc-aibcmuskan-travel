/* data.js — the ONLY file that touches localStorage.
   Later this can be replaced with an API layer (fetch) and no screen will change. */
const Store = (() => {
  const KEY = "tas_db_v1";

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch (e) { return {}; }
  }
  function write(db) { localStorage.setItem(KEY, JSON.stringify(db)); }

  function list(mod) {
    const db = read();
    return (db[mod] || []).slice();
  }
  function get(mod, id) {
    return list(mod).find(r => String(r.id) === String(id)) || null;
  }
  function create(mod, data, user) {
    const db = read();
    const rec = Object.assign(
      { id: "r" + Date.now() + Math.floor(Math.random() * 999), createdAt: new Date().toISOString() },
      data
    );
    (db[mod] = db[mod] || []).unshift(rec);
    write(db);
    log("create", mod, rec, user);
    return rec;
  }
  function update(mod, id, data, user) {
    const db = read();
    const arr = db[mod] || [];
    const i = arr.findIndex(r => String(r.id) === String(id));
    if (i === -1) return null;
    arr[i] = Object.assign({}, arr[i], data, { updatedAt: new Date().toISOString() });
    db[mod] = arr;
    write(db);
    log("update", mod, arr[i], user);
    return arr[i];
  }
  /* Hard delete: only for normal modules. Finance modules must use cancel(). */
  function remove(mod, id, user) {
    const db = read();
    const arr = db[mod] || [];
    const rec = arr.find(r => String(r.id) === String(id));
    db[mod] = arr.filter(r => String(r.id) !== String(id));
    write(db);
    if (rec) log("delete", mod, rec, user);
    return rec;
  }
  /* Cancel / reverse: the record stays, marked cancelled with a reason. */
  function cancel(mod, id, reason, user) {
    return update(mod, id, {
      status: "cancelled",
      cancelReason: reason,
      cancelledAt: new Date().toISOString()
    }, user);
  }

  /* ---- Audit log (automatic, read-only) ---- */
  function log(action, mod, rec, user) {
    const db = read();
    (db.auditlog = db.auditlog || []).unshift({
      id: "a" + Date.now() + Math.floor(Math.random() * 999),
      createdAt: new Date().toISOString(),
      action: action,
      module: mod,
      detail: rec ? describe(rec) : "",
      user: user ? (user.name + " (" + user.role + ")") : "system"
    });
    write(db);
  }
  function describe(rec) {
    return rec.name || rec.title || rec.number || rec.category || rec.id;
  }

  /* ---- Business rule: booking balance = price - payments ---- */
  function bookingBalance(bookingId) {
    const b = get("bookings", bookingId);
    if (!b) return 0;
    const paid = list("receipts")
      .filter(r => String(r.booking) === String(bookingId) && r.status !== "cancelled")
      .reduce((s, r) => s + (Number(r.amount) || 0), 0);
    return (Number(b.price) || 0) - paid;
  }

  /* ---- Import / export / reset ---- */
  function exportAll() { return JSON.stringify(read(), null, 2); }
  function importAll(json) {
    const data = JSON.parse(json); // throws on bad JSON, caller catches
    if (typeof data !== "object" || data === null || Array.isArray(data)) {
      throw new Error("File does not contain Safar Desk data.");
    }
    write(data);
  }
  function resetDemo() { localStorage.removeItem(KEY); if (window.Seed) Seed.run(); }
  function count(mod) { return list(mod).length; }

  return { list, get, create, update, remove, cancel, bookingBalance,
           exportAll, importAll, resetDemo, count };
})();