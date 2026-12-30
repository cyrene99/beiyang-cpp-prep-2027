const standard =
  "let bytes=0\nfunction guard(d){if((bytes+=d.length)>16000)throw Error(\"\u8f93\u51fa\u8fc7\u957f\")}\nself.onmessage=async({data:[source,cases,judge,assets,std]})=>{\ntry{\nself.fetch=async u=>{\n const key=new URL(u.url||u).pathname.slice(1)\n if(!assets[key])throw Error('\u7f3a\u5c11\u79bb\u7ebf\u8d44\u6e90 '+key)\n const r=new Response(Uint8Array.from(atob(assets[key]),x=>x.charCodeAt(0)))\n Object.defineProperty(r,'url',{value:String(u.url||u)})\n return r\n}\nconst cc=await self.clangWasm.createCompiler('cpp',{baseUrl:'https://offline.invalid/'})\nfor(let [input,expected] of cases){\nbytes=0\npostMessage({phase:'compile'})\nlet r=await cc.run(source,input+'\\n',{compileArgs:['-std='+std,'-pedantic-errors']})\nif(r.errors?.length)return postMessage(['\u7f16\u8bd1\u5931\u8d25 '+r.errors.join('\\n').slice(0,1800),false])\nif(r.exitCode!==0)return postMessage(['\u8fd0\u884c\u5f02\u5e38 '+r.exitCode+' '+r.stderr,false])\nif(!judge)return postMessage([r.stdout||'\u65e0\u8f93\u51fa'])\nif(r.stdout.trim()!==expected)return postMessage(['\u672a\u901a\u8fc7 \u00b7 \u8f93\u5165 '+input.slice(0,140)+'\\n\u9884\u671f '+expected.slice(0,120)+'\uff0c\u5b9e\u9645 '+r.stdout.slice(0,120),false])\n}\npostMessage(['\u901a\u8fc7\u5168\u90e8 '+cases.length+' \u7ec4\u6d4b\u8bd5',true])\n}catch(e){postMessage(['\u8fd0\u884c\u5f02\u5e38 '+String(e).slice(0,450),false])}}\n"
let generation = 0
async function run(judge) {
  worker?.terminate()
  worker = null
  clearTimeout(timer)
  let requestId = ++generation,
    src = code.value,
    custom = stdin.value
  {
    result.textContent = '加载编译器…'
    try {
      await prepareCompiler(s.mode)
    } catch {
      if (typeof loading !== 'undefined') loading = null
      if (requestId === generation) result.textContent = '资源下载失败，请检查网络和登录状态，刷新后重试。'
      return
    }
    if (requestId !== generation) return
  }
  let mode = s.mode || 'c++17',
    full = mode !== 'lite'
  worker?.terminate()
  clearTimeout(timer)
  if (src.length > 30000 || custom.length > 1000000) {
    result.textContent = '代码或输入超长'
    return
  }
  let cases = judge
    ? Q[activeId()]
        .slice(4)
        .filter((t) => full || t.length < 1500)
        .map((x) => x.split('|'))
    : [[custom]]
  let url = URL.createObjectURL(
    new Blob(full ? [llvm + '\n' + standard] : [engine], { type: 'text/javascript' }),
  )
  let w = (worker = new Worker(url))
  URL.revokeObjectURL(url)
  result.textContent = full ? '正在载入 Clang…' : '正在运行…'
  function end(msg, ok = false) {
    if (worker !== w) return
    w.terminate()
    worker = null
    clearTimeout(timer)
    if (s.exam && Date.now() >= s.exam.end) return finish()
    result.textContent =
      (code.value !== src ? '代码已修改，以下为修改前的结果。\n' : '') +
      msg +
      (!s.exam && diagnose(msg) ? '\n' + diagnose(msg) : '')
    if (judge) {
      s.log.unshift({ mode, i: id, ok, msg, code: src, time: new Date().toLocaleString(), exam: !!s.exam })
      if (ok && s.exam) s.exam.pass[id] = true
      save()
    }
  }
  timer = setTimeout(() => end('已超时，请检查循环条件。'), full ? 45000 : 6000)
  w.onerror = (x) => end('引擎错误 ' + x.message)
  w.onmessage = ({ data }) => {
    if (w !== worker) return
    if (data.phase) {
      clearTimeout(timer)
      let r = data.phase === 'run'
      result.textContent = r ? '运行中…' : '编译中…'
      timer = setTimeout(() => end(r ? '运行超时' : '编译超时'), r ? 3000 : 30000)
    } else end(...data)
  }
  w.postMessage([src, cases, judge, full ? files : null, mode])
}
function diagnose(m) {
  if (/undeclared/.test(m)) return '名称错误 · 对照第一次声明，检查大小写、作用域和 std::。'
  if (/expected|编译失败|语法/.test(m)) return '编译问题 · 先看第一处 error 和上一行的分号、引号及括号。'
  if (/超时/.test(m))
    return '时间问题 · 检查循环是否每轮前进；双重遍历能改成一次扫描吗？编译超时可关闭其他标签后重试。'
  if (/运行异常|输出过长/.test(m)) return '运行问题 · 检查除零、空容器、数组下标、循环输出与内存。'
  if (/未通过/.test(m) && id >= 11) return '先用这组输入手算，检查中间变量。' + Q[id][2]
  if (/未通过/.test(m))
    return (
      '结果不符 · ' +
      [
        '排序后重复值保留了吗？',
        '逐项检查三个条件是否同时成立。',
        '末段有结算吗？单次有没有写 1？',
        '全负时有没有错误地选择空段？',
        '弹出后栈可能为空，空串标记对吗？',
        '有没有只打印一个数？',
        '相等时差为零吗？',
        '计数器初始化了吗？',
        '第一个字符计入了吗？',
        '全正时有没有选择空段？',
        '别把字符当长度。',
      ][id]
    )
  return ''
}
