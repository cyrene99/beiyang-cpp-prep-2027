// Original IDs 0–10 stay stable so public-v1 backups keep their meaning.
const levels = ['入门', '基础', '进阶', '挑战']
const meta = [2, 5, 8, 12, 11, 0, 3, 4, 7, 14, 10].map((unit, i) => ({
  unit,
  difficulty: [1, 1, 2, 3, 2, 0, 1, 0, 1, 3, 2][i],
}))
const level = (i) => levels[meta[i].difficulty]
const topic = (i) => L[meta[i].unit][0]
const linked = (n) => [...new Set([+L[n][3], ...meta.flatMap((m, i) => (m.unit === n ? [i] : []))])]
function explain(i) {
  const m = meta[i],
    q = Q[i]
  const sample = q[4].split('|')
  return `<p>${esc(q[3])}</p><p>${esc(m.why)}</p>
 <p>用样例检查，读入 <code>${esc(sample[0])}</code>，应输出 <code>${esc(sample[1])}</code>。</p>
 <details><summary>参考实现 · C++17</summary><pre>${esc(solution(i))}</pre></details>`
}
function solution(i) {
  const lines = (meta[i].read + '\n' + meta[i].body)
    .split('\n')
    .map((l) => '    ' + l)
    .join('\n')
  return (
    '#include <iostream>\n#include <algorithm>\n#include <string>\n#include <vector>\n#include <numeric>\nusing namespace std;\n\nint main() {\n' +
    lines +
    '\n    return 0;\n}'
  )
}
const readList = 'int n; cin >> n;\nvector<long long> a(n);\nfor (auto &v : a) cin >> v;'
const readWord = 'string s; cin >> s;'
const readThree = 'long long a, b, c; cin >> a >> b >> c;'
const readPair = 'long long a, b; cin >> a >> b;'
const readOne = 'long long n; cin >> n;'
const kadane = (op) => `long long cur = a[0], best = cur;
for (int i = 1; i < n; ++i) {
    cur = ${op}(a[i], cur + a[i]);
    best = ${op}(best, cur);
}
cout << best;`
const reduceWord = `string t;
for (char c : s) {
    if (!t.empty() && t.back() == c) t.pop_back();
    else t += c;
}`
const runLoop = (action) => `for (int i = 0, j; i < int(s.size()); i = j) {
    j = i + 1;
    while (j < int(s.size()) && s[j] == s[i]) ++j;
    ${action}
}`
;[
  [
    readThree,
    'cout << a+b+c-min({a,b,c})-max({a,b,c});',
    '总和里减去两个极值各一次。即使三者相等，仍剩一份读数。',
  ],
  [
    readList,
    'int k = 0;\nfor (auto x : a) if (30 <= x && x < 600 && x % 6 == 3) ++k;\ncout << k;',
    '3 的奇数倍可写作 6k+3。先检查范围，再判断余数，注意上界不包含 600。',
  ],
  [
    readWord,
    runLoop('cout << s[i] << j-i;'),
    '每轮处理一整段，退出内层循环时 j 指向下一段。把 i 更新为 j 不会漏掉末段。',
  ],
  [
    readList,
    kadane('max'),
    '以当前位置结尾的最佳区间要么只含当前元素，要么接在上一段后面。每次都要同步更新历史最大值。',
  ],
  [
    readWord,
    reduceWord + '\ncout << (t.empty() ? "-" : t);',
    '保留串本身就是栈。一次弹出后，之前的末字符又能与下一次输入比较。',
  ],
  [readPair, 'cout << a + b;', 'cin 连续取两个整数。cout 只输出表达式的值，不要附加文字。负数也直接相加。'],
  [readThree, 'cout << max({a,b,c}) - min({a,b,c});', '最大值减最小值与读入顺序无关。相等时差为零。'],
  [
    readList,
    'int k = 0;\nfor (auto x : a) k += x % 2 == 0;\ncout << k;',
    '布尔值在加法中转为 0 或 1。累加器在循环外初始化一次。',
  ],
  [
    readWord,
    'int k = 1;\nfor (int i=1; i<int(s.size()); ++i) k += s[i]!=s[i-1];\ncout << k;',
    '串非空，所以首段必然存在。每遇到一次相邻字符不同，新开一段。',
  ],
  [readList, kadane('min'), '延续前段和重新开始取较小者。全正数组也必须选一个元素，所以从首项初始化。'],
  [readWord, reduceWord + '\ncout << t.size();', '只需保存还未消去的字符。最后输出栈的长度，空栈对应 0。'],
].forEach(([read, body, why], i) => Object.assign(meta[i], { read, body, why }))
const comparisons = [
  [
    'a,b = map(int,input().split())\nprint(a+b)',
    'int a,b; cin >> a >> b;\ncout << a+b;',
    'cin 按空白分隔。两个数放在两行时，读入代码也不用改。',
  ],
  [
    'print(-7 // 3, -7 % 3)',
    'cout << -7/3 << " " << -7%3;',
    'Python 得到 -3 和 2。C++ 整数除法向零截断，得到 -2 和 -1，两者都满足商乘除数再加余数等于原数。',
  ],
  [
    'if a > b: a,b = b,a',
    'if (a > b) swap(a,b);',
    '交换后再检查 a ≤ b。C++ 用花括号把多条语句放入同一分支。',
  ],
  ['a.sort()', 'sort(a.begin(), a.end());', '需要 algorithm 头文件。排序修改原数组，重复项会保留。'],
  [
    'for i in range(n):\n    print(i)',
    'for (int i=0; i<n; ++i)\n    cout << i << " ";',
    '起点是 0，最后一个下标是 n−1。若 n 为零，两段程序都不进入循环。',
  ],
  [
    '30 <= x < 600 and x%3 == 0',
    '30 <= x && x < 600 && x%3 == 0',
    'C++ 中连写两个小于号会先得出布尔值，必须把两个比较拆开。',
  ],
  [
    'a = [0]*n\nprint(a[-1])',
    'vector<int> a(n);\ncout << a.back();',
    'C++ 不支持负下标。取最后一个元素前，先保证容器非空。',
  ],
  [
    'for ch in s:\n    print(ch)',
    'for (char c : s) cout << c;',
    '这里的 s 是 string。遇到空格时 cin 会停下，读带空格的整行可用 getline。',
  ],
  [
    'print(s[i:j])',
    'cout << s.substr(i,j-i);',
    'Python 切片给结束下标，C++ substr 的第二项是长度，左闭右开区间的长度正是 j−i。',
  ],
  [
    'if i<len(s) and s[i]=="a":',
    "if (i<s.size() && s[i]=='a')",
    '逻辑与从左向右短路。先检查边界，避免读到无效位置。',
  ],
  [
    'st.append(c)\nst.pop()',
    'st.push_back(c);\nst.pop_back();',
    'pop_back 没有返回值。需要被删除的字符时先读 back，空栈不能弹出。',
  ],
  [
    'if st and st[-1]==c:\n    st.pop()',
    'if (!st.empty() && st.back()==c)\n    st.pop_back();',
    '新字符只可能和当前栈顶配对。消去后，栈中其余元素的相对次序不变。',
  ],
  [
    'sum(a[l:r])',
    'accumulate(a.begin()+l, a.begin()+r, 0LL)',
    '0LL 让累加器用 long long。反复扫描会浪费时间，多个区间可以共用前缀和。',
  ],
  [
    'cur = max(x,cur+x)',
    'cur = max(x,cur+x);',
    '两个候选值的数据类型要一致。先用上一轮的 cur 计算，再更新 best。',
  ],
  [
    'best = a[0]',
    'long long best = a[0];',
    '全负数时，空区间的 0 会虚假胜出。题意要求非空就用实际元素初始化。',
  ],
  [
    'seen = set(a)',
    'sort(a.begin(),a.end());',
    '排序让相同元素相邻，之后只需一次扫描。先算 n² 的量级再决定能否枚举。',
  ],
  [
    'for x in a: ans += x',
    'for (auto x : a) ans += x;',
    '写完先对照题意排查输入数量、输出分隔符和极端值，再决定是否优化。',
  ],
  [
    'assert f(1) == 1',
    'assert(f(1) == 1);',
    '在本地用 cassert 验证最小反例。找到是哪一步破坏了预期，再用另一组数据复测。',
  ],
]

