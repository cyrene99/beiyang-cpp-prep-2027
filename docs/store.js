const key = 'beiyang.public.v1'
const emptyState = () => ({ l: 0, done: {}, draft: {}, log: [], notes: {}, tests: [], pace: '轻量' })
const esc = (x) =>
  String(x)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const validIndex = (i) => Number.isInteger(i) && i >= 0 && i < Q.length
function validState(x, backup = false) {
  const record = (o) => o && typeof o === 'object' && !Array.isArray(o)
  const fields = (o, n, type) =>
    record(o) &&
    Object.entries(o).every(
      ([k, v]) => (k === '' || k === 'code' || (/^\d+$/.test(k) && Number(k) < n)) && typeof v === type,
    )
  return (
    record(x) &&
    Number.isInteger(x.l) &&
    !!L[x.l] &&
    ['轻量', '常规'].includes(x.pace) &&
    (!x.mode || ['c++17', 'c++20', 'lite'].includes(x.mode)) &&
    fields(x.done, L.length, 'boolean') &&
    fields(x.notes, Q.length, 'string') &&
    fields(x.draft, Q.length, 'string') &&
    Array.isArray(x.log) &&
    x.log.every(
      (r) => record(r) && validIndex(r.i) && typeof r.time === 'string' && typeof r.ok === 'boolean',
    ) &&
    Array.isArray(x.tests) &&
    x.tests.every((t) => record(t) && typeof t.time === 'string' && Number.isInteger(t.score)) &&
    (!x.exam ||
      (!backup &&
        Number.isFinite(x.exam.end) &&
        (!x.exam.left || Number.isFinite(x.exam.left)) &&
        fields(x.exam.pass, 5, 'boolean') &&
        fields(x.exam.draft, 5, 'string') &&
        (x.exam.current === undefined || (validIndex(x.exam.current) && x.exam.current < 5))))
  )
}
let blocked = false,
  raw = null,
  s = emptyState()
function warn(message) {
  blocked = true
  const area = document.getElementById('warning')
  area.hidden = false
  area.innerHTML =
    esc(message) +
    '　<button onclick="exportData()">下载本页副本</button> <button onclick="location.reload()">重新加载已保存进度</button>'
}
try {
  raw = localStorage.getItem(key)
  if (raw !== null) {
    const state = JSON.parse(raw)
    if (!validState(state)) throw Error()
    s = state
  }
} catch {
  warn('无法读取进度，已暂停保存，原记录未覆盖。请检查浏览器存储权限或在档案恢复备份。')
}

// Compare each field to the last common version. Incompatible edits stay in memory for export.
function reconcile(base, local, remote) {
  const merged = { ...remote }
  function choose(a, b, c) {
    if (same(a, b)) return c
    if (same(a, c) || same(b, c)) return b
    throw Error('两个标签页修改了同一项。请先下载本页副本，再重新加载。')
  }
  if (!same(base.exam, remote.exam) || local.exam || base.exam)
    throw Error('另一标签页更新了记录。模考请仅保留一个页面，先备份再重新加载。')
  for (const k of ['l', 'pace', 'mode']) merged[k] = choose(base[k], local[k], remote[k])
  for (const k of ['draft', 'notes', 'done']) {
    merged[k] = { ...remote[k] }
    for (const i of Object.keys(local[k])) merged[k][i] = choose(base[k][i], local[k][i], remote[k][i])
  }
  for (const k of ['log', 'tests']) {
    const added = local[k].length - base[k].length
    if (
      added < 0 ||
      !same(local[k].slice(added), base[k]) ||
      !same(remote[k].slice(remote[k].length - base[k].length), base[k])
    )
      throw Error('备份发生变化，请先下载本页副本。')
    merged[k] = local[k].slice(0, added).concat(remote[k])
  }
  return merged
}
function save() {
  if (blocked) return
  try {
    const disk = localStorage.getItem(key)
    if (disk !== raw) {
      if (disk === null) throw Error('另一页已清除进度。请先下载本页副本，再重新加载。')
      const remote = JSON.parse(disk)
      if (!validState(remote)) throw Error('已有进度无法读取，已暂停保存。')
      const merged = reconcile(raw === null ? emptyState() : JSON.parse(raw), s, remote)
      // A visible editor must never overwrite a changed draft on its next keystroke.
      if (page === 6 && ['draft', 'notes'].some((k) => merged[k][id] !== s[k][id]))
        throw Error('另一页更新了本题，已暂停保存。请先下载本页副本，再重新加载。')
      s = merged
    }
    const value = JSON.stringify(s)
    localStorage.setItem(key, value)
    raw = value
  } catch (e) {
    warn(e instanceof DOMException ? '保存失败，请检查可用空间和浏览器权限。' : e.message)
  }
}
window.addEventListener('storage', (event) => {
  if ((event.key !== key && event.key !== null) || blocked || event.newValue === raw) return
  if (s.exam) {
    warn('另一页修改了进度，模考已暂停写入。请备份本页并重新加载。')
    return
  }
  if (page !== 6 && event.newValue) {
    try {
      const updated = JSON.parse(event.newValue)
      if (validState(updated) && !updated.exam) {
        s = updated
        raw = event.newValue
        draw()
      }
    } catch {}
  }
})
