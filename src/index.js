'use strict'

/**
 * @weibaohui/dsh-fde-tools — 宿主半。
 *
 * 全家桶引导：client 半的面板经 /dsh-fde-tools/api 查成员安装状态、
 * 触发补装（pnpm add + 追加 dsh.profile.bundles，见 installer.js）。
 * 宿主 apply 时拍一次 boot bundles 快照，用于「装好了、待重启」的判定。
 */

const installer = require('./installer')
const restart = require('./restart')

// ── DSH 0.3 宿主鉴权契约 ─────────────────────────────────────────────────
// 0.3.x 移除了 connection.requestRejection：webServer 按路由 auth:'required'
// 在进入 handler 前完成 Host/Origin + 凭据准入，并把准入的 Peer 作为末尾参数
// 传入。旧宿主（<= 0.2.2）只传 (req, res)，继续用 requestRejection 兜底。
// 任何拒绝都返回非空 JSON；访问/调用抛错一律 fail-closed 403。

function normalizeAuthStatus(status) {
  return typeof status === 'number' && Number.isInteger(status) && status >= 400 && status <= 599 ? status : 403
}

function authErrorMessage(status) {
  if (status === 401) return 'unauthorized: connection trust check rejected the request'
  if (status === 503) return 'authentication unavailable: connection trust check failed'
  return 'forbidden: connection trust check rejected the request'
}

