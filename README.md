# dsh-sidebar-close-priority

DeepSeek Harness 插件：右侧边栏展开时，⌘W（"关闭当前页面／窗口"）优先关闭侧边栏当前页面，而不是直接关闭整个窗口。

A DeepSeek Harness client plugin: while the right sidebar is expanded, Cmd+W
(the built-in "Close current page or window" command) closes the sidebar's
current page instead of closing the whole window.

## Why

The stock `page.close` command (⌘W on Desktop) closes a right-sidebar page
only when keyboard focus is inside that page; from anywhere else — typically
the chat input — it closes the entire window. The tooltip on a tab's close
button ("Close ⌘W") does not mention that focus requirement, so the shortcut
feels broken exactly when the sidebar is open.

## Behavior

This plugin wraps the command's resolver; everything else stays untouched:

1. A modal (Settings, Shortcuts, …) is open → the modal closes first (unchanged).
2. Right sidebar expanded with a closable page → ⌘W closes that page/tab even
   when focus is in the chat input; a lone guide pane collapses the sidebar.
3. Right sidebar collapsed, or expanded without a closable page → the original
   behavior (Desktop closes the window).

The behavior follows the command's key binding: rebinding "Close current page
or window" in Settings → General → Shortcuts keeps this priority on whatever
key it is bound to. The native menu item "Close Page or Window" gets the same
behavior.

## Install

Install from this repository with the plugin manager (or **Plugins → Add
plugin** with the GitHub spec):

```
github:crwnet/dsh-sidebar-close-priority
```

## Scope & limitations

- Right sidebar only; the left sidebar still toggles with ⌘B, and ⌘W with only
  the left sidebar open still closes the window.
- In a browser the ⌘W key belongs to the browser itself and cannot be
  intercepted; on Web the change applies to the command's ⌥⌘W binding.
- The wrapper reaches the shortcut registry's private command table (the only
  way to adjust an existing command's resolver) and deactivates silently, with
  a console warning, if a future DSH release changes that structure.

## License

MIT