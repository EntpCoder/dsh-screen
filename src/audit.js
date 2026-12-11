// Append-only record of what the hands did.
//
// Local file, nothing leaves the machine. Text the model typed or read is never recorded
// verbatim — only lengths and identities — because an audit log that copies passwords is
// just a second place to leak them from.
import { appendFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

let logFile = ''

/** Point the log at a file; an empty string disables it. */
export function configureAudit(file) {
  logFile = file || ''
}

export function auditFile() {
  return logFile
}

/**
 * One JSON line per event. Never throws: an audit log that can break an action is worse
 * than no audit log at all.
 */
export function record(entry) {
  if (!logFile) return
  try {
    mkdirSync(dirname(logFile), { recursive: true })
    appendFileSync(logFile, JSON.stringify({ at: new Date().toISOString(), ...entry }) + '\n', 'utf8')
  } catch { /* disk full, permissions, whatever: the action still matters more */ }
}
