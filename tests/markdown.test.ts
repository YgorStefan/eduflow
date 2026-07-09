import { renderPlainContent, toEmbedUrl } from '@/lib/markdown'

describe('markdown helpers', () => {
  it('escapa HTML e cria parágrafos', () => {
    const html = renderPlainContent('Olá <script>\n\nMundo')
    expect(html).toContain('<p>Olá &lt;script&gt;</p>')
    expect(html).toContain('<p>Mundo</p>')
  })

  it('converte youtu.be em embed', () => {
    expect(toEmbedUrl('https://youtu.be/abc123')).toBe(
      'https://www.youtube.com/embed/abc123'
    )
  })

  it('converte youtube watch em embed', () => {
    expect(toEmbedUrl('https://www.youtube.com/watch?v=xyz')).toBe(
      'https://www.youtube.com/embed/xyz'
    )
  })
})
