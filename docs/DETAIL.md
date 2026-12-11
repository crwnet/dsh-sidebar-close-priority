# ⌘W 优先关闭侧边栏页面 / Close sidebar page first

## 行为 / Behavior

内置的 `page.close` 命令（桌面端默认 ⌘W，菜单中为"关闭页面或窗口"）原本只在键盘焦点位于右侧边栏页面内部时才关闭该页面，否则直接关闭整个窗口。

本插件包装该命令的解析逻辑，改为：

1. 有模态框（设置、快捷键等）打开时：仍然关闭模态框（原行为）。
2. 右侧边栏展开且当前有可关闭的页面时：**优先关闭该页面／标签**——无论焦点在聊天输入框还是其他地方；若当前只剩引导页（guide），则收起右侧边栏。
3. 右侧边栏收起、展开但没有可关闭页面时：保持原行为（桌面端关闭整个窗口）。

该行为跟随命令的按键绑定：在"设置 → 通用 → 快捷键"中重新绑定"关闭当前页面／窗口"后，新的优先级行为会应用到新按键上。

## Limitations

- 仅作用于右侧边栏；左侧栏不受影响（左侧栏仍用 ⌘B 切换，⌘W 在仅左侧栏打开时仍会关闭窗口）。
- 在浏览器（Web 运行时）中 ⌘W 由浏览器本身处理，应用无法拦截；此改动作用于 Web 端"关闭当前页面／窗口"的绑定键（默认 ⌥⌘W）。
- 实现方式是在运行时读取快捷键注册表的私有命令表并替换 `page.close` 的 `resolve`。DSH 大版本升级后若内部结构变化，插件会静默失效（控制台会有提示），需要重新适配。

## Limitations (English)

The stock `page.close` command (⌘W on Desktop) closes a right-sidebar page only when focus is inside it; otherwise it closes the whole window. This plugin wraps its resolver: an open modal still closes first; an expanded right sidebar with a closable page is closed instead of the window (a lone guide pane collapses the sidebar); a collapsed sidebar or no closable page keeps the original window-close behavior.

Scope and caveats: right sidebar only (the left sidebar still toggles with ⌘B); in a browser ⌘W belongs to the browser itself, so on Web the change applies to the command's ⌥⌘W binding; the wrapper reaches a private registry field and deactivates silently if a future DSH release changes that structure.