// Shared domains give each problem a reproducible mix of boundaries and varied inputs.
const pairs = [
  [7, 3],
  [1, 1],
  [0, 5],
  [24, 6],
  [59, 8],
  [1000, 999],
  [93, 1000],
  [17, 2],
  [4, 11],
]
const numbers = [7, 1, 2, 3, 4, 5, 10, 12, 25, 31, 36, 97, 100, 999, 1000]
const triples = [
  [3, 4, 5],
  [1, 1, 1],
  [2, 3, 6],
  [5, 2, 5],
  [5, 4, 3],
  [4, 3, 3],
  [2, 2, 4],
  [1000, 1, 1000],
  [1, 2, 3],
  [9, 8, 10],
]
const words = [
  'aabccba',
  'a',
  'zzzz',
  'ababa',
  'aaabbc',
  'racecar',
  'cabbad',
  'xyzz',
  'zax',
  'ababccba',
  'bbaaaabb',
  'a'.repeat(99) + 'b',
]
const arrays = [
  [3, -2, 0, 3, 6],
  [-7],
  [0],
  [1, 2],
  [4, 4, 4],
  [-3, -5, -2, -7],
  [1, 2, 3, 4, 5],
  [8, 7, 6, 5, 4, 3],
  [4, -2, 4, -8, 2],
  [0, -1, 0, 1],
  [-100, 100],
  Array.from({ length: 100 }, (_, i) => ((i * i * 17) % 201) - 100),
]
function group(unit, difficulty, read, desc, inputs, encode = (x) => String(x)) {
  return (name, goal, hint, why, solve, body, extra = []) => {
    const tests = [...inputs, ...extra].map((x) => encode(x) + '|' + solve(structuredClone(x)))
    const [step, ...rest] = why.split('。')
    Q.push([name, desc + goal, hint, step + '。', ...new Set(tests)])
    meta.push({ unit, difficulty, read, body, why: rest.join('。') || why })
  }
}
const pair = (u, d = 0) =>
  group(u, d, readPair, '输入两个整数 a、b（0 ≤ a ≤ 1000，1 ≤ b ≤ 1000）。', pairs, (x) => x.join(' '))
const triple = (u, d = 1) =>
  group(u, d, readThree, '输入三个 1～1000 的整数 a、b、c。', triples, (x) => x.join(' '))
const scalar = (u, d = 1) => group(u, d, readOne, '输入整数 n（1～1000）。', numbers)
const arr = (u, d = 1) =>
  group(
    u,
    d,
    readList,
    '先读 n（1～100），再读 n 个 −100～100 的整数。',
    arrays,
    (a) => a.length + ' ' + a.join(' '),
  )
const word = (u, d = 1) => group(u, d, readWord, '输入一个长度 1～100 的小写字母串。', words)
const sum = (a) => a.reduce((s, x) => s + x, 0),
  sorted = (a) => a.sort((x, y) => x - y)
