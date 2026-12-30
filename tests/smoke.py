"""Local browser regression suite. Run with Playwright and Chrome installed."""
import sys
from playwright.sync_api import sync_playwright, expect

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8174/'
errors=[]
def load(context):
    p=context.new_page()
    p.on("pageerror",lambda err:errors.append(str(err)))
    p.set_default_timeout(6000)
    p.goto(url,wait_until="networkidle")
    return p

def click(page,text):
    page.get_by_role('button',name=text,exact=True).click()

def open_problem(page):
    page.get_by_text("两数相加",exact=True).first.click()
    page.wait_for_selector(".CodeMirror",state="attached")

def edit(page,value):
    page.evaluate("text=>editor.setValue(text)",value)

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    ctx=browser.new_context()
    p=load(ctx)
    t=load(ctx)
    assert not any('compiler.js' in r for r in p.evaluate("performance.getEntries().map(r=>r.name)"))
    open_problem(p)
    edit(p,'// draft1')
    click(t,'档案')
    click(t,'常规')
    edit(p,'// draft2')
    assert t.evaluate("JSON.parse(localStorage[key]).draft[5]")=='// draft2'
    assert p.evaluate("JSON.parse(localStorage[key]).pace")=='常规'
    click(t,'学习台')
    open_problem(t)
    edit(t,'// newer')
    edit(p,'// conflict')
    expect(p.locator('#warning')).to_be_visible()
    assert t.evaluate("JSON.parse(localStorage[key]).draft[5]")=='// newer'
    print('merged preferences, draft conflict preserved',flush=True)
    p.close()
    p=t
    edit(p,p.evaluate("solution(5)"))
    click(p,'运行')
    expect(p.locator('#result')).to_have_text('7',timeout=60000)
    click(p,'提交判题')
    expect(p.locator('#result')).to_contain_text('通过全部',timeout=60000)
    p.wait_for_function("navigator.serviceWorker.controller !== null")
    ctx.set_offline(True)
    p.reload(wait_until='networkidle')
    click(p,'题库')
    open_problem(p)
    p.locator('select').select_option('c++20')
    p.wait_for_selector('.CodeMirror')
    click(p,'运行')
    expect(p.locator('#result')).to_have_text('7',timeout=60000)
    ctx.set_offline(False)
    print('offline C++20 OK',flush=True)
    click(p,'学习台')
    expect(p.locator('body')).to_contain_text('1 / '+str(p.evaluate('Q.length')))
    click(p,'题库')
    p.get_by_label('搜索题目').fill('计偶')
    expect(p.locator('.row')).to_have_count(1)
    click(p,'重置')
    expect(p.locator('.row')).to_have_count(p.evaluate("Q.length"))
    click(p,'课程')
    click(p,'标为已读')
    click(p,'下一节 →')
    expect(p.locator('#unit h2')).to_have_text('整数与余数')
    click(p,'模拟考试')
    click(p,'开始计时')
    assert not p.get_by_text('查看题解').count()
    click(p,'暂停')
    p.reload(wait_until='networkidle')
    click(p,'继续考试')
    p.once("dialog",lambda dialog:dialog.accept())
    click(p,'交卷')
    expect(p.locator('body')).to_contain_text('0 / 100')
    print('Clang, progress, bank, lessons, exam OK',flush=True)
    mobile=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    t=load(mobile)
    open_problem(t)
    click(t,'写代码')
    expect(t.locator('.CodeMirror')).to_be_visible()
    assert t.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert t.get_by_role("button",name="提交判题").bounding_box()['y']<844
    t.locator('select').select_option('lite')
    expect(t.locator('.ide')).to_be_visible()
    t.wait_for_selector('.CodeMirror')
    click(t,'提交判题')
    expect(t.locator('#result')).to_contain_text('未通过',timeout=20000)
    edit(t,t.evaluate('start(5).replace("cout << a;", "cout << a + b;")'))
    click(t,'提交判题')
    expect(t.locator('#result')).to_contain_text('通过全部',timeout=20000)
    print('JSCPP failure and correction OK',flush=True)
    click(t,'题目')
    expect(t.locator('.statement')).to_be_visible()
    old=browser.new_context()
    backup=load(old)
    click(backup,'档案')
    import json
    state={'edition':'public-v1','l':1,'done':{'0':True},'notes':{'5':'tip'},'draft':{'5':'// before'},'log':[], 'tests':[], 'pace':'常规'}
    backup.on('dialog',lambda dialog:dialog.accept())
    with backup.expect_event('load'):
        backup.locator('input[type=file]').set_input_files({'name':'progress.json','mimeType':'application/json','buffer':json.dumps(state).encode()})
    assert backup.evaluate('s.draft[5]')=='// before'
    click(backup,'档案')
    with backup.expect_download() as event:
        click(backup,'导出进度')
    data=json.loads(event.value.path().read_text(encoding='utf-8'))
    assert data['edition']=='public-v2' and data['notes']==state['notes'] and data['draft']==state['draft']
    print('v1 import, v2 export OK',flush=True)
    assert not errors,errors
    print('mobile OK')
    browser.close()
