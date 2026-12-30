function start(i) {
  return (
    '#include <iostream>\nusing namespace std;\n\nint main() {\n    ' +
    (i === 5 ? 'int a, b;\n    cin >> a >> b;\n    cout << a;' : '// 在这里读入、计算并输出') +
    '\n    return 0;\n}'
  )
}
function finish() {
  let names = Object.keys(s.exam.pass)
  s.tests.unshift({
    time: new Date().toLocaleString(),
    score: names.length * 20,
    names: names.map((i) => Q[i][0]).join('、'),
  })
  delete s.exam
  save()
  go(4)
}
function tick() {
  if (!s.exam || s.exam.left) return
  let sec = Math.ceil((s.exam.end - Date.now()) / 1000)
  if (sec <= 0) return finish()
  clock.textContent = Math.floor(sec / 60) + ' 分 ' + (sec % 60) + ' 秒'
}
setInterval(tick, 1000)
function tutor() {
  let t = document.querySelector('#request')
  copyRequest.hidden = false
  copyRequest.textContent = '复制请求'
  t.hidden = false
  t.value = [
    '我从 Python 入门转学 C++，准备编程练习。请先问我一个引导问题，给一个小提示，等我回答再继续。不要给完整代码或直接答案。',
    Q[activeId()][0],
    Q[activeId()][1],
    s.mode || 'c++17',
    '当前代码（最多 3500 字符）',
    code.value.slice(0, 3500),
    '输入或样例 ' + stdin.value.slice(0, 180),
    '最近结果（可能来自修改前）',
    result.textContent.slice(0, 850),
  ].join('\n')
  t.select()
}
function exportData() {
  let a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob(
      [
        JSON.stringify({
          ...s,
          exam: undefined,
          draft: { ...s.draft },
          examDraft: s.exam?.draft,
          edition: 'public-v2',
        }),
      ],
      { type: 'application/json' },
    ),
  )
  a.download = 'Beiyang-progress.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
