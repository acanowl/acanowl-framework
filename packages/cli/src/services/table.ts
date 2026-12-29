import type { PlainObject } from '@acanowl/types'
import { isArray, isPlainObject } from '@acanowl/utils'
import Table from 'cli-table'

export const formatTable = (items: PlainObject | unknown[] | undefined): string => {
  if (!items) return ''
  const table = new Table()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let rows: any[] = []
  if (isPlainObject(items)) {
    rows = Object.entries(items)
  }
  if (isArray(items)) {
    rows = items
  }
  rows.forEach((row) => table.push(row))
  return table.toString()
}
