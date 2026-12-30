# 北洋练习室 · C++ 编程训练

中文静态学习工具，面向有 Python 基础的 C++ 初学者。18 节自定进度课程、11 个练习、错题本、代码草稿、提示与 120 分钟模拟考试。题目均为自编练习，不代表任何学校的试题、评分办法或招生政策。

## 本地运行

安装 Python 3 后，在仓库根目录运行以下命令。Windows 也可用 py 代替 python。

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

在新版桌面 Edge 或 Chrome 打开 <http://127.0.0.1:8000/>。不要直接双击 HTML，浏览器会限制本地文件读取工具链。按 Ctrl+C 停止本地服务。

学习台 → 两数相加 → 运行 → 修改输出表达式 → 提交判题。切题前等当前判题完成。模考可暂停，未暂停时关闭页面仍计时，按已提交通过的题目计分。测试点有限，评分仅供自测。

## GitHub Pages

使用 main 分支的 /docs 目录。Settings → Pages → Build and deployment → Deploy from a branch → main → /docs → Save。静态资源全用相对路径，已包含 .nojekyll。无需自定义 Actions 工作流、构建命令、API 密钥、外部 CDN 或 Git LFS。发布后使用 Pages 设置中显示的地址。

## 运行环境与隐私

- Clang C++17 / C++20 编译至 wasm32-wasi，第一次使用下载约 28 MiB。需较多内存，桌面编译器特有头文件、系统调用和部分语言库特性可能不兼容。编译和执行均在浏览器 Worker 中完成，程序线性内存限制 128 MiB，每组运行约 3 秒，编译器本身另需内存。只运行自己信任的代码。
- JSCPP 只支持部分基础语法，整次限 6 秒，跳过大型测试。建议优先使用 Clang。
- 应用不上传练习代码和进度。托管商会接收正常资源请求。学习记录保存在当前浏览器的 localStorage，同一域名下的其他项目可能共享存储，勿写入隐私或凭据。清空浏览数据会丢失进度。请在档案页定期导出 JSON，只恢复本人本公开版的备份。不同设备之间没有自动同步。请勿将备份提交到仓库。
- “请 ChatGPT 辅导”只生成可编辑的提示文本。检查隐私后手动粘贴，不会自动发送或调用 API。

## 来源及许可

课程、界面与练习为本项目编写。未对项目原创部分授予额外开源许可。第三方代码各自沿用原许可证。docs/LICENSE 仅属于 clang-wasm。

- [@live-codes/clang-wasm 0.3.0](https://www.npmjs.com/package/@live-codes/clang-wasm/v/0.3.0) 提供 Clang、LLD、内存文件系统及 sysroot。完整上游通告见 [THIRD-PARTY-NOTICES](docs/THIRD-PARTY-NOTICES.md)，许可文本与署名随 docs 分发。
- 本项目在 compiler.js 中对工具链封装加入执行阶段通知、编译产物复用、链接内存与输出限制。clang-*.bin 是原始资源按最多 1,500,000 字节拆出的块，compiler.js 清单记录对应关系和顺序，按需加载。工作线程中的虚拟资源请求只从这些资源读取。
- [JSCPP 2.0.9](https://www.npmjs.com/package/JSCPP/v/2.0.9) 和相关依赖的许可见 [LICENSES](docs/LICENSES.txt)。
- [GitHub Pages 发布源说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [托管限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