async function restore(f) {
  if (!f) return
  try {
    let x = JSON.parse(await f.text())
    if (!['public-v1', 'public-v2'].includes(x.edition) || !validState(x, true)) throw Error()
    if (confirm('恢复将替换当前进度。已导出当前记录并确认使用自己的备份吗？')) {
      localStorage.setItem(key, JSON.stringify(x))
      location.reload()
    }
  } catch {
    alert('未能恢复。请选择本公开版导出的有效备份，检查浏览器空间。')
  }
}
function pause() {
  let e = s.exam
  if (e.left) {
    e.end = Date.now() + e.left
    delete e.left
  } else {
    if (e.end <= Date.now()) return finish()
    e.left = e.end - Date.now()
  }
  save()
  go(6, activeId())
}
function activeId() {
  return id
}
function switchCompiler(mode) {
  generation++
  worker?.terminate()
  worker = null
  clearTimeout(timer)
  s.mode = mode
  save()
  document.getElementById('result').textContent = '环境已切换，重新运行查看结果。'
}
function controls() {
  return (
    '<label>环境 <select onchange="switchCompiler(this.value)">' +
    ['c++17', 'c++20', 'lite']
      .map(
        (m, i) =>
          '<option value="' +
          m +
          '" ' +
          ((s.mode || 'c++17') === m ? 'selected' : '') +
          '>' +
          ['Clang · C++17', 'Clang · C++20', 'JSCPP · 子集'][i] +
          '</option>',
      )
      .join('') +
    '</select></label>'
  )
}
function coach() {
  return (
    '<details><summary>请 ChatGPT 辅导</summary><p>在本机整理题目与代码。检查内容后复制到对话中，不会自动发送。</p>' +
    btn('生成辅导请求', 'tutor()') +
    '<textarea aria-label="辅导请求" id=request hidden rows=8></textarea><button hidden id=copyRequest onclick="copyPrompt()">复制请求</button></details>'
  )
}
async function copyPrompt() {
  const t = document.querySelector('#request')
  try {
    await navigator.clipboard.writeText(t.value)
    copyRequest.textContent = '已复制'
  } catch {
    t.select()
    copyRequest.textContent = '已选中，按 Ctrl+C 复制'
  }
}
const scripts = new Map()
function loadScript(src) {
  if (!scripts.has(src))
    scripts.set(
      src,
      new Promise((resolve, reject) => {
        let el = document.createElement('script')
        el.onload = resolve
        el.onerror = () => {
          scripts.delete(src)
          el.remove()
          reject(Error(src))
        }
        el.src = src
        document.head.append(el)
      }),
    )
  return scripts.get(src)
}
async function prepareCompiler(mode) {
  if (mode === 'lite') return loadScript('jscpp.js')
  await loadScript('compiler.js')
  await (loading ??= loadTools())
}
let editor
async function setupEditor() {
  const field = document.getElementById('code')
  const base = 'vendor/codemirror/'
  try {
    await loadScript(base + 'codemirror.js')
    await Promise.all(['clike', 'closebrackets', 'matchbrackets'].map((k) => loadScript(base + k + '.js')))
    if (!field.isConnected) return
    const cm = (editor = CodeMirror.fromTextArea(field, {
      mode: 'text/x-c++src',
      theme: 'beiyang',
      lineNumbers: true,
      indentUnit: 4,
      tabSize: 4,
      matchBrackets: true,
      autoCloseBrackets: true,
      viewportMargin: 10,
      lineWrapping: true,
      screenReaderLabel: 'C++ 代码编辑器',
      extraKeys: {
        'Ctrl-Enter': () => run(false),
        'Cmd-Enter': () => run(false),
        Tab: (c) => (c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection('    ')),
        Esc: (c) => document.getElementById('stdin').focus(),
      },
    }))
    cm.on('change', () => {
      cm.save()
      field.dispatchEvent(new Event('input'))
    })
    cm.refresh()
  } catch {
    field.hidden = false
  }
}
function mobileView(write) {
  document.querySelector('.workspace').classList.toggle('writing', write)
  document
    .querySelectorAll('.switcher button')
    .forEach((b, i) => b.classList.toggle('on', i === Number(write)))
  if (write) editor?.refresh()
  window.scrollTo(0, 0)
}
function nextHint(button) {
  document.getElementById('hint').textContent = Q[id][++h === 1 ? 2 : 3]
  button.textContent = h === 1 ? '再提示一步' : '提示已展开'
  button.disabled = h >= 2
}
function exercise(e) {
  const [a, b, , , sample] = Q[id],
    [input, out] = sample.split('|')
  return (
    (e
      ? Q.slice(0, 5)
          .map((q, i) => btn((e.pass[i] ? '✓ ' : '') + q[0], 'go(6,' + i + ')', i === id))
          .join('')
      : '') +
    `<div class="switcher">${btn('题目', 'mobileView(false)', true)}${btn('写代码', 'mobileView(true)')}</div>
 <div class="grid workspace">
 <article class="statement"><small>${String(id + 1).padStart(3, '0')}　/　${level(id)}　·　${topic(id)}</small>
 <h2>${esc(a)}</h2><p>${esc(b)}</p><div class="samples"><div>样例输入<pre>${esc(input)}</pre></div><div>样例输出<pre>${esc(out)}</pre></div></div>
 ${
   e
     ? ''
     : `<button onclick="nextHint(this)">逐步提示</button><p id=hint></p>
 <details><summary>查看题解</summary>${explain(id)}</details>
 ${coach()}<label>复盘笔记<textarea placeholder="记下一个容易出错的输入…" oninput="s.notes[activeId()]=this.value;save()">${esc(s.notes[id] || '')}</textarea></label>`
 }
 <button class="jump on" onclick="mobileView(true)">开始写代码 →</button></article>
 <article class="ide"><div class="bar"><b>main.cpp</b>${controls()}</div>
 <textarea aria-label="源代码" spellcheck=false rows=12 id=code oninput="(s.exam||s).draft[activeId()]=this.value;save()">${esc((e || s).draft[id] ?? start(id))}</textarea>
 <label>自定义输入<textarea id=stdin rows=2>${esc(input)}</textarea></label>
 <div class="actions">${btn('运行', 'run(false)')}${btn('提交判题', 'run(true)', true)}<small>Ctrl + Enter 运行</small></div>
 <pre id=result aria-live=polite>运行查看输出，提交才会记录。</pre>
 <aside>Clang 首次使用下载约 28 MiB。JSCPP 仅支持部分语法并跳过大数据。仅运行自己信任的代码。</aside></article></div>`
  )
}
