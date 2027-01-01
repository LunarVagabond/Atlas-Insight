import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import CommunityFilesPanel from '../components/analysis/CommunityFilesPanel.vue'
import type { RunResult } from '../stores/analysis'

const content = '# Quick start\n\n1. Install\n2. Run\n\n| Name |\n| --- |\n| Atlas |'

async function openFile(label: string, readmeName: string | null = 'README.md') {
  const result = {
    readme: { found: true, filename: readmeName, content },
    structure: {
      has_contributing: true,
      contributing_file: '.github/CONTRIBUTING.MD',
      has_security_policy: true,
      security_policy_file: 'docs/SECURITY.md',
      has_coc: true,
      coc_file: 'CODE_OF_CONDUCT.md',
      has_changelog: true,
      changelog_file: 'CHANGES.rst',
      license_file: 'LICENSE',
      community_files_content: {
        contributing: content, security: content, coc: content, changelog: content, license: content,
      },
    },
  } as RunResult
  const wrapper = mount(CommunityFilesPanel, {
    props: { result },
    global: { stubs: { teleport: true } },
  })
  const item = wrapper.findAll('.health-item').find(el => el.get('.health-item__label').text() === label)
  await item!.trigger('click')
  return wrapper.get('[role="dialog"]')
}

describe('community file previews', () => {
  it.each(['README', 'Contributing Guide', 'Security Policy', 'Code of Conduct'])(
    'renders headings, lists and tables in %s Markdown', async (label) => {
      const dialog = await openFile(label)
      expect(dialog.get('h1').text()).toBe('Quick start')
      expect(dialog.findAll('ol > li')).toHaveLength(2)
      expect(dialog.get('td').text()).toBe('Atlas')
    },
  )

  it.each(['License', 'Changelog', 'README'])('keeps non-Markdown %s text literal', async (label) => {
    const dialog = await openFile(label, 'README.txt')
    expect(dialog.get('pre').text()).toBe(content)
  })

  it('keeps Markdown previews for older README results without a filename', async () => {
    const dialog = await openFile('README', null)
    expect(dialog.get('h1').text()).toBe('Quick start')
  })
})
