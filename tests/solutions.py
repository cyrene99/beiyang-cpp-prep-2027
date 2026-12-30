"""Check all reference programs against browser fixtures with the bundled Clang."""
import sys
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8174/'
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',headless=True)
    p=b.new_page()
    p.goto(url,wait_until='networkidle')
    cases=p.evaluate('Q.map((q,i)=>[q[0],solution(i),q.slice(4)])')
    assert len({x[0] for x in cases})==len(cases)
    p.evaluate("async()=>{await prepareCompiler('c++17')}")
    total=0
    for start in range(0,len(cases),16):
        batch=cases[start:start+16]
        source=batch[0][1].split('int main()')[0]
        calls,inputs,answers,labels=[],[],[],[]
        for j,(title,code,tests) in enumerate(batch):
            assert len(set(tests))>=3
            source+=f'int task{j}()'+code.split('int main()')[1]+'\n'
            for pair in tests:
                x,y=pair.split('|')
                assert y and y not in ['undefined','NaN']
                inputs.append(x)
                answers.append(y)
                labels.append((title,x[:50]))
                calls.append(f'task{j}(); cout << "\\n";')
        source+='\nint main(){\n'+'\n'.join(calls)+'\n}'
        result=p.evaluate(r"""([src,input])=>new Promise((resolve,reject)=>{
          const url=URL.createObjectURL(new Blob([llvm+'\n'+standard],{type:'text/javascript'}))
          const w=new Worker(url)
          URL.revokeObjectURL(url)
          const timer=setTimeout(()=>{w.terminate();reject(Error('Timeout'))},90000)
          w.onerror=e=>reject(Error(e.message))
          w.onmessage=({data})=>{if(data.phase)return;clearTimeout(timer);w.terminate();resolve(data[0])}
          w.postMessage([src,[[input]],false,files,'c++17'])
        })""",[source,'\n'.join(inputs)])
        lines=result.splitlines()
        assert len(lines)==len(answers),(len(lines),len(answers),result[:1500])
        for expected,actual,label in zip(answers,lines,labels):
            assert expected==actual,(label,expected,actual)
        total+=len(lines)
        print(start+len(batch),'programs,',total,'cases OK',flush=True)
    b.close()