const runs = (s) => s.match(/(.)\1*/g)
let add = pair(0)
add(
  '换位报数',
  '先输出 b，再输出 a，空格隔开。',
  '输出顺序由谁决定？',
  '先读完再反向打印。不需要额外交换变量，别漏掉分隔空格。',
  ([a, b]) => b + ' ' + a,
  'cout << b << " " << a;',
)
add(
  '操场一圈',
  '它们是长和宽，输出周长，长为零也按公式计算。',
  '一圈有几条边？',
  '两组对边等长。把长宽之和整体乘二，括号不能省。',
  ([a, b]) => 2 * (a + b),
  'cout << 2*(a+b);',
)
add(
  '合并时钟',
  'a 表示小时，b 表示额外分钟，输出总分钟数。',
  '一小时是多少分钟？',
  '先统一成分钟。只有小时数乘 60，额外分钟直接相加。',
  ([a, b]) => 60 * a + b,
  'cout << 60*a+b;',
)
add(
  '水位变化',
  'a 是早晨水位，b 是傍晚水位，输出傍晚相对早晨的变化量。',
  '下降时应输出什么符号？',
  '用终值减初值。这里的变化有方向，不能取绝对值。',
  ([a, b]) => b - a,
  'cout << b-a;',
)
add(
  '方格计数',
  '有 a 行，每行 b 个方格，输出方格总数。',
  '零行意味着什么？',
  '行数乘列数。最大乘积为一百万，普通 int 也能保存。',
  ([a, b]) => a * b,
  'cout << a*b;',
)
add = pair(1)
add(
  '平均分装',
  '将 a 个球均分到 b 个箱子，输出每箱球数和余数，空格隔开。',
  '商和余数满足什么关系？',
  '整除得到每箱数量，取模得到剩余量。用商乘 b 再加余数验证。',
  ([a, b]) => Math.floor(a / b) + ' ' + (a % b),
  'cout << a/b << " " << a%b;',
)
add(
  '末班摆渡',
  '每船最多坐 b 人，运完 a 人最少发几船？',
  '恰好整除还要多发一船吗？',
  '完整船数加上是否有余数。人数为零时答案也是零。',
  ([a, b]) => Math.ceil(a / b),
  'cout << a/b + (a%b != 0);',
)
add(
  '环形刻度',
  '从编号 0 开始，在编号 0 到 b−1 的环上向前走 a 步，输出落点编号。',
  '走一整圈回到哪里？',
  '整圈不影响位置。余数一定小于 b，正好是编号范围。',
  ([a, b]) => a % b,
  'cout << a%b;',
)
add = scalar(1, 0)
add(
  '十位数字',
  '输出 n 的十位，不足两位补 0。',
  '如何先去掉个位？',
  '先除 10 截掉个位。再对 10 取模，抹去更高位。',
  (n) => Math.floor(n / 10) % 10,
  'cout << n/10%10;',
)
add(
  '分钟拆分',
  '把 n 分钟换为小时与剩余分钟，用空格隔开。',
  '一小时有 60 分钟。',
  '商表示完整小时。余数表示不足一小时的部分。',
  (n) => Math.floor(n / 60) + ' ' + (n % 60),
  'cout << n/60 << " " << n%60;',
  [60, 61],
)
add = pair(2)
add(
  '相距几格',
  '求数轴上 a 与 b 的距离。',
  '距离一定非负。',
  '较大的数减较小的数。大小相同时任意一个分支都得零。',
  ([a, b]) => Math.abs(a - b),
  'cout << (a>b ? a-b : b-a);',
)
add(
  '比赛判定',
  'a 和 b 是两队得分，分高者赢。a 赢输出 A，b 赢输出 B，同分输出 T。',
  '比分相等时单独处理。',
  '先判平局。剩余情形只有一方严格更大。',
  ([a, b]) => (a === b ? 'T' : a > b ? 'A' : 'B'),
  'if(a==b) cout<<"T";\nelse cout<<(a>b?"A":"B");',
)
add(
  '超额计费',
  '前 b 度电每度 2 元，超出部分每度 3 元，实际用了 a 度。输出总费用。',
  '第二档只对超出的部分计费。',
  '先算全部按第一档的费用。超出部分每度再补一元。',
  ([a, b]) => 2 * a + Math.max(0, a - b),
  'cout << 2*a + max(0LL,a-b);',
)
add = triple(2)
add(
  '最高票并列',
  '输出三个票数中获得最高票的人数。',
  '最高票不一定唯一。',
  '先求最大值。三个数各自与它比较，相等就计入一次。',
  (a) => a.filter((x) => x === Math.max(...a)).length,
  'auto m=max({a,b,c});\ncout << (a==m)+(b==m)+(c==m);',
)
add(
  '限幅器',
  '将 a 限制在以 b 和 c 为端点的闭区间里，超出时取最近端点。',
  '两个端点可能逆序。',
  '排序两个端点。先提高到下限，再压低到上限。',
  ([a, b, c]) => Math.min(Math.max(a, Math.min(b, c)), Math.max(b, c)),
  'if(b>c) swap(b,c);\ncout << min(c,max(a,b));',
)
add = triple(3)
const order = 'if(a>b) swap(a,b);\nif(b>c) swap(b,c);\nif(a>b) swap(a,b);\n'
add(
  '三步升序',
  '将三个数从小到大输出，空格隔开。',
  '先让最大值移到末尾。',
  '依次比较相邻两对。最后再比较前两项即可。',
  (a) => sorted(a).join(' '),
  order + 'cout<<a<<" "<<b<<" "<<c;',
)
add(
  '紧邻差值',
  '任选两个位置，输出数值之差的最小绝对值。',
  '排序后最接近的元素在哪里？',
  '最小差一定由相邻项取得。两个差里取小，重复时差为零。',
  (a) => {
    let [x, y, z] = sorted(a)
    return Math.min(y - x, z - y)
  },
  order + 'cout << min(b-a,c-b);',
)
add(
  '双人得分',
  '选两个不同位置，输出它们的和的最大值。',
  '可以排除哪一个？',
  '取最大的两个位置。两数相等时仍然是两个不同位置。',
  (a) => sum(a) - Math.min(...a),
  order + 'cout << b+c;',
)
add(
  '不同编号',
  '统计出现过多少种不同数值。',
  '相等的元素会排在一起。',
  '排序后首项算一种。之后只计与前一项不同的数。',
  (a) => new Set(a).size,
  order + 'cout << 1+(a!=b)+(b!=c);',
)
add(
  '木条拼接',
  '按长度从小到大，输出最短两根拼起来比最长一根多多少，可为负。',
  '最长的一根是哪根？',
  '前两项的和减最后一项。不要把负值改成零。',
  (a) => sum(a) - 2 * Math.max(...a),
  order + 'cout << a+b-c;',
)
add = scalar(4)
add(
  '楼层累加',
  '求 1 到 n 所有整数的和。',
  '累加器初值是多少？',
  '从 1 开始逐个累加。终点 n 也要计入。',
  (n) => (n * (n + 1)) / 2,
  'int ans=0;\nfor(int i=1;i<=n;++i) ans+=i;\ncout<<ans;',
)
add(
  '数位之和',
  '求 n 所有十进制数位之和。',
  '怎样依次拿到每一位？',
  '反复取末位再去掉末位。每轮都要除 10，直到原数变成零。',
  (n) => sum([...String(n)].map(Number)),
  'int ans=0;\nwhile(n){ans+=n%10; n/=10;}\ncout<<ans;',
)
add(
  '整除伙伴',
  '求 n 有多少个正因数。',
  '因数能否整除 n？',
  '枚举从 1 到 n 的候选数。余数为零时计数，不要跳过 n 本身。',
  (n) => Array.from({ length: n }, (_, i) => i + 1).filter((x) => !(n % x)).length,
  'int k=0;\nfor(int i=1;i<=n;++i) if(n%i==0) ++k;\ncout<<k;',
)
add(
  '翻倍天数',
  '初始数量为 1，每天翻倍，至少几天达到或超过 n？',
  '起点已经满足时呢？',
  '只在数量小于 n 时循环。每次翻倍后天数加一。',
  (n) => Math.ceil(Math.log2(n)),
  'int d=0,x=1;\nwhile(x<n){x*=2; ++d;}\ncout<<d;',
)
add(
  '倒写整数',
  '将 n 的十进制数位反转，去掉前导零，输出结果。',
  '每读一位如何接到结果末尾？',
  '旧结果乘十再加新数位。从原数最低位开始，就能得到逆序。',
  (n) => Number([...String(n)].reverse().join('')),
  'int ans=0;\nwhile(n){ans=10*ans+n%10;n/=10;}\ncout<<ans;',
)
add = triple(5)
add(
  '能否围合',
  '能构成非退化三角形输出 YES，否则输出 NO。',
  '哪两条边相加最小？',
  '排序后只需检查短边之和是否严格大于最长边。相等会在一条直线上。',
  (a) => (sum(a) > 2 * Math.max(...a) ? 'YES' : 'NO'),
  order + 'cout<<(a+b>c?"YES":"NO");',
)
add(
  '严格单调',
  '原顺序严格递增或严格递减输出 1，否则输出 0。',
  '相邻两次变化要同向。',
  '分别检查两种顺序再取逻辑或。相等破坏严格性。',
  ([a, b, c]) => Number((a - b) * (b - c) > 0),
  'cout<<((a<b && b<c)||(a>b && b>c));',
)
add(
  '恰好一对',
  '恰有两个数相等而第三个不同输出 1，否则输出 0。',
  '三个都相等时有几对？',
  '三个相等判断的和必须为一。全相等时和为三。',
  (a) => +(new Set(a).size === 2),
  'cout<<((a==b)+(b==c)+(a==c)==1);',
)
add = scalar(5)
add(
  '单项整除',
  'n 能被 3 和 5 中恰好一个整除时输出 1，否则输出 0。',
  '同时满足应当排除。',
  '两个条件的真假不同即为恰好一个成立。用不等号比较布尔值。',
  (n) => +(!(n % 3) !== !(n % 5)),
  'cout<<((n%3==0)!=(n%5==0));',
  [15, 30],
)
add(
  '闰年日历',
  '按公历规则判断年份 n，闰年输出 366，其他输出 365。',
  '整百年份还需检查什么？',
  '能被 400 整除，或能被 4 整除且不能被 100 整除。用括号明确条件组合。',
  (n) => 365 + +(!(n % 400) || (!(n % 4) && !!(n % 100))),
  'bool leap=n%400==0 || (n%4==0 && n%100!=0);\ncout<<(leap?366:365);',
  [400, 800, 900],
)

