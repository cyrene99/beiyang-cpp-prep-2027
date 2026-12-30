const app = document.querySelector('#app'),
  nav = document.querySelector('#nav')
const N = ['学习台', '课程', '题库', '错题本', '模拟考试', '档案']
const btn = (t, a, on = false) => `<button class="${on ? 'on' : ''}" onclick="${esc(a)}">${esc(t)}</button>`
let page = 0,
  id = 5,
  h = 0,
  worker,
  timer
const last = (i) => s.log.find((x) => x.i === i)
const count = () => Q.filter((q, i) => last(i)?.ok).length
const pending = () => Q.map((_, i) => i).filter((i) => last(i) && !last(i).ok)
function go(p, i = id) {
  generation++
  worker?.terminate()
  worker = null
  clearTimeout(timer)
  editor = null
  page = p
  id = i
  h = 0
  if (s.exam) {
    s.exam.current = i
    save()
  }
  draw()
  scrollTo(0, 0)
}
function openLesson(i) {
  s.l = i
  save()
  go(1)
  if (innerWidth <= 800) document.getElementById('unit').scrollIntoView()
}
function list(ids) {
  return ids
    .map(
      (i) => `<button class="row" onclick="go(6,${i})">
  <span>${String(i + 1).padStart(3, '0')}</span><b>${esc(Q[i][0])}</b><small>${level(i)}</small>
  <em class="${last(i)?.ok ? 'pass' : ''}">${last(i) ? (last(i).ok ? '✓ 已通过' : '待订正') : '未练习'}</em></button>`,
    )
    .join('')
}
function home() {
  const read = Object.values(s.done).filter(Boolean).length
  const next = s.done[s.l] ? L.findIndex((_, i) => !s.done[i]) : s.l
  const n = next < 0 ? s.l : next
  const tasks = [...new Set([...pending(), ...linked(n), ...Q.map((_, i) => i)])]
    .filter((i) => !last(i)?.ok)
    .slice(0, s.pace === '常规' ? 5 : 3)
  return `<section class="banner">
 <div><small>C++　 /　 第 ${n + 1} 节　 ·　 共 ${L.length} 节</small>
 <h1>${L[n][0]}</h1><p>${esc(L[n][1])}</p>
 ${btn(read ? '继续学习 →' : '开始学习 →', 'openLesson(' + n + ')', true)}${btn('浏览题库', 'go(2)')}</div>
 <div class="demo"><div><i></i><i></i><i></i>　main.cpp</div>
 <pre>${esc(units[n][2].replaceAll('\\n', '\n'))}</pre>
 <small>${esc(units[n][3])}</small></div></section>
 <div class="grid dashboard"><article><h2>推荐练习</h2><p>${s.pace}节奏 · 优先订正，再练本节新题</p>
 ${tasks.length ? list(tasks) : '全部通过，去挑战一次模拟考试吧。'}<div class="links">${btn('查看课程', 'go(1)')}${btn('模拟考试 →', 'go(4)')}</div></article>
 <article><h2>学习进度</h2><label>已读课程 <b>${read} / ${L.length}</b><progress max="${L.length}" value="${read}"></progress></label>
 <label>最近提交通过 <b>${count()} / ${Q.length}</b><progress max="${Q.length}" value="${count()}"></progress></label>
 ${btn('待订正　' + pending().length + ' 题 →', 'go(3)')}</article></div>`
}
function course() {
  const n = s.l,
    [title, text, task] = L[n],
    [sub, detail, demo, ask, answer] = units[n]
  const [py, cpp, note] = comparisons[n]
  return `<div class="grid courses"><article><h2>18 节参考路线</h2>${L.map(([name], i) => btn((s.done[i] ? '✓ ' : '') + (i + 1) + ' · ' + name, 'openLesson(' + i + ')', i === n)).join('')}</article>
 <article id="unit"><small>第 ${n + 1} 节　 /　 ${sub}</small><h2>${title}</h2>
 <p>${esc(text)}</p><p>${esc(detail)}</p>
 <div class="samples"><div>Python<pre>${esc(py)}</pre></div><div>C++<pre>${esc(cpp)}</pre></div></div>
 <p>${esc(note)}</p><h3>试着推演</h3><pre>${esc(demo.replaceAll('\\n', '\n'))}</pre>
 ${esc(ask)}<details><summary>展开自查</summary>${esc(answer)}</details>
 <p>${esc(task)}</p>${btn(s.done[n] ? '已读 ✓ 撤销' : '标为已读', 's.done[s.l]=!s.done[s.l];save();draw()', true)}
 ${n + 1 < L.length ? btn('下一节 →', 'openLesson(' + (n + 1) + ')') : ''}
 <h3>本节练习</h3>${list(linked(n))}</article></div>`
}
const filter = { term: '', difficulty: '', status: '', unit: '' }
function bank() {
  const select = (k, label, values) =>
    `<select aria-label="${label}" onchange="filter.${k}=this.value;filterBank()"><option value="">${label}</option>${values.map((v) => `<option ${filter[k] === v ? 'selected' : ''}>${v}</option>`).join('')}</select>`
  return `<article><h2>题库　<small>${Q.length} 道练习</small></h2>
 <div class="filters"><input type=search placeholder="搜索题名或知识点" aria-label="搜索题目" value="${esc(filter.term)}" oninput="filter.term=this.value;filterBank()">
 ${select(
   'unit',
   '全部课程',
   L.map((l) => l[0]),
 )}${select('difficulty', '全部难度', ['入门', '基础', '进阶', '挑战'])}${select('status', '全部状态', ['未练习', '待订正', '已通过'])}
 ${btn('重置', "for(let k in filter)filter[k]='';draw()")}</div><div id="results"></div></article>`
}
function filterBank() {
  const ids = Q.map((_, i) => i).filter(
    (i) =>
      (!filter.term || (Q[i][0] + topic(i)).includes(filter.term.trim())) &&
      (!filter.difficulty || filter.difficulty === level(i)) &&
      (!filter.unit || linked(L.findIndex((l) => l[0] === filter.unit)).includes(i)) &&
      (!filter.status || filter.status === (last(i) ? (last(i).ok ? '已通过' : '待订正') : '未练习')),
  )
  document.querySelector('#results').innerHTML = `<p>共 ${ids.length} 道题</p>` + list(ids)
}
function draw() {
  const e = s.exam
  nav.innerHTML = e
    ? '<b id=clock></b>' +
      btn(e.left ? '继续考试' : '暂停', 'pause()') +
      btn('交卷', "if(confirm('确定交卷？仅计已提交并通过的题。'))finish()")
    : N.map((x, i) => btn(x, 'go(' + i + ')', i === page)).join('')
  if (e?.left) {
    app.innerHTML =
      '<section>已暂停 · 剩余 ' + Math.ceil(e.left / 1000) + ' 秒。暂停会取消正在进行的判题。</section>'
    return
  }
  if (page === 0) app.innerHTML = home()
  if (page === 1) app.innerHTML = course()
  if (page === 2) {
    app.innerHTML = bank()
    filterBank()
  }
  if (page === 3)
    app.innerHTML =
      '<h2>错题本</h2><aside>最新提交通过后自动移出，笔记保留在题目中。</aside>' +
      (pending()
        .map(
          (i) =>
            '<article>' +
            list([i]) +
            '<pre>' +
            esc(last(i).msg) +
            '</pre><p>' +
            esc(s.notes[i] || '') +
            '</p></article>',
        )
        .join('') || '暂时没有待订正的题。')

  if (page === 4)
    app.innerHTML =
      '<section><small>模拟考试 · 120 分钟</small><h1>五题独立作答</h1><p>使用五道原创编程题，自定每题 20 分。限本地测试点，提交通过即得分。独立草稿，关闭提示，可主动暂停，未暂停时计时包含离开时间。到期自动结算，关闭后下次打开结算。请只开一个标签页。</p>' +
      btn('开始计时', 's.exam={end:Date.now()+7200000,draft:{},pass:{}};save();go(6,0)', true) +
      '</section>' +
      s.tests
        .map(
          (x) =>
            '<article>' +
            esc(x.time) +
            '　<b>' +
            esc(x.score) +
            ' / 100</b>　通过 ' +
            esc(x.names || '无') +
            '</article>',
        )
        .join('')
  if (page === 5)
    app.innerHTML =
      (s.draft.code || s.notes['']
        ? '<details><summary>旧版未归类草稿和笔记</summary><pre>' +
          esc((s.draft.code || '') + '\n' + (s.notes[''] || '')) +
          '</pre></details>'
        : '') +
      btn('导出进度', 'exportData()') +
      '<label>恢复备份 <input type=file accept=.json onchange="restore(this.files[0])"></label>' +
      '<article><h2>我的学习记录</h2>Python 入门 · C++ 起步　' +
      btn('轻量', "s.pace='轻量';save();draw()", s.pace === '轻量') +
      btn('常规', "s.pace='常规';save();draw()", s.pace === '常规') +
      '<p>本项目为独立练习工具。记录仅保存在当前浏览器，请定期备份。</p>练习提交 ' +
      s.log.length +
      ' 次 · 模考 ' +
      s.tests.length +
      ' 次</article><h2>最近 50 次提交</h2>' +
      s.log
        .slice(0, 50)
        .map(
          (x) =>
            '<details><summary>' +
            esc(x.time) +
            ' ' +
            Q[x.i][0] +
            ' ' +
            (x.ok ? '通过' : '未通过') +
            (x.exam ? ' · 模考' : '') +
            '</summary><pre>' +
            esc((x.mode || 'JSCPP') + ' ' + x.msg + '\n' + x.code) +
            '</pre></details>',
        )
        .join('')
  if (page === 6) {
    app.innerHTML = exercise(e)
    setupEditor()
    tick()
  }
}
if (s.exam) go(6, s.exam.current || 0)
else draw()
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => console.info('未启用离线缓存，仍可在线使用。'))
}