function sendAuthError(res, status, error) {
  const safe = normalizeAuthStatus(status)
  const message = typeof error === 'string' && error !== '' ? error : authErrorMessage(safe)
  try {
    res.writeHead(safe, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
    res.end(JSON.stringify({ error: message }))
  } catch { /* 客户端早断：响应写不回去就算了 */ }
}

function resolvePermissionRejection(ctx, req, hasPeerArg, peer) {
  // 宿主对象上的任何 getter（connection / requestRejection / admit / peer.principal
  // / peer.signal）抛错或 requestRejection 调用抛错，一律 fail-closed 403 JSON。
  try {
    if (hasPeerArg) {
      if (peer === null || typeof peer !== 'object') {
        return { status: 403, error: 'forbidden: authenticated peer required' }
      }
      const principal = peer.principal
      if (principal === null || typeof principal !== 'object' || principal.kind !== 'owner') {
        return { status: 403, error: 'forbidden: owner access required' }
      }
      const signal = peer.signal
      if (signal !== undefined && signal !== null && signal.aborted === true) {
        return { status: 401, error: 'unauthorized: peer is no longer active' }
      }
      return undefined
    }
    const connection = ctx.connection
    if (connection === undefined || connection === null) return undefined
    const requestRejection = connection.requestRejection
    if (typeof requestRejection !== 'function') {
      // 只有 admit() 的过渡宿主本应经 webServer 传入 peer；没有 peer 就 fail-closed。
      // 两者都没有的更早宿主没有鉴权栅栏，保持放行。
      if (typeof connection.admit === 'function') {
        return { status: 403, error: 'forbidden: authenticated peer required' }
      }
      return undefined
    }
    const rejection = requestRejection.call(connection, req)
    if (rejection === undefined || rejection === null) return undefined
    const status = normalizeAuthStatus(rejection)
    return { status, error: authErrorMessage(status) }
  } catch {
    return { status: 403, error: 'forbidden: connection trust check failed' }
  }
}

module.exports = {
  name: 'dsh-fde-tools',
  inject: ['webServer', 'connection'],

  apply(ctx) {
    let bootState = { bundles: new Set(), versions: new Map() }
    try { bootState = installer.captureBootState() } catch (error) {
      console.error('[dsh-fde-tools] boot state snapshot:', error && error.message)
    }

    let mutating = false // 安装/更新串行闸
    let restarting = false // 重启已安排（自还会 SIGTERM，只防重复点击）
    const sendJson = (res, code, payload) => {
      try {
        res.writeHead(code, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify(payload))
      } catch { /* 客户端早断：响应写不回去就算了 */ }
    }
    const readJsonBody = (req) => new Promise((fulfil, reject) => {
      let size = 0
      const chunks = []
      req.on('data', (chunk) => {
        size += chunk.length
        if (size > 64 * 1024) { reject(new Error('request body too large')); req.destroy(); return }
        chunks.push(chunk)
      })
      req.on('end', () => {
        const bufs = chunks.map((c) => (Buffer.isBuffer(c) ? c : Buffer.from(c)))
        try { fulfil(bufs.length === 0 ? {} : JSON.parse(Buffer.concat(bufs).toString('utf8'))) }
        catch (error) { reject(new Error(`invalid JSON body: ${error && error.message}`)) }
      })
      req.on('error', reject)
    })

    ctx.effect(() => ctx.webServer.register({
      kind: 'prefix',
      path: '/dsh-fde-tools/api',
      // 新宿主（0.3.x）由 webServer 按 auth:'required' 完成准入并传入 owner
      // peer；旧宿主只传 (req, res)，由 resolvePermissionRejection 回退到
      // connection.requestRejection。新宿主路径绝不触碰 connection API。
      auth: 'required',
      handler: async (req, res, ...hostArgs) => {
        const authError = resolvePermissionRejection(
          ctx,
          req,
          hostArgs.length > 0,
          hostArgs[hostArgs.length - 1],
        )
        if (authError !== undefined) {
          sendAuthError(res, authError.status, authError.error)
          return
        }
        const url = new URL(req.url || '/', 'http://dsh.local')
        const apiPath = url.pathname.replace(/\/+$/, '')
        try {
          if (req.method === 'GET' && apiPath.endsWith('/dsh-fde-tools/api/status')) {
            installer.ensurePnpm().catch(() => {}) // 后台先把 pnpm 探好，status 不等它
            const payload = installer.status(null, bootState)
            payload.boot = restart.BOOT_ID
            payload.restart = restart.status()
            sendJson(res, 200, payload)
            return
          }
          if (req.method === 'GET' && apiPath.endsWith('/dsh-fde-tools/api/check-updates')) {
            sendJson(res, 200, await installer.checkUpdates(null))
            return
          }
          if (req.method === 'POST' && (apiPath.endsWith('/dsh-fde-tools/api/install') || apiPath.endsWith('/dsh-fde-tools/api/update'))) {
            const isUpdate = apiPath.endsWith('/api/update')
            if (mutating) { sendJson(res, 409, { error: '已有一次安装/更新在进行中' }); return }
            const body = await readJsonBody(req).catch(() => ({}))
            const names = Array.isArray(body && body.names) ? body.names.filter((n) => typeof n === 'string') : null
            mutating = true
            try {
              const result = isUpdate
                ? await installer.update(null, names)
                : await installer.install(null, names)
              sendJson(res, result.ok ? 200 : 500, result)
            } finally { mutating = false }
            return
          }
          if (req.method === 'POST' && apiPath.endsWith('/dsh-fde-tools/api/restart')) {
            const rst = restart.status()
            if (!rst.allowed) { sendJson(res, 403, { error: `dsh 由 ${rst.supervisor} 守护，一键重启已停用（会跟守护进程打架），请用系统服务方式重启` }); return }
            if (restart.detectedDebugger() !== null) { sendJson(res, 403, { error: 'dsh 正被调试器附着，已停用一键重启' }); return }
            if (!restart.trustedRequest(req)) { sendJson(res, 403, { error: 'restart is limited to same-origin loopback requests' }); return }
            if (mutating) { sendJson(res, 409, { error: '安装/更新进行中，请等它结束后再重启' }); return }
            if (restarting) { sendJson(res, 409, { error: '重启已安排' }); return }
            restarting = true
            try {
              const result = restart.schedule(restart.servingPort(req))
              sendJson(res, 202, { ok: true, boot: restart.BOOT_ID, pid: result.pid, helperPid: result.helperPid, logErr: result.logErr })
            } catch (error) {
              restarting = false
              sendJson(res, 500, { error: String((error && error.message) || error) })
            }
            return
          }
          sendJson(res, 404, { error: 'not found' })
        } catch (error) { sendJson(res, 400, { error: String(error && error.message || error) }) }
      },
    }), 'dsh-fde-tools: api route')
  },
}
