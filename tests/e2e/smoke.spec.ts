import { test, expect } from '@playwright/test'

test.describe('EduFlow smoke', () => {
  test('landing carrega e mostra catálogo', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('h1.ef-hero-title')).toHaveText(/Mentoria EduFlow Pro/i)
    await expect(page.getByRole('heading', { name: /Catálogo de cursos/i })).toBeVisible()
    await expect(page.getByText('Produtividade Avançada')).toBeVisible()
  })

  test('checkout abre com curso da query', async ({ page }) => {
    await page.goto('/checkout?course=produtividade-avancada')
    await expect(page.getByRole('heading', { name: /Produtividade Avançada/i })).toBeVisible()
    await expect(page.getByText('R$ 297')).toBeVisible()
  })

  test('login redireciona visitantes sem sessão', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: /EduFlow Pro/i })).toBeVisible()
    await expect(page.getByLabel(/E-mail/i)).toBeVisible()
    await expect(page.getByRole('link', { name: /Esqueci minha senha/i })).toBeVisible()
  })

  test('páginas legais existem', async ({ page }) => {
    await page.goto('/termos')
    await expect(page.getByRole('heading', { name: /Termos de uso/i })).toBeVisible()
    await page.goto('/privacidade')
    await expect(page.getByRole('heading', { name: /Privacidade/i })).toBeVisible()
    await page.goto('/reembolso')
    await expect(page.getByRole('heading', { name: /Reembolso/i })).toBeVisible()
  })

  test('health endpoint responde', async ({ request }) => {
    const res = await request.get('/api/health')
    expect(res.ok()).toBeTruthy()
    const body = await res.json()
    expect(body.ok).toBe(true)
  })
})