add = arr(6)
add(
  '首尾合计',
  '输出首项与末项之和，仅有一项时计算两次。',
  '末项下标是多少？',
  '使用 0 和 n−1。单元素时两个下标重合，仍按两项相加。',
  (a) => a[0] + a.at(-1),
  'cout << a[0]+a[n-1];',
)
add(
  '峰值坐标',
  '输出最大值首次出现的位置，从 1 编号。',
  '相等时更新位置吗？',
  '只在严格更大时更新下标。输出前把零起点改成一起点。',
  (a) => a.indexOf(Math.max(...a)) + 1,
  'int p=0;\nfor(int i=1;i<n;++i) if(a[i]>a[p]) p=i;\ncout<<p+1;',
)
add(
  '逆序播报',
  '从后往前输出所有数，空格隔开。',
  '从哪个下标开始？',
  '使用有符号下标倒着遍历。只在第二项及以后输出前导空格。',
  (a) => a.reverse().join(' '),
  'for(int i=n-1;i>=0;--i){\n    if(i!=n-1) cout<<" ";\n    cout<<a[i];\n}',
)
add(
  '高于平均',
  '统计严格高于算术平均数的元素个数。',
  '除不尽时如何比较？',
  '将不等式两边乘正数 n。直接比较元素乘积和总和，负数也适用。',
  (a) => a.filter((x) => x > sum(a) / a.length).length,
  'auto total=accumulate(a.begin(),a.end(),0LL);\nint k=0;\nfor(auto x:a) k+=x*n>total;\ncout<<k;',
)
add(
  '最大跳动',
  '输出相邻两项之差的最大绝对值，只有一项时输出 0。',
  '相邻对有几组？',
  '从第二项开始看前一项。用零初始化，因为距离不可能为负。',
  (a) => Math.max(0, ...a.slice(1).map((x, i) => Math.abs(x - a[i]))),
  'long long best=0;\nfor(int i=1;i<n;++i) best=max(best,abs(a[i]-a[i-1]));\ncout<<best;',
)
add = word(7)
add(
  '元音扫描',
  '统计 a、e、i、o、u 共出现多少次。',
  '每个字符只判断一次。',
  '在元音表里查找字符。find 返回 npos 表示不在表中。',
  (s) => [...s].filter((c) => 'aeiou'.includes(c)).length,
  'string vowels="aeiou"; int k=0;\nfor(char c:s) k+=vowels.find(c)!=string::npos;\ncout<<k;',
  ['aeiou', 'unique'],
)
add(
  '反向拼写',
  '输出翻转后的字符串。',
  '对称位置应怎样交换？',
  '用 reverse 原地交换两端。长度为奇数时，中间字符留在原位。',
  (s) => [...s].reverse().join(''),
  'reverse(s.begin(),s.end());\ncout<<s;',
)
add(
  '字典最早',
  '输出其中字典序最小的字符。',
  '如何选初值？',
  '以首字符作为当前最小值。逐个比较，最小值始终来自输入。',
  (s) => [...s].sort()[0],
  'char best=s[0];\nfor(char c:s) best=min(best,c);\ncout<<best;',
)
add(
  '隐藏首字母',
  '将所有等于首字符的位置替换为星号 *，输出新串。',
  '修改首字符后还能拿到原值吗？',
  '先保存原始首字符。用引用遍历，修改才会写回字符串。',
  (s) => s.replaceAll(s[0], '*'),
  "char first=s[0];\nfor(char &c:s) if(c==first) c='*';\ncout<<s;",
)
add(
  '字母轮转',
  '每个字符换成下一个字母，z 回到 a，输出结果。',
  '哪种字符需要特殊处理？',
  '单独处理 z。其余小写英文字母对应的编码加一再转回字符。',
  (s) => [...s].map((c) => (c === 'z' ? 'a' : String.fromCharCode(c.charCodeAt(0) + 1))).join(''),
  "for(char c:s) cout<<(c=='z'?'a':char(c+1));",
)
add = word(8, 2)
add(
  '最长色带',
  '输出连续相同字符的最大段长。',
  '一段结束时已知哪两个下标？',
  '每段用左右边界相减。在移动左端点前更新最大值。',
  (s) => Math.max(...runs(s).map((r) => r.length)),
  'int best=0;\n' + runLoop('best=max(best,j-i);') + '\ncout<<best;',
)
add(
  '压缩相邻',
  '每个连续相同段只保留一个字符，按原顺序输出。',
  '哪几个字符是段首？',
  '每段仅输出起点字符。跨段再次出现的相同字符仍需保留。',
  (s) =>
    runs(s)
      .map((r) => r[0])
      .join(''),
  runLoop('cout<<s[i];'),
)
add(
  '独立色块',
  '统计长度恰为 1 的连续相同段数。',
  '一个字符的段也可能出现在末尾。',
  '完整找出一段后判断长度。末段的右端点等于串长，仍可正常结算。',
  (s) => runs(s).filter((r) => r.length === 1).length,
  'int k=0;\n' + runLoop('k+=(j-i==1);') + '\ncout<<k;',
)
add(
  '染色成本',
  '每个连续相同段的费用是段长的平方，输出总费用。',
  '相同字母的不同段合并吗？',
  '分开计算每段平方。段长之和不超过 100，总费用最多 10000。',
  (s) => sum(runs(s).map((r) => r.length ** 2)),
  'int cost=0;\n' + runLoop('cost+=(j-i)*(j-i);') + '\ncout<<cost;',
)
add(
  '最早主色',
  '输出最长连续相同段的字符。并列时取最靠前的一段。',
  '相同段长需要替换吗？',
  '记录当前最长段的起点与长度。严格超过才换起点，就会保留最先出现者。',
  (s) => runs(s).reduce((a, b) => (a.length >= b.length ? a : b))[0],
  'int best=0,p=0;\n' + runLoop('if(j-i>best){best=j-i;p=i;}') + '\ncout<<s[p];',
)
add = word(9)
add(
  '镜像校验',
  '是回文串输出 YES，否则输出 NO。',
  '下标 i 的镜像是谁？',
  '首尾成对比较。只用检查前半串，奇数长度的中心与自身相等。',
  (s) => (s === [...s].reverse().join('') ? 'YES' : 'NO'),
  'bool ok=true;\nfor(int i=0;i<int(s.size()/2);++i) if(s[i]!=s[s.size()-1-i]) ok=false;\ncout<<(ok?"YES":"NO");',
)
add(
  '去掉两端',
  '去掉首尾各一个字符，剩余为空或原串不足两位时输出短横线 -。否则输出中间串。',
  '小于三位时能取中间字符吗？',
  '先处理短串。剩余部分从下标 1 开始，长度为原长减二。',
  (s) => s.slice(1, -1) || '-',
  'if(s.size()<=2) cout<<"-";\nelse cout<<s.substr(1,s.size()-2);',
  ['ab'],
)
add(
  '相邻复写',
  '输出相邻相等字符对数，可重叠，例如 aaa 有两对。',
  '每个位置能否当右端点？',
  '从下标 1 起与前一个字符比较。相等时也只前进一步。',
  (s) => s.length - runs(s).length,
  'int k=0;\nfor(int i=1;i<int(s.size());++i) k+=s[i]==s[i-1];\ncout<<k;',
)
add(
  '首尾重合',
  '输出首字符与末字符之间的字母表距离，忽略方向。',
  '单字符时端点相同。',
  '两个字符相减得到编码差。取绝对值后就是字母表距离。',
  (s) => Math.abs(s.charCodeAt(0) - s.charCodeAt(s.length - 1)),
  'cout<<abs(s.front()-s.back());',
)
add(
  '首个断点',
  '输出第一个与首字符不同的字符位置，从 1 计。全部相同输出 0。',
  '没有找到时返回多少？',
  '用零作为未找到标志。遇到第一个不同字符就停止，不能被后面的答案覆盖。',
  (s) => [...s].findIndex((c) => c !== s[0]) + 1,
  'int pos=0;\nfor(int i=1;i<int(s.size());++i) if(s[i]!=s[0]){pos=i+1; break;}\ncout<<pos;',
)
const parens = [
  '(())()',
  '()',
  ')(',
  '(',
  ')',
  '((()))',
  '())(()',
  '()))',
  '((()',
  '()()()',
  ')()(',
  '('.repeat(50) + ')'.repeat(50),
]
const bracket = group(10, 2, readWord, '输入一个由左右圆括号组成的串，长度 1～100。', parens)
function balance(s) {
  let top = 0,
    peak = 0,
    pop = 0,
    miss = 0,
    first = 0
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') peak = Math.max(peak, ++top)
    else if (top) {
      top--
      pop++
    } else {
      miss++
      first ||= i + 1
    }
  }
  return { top, peak, pop, miss, first }
}
const checkBrackets = `int top=0,peak=0,pairs=0,miss=0,first=0;
for(int i=0;i<int(s.size());++i){
    if(s[i]=='('){++top;peak=max(peak,top);}
    else if(top){--top;++pairs;}
    else {++miss;if(!first)first=i+1;}
}
`
bracket(
  '括号配平',
  '可完全配对且顺序合法输出 YES，否则输出 NO。',
  '右括号出现时要有左括号可用。',
  '把未匹配左括号数看作栈高。既不能出现无配对的右括号，最后也不能有剩余。',
  (s) => (balance(s).miss + balance(s).top ? 'NO' : 'YES'),
  checkBrackets + 'cout<<(!miss&&!top?"YES":"NO");',
)
bracket(
  '栈的峰值',
  '左括号入栈，右括号弹栈，空栈时忽略弹出。输出历史最大栈高。',
  '何时高度可能刷新？',
  '只在入栈后更新峰值。出栈只会让高度变小。',
  (s) => balance(s).peak,
  checkBrackets + 'cout<<peak;',
)
bracket(
  '成功配对',
  '每遇到右括号，尽量匹配最近的未配对左括号。输出配成的对数。',
  '什么时候算作一次匹配？',
  '仅在非空栈弹出时加一。不能简单取左右括号总数的较小者。',
  (s) => balance(s).pop,
  checkBrackets + 'cout<<pairs;',
)
bracket(
  '首次下溢',
  '左括号入栈，右括号出栈。求第一次试图从空栈弹出的位置，从 1 计，不存在输出 0。',
  '空栈还收到右括号意味着什么？',
  '记录第一个无法执行的弹出位置。后续补入的左括号无法修复之前的操作。',
  (s) => balance(s).first,
  checkBrackets + 'cout<<first;',
)
bracket(
  '补全括号',
  '最少插入几个括号能让整个串合法配对？',
  '左右两类缺口要分别补。',
  '每次空栈弹出都要补一个左括号。末尾还要给每个剩余左括号补一个右括号。',
  (s) => balance(s).miss + balance(s).top,
  checkBrackets + 'cout<<miss+top;',
)
add = word(11, 2)
function fold(s, match = (a, b) => a === b) {
  const st = []
  let peak = 0
  for (const c of s) {
    if (st.length && match(st.at(-1), c)) st.pop()
    else st.push(c)
    peak = Math.max(peak, st.length)
  }
  return { out: st.join(''), peak }
}
add(
  '消去次数',
  '从左到右读入，与已保留串末字符相同则两者一起删除，否则追加。输出删除的对数。',
  '一次消去会少几个字符？',
  '原长减去剩余长度得到删除的字符数。每次删除两个，所以最后除二。',
  (s) => (s.length - fold(s).out.length) / 2,
  reduceWord + '\ncout<<(s.size()-t.size())/2;',
)
add(
  '完全抵消',
  '反复消去相邻相同字符对。能清空输出 YES，否则输出 NO。',
  '只需判断最终状态。',
  '扫描过程中维护当前不可消去的前缀。最后栈空恰好表示完全抵消。',
  (s) => (fold(s).out ? 'NO' : 'YES'),
  reduceWord + '\ncout<<(t.empty()?"YES":"NO");',
)
add(
  '邻字碰撞',
  '按序追加字符。如果新字符和当前末字符在字母表中相邻，就一起删除。输出剩余串，空串输出 -。',
  'a 和 z 不相邻。',
  '比较字符编码差的绝对值是否为 1。先判空，再访问末字符。',
  (s) => fold(s, (a, b) => Math.abs(a.charCodeAt() - b.charCodeAt()) === 1).out || '-',
  reduceWord.replace('t.back() == c', 'abs(t.back()-c)==1') + '\ncout<<(t.empty()?"-":t);',
)
add(
  '退格录入',
  '字母 x 表示退格，空串退格无效。其余字母照常追加。输出结果，空串输出 -。',
  '退格键本身要写入吗？',
  '分开处理普通字母和退格键。空串接到退格就跳过。',
  (s) => [...s].reduce((t, c) => (c === 'x' ? t.slice(0, -1) : t + c), '') || '-',
  `string t;
for(char c:s){
    if(c!='x') t+=c;
    else if(!t.empty()) t.pop_back();
}
cout<<(t.empty()?"-":t);`,
  ['xxx', 'abxxc', 'axxb'],
)
add(
  '三连清除',
  '每读入一个字符便追加到末尾。若最后三个字符相同，立即删去这三个。输出剩余串，空串输出 -。',
  '新出现的三连在哪里？',
  '只需检查刚刚追加后的最后三项。长度至少为三才能取这三个下标。',
  (s) => [...s].reduce((t, c) => (t.endsWith(c + c) ? t.slice(0, -2) : t + c), '') || '-',
  `string t;
for(char c:s){
    t+=c;
    int n=t.size();
    if(n>=3 && t[n-1]==t[n-2] && t[n-2]==t[n-3]) t.resize(n-3);
}
cout<<(t.empty()?"-":t);`,
  ['aaa', 'aabbba'],
)

