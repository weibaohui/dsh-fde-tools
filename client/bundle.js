/* Generated from client/index.js by scripts/build-client.mjs — do not edit by hand.
 * Regenerate with: npm run build:client
 */
window.__ModuleLoader__.load({
  id: "@weibaohui/dsh-fde-tools",
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" })
    var React = require("react")
    'use strict'

    /**
     * @weibaohui/dsh-fde-tools — Client half
     *
     * 设置页区块（settings.section 槽位，dsh-kb 同款）：全家桶成员清单——
     *  - 已装显示版本 chip，缺失给「安装」按钮，右上「补装」一键带齐；
     *  - pnpm add 宿主侧执行，装完提示重启生效；
     *  - boot 时不在 bundles 的已装成员标「待重启」。
     *
     * 数据通道：宿主同源路由 /dsh-fde-tools/api。
     * 自包含：只依赖注入的 react（createElement/hooks），不用 react-dom 等平台模块。
     */

    // API 基址随页面走：子路径反代（如 https://host/app/dsh/）下，绝对路径 /dsh-fde-tools/api
    // 会打到站点根而 404。与宿主官方客户端一致，用 document.baseURI 推导（dsh-sync#14 同款）。
    const API = (() => {
      try {
        const base = (typeof document !== 'undefined' && document.baseURI) || (typeof location !== 'undefined' ? location.href : '/')
        return new URL('dsh-fde-tools/api', new URL('.', base)).pathname.replace(/\/+$/, '')
      } catch { return '/dsh-fde-tools/api' }
    })()

    /** 一键重启只在本机直连时可用（服务端同样只认 loopback 直连）；网关/局域网打开则隐藏按钮。 */
    const loopbackHost = () => typeof location === 'object' && (location.hostname === 'localhost' || location.hostname === '::1' || /^127\./.test(location.hostname))

    async function readJson(res) {
      const text = await res.text()
      try { return JSON.parse(text) } catch { return null }
    }

    const styles = {
      _head: null,
      insert(css) {
        if (typeof document === 'undefined') return
        if (!this._head) {
          const style = document.createElement('style')
          style.setAttribute('data-plugin', 'dsh-fde-tools')
          document.head.appendChild(style)
          this._head = style
        }
        this._head.textContent = css
      },
    }

    styles.insert(`
    .fde-top{display:flex;align-items:center;gap:10px;margin:0 0 14px}
    .fde-hchip{font-size:11px;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));font-family:var(--ds-font-family-code,ui-monospace,monospace)}
    .fde-spacer{flex:1}
    .fde-btn{font-size:12px;padding:5px 12px;border-radius:7px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer;flex:none;transition:background .16s,border-color .16s}
    .fde-btn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 10%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-label-primary) 24%,var(--dsw-alias-border-l2))}
    .fde-btn:disabled{opacity:.5;cursor:default}
    .fde-btn.primary{color:var(--dsw-alias-brand-primary);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 40%,var(--dsw-alias-border-l2))}
    .fde-btn.primary:hover:not(:disabled){border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l2))}
    .fde-banner{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 35%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent);border-radius:10px;padding:10px 14px;margin:0 0 14px;font-size:12.5px}
    .fde-banner.err{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary,#d9534f) 45%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#d9534f) 8%,transparent)}
    .fde-hint{font-size:11.5px;color:var(--dsw-alias-label-secondary)}
    .fde-row{display:flex;gap:12px;align-items:flex-start;padding:14px 0;border-bottom:1px solid var(--dsw-alias-border-l2)}
    .fde-row:last-child{border-bottom:0}
    .fde-row-icon{font-size:18px;line-height:1.4;flex:none;width:24px;text-align:center}
    .fde-row-main{flex:1;min-width:0}
    .fde-row-top{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
    .fde-row-label{font-size:13.5px;font-weight:600}
    .fde-row-name{font-size:11px;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));font-family:var(--ds-font-family-code,ui-monospace,monospace)}
    .fde-row-desc{font-size:12px;color:var(--dsw-alias-label-secondary);margin-top:4px;line-height:1.7}
    .fde-row-side{flex:none;display:flex;align-items:center;gap:8px;padding-top:1px}
    .fde-chip{font-size:11px;line-height:1.6;border-radius:999px;padding:1px 10px;border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);white-space:nowrap}
    .fde-chip.update{color:#b7791f;border-color:color-mix(in srgb,#b7791f 45%,var(--dsw-alias-border-l2))}
    .fde-chip.restart{color:var(--dsw-alias-brand-primary);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 40%,var(--dsw-alias-border-l2))}
    .fde-foot{font-size:11px;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));font-family:var(--ds-font-family-code,ui-monospace,monospace);margin-top:18px;word-break:break-all}
    .fde-spin{padding:28px 0;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));font-size:12px}
    .fde-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:8px 16px;font-size:12px;z-index:2147483600;box-shadow:0 4px 16px rgba(0,0,0,.18)}
    `)

    // ---------------------------------------------------------------------------
    // 设置页区块
    // ---------------------------------------------------------------------------

    function FdeSettingsSection() {
      const h = React.createElement
      const [st, setSt] = React.useState(null)
      const [upd, setUpd] = React.useState(null) // 检查更新结果（null=还没查过）
      const [busy, setBusy] = React.useState(false) // 有安装/更新在进行
      const [checking, setChecking] = React.useState(false)
      const [busyName, setBusyName] = React.useState(null)
      const [restarting, setRestarting] = React.useState(false)
      const [toast, setToast] = React.useState(null)
      const toastTimer = React.useRef(null)

      const showToast = (text) => {
        setToast(text)
        if (toastTimer.current) clearTimeout(toastTimer.current)
        toastTimer.current = setTimeout(() => setToast(null), 2600)
      }

      const refresh = React.useCallback(async () => {
        const d = await fetch(`${API}/status`).then(readJson).catch(() => null)
        // 鉴权拒绝等错误响应是 { error }、没有 pack；直接 setSt 会让下面 st.pack.filter 抛 TypeError。
        if (d && Array.isArray(d.pack)) setSt(d)
        else if (d && d.error) showToast(d.error)
        return d
      }, [])

      const checkUpdates = React.useCallback(async () => {
        const d = await fetch(`${API}/check-updates`).then(readJson).catch(() => null)
        if (d && !d.error) setUpd(d)
        else showToast((d && d.error) || '检查更新失败')
        return d
      }, [])

      React.useEffect(() => { refresh() }, [refresh])

      const afterMutate = async () => {
        await refresh()
        if (upd) checkUpdates() // 查过更新就静默刷新最新版信息
      }

      const mutate = async (path, names, focusName) => {
        if (busy || !names.length) return
        setBusy(true)
        setBusyName(focusName || '*')
        try {
          const r = await fetch(`${API}/${path}`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ names }),
          }).then(readJson).catch(() => null)
          if (!r) showToast('请求失败')
          else if (r.error) showToast(r.error)
          await afterMutate()
        } finally {
          setBusy(false)
          setBusyName(null)
        }
      }

      // 一键重启（机制同 dsh-market）：POST 成功/进程已死都进入轮询，boot 变了整页刷新。
      const doRestart = async () => {
        if (restarting || !st || typeof st.boot !== 'string') return
        setRestarting(true)
        const previousBoot = st.boot
        const awaitNewBoot = () => {
          const deadline = Date.now() + 60000
          const poll = () => {
            fetch(`${API}/status`).then((r) => r.json()).then((next) => {
              if (typeof next.boot === 'string' && next.boot !== previousBoot) { location.reload(); return }
              retry()
            }).catch(retry) // 网络错误=老进程已死，属重启进行中
          }
          const retry = () => {
            if (Date.now() > deadline) { setRestarting(false); showToast('等待 dsh 启动超时'); return }
            setTimeout(poll, 1500)
          }
          poll()
        }
        const requestRestart = async (attemptsLeft) => {
          try {
            const res = await fetch(`${API}/restart`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
            const body = await res.json().catch(() => ({}))
            if (res.status === 202 && body.ok === true) { awaitNewBoot(); return }
            if (res.status === 409 && attemptsLeft > 0) { setTimeout(() => requestRestart(attemptsLeft - 1), 1500); return }
            setRestarting(false)
            showToast('重启失败：' + String(body.error || `HTTP ${res.status}`))
          } catch { awaitNewBoot() } // 请求打出去进程就断：SIGTERM 竞速，视为重启已开始
        }
        requestRestart(10)
      }

      const missing = st ? st.pack.filter((p) => !p.installed) : []
      const outdated = upd ? upd.pack.filter((p) => p.outdated && (!st || st.pack.some((s) => s.name === p.name && s.installed))) : []
      const updByName = new Map(upd ? upd.pack.map((r) => [r.name, r]) : [])
      const pnpmReady = st ? !(st.pnpm && st.pnpm.ready === false) : true

      return h('div', null,
        h('div', { className: 'fde-top' },
          st && st.profile && h('span', { className: 'fde-hchip' }, st.profile.name || ''),
          st && h('span', { className: 'fde-hchip' }, `${st.installedCount}/${st.pack.length} 已装`),
          st && st.requiredMissing > 0 && h('span', { className: 'fde-chip update' }, '必装未装'),
          upd && upd.outdatedCount > 0 && h('span', { className: 'fde-chip update' }, `${upd.outdatedCount} 个可更新`),
          h('span', { className: 'fde-spacer' }),
          h('button', { className: 'fde-btn', disabled: checking || busy, onClick: checkUpdates }, checking ? '检查中…' : '检查更新'),
          outdated.length > 0 && pnpmReady && h('button', {
            className: 'fde-btn primary', disabled: busy,
            onClick: () => mutate('update', outdated.map((p) => p.name)),
          }, busy ? '安装中…' : `更新 ${outdated.length} 个`),
          st && missing.length > 0 && pnpmReady && h('button', {
            className: 'fde-btn primary', disabled: busy,
            onClick: () => mutate('install', missing.map((p) => p.name)),
          }, busy ? '安装中…' : `补装 ${missing.length} 个`),
        ),
        st && st.error && h('div', { className: 'fde-banner err' }, st.error),
        st && st.pnpm && st.pnpm.ready === false && h('div', { className: 'fde-banner err' }, st.pnpm.error),
        st && st.needsRestartCount > 0 && h('div', { className: 'fde-banner' },
          h('span', null, '重启 dsh 后生效'),
          st.restart && st.restart.allowed && loopbackHost() && h('button', {
            className: 'fde-btn primary', disabled: restarting || busy,
            onClick: doRestart,
          }, restarting ? '正在重启…' : '立即重启'),
          st.restart && st.restart.allowed && !loopbackHost() && h('span', { className: 'fde-hint' }, '用 http://127.0.0.1 打开 dsh 才能一键重启'),
          st.restart && !st.restart.allowed && h('span', { className: 'fde-hint' }, `dsh 由 ${st.restart.supervisor} 守护，请用系统服务方式重启`),
        ),
        !st && h('div', { className: 'fde-spin' }, '读取中…'),
        st && st.pack.map((p) => {
          const u = updByName.get(p.name)
          return h('div', { className: 'fde-row', key: p.name },
            h('div', { className: 'fde-row-icon' }, p.icon),
            h('div', { className: 'fde-row-main' },
              h('div', { className: 'fde-row-top' },
                h('span', { className: 'fde-row-label' }, p.label),
                h('span', { className: 'fde-row-name' }, p.name),
              ),
              h('div', { className: 'fde-row-desc' }, p.desc),
            ),
            h('div', { className: 'fde-row-side' },
              p.installed && p.needsRestart && h('span', { className: 'fde-chip restart' }, '待重启'),
              p.installed && !p.needsRestart && u && u.outdated && h('span', { className: 'fde-chip update' }, `已装 ${p.version || ''} → ${u.latest}`.trim()),
              p.installed && !p.needsRestart && !(u && u.outdated) && h('span', { className: 'fde-chip' }, `已装 ${p.version || ''}`.trim()),
              p.installed && u && u.outdated && pnpmReady && h('button', {
                className: 'fde-btn primary', disabled: busy,
                onClick: () => mutate('update', [p.name], p.name),
              }, busy && busyName === p.name ? '更新中…' : '更新'),
              !p.installed && pnpmReady && h('button', {
                className: 'fde-btn primary', disabled: busy,
                onClick: () => mutate('install', [p.name], p.name),
              }, busy && busyName === p.name ? '安装中…' : '安装'),
              !p.installed && !pnpmReady && h('span', { className: 'fde-chip' }, '未安装'),
            ),
          )
        }),
        st && st.profile && h('div', { className: 'fde-foot' }, st.profile.dir),
        toast && h('div', { className: 'fde-toast' }, toast),
      )
    }

    module.exports = {
      name: '@weibaohui/dsh-fde-tools',
      inject: ['slots'],

      apply(ctx) {
        // 不 return 任何值（cordis-plugin-loader 把 apply 返回值当 disposable/effect）。
        const slots = ctx.get('slots')
        if (slots === undefined) return

        // 设置页「FDE 工具箱」区块（dsh-kb 同款槽位注册）
        try {
          ctx.slots.inject('settings.section', () => ctx.slots.register({
            name: 'settings.section',
            id: '@weibaohui/dsh-fde-tools',
            order: 66,
            label: () => 'FDE 工具箱',
            inject: () => ({}),
          }, function FdeToolsSettingsSlot() {
            return React.createElement(FdeSettingsSection)
          }))
        } catch (e) { console.error('[dsh-fde-tools] settings section inject:', e) }
      },
    }

    return module.exports
  }
})
