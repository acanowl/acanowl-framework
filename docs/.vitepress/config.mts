import { defineConfig } from 'vitepress'
import navigation from './navigation.json'

const reg = /^api\/|\/src$/g

const formatSlideTab = (data: object) => {
  return Object.keys(data).map((item) => ({ text: item.replace(reg, ''), link: `${item}/README.md` }))
}

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: '@acanowl',
  description: 'CAN, one framework for development',
  base: '/',
  appearance: 'dark',
  markdown: {
    lineNumbers: true
  },
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh',
      dir: '/',
      title: '@acanowl',
      description: 'acanowl-framework 文档站'
    }
  },
  lastUpdated: true,
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      {
        text: '@acanowl 生态',
        items: formatSlideTab(navigation)
      },
      {
        text: 'GitHub',
        link: 'https://github.com/acanowl/acanowl-framework'
      }
    ],
    sidebar: navigation,
    outline: {
      level: [2, 4],
      label: '本页目录'
    },
    search: {
      provider: 'local',
      options: {
        _render(src, env, md) {
          const html = md.render(src, env)
          if (env.frontmatter?.search === false) return ''
          if (env.relativePath.startsWith('api/modules')) return ''
          return html
        },
        locales: {
          root: {
            translations: {
              button: {
                buttonText: '搜索文档',
                buttonAriaLabel: '搜索文档'
              },
              modal: {
                noResultsText: '没有找到相关内容',
                resetButtonTitle: '清除搜索',
                footer: {
                  selectText: '选择',
                  navigateText: '切换'
                }
              }
            }
          }
        }
      }
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/acanowl/acanowl-framework' }],
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2025-present Hsu'
    }
  }
})