add = arr(12, 2)
function rangeSums(a) {
  const sums = []
  for (let l = 0; l < a.length; l++) {
    let total = 0
    for (let r = l; r < a.length; r++) sums.push((total += a[r]))
  }
  return sums
}
const windows = (body) => `for(int l=0;l<n;++l){
    long long total=0;
    for(int r=l;r<n;++r){
        total+=a[r];
        ${body}
    }
}
cout<<ans;`
add(
  '前缀水位',
  '依次累加，输出所有非空前缀和中的最大值。',
  '左端点固定在哪里？',
  '扫描中维护从第一项开始的累加值。最佳值从第一项初始化，避免把空前缀算进去。',
  (a) => Math.max(...a.map((_, i) => sum(a.slice(0, i + 1)))),
  'long long total=0,best=a[0];\nfor(auto x:a){total+=x;best=max(best,total);}\ncout<<best;',
)
add(
  '零和片段',
  '输出元素和为零的非空连续区间个数。不同端点分别计数。',
  '固定左端点后怎样复用上一次的和？',
  '枚举左端点，在内层逐项加上新的右端点。总共检查 n(n+1)/2 个区间。',
  (a) => rangeSums(a).filter((x) => !x).length,
  'int ans=0;\n' + windows('if(total==0) ++ans;'),
)
add(
  '最长正和区',
  '输出和严格大于零的最长连续区间长度。不存在则输出 0。',
  '要最大化长度还是总和？',
  '累加到正和时，用右端减左端再加一更新答案。零和不能入选。',
  (a) => {
    let k = 0
    for (let i = 0; i < a.length; i++)
      for (let j = i + 1; j <= a.length; j++) if (sum(a.slice(i, j)) > 0) k = Math.max(k, j - i)
    return k
  },
  'int ans=0;\n' + windows('if(total>0) ans=max(ans,r-l+1);'),
)
add(
  '最佳三连',
  '输出恰好连续三项的最大和。若不足三项，输出 NA。',
  '第一个合法右端点是多少？',
  '先排除长度不足的输入。以第一组的和初始化，之后每次滑动一个位置。',
  (a) => (a.length < 3 ? 'NA' : Math.max(...a.slice(2).map((_, i) => sum(a.slice(i, i + 3))))),
  `if(n<3) cout<<"NA";
else{
    auto best=a[0]+a[1]+a[2];
    for(int i=3;i<n;++i) best=max(best,a[i]+a[i-1]+a[i-2]);
    cout<<best;
}`,
)
add(
  '平衡切点',
  '在两项之间切一刀，输出左右两段和之差的最小绝对值。仅一项时输出 NA。',
  '右段和能从总和推出吗？',
  '总和减去两倍左段和就是右减左。枚举到倒数第二项，确保两边都非空。',
  (a) =>
    a.length < 2
      ? 'NA'
      : Math.min(...a.slice(1).map((_, i) => Math.abs(sum(a) - 2 * sum(a.slice(0, i + 1))))),
  `if(n==1) cout<<"NA";
else{
    long long all=accumulate(a.begin(),a.end(),0LL),left=0,best=100000;
    for(int i=0;i<n-1;++i){left+=a[i];best=min(best,abs(all-2*left));}
    cout<<best;
}`,
)
add = arr(13, 2)
add(
  '最长上坡',
  '输出严格递增的最长连续段长度。',
  '新数不再变大时长度是多少？',
  '每一步只依赖上一步的结尾长度。递增就加一，否则当前数独自成段。',
  (a) =>
    Math.max(
      ...a.map((_, i) => {
        let j = i
        while (j && a[j] > a[j - 1]) j--
        return i - j + 1
      }),
    ),
  `int cur=1,best=1;
for(int i=1;i<n;++i){
    cur=a[i]>a[i-1]?cur+1:1;
    best=max(best,cur);
}
cout<<best;`,
)
add(
  '隔位取数',
  '任选若干不相邻位置，使所选之和最大，可一个都不选。输出最大和。',
  '最后一项选还是不选？',
  '不选就沿用前一项的答案。选它时只能接在前两项以前的最佳结果上，两个候选取大。',
  (a) => {
    let dp = [0, 0]
    for (let x of a) dp.push(Math.max(dp.at(-1), dp.at(-2) + x))
    return dp.at(-1)
  },
  `long long prev=0,cur=0;
for(auto x:a){
    auto next=max(cur,prev+x);
    prev=cur;cur=next;
}
cout<<cur;`,
)
add(
  '最佳末班',
  '输出以最后一个元素结尾的最大非空连续区间和。',
  '答案必须经过最后一项。',
  '上一段和为负便从当前元素重新开始。处理到末尾直接输出当前状态，不能取历史最大。',
  (a) => Math.max(...a.map((_, i) => sum(a.slice(i)))),
  'long long cur=a[0];\nfor(int i=1;i<n;++i) cur=max(a[i],cur+a[i]);\ncout<<cur;',
)
add = scalar(13, 2)
const mod = 1000000007
function steps(n, gap) {
  const f = [1]
  for (let i = 1; i <= n; i++) f.push((f[i - 1] + (f[i - gap] || 0)) % mod)
  return f[n]
}
add(
  '台阶走法',
  '每步走 1 或 2 级，刚好走完 n 级有几种有序走法？输出答案对 1000000007 的余数。',
  '最后一步有几种来源？',
  '最后跨一阶或两阶的情况互斥。零级算一种空走法，每次相加后立即取模。',
  (n) => steps(n, 2),
  `long long a=1,b=1;
for(int i=2;i<=n;++i){
    auto next=(a+b)%1000000007;
    a=b;b=next;
}
cout<<b;`,
)
add(
  '短砖与长砖',
  '用长度 1 和 3 的砖恰好铺满长度 n 的路，顺序不同算不同方案。输出方案数对 1000000007 的余数。',
  '长度不足三时能放长砖吗？',
  '末尾放短砖接长度 i−1，放长砖接长度 i−3。只有 i 至少为三时才计第二类。',
  (n) => steps(n, 3),
  `vector<int> dp(n+1);
dp[0]=1;
for(int i=1;i<=n;++i){
    dp[i]=dp[i-1];
    if(i>=3) dp[i]=(dp[i]+dp[i-3])%1000000007;
}
cout<<dp[n];`,
)
add = arr(14, 2)
add(
  '次高读数',
  '输出第二大的不同数值，若只有一种值则输出 NA。',
  '重复的最大值能当次高吗？',
  '排序后从末尾跳过所有最大值。可能越过开头，所以先判断下标。',
  (a) => sorted([...new Set(a)]).at(-2) ?? 'NA',
  `sort(a.begin(),a.end());
int i=n-1;
while(i>=0 && a[i]==a.back()) --i;
if(i<0) cout<<"NA"; else cout<<a[i];`,
)
add(
  '最大两数积',
  '从不同位置取两数，输出乘积最大值。不足两个数输出 NA。',
  '最小的两个负数相乘会怎样？',
  '排序后比较两端的相邻乘积。全负或混合符号时，最小的两数也可能胜出。',
  (a) => (a.length < 2 ? 'NA' : Math.max(...a.flatMap((x, i) => a.slice(i + 1).map((y) => x * y)))),
  `sort(a.begin(),a.end());
if(n<2) cout<<"NA";
else cout<<max(a[0]*a[1],a[n-1]*a[n-2]);`,
  [[-9, -8, 1, 2]],
)
add(
  '最近零点',
  '输出绝对值最小的数，并列时输出数值较小者。',
  '正负相同距离如何选择？',
  '先比较绝对值。距离相等时再比较原数，最小值从真实元素初始化。',
  (a) => a.sort((x, y) => Math.abs(x) - Math.abs(y) || x - y)[0],
  `auto best=a[0];
for(auto x:a)
    if(abs(x)<abs(best) || (abs(x)==abs(best) && x<best)) best=x;
cout<<best;`,
  [[2, -2]],
)
add(
  '最大回升',
  '选较早和较晚两个位置，输出后值减前值的最大值。必须选两个位置，长度不足输出 NA。',
  '一直下降时可以输出零吗？',
  '扫描时保留此前最小值。先计算差再更新最小值，避免同一位置被选两次。',
  (a) => (a.length < 2 ? 'NA' : Math.max(...a.slice(1).map((x, i) => x - Math.min(...a.slice(0, i + 1))))),
  `if(n<2) cout<<"NA";
else{
    long long low=a[0],best=a[1]-a[0];
    for(int i=1;i<n;++i){
        best=max(best,a[i]-low);
        low=min(low,a[i]);
    }
    cout<<best;
}`,
)
add(
  '非空选取',
  '可跳过任意元素，但至少要选一个。输出所选元素之和的最大值。',
  '没有正数时应该选择谁？',
  '有正数就把所有正数相加。否则只选最大元素，不能默认空集合的零。',
  (a) => Math.max(Math.max(...a), a.some((x) => x > 0) ? sum(a.filter((x) => x > 0)) : -Infinity),
  `long long total=0;
for(auto x:a) if(x>0) total+=x;
cout<<(total?total:*max_element(a.begin(),a.end()));`,
)
add = arr(15, 3)
const freq = 'int f[201]={};\nfor(auto x:a) ++f[x+100];\n'
add(
  '同值搭档',
  '输出满足 i < j 且两项相等的下标对数，要求一次扫描。',
  '读到新数时此前有几个同值伙伴？',
  '用偏移量 100 将负数映射到计数表。先加历史次数再增加频次，每对只统计一次。',
  (a) => sum(a.map((x, i) => a.slice(0, i).filter((y) => x === y).length)),
  `int f[201]={},k=0;
for(auto x:a){k+=f[x+100];++f[x+100];}
cout<<k;`,
)
add(
  '反向搭档',
  '统计元素和为零的位置对数，只计 i < j，要求一次扫描。',
  '目标搭档是哪个数？',
  '查看相反数已出现几次。零与自己互为相反数，所以也必须先查再记。',
  (a) => sum(a.map((x, i) => a.slice(i + 1).filter((y) => x + y === 0).length)),
  'int f[201]={},k=0;\nfor(auto x:a){k+=f[100-x];++f[100+x];}\ncout<<k;',
)
add(
  '最热频率',
  '输出出现次数最多的数，并列取最小值。',
  '能否让遍历顺序负责处理平局？',
  '从小到大扫描频次表。只有严格超过当前最高频次时才替换答案。',
  (a) =>
    sorted(a).reduce((x, y) =>
      a.filter((v) => v === x).length >= a.filter((v) => v === y).length ? x : y,
    ),
  freq + 'int p=0;\nfor(int i=1;i<=200;++i) if(f[i]>f[p]) p=i;\ncout<<p-100;',
)
add(
  '首个唯一值',
  '输出原顺序中首个仅出现一次的数，不存在输出 NA。',
  '第一次看到一个数能断言它唯一吗？',
  '先完整统计。第二遍按照原顺序查询，输出第一项频次为一的值。',
  (a) => a.find((x) => a.indexOf(x) === a.lastIndexOf(x)) ?? 'NA',
  freq +
    'bool found=false;\nfor(auto x:a) if(f[x+100]==1){cout<<x;found=true;break;}\nif(!found) cout<<"NA";',
)
add(
  '正数缺口',
  '求没有出现在序列里的最小正整数。',
  'n 个数能占满前 n+1 个正整数吗？',
  '只需标记 1～n。若全部出现则答案为 n+1；忽略零、负数与更大值。',
  (a) => Array.from({ length: a.length + 1 }, (_, i) => i + 1).find((x) => !a.includes(x)),
  `vector<bool> seen(n+2);
for(auto x:a) if(x>0 && x<=n) seen[x]=true;
int i=1;
while(seen[i]) ++i;
cout<<i;`,
)
add = word(16, 3)
add(
  '最短循环节',
  '输出能够重复若干次恰好得到原串的最短非空片段的长度，允许只重复一次。',
  '片段长度必须整除什么？',
  '从小到大枚举串长的因数。每个位置应等于它在第一段的对应字符，首次全部符合即为答案。',
  (s) =>
    Array.from({ length: s.length }, (_, i) => i + 1).find(
      (n) => s.length % n === 0 && s.slice(0, n).repeat(s.length / n) === s,
    ),
  `int n=s.size();
for(int k=1;k<=n;++k){
    if(n%k) continue;
    bool ok=true;
    for(int i=k;i<n;++i) if(s[i]!=s[i%k]) ok=false;
    if(ok){cout<<k;break;}
}`,
  ['abcabc', 'ababab'],
)
add(
  '无重复窗口',
  '输出所有字符各不相同的最长连续子串长度。',
  '遇到窗口内重复字符时，左端点移到哪里？',
  '记住每个字符上一次出现的位置。左端跳到重复点之后，但决不能向左倒退。',
  (s) => {
    let k = 0
    for (let i = 0; i < s.length; i++) {
      let t = new Set()
      for (const c of s.slice(i)) {
        if (t.has(c)) break
        t.add(c)
      }
      k = Math.max(k, t.size)
    }
    return k
  },
  `vector<int> last(26,-1);
int l=0,best=0;
for(int i=0;i<int(s.size());++i){
    int k=s[i]-'a';
    l=max(l,last[k]+1);
    last[k]=i;
    best=max(best,i-l+1);
}
cout<<best;`,
  ['abba', 'abcdef'],
)
add(
  '镜像修复',
  '最少修改几个位置的字符可将串变成回文？',
  '一处修改能修复几对不匹配？',
  '一对不相等的对称字符至少改一个，改一个也足够。各对互不重叠，只扫描前半段。',
  (s) => [...s].filter((c, i) => c !== s.at(-1 - i)).length / 2,
  'int n=s.size(),k=0;\nfor(int i=0;i<n/2;++i) k+=s[i]!=s[n-1-i];\ncout<<k;',
)
add = arr(16, 3)
add(
  '最长交替',
  '输出正负严格交替且不含零的最长连续片段长度，允许单个非零元素。全零输出 0。',
  '遇到零要保留之前的长度吗？',
  '零使当前长度归零。非零且与上项异号才延长，否则从一开始。',
  (a) => {
    let k = 0
    for (let i = 0; i < a.length; i++)
      if (a[i]) {
        let j = i + 1
        while (j < a.length && a[j] * a[j - 1] < 0) j++
        k = Math.max(k, j - i)
      }
    return k
  },
  `int cur=0,best=0;
for(int i=0;i<n;++i){
    if(a[i]==0) cur=0;
    else if(i && a[i]*a[i-1]<0) ++cur;
    else cur=1;
    best=max(cur,best);
}
cout<<best;`,
)
add(
  '连续零和纪录',
  '输出和为零的最长非空连续区间的长度，不存在输出 0。',
  '两个相等的前缀和说明什么？',
  '相等前缀之间的区间和为零。记录每个前缀和第一次出现的位置，别忘了空前缀在位置零。',
  (a) => {
    let k = 0
    for (let i = 0; i < a.length; i++)
      for (let j = i + 1; j <= a.length; j++) if (!sum(a.slice(i, j))) k = Math.max(k, j - i)
    return k
  },
  `vector<int> first(20001,-1);
int p=10000,best=0;
first[p]=0;
for(int i=1;i<=n;++i){
    p+=a[i-1];
    if(first[p]<0) first[p]=i;
    else best=max(best,i-first[p]);
}
cout<<best;`,
)
add = arr(17, 3)
add(
  '严格山峰',
  '输出严格高于左右邻居的内部元素个数，端点不参与。',
  '峰顶平台算山峰吗？',
  '只检查有两个邻居的位置。左右都要严格小于当前项，平台不计入。',
  (a) => a.filter((x, i) => x > a[i - 1] && x > a[i + 1]).length,
  'int k=0;\nfor(int i=1;i+1<n;++i) k+=a[i]>a[i-1] && a[i]>a[i+1];\ncout<<k;',
)
add(
  '逆序对复盘',
  '输出满足 i < j 且前项严格大于后项的下标对数。',
  '相等的一对能计入吗？',
  '每个左端点只查看右侧元素。n 最多 100，至多 4950 次比较，双重循环足够。',
  (a) => sum(a.map((x, i) => a.slice(i + 1).filter((v) => v < x).length)),
  'int k=0;\nfor(int i=0;i<n;++i)\n    for(int j=i+1;j<n;++j) k+=a[i]>a[j];\ncout<<k;',
)
add(
  '只删一项',
  '必须删去恰好一个元素，输出剩余元素之和的最大值。删空时和为 0。',
  '全为正数时也必须删吗？',
  '总和固定，删掉最小值剩余最大。最小值重复出现也只能减一次。',
  (a) => sum(a) - Math.min(...a),
  'cout<<accumulate(a.begin(),a.end(),0LL)-*min_element(a.begin(),a.end());',
)
add(
  '最短达标段',
  '输出和至少为 10 的最短连续非空区间长度，若不存在输出 0。',
  '包含负数时，延长区间一定增加总和吗？',
  '枚举左端点并累加右端点。第一次达标就是该起点的最短长度，答案哨兵要大于 n。',
  (a) => {
    for (let k = 1; k <= a.length; k++)
      for (let i = 0; i + k <= a.length; i++) if (sum(a.slice(i, i + k)) >= 10) return k
    return 0
  },
  `int best=n+1;
for(int l=0;l<n;++l){
    int total=0;
    for(int r=l;r<n;++r){
        total+=a[r];
        if(total>=10){best=min(best,r-l+1);break;}
    }
}
cout<<(best>n?0:best);`,
  [[10], [-9, 5, 5], [1, 2, 3, 4]],
)

// Edge cases added after the original samples to keep the first example stable.
Q[0].push('-500 0 500|0', '4 9 4|4', '-500 -499 -498|-499')
Q[1].push('7 29 30 33 36 597 600 603|2', '3 31 35 37|0', '4 3 9 27 39|1')
Q[2].push('aaab|a3b1', 'abbba|a1b3a1', 'zzzzzzzzzzza|z11a1')
Q[3].push('4 -9 -8 -3 -10|-3', '6 -4 2 3 -1 2 -8|6', '3 5 -1 5|9')
Q[4].push('abccba|-', 'aaab|ab', 'xyyxxzz|x')
Q[5].push('-100 -100|-200', '0 0|0', '99 -100|-1', '-8 -3|-11')
Q[6].push('1 1000 1|999', '5 4 5|1', '9 2 2|7')
Q[7].push('1 10000|1', '4 1 3 5 7|0', '5 8 1 10 13 2|3')
Q[8].push('aaaa|1', 'aabbccaa|4', 'abbb|2')
Q[9].push('4 -1 -2 -3 -4|-10', '3 0 -1 0|-1', '4 -3 1 -3 9|-5')
Q[10].push('abccba|0', 'a|1', 'abcdd|3')
