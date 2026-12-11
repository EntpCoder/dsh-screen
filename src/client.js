// The plugin's client half: it contributes the configuration page that the Plugins page
// shows for the `dsh-screen` row. Without a registration in `plugins.row.config` the page
// has no configure control at all, no matter what the Host exposes.
//
// Loaded by the browser module table (`window.__ModuleLoader__`), so React comes from the
// host and nothing here is bundled or built.
window.__ModuleLoader__.load({
  id: 'dsh-screen',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /**
     * One editable field. `path` addresses the config key (nested keys walk into objects),
     * `kind` picks the control, and `options` fills a select.
     */
    const GROUPS = [
      {
        title: '权限',
        fields: [
          { path: ['readOnly'], label: '只读模式（能看不能动）', kind: 'bool' },
          { path: ['allowRisky'], label: '敏感动作免确认（不建议）', kind: 'bool' },
          { path: ['confirm'], label: '确认方式', kind: 'enum', options: ['ask', 'token', 'off'] },
          { path: ['cancelOnEsc'], label: '按 Esc 中断动作', kind: 'bool' },
          { path: ['overlay'], label: '屏幕上显示「正在操作」状态条', kind: 'bool' },
        ],
      },
      {
        title: '观察与动作',
        fields: [
          { path: ['requireFreshLookSeconds'], label: '动手前必须看过屏幕（秒）', kind: 'number', min: 0 },
          { path: ['freshLookScope'], label: '「看过」的范围', kind: 'enum', options: ['target', 'any'] },
          { path: ['settleMs'], label: '动作后等重绘（毫秒）', kind: 'number', min: 0 },
          { path: ['typeDelayMs'], label: '逐字输入间隔（毫秒）', kind: 'number', min: 0 },
          { path: ['maxSequenceSteps'], label: '一批最多几步', kind: 'number', min: 1 },
          { path: ['uiaMinControls'], label: 'UIA 至少几个控件才不截图', kind: 'number', min: 0 },
          { path: ['observeMaxWidth'], label: '自动截图最大宽度', kind: 'number', min: 320 },
          { path: ['observeMaxHeight'], label: '自动截图最大高度', kind: 'number', min: 240 },
        ],
      },
      {
        title: '截图与日志',
        fields: [
          { path: ['shotDir'], label: '截图目录（空 = 系统临时目录）', kind: 'text' },
          { path: ['shotRetentionHours'], label: '截图保留小时数', kind: 'number', min: 0 },
          { path: ['shotMaxFiles'], label: '最多保留张数', kind: 'number', min: 1 },
          { path: ['audit'], label: '记录审计日志', kind: 'bool' },
          { path: ['auditRetentionDays'], label: '日志保留天数', kind: 'number', min: 0 },
          { path: ['excludeProcesses'], label: '永不截图的程序（逗号分隔）', kind: 'list' },
          { path: ['safeHotkeys'], label: '免确认的热键（逗号分隔）', kind: 'list' },
        ],
      },
      {
        title: '哪些动作要确认',
        fields: [
          { path: ['sensitive', 'open'], label: '启动程序', kind: 'bool' },
          { path: ['sensitive', 'close'], label: '关闭窗口', kind: 'bool' },
          { path: ['sensitive', 'hotkey'], label: '白名单外的组合键', kind: 'bool' },
          { path: ['sensitive', 'shellType'], label: '往终端里打字', kind: 'bool' },
          { path: ['sensitive', 'dangerousName'], label: '「删除/提交」类控件', kind: 'bool' },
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

    const labelStyle = { opacity: 0.86, lineHeight: 1.5 }
    const cellStyle = { display: 'flex', alignItems: 'center', minHeight: 28 }
    const inputStyle = { fontSize: 13, padding: '2px 6px', width: '100%', background: 'transparent', color: 'inherit', border: '1px solid currentColor', borderRadius: 4, opacity: 0.9 }
    const groupStyle = { display: 'grid', gridTemplateColumns: '1fr minmax(160px, 260px)', gap: '6px 18px', alignItems: 'center', margin: '0 0 18px' }
    const headingStyle = { fontSize: 13, fontWeight: 600, margin: '0 0 8px', opacity: 0.72 }

    function ConfigView(props) {
      const form = props && props.form
      const [note, setNote] = React.useState(null)

      if (props && props.view === 'summary') return '看屏幕、点鼠标、敲键盘；敏感动作走宿主审批，动作记本地审计。'
      if (!form) return null

      const snapshot = form.state || {}
      const status = snapshot.status
      const value = snapshot.value || {}
      const writable = snapshot.writable !== false

      const commit = (path, next) => {
        setNote(null)
        let pending
        try {
          pending = form.mutate([{ op: 'set', path: path, value: next }], snapshot.revision)
        } catch (error) {
          setNote(String((error && error.message) || error))
          return
        }
        Promise.resolve(pending).then((accepted) => {
          if (accepted === false) setNote('宿主没有接受这次修改')
        }).catch((error) => { setNote(String((error && error.message) || error)) })
      }

      const control = (field) => {
        const current = readPath(value, field.path)
        const key = field.path.join('.')
        if (field.kind === 'bool') {
          return h('input', {
            key, type: 'checkbox', checked: current === true, disabled: !writable,
            onChange: (event) => commit(field.path, event.target.checked),
          })
        }
        if (field.kind === 'enum') {
          return h('select', {
            key, value: current === undefined ? '' : String(current), disabled: !writable, style: inputStyle,
            onChange: (event) => commit(field.path, event.target.value),
          }, field.options.map(option => h('option', { key: option, value: option }, option)))
        }
        if (field.kind === 'number') {
          return h('input', {
            key, type: 'number', value: current === undefined || current === null ? '' : String(current), disabled: !writable, style: inputStyle,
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
            key, type: 'text', defaultValue: text, disabled: !writable, style: inputStyle,
            onBlur: (event) => {
              const parts = event.target.value.split(',').map(part => part.trim()).filter(Boolean)
              commit(field.path, parts)
            },
          })
        }
        return h('input', {
          key, type: 'text', defaultValue: current === undefined ? '' : String(current), disabled: !writable, style: inputStyle,
          onBlur: (event) => commit(field.path, event.target.value),
        })
      }

      if (status === 'loading') return h('p', { style: labelStyle }, '正在读取配置…')
      if (status === 'unavailable') return h('p', { style: labelStyle }, '这个配置没有提供给客户端。')

      return h('div', null,
        GROUPS.map(group => h('section', { key: group.title },
          h('h3', { style: headingStyle }, group.title),
          h('div', { style: groupStyle }, group.fields.map(field => [
            h('div', { key: `${field.path.join('.')}-label`, style: labelStyle }, field.label),
            h('div', { key: `${field.path.join('.')}-control`, style: cellStyle }, control(field)),
          ])),
        )),
        note === null ? null : h('p', { style: { fontSize: 12, opacity: 0.8 } }, note),
        writable ? null : h('p', { style: { fontSize: 12, opacity: 0.7 } }, '当前 profile 不接受表单写入，请直接改 cordis.patch.yml。'),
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
