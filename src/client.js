// The plugin's client half: it contributes the configuration page that the Plugins page
// shows for the `dsh-screen` row. Without a registration in `plugins.row.config` the page
// has no configure control at all, no matter what the Host exposes.
//
// Loaded by the browser module table (`window.__ModuleLoader__`), so React comes from the
// host and nothing here is bundled or built.
//
// Styling copies the host's alias tokens and control shapes (the same ones the official
// settings pages and dsh-ego-browser use). Enumerated fields are segmented buttons on
// purpose: a native <select> popup is drawn by the OS and ignores the page theme, which is
// what made it white-on-white in a dark theme.
window.__ModuleLoader__.load({
  id: 'dsh-screen',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const CSS = `
.dsh-screen-cfg { display: flex; flex-direction: column; gap: 16px; max-width: 820px; font-size: 13px; color: var(--dsw-alias-label-primary); }
.dsh-screen-cfg .cfg-card { border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-alias-bg-layer-3); padding: 14px 16px; }
.dsh-screen-cfg .cfg-card-title { margin: 0 0 6px; font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-secondary); }
.dsh-screen-cfg .cfg-row { display: flex; align-items: center; gap: 16px; padding: 7px 0; border-top: 1px solid var(--dsw-alias-border-l3); }
.dsh-screen-cfg .cfg-row:first-of-type { border-top: none; }
.dsh-screen-cfg .cfg-label { flex: 0 0 230px; color: var(--dsw-alias-label-primary); }
.dsh-screen-cfg .cfg-label-hint { margin-left: 6px; font-size: 12px; color: var(--dsw-alias-label-tertiary); }
.dsh-screen-cfg .cfg-control { flex: 1; display: flex; justify-content: flex-end; min-width: 0; }
.dsh-screen-cfg .cfg-control > * { max-width: 300px; }
.dsh-screen-cfg .cfg-input { width: 100%; padding: 6px 10px; font-size: 13px; font-family: inherit; box-sizing: border-box;
  border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-layer-3); color: var(--dsw-alias-label-primary); }
.dsh-screen-cfg .cfg-input:focus { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; border-color: var(--dsw-alias-brand-primary); }
.dsh-screen-cfg .cfg-input:disabled { opacity: .55; cursor: not-allowed; }
.dsh-screen-cfg .cfg-input::placeholder { color: var(--dsw-alias-label-tertiary); }
.dsh-screen-cfg .cfg-input[type="number"] { text-align: right; -moz-appearance: textfield; appearance: textfield; }
.dsh-screen-cfg .cfg-input[type="number"]::-webkit-outer-spin-button,
.dsh-screen-cfg .cfg-input[type="number"]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.dsh-screen-cfg .cfg-seg { display: inline-flex; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; overflow: hidden; }
.dsh-screen-cfg .cfg-seg-btn { appearance: none; font: inherit; font-size: 12px; padding: 5px 12px; cursor: pointer;
  border: 0; border-left: 1px solid var(--dsw-alias-border-l2);
  background: transparent; color: var(--dsw-alias-label-secondary); }
.dsh-screen-cfg .cfg-seg-btn:first-child { border-left: 0; }
.dsh-screen-cfg .cfg-seg-btn:hover { background: var(--dsw-alias-interactive-bg-hover); }
.dsh-screen-cfg .cfg-seg-btn[aria-pressed="true"] { background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-primary-foreground); }
.dsh-screen-cfg .cfg-seg-btn:disabled { opacity: .5; cursor: not-allowed; }
.dsh-screen-cfg .cfg-check { width: 16px; height: 16px; margin: 0; cursor: pointer; accent-color: var(--dsw-alias-brand-primary); }
.dsh-screen-cfg .cfg-status { margin: 0; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.dsh-screen-cfg .cfg-status[data-tone="error"] { color: var(--dsw-alias-label-error); }
.dsh-screen-cfg .cfg-note { margin: 0; font-size: 12px; color: var(--dsw-alias-label-tertiary); }
`

    /**
     * One editable field. `path` addresses the config key (nested keys walk into objects),
     * `kind` picks the control, `options` fills a segmented control, and `placeholder`
     * shows what an empty value means.
     */
    const GROUPS = [
      {
        title: '权限',
        fields: [
          { path: ['readOnly'], label: '只读模式', hint: '能看不能动', kind: 'bool' },
          { path: ['allowRisky'], label: '敏感动作免确认', hint: '不建议', kind: 'bool' },
          { path: ['confirm'], label: '确认方式', kind: 'enum', options: ['ask', 'token', 'off'] },
          { path: ['cancelOnEsc'], label: '按 Esc 中断动作', kind: 'bool' },
          { path: ['overlay'], label: '屏幕上显示「正在操作」状态条', kind: 'bool' },
          { path: ['overlayIdleMs'], label: '状态条停留', unit: '毫秒', kind: 'number', min: 400 },
        ],
      },
      {
        title: '观察与动作',
        fields: [
          { path: ['requireFreshLookSeconds'], label: '动手前必须看过屏幕', unit: '秒', kind: 'number', min: 0 },
          { path: ['freshLookScope'], label: '「看过」的范围', kind: 'enum', options: ['target', 'any'] },
          { path: ['settleMs'], label: '动作后等画面重绘', unit: '毫秒', kind: 'number', min: 0 },
          { path: ['typeDelayMs'], label: '逐字输入间隔', unit: '毫秒', kind: 'number', min: 0 },
          { path: ['maxSequenceSteps'], label: '一批最多几步', kind: 'number', min: 1 },
          { path: ['uiaMinControls'], label: 'UIA 至少几个控件才不截图', kind: 'number', min: 0 },
          { path: ['observeMaxWidth'], label: '自动截图最大宽度', kind: 'number', min: 320 },
          { path: ['observeMaxHeight'], label: '自动截图最大高度', kind: 'number', min: 240 },
        ],
      },
      {
        title: '截图与日志',
        note: '留空即用默认路径；当前实际路径可以在 screen_status 的返回里看到。',
        fields: [
          { path: ['shotDir'], label: '截图目录', kind: 'text', placeholder: '%TEMP%\\dsh-screen\\shots（默认）' },
          { path: ['shotRetentionHours'], label: '截图保留', unit: '小时', kind: 'number', min: 0 },
          { path: ['shotMaxFiles'], label: '最多保留张数', kind: 'number', min: 1 },
          { path: ['audit'], label: '记录审计日志', kind: 'bool' },
          { path: ['auditDir'], label: '审计日志目录', kind: 'text', placeholder: '截图目录的上一级（默认）' },
          { path: ['auditRetentionDays'], label: '日志保留', unit: '天', kind: 'number', min: 0 },
          { path: ['excludeProcesses'], label: '永不截图的程序', hint: '逗号分隔', kind: 'list' },
          { path: ['safeHotkeys'], label: '免确认的热键', hint: '逗号分隔', kind: 'list' },
        ],
      },
      {
        title: '哪些动作要确认',
        fields: [
          { path: ['sensitive', 'open'], label: '启动程序', kind: 'bool' },
          { path: ['sensitive', 'close'], label: '关闭窗口', kind: 'bool' },
          { path: ['sensitive', 'hotkey'], label: '白名单外的组合键', kind: 'bool' },
          { path: ['sensitive', 'shellType'], label: '往终端里打字', kind: 'bool' },
          { path: ['sensitive', 'dangerousName'], label: '「删除 / 提交」类控件', kind: 'bool' },
          { path: ['sensitive', 'passwordField'], label: '密码框写值', kind: 'bool' },
          { path: ['sensitive', 'clipboardSet'], label: '写剪贴板', kind: 'bool' },
          { path: ['sensitive', 'controlPath'], label: '按控件路径操作', kind: 'bool' },
        ],
      },
    ]

    /** Read a nested config value; never throws on a missing branch. */
    function readPath(value, path) {
      let node = value
      for (const key of path) {
        if (node === null || typeof node !== 'object') return undefined
        node = node[key]
      }
      return node
    }

    function ConfigView(props) {
      const form = props && props.form
      const [status, setStatus] = React.useState(null)

      if (props && props.view === 'summary') {
        return '看屏幕、点鼠标、敲键盘；敏感动作走宿主审批，动作记本地审计。'
      }
      if (!form) return null

      const snapshot = form.state || {}
      const value = snapshot.value || {}
      const writable = snapshot.writable !== false

      const commit = (path, next) => {
        setStatus({ tone: 'busy', text: '保存中…' })
        let pending
        try {
          pending = form.mutate([{ op: 'set', path: path, value: next }], snapshot.revision)
        } catch (error) {
          setStatus({ tone: 'error', text: String((error && error.message) || error) })
          return
        }
        Promise.resolve(pending).then((accepted) => {
          setStatus(accepted === false
            ? { tone: 'error', text: '宿主没有接受这次修改' }
            : { tone: 'ok', text: '已保存' })
        }).catch((error) => {
          setStatus({ tone: 'error', text: String((error && error.message) || error) })
        })
      }

      const control = (field) => {
        const current = readPath(value, field.path)
        const key = field.path.join('.')
        if (field.kind === 'bool') {
          return h('input', {
            key, type: 'checkbox', className: 'cfg-check', checked: current === true, disabled: !writable,
            onChange: (event) => commit(field.path, event.target.checked),
          })
        }
        if (field.kind === 'enum') {
          const active = current === undefined ? field.options[0] : String(current)
          return h('div', { key, className: 'cfg-seg', role: 'group' },
            field.options.map(option => h('button', {
              key: option, type: 'button', className: 'cfg-seg-btn',
              'aria-pressed': String(option === active), disabled: !writable,
              onClick: () => { if (option !== active) commit(field.path, option) },
            }, option)))
        }
        if (field.kind === 'number') {
          return h('input', {
            key, type: 'number', className: 'cfg-input', min: field.min,
            value: current === undefined || current === null ? '' : String(current), disabled: !writable,
            placeholder: field.placeholder,
            onChange: (event) => {
              const raw = event.target.value
              const parsed = Number(raw)
              if (raw.trim() === '' || !Number.isFinite(parsed)) return
              commit(field.path, parsed)
            },
          })
        }
        if (field.kind === 'list') {
          const text = Array.isArray(current) ? current.join(', ') : ''
          return h('input', {
            key, type: 'text', className: 'cfg-input', defaultValue: text, title: text,
            disabled: !writable, placeholder: field.placeholder,
            onBlur: (event) => {
              commit(field.path, event.target.value.split(',').map(part => part.trim()).filter(Boolean))
            },
          })
        }
        const text = current === undefined ? '' : String(current)
        return h('input', {
          key, type: 'text', className: 'cfg-input', defaultValue: text, title: text,
          disabled: !writable, placeholder: field.placeholder,
          onBlur: (event) => commit(field.path, event.target.value),
        })
      }

      if (snapshot.status === 'loading') return h('p', { className: 'cfg-note' }, '正在读取配置…')
      if (snapshot.status === 'unavailable') return h('p', { className: 'cfg-note' }, '这个配置没有提供给客户端。')

      return h('div', { className: 'dsh-screen-cfg' },
        h('style', null, CSS),
        GROUPS.map(group => h('section', { key: group.title, className: 'cfg-card' },
          h('h3', { className: 'cfg-card-title' }, group.title),
          group.fields.map(field => h('div', { key: field.path.join('.'), className: 'cfg-row' },
            h('span', { className: 'cfg-label' },
              field.label,
              field.hint ? h('span', { className: 'cfg-label-hint' }, field.hint) : null,
              field.unit ? h('span', { className: 'cfg-label-hint' }, `（${field.unit}）`) : null,
            ),
            h('span', { className: 'cfg-control' }, control(field)),
          )),
          group.note ? h('p', { className: 'cfg-note', style: { marginTop: 8 } }, group.note) : null,
        )),
        status === null
          ? null
          : h('p', { className: 'cfg-status', 'data-tone': status.tone === 'error' ? 'error' : 'ok' }, status.text),
        writable ? null : h('p', { className: 'cfg-note' }, '当前 profile 不接受表单写入，请直接改 cordis.patch.yml。'),
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('plugins.row.config', () => ctx.slots.register({
          name: 'plugins.row.config',
          key: 'dsh-screen#dsh-screen',
        }, ConfigView))
      },
    }
  },
})
