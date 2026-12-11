/**
 * Client module: make the built-in `page.close` command (⌘W on Desktop)
 * preferentially close the right sidebar's current page.
 *
 * The stock command only closes a right-sidebar page when keyboard focus is
 * inside that page; from anywhere else (typically the chat input) it closes
 * the whole window. This module wraps that command's resolve so that while
 * the right sidebar is expanded and shows a closable page, the shortcut
 * closes that page first. Every other case — open modal, collapsed sidebar,
 * no closable page, web runtime quirks — falls through to the original
 * resolver, so window close, modal close, and the stale-page guard keep
 * working exactly as before.
 *
 * The wrapper follows the command's effective binding: rebinding the
 * "Close current page or window" command in Settings keeps the new
 * priority behavior on whatever key it is bound to.
 */
window.__ModuleLoader__.load({
  id: 'dsh-sidebar-close-priority',
  factory() {
    const WRAPPED = '@@dshSidebarClosePriorityWrapped';
    return {
      inject: ['shortcuts', 'sidebarRight'],
      apply(ctx) {
        const timers = new Set();
        let disposed = false;
        ctx.effect(() => {
          // The shortcut service keeps its command table private; reaching
          // through it is the only way to adjust an existing command's
          // resolver, so every access is guarded and failure stays inert.
          const registry = ctx.shortcuts.registry;
          const commands = registry === undefined ? undefined : registry.commands;
          const wrap = (command) => {
            if (command === undefined) return false;
            if (command[WRAPPED] === true) return true;
            if (typeof command.resolve !== 'function') return false;
            const original = command.resolve;
            command[WRAPPED] = true;
            command.resolve = (context) => {
              if (!disposed && context.modal === null) {
                try {
                  const sidebar = ctx.sidebarRight;
                  if (sidebar !== undefined && typeof sidebar.isExpanded === 'function'
                    && sidebar.isExpanded()) {
                    const target = sidebar.commandTarget(context.target);
                    if (target !== undefined && sidebar.canCloseTarget(target)) {
                      return { status: 'handled', run: () => { sidebar.closeTarget(target); } };
                    }
                  }
                } catch (error) {
                  console.error('dsh-sidebar-close-priority: falling back to the original page.close behavior', error);
                }
              }
              return original.call(command, context);
            };
            return true;
          };
          let attempts = 0;
          const tryWrap = () => {
            if (commands !== undefined) return wrap(commands.get('page.close'));
            return false;
          };
          const schedule = () => {
            // ui-sidebar-right normally registers its command before this
            // plugin activates (cordis waits for the sidebarRight service);
            // retry briefly in case ordering ever differs.
            const handle = setTimeout(() => {
              timers.delete(handle);
              if (disposed || tryWrap()) return;
              if (attempts++ < 120) schedule();
              else console.warn('dsh-sidebar-close-priority: page.close command not found; staying inactive');
            }, 50);
            timers.add(handle);
          };
          if (!tryWrap()) schedule();
          return () => {
            disposed = true;
            for (const handle of timers) clearTimeout(handle);
            timers.clear();
          };
        }, 'sidebar-close-priority: page.close wrapper');
      },
    };
  },
});