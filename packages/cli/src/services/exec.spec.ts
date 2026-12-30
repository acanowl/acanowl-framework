import { describe, expect, test } from 'vitest'

import { runCommand, runShell } from './exec'

describe('runCommand', () => {
  test('收集完整 stdout', async () => {
    const output = await runCommand(process.execPath, ['-e', "process.stdout.write('ok')"])
    expect(output).toBe('ok')
  })
})

describe('runShell', () => {
  test('命令成功执行', async () => {
    await expect(runShell(`"${process.execPath}" -e "process.exit(0)"`)).resolves.toBeUndefined()
  })

  test('非零退出码抛出错误', async () => {
    await expect(runShell(`"${process.execPath}" -e "process.exit(2)"`)).rejects.toThrow('命令退出码 2')
  })
})
