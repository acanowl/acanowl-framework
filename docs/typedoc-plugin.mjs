import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'fs'
import { dirname, join, resolve } from 'path'
import { fileURLToPath } from 'url'
import { parse } from '@babel/parser'
import { MarkdownPageEvent, MarkdownRendererEvent } from 'typedoc-plugin-markdown'

const __dirname = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(__dirname, '..')
const packagesDir = join(repoRoot, 'packages')
const navigationFile = join(__dirname, '.vitepress', 'navigation.json')
const API_DIR = 'api'

const traverse = (node, callback) => {
  if (!node || typeof node !== 'object') return
  callback(node)
  for (const key of Object.keys(node)) {
    const child = node[key]
    if (Array.isArray(child)) {
      child.forEach((item) => traverse(item, callback))
    } else if (child && typeof child === 'object') {
      traverse(child, callback)
    }
  }
}

const collectSpecFiles = (dir, regex, files = []) => {
  if (!existsSync(dir)) return files
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      collectSpecFiles(fullPath, regex, files)
    } else if (entry.isFile() && regex.test(entry.name)) {
      files.push(fullPath)
    }
  }
  return files
}

const dedent = (text) => {
  const lines = text
    .replace(/^\r?\n/, '')
    .replace(/\s+$/, '')
    .split(/\r?\n/)
  const indents = lines.filter((line) => line.trim()).map((line) => line.match(/^\s*/)[0].length)
  const minIndent = indents.length ? Math.min(...indents) : 0
  return lines.map((line) => line.slice(Math.min(minIndent, line.match(/^\s*/)[0].length))).join('\n')
}

const getCode = (content, node) => content.slice(node.start, node.end).trim()

const extractExpect = (content, bodyNode) => {
  let details = null
  traverse(bodyNode, (node) => {
    if (
      node.type === 'CallExpression' &&
      node.callee?.type === 'MemberExpression' &&
      node.callee.object?.type === 'CallExpression' &&
      node.callee.object.callee?.name === 'expect' &&
      typeof node.callee.property?.name === 'string' &&
      node.callee.property.name.startsWith('to')
    ) {
      details = {
        fn: node.callee.object.arguments[0] ? getCode(content, node.callee.object.arguments[0]) : '',
        result: node.arguments[0] ? getCode(content, node.arguments[0]) : ''
      }
    }
  })
  return details
}

// 解析 packages 下所有 *.spec.ts，把 describe('函数名') 下的 test 转成 markdown 示例
const buildExamples = () => {
  const examples = new Map()
  const files = collectSpecFiles(packagesDir, /\.spec\.ts$/)
  for (const file of files) {
    const content = readFileSync(file, 'utf8')
    let ast
    try {
      ast = parse(content, { sourceType: 'module', plugins: ['typescript'] })
    } catch (error) {
      console.warn(`[typedoc-plugin] 解析 spec 失败：${file}`, error)
      continue
    }
    traverse(ast, (node) => {
      if (
        node.type !== 'CallExpression' ||
        node.callee?.name !== 'describe' ||
        node.arguments.length !== 2 ||
        node.arguments[0]?.type !== 'StringLiteral' ||
        node.arguments[1]?.type !== 'ArrowFunctionExpression'
      ) {
        return
      }
      const describeName = node.arguments[0].value
      traverse(node.arguments[1].body, (inner) => {
        if (
          inner.type !== 'CallExpression' ||
          inner.callee?.name !== 'test' ||
          inner.arguments.length !== 2 ||
          inner.arguments[0]?.type !== 'StringLiteral' ||
          inner.arguments[1]?.type !== 'ArrowFunctionExpression'
        ) {
          return
        }
        const title = inner.arguments[0].value
        const testBody = inner.arguments[1].body
        if (!testBody || testBody.start === undefined || testBody.end === undefined) return
        const code =
          testBody.type === 'BlockStatement'
            ? dedent(content.slice(testBody.start + 1, testBody.end - 1))
            : getCode(content, testBody)
        const expectDetails = extractExpect(content, testBody)
        let markdown = `### ${title}\n\n\`\`\`ts\n${code}\n\`\`\`\n\n`
        if (expectDetails?.fn && expectDetails.result) {
          markdown += `\`\`\`ts\nconsole.log(${expectDetails.fn})\n// => ${expectDetails.result}\n\`\`\`\n\n`
        }
        examples.set(describeName, (examples.get(describeName) || '') + markdown)
      })
    })
  }
  return examples
}

const examples = buildExamples()

const toPosix = (value) => value.split(/[\\/]/).filter(Boolean).join('/')

const buildNavigation = (navigation = []) =>
  navigation.map((item) => {
    const result = { text: item.title }
    if (item.path) {
      result.link = `${API_DIR}/${toPosix(item.path)}`
    }
    if (item.children) {
      result.items = buildNavigation(item.children)
    }
    return result
  })

export function load(app) {
  app.renderer.markdownHooks.on('content.begin', (context) => {
    const model = context.page.model
    const comment = model?.signatures?.[0]?.comment
    if (!comment?.blockTags) return ''
    const nameTag = comment.blockTags.find((tag) => tag.tag === '@name')
    comment.blockTags = comment.blockTags.filter((tag) => tag.tag !== '@name')
    return nameTag?.content?.[0]?.text ? `### ${nameTag.content[0].text}` : ''
  })

  app.renderer.on(MarkdownPageEvent.END, (page) => {
    page.contents = (page.contents || '')
      .replace(/## Default/g, '## 默认值')
      .replace(/## Usage/g, '## 用法')
      .replace(/## Deprecated/g, '## 已弃用')
      .replace(/## Type Parameters/g, '## 类型参数')
      .replace(/## Parameters/g, '## 参数')
      .replace(/## Returns/g, '## 返回值')

    const model = page.model
    const name = model?.name
    // 仅函数页面（有 signatures）注入同名 describe 的测试示例
    if (name && Array.isArray(model.signatures) && model.signatures.length && examples.has(name)) {
      page.contents = `${page.contents.trimEnd()}\n\n## 示例\n\n${examples.get(name).trimEnd()}\n`
    }
  })

  app.renderer.on(MarkdownRendererEvent.BEGIN, () => {
    app.renderer.postRenderAsyncJobs.push(async (event) => {
      const navigation = event.navigation.reduce((obj, item) => {
        return { ...obj, [`${API_DIR}/${item.title}`]: buildNavigation(item.children) }
      }, {})
      mkdirSync(dirname(navigationFile), { recursive: true })
      writeFileSync(navigationFile, JSON.stringify(navigation))
    })
  })
}
