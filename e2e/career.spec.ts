import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
const errors = new Map<Page, string[]>()
test.beforeEach(async ({ page }) => {
  const list: string[] = []
  errors.set(page, list)
  page.on('pageerror', (e) => list.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') list.push(m.text())
  })
  await page.goto('/')
})
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([])
  errors.delete(page)
})
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
async function start(p: Page) {
  const enter = button(p, 'Novo jogo')
  await enter.focus()
  await p.keyboard.press('Enter')
  await p.getByLabel('Nome no crachá').fill('Rafa')
  await button(p, 'Avatar 3').click()
  await button(p, 'Começar carreira').click()
  await button(p, 'Procurar emprego').click()
  await button(p, 'Aceitar vaga').click()
  await expect(p.getByText('Estagiário · Nv. 1')).toBeVisible()
}
async function fits(p: Page) {
  expect(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}
for (const width of [360, 768, 1440])
  test('rotina e teclado em ' + width, async ({ page: p }, info) => {
    await p.setViewportSize({ width, height: width === 360 ? 780 : 900 })
    await expect(button(p, 'Novo jogo')).toBeEnabled()
    await fits(p)
    await start(p)
    await fits(p)
    await p.screenshot({ path: info.outputPath('office.png'), fullPage: true })
    await p.getByRole('button', { name: /^Trabalhar/ }).click()
    const modal = p.getByRole('dialog')
    await expect(modal).toBeVisible()
    await p.keyboard.press('Escape')
    await expect(modal).toBeVisible()
    const story = await modal.innerText()
    await p.reload()
    await expect(modal).toBeVisible()
    expect(await modal.innerText()).toBe(story)
    await modal.locator('button:enabled').first().click()
    await expect(modal).toHaveCount(0)
    await button(p, 'Dormir e encerrar o dia').click()
    await expect(p.getByText('Terça · Dia 2 · Mês 1')).toBeVisible()
    await p.reload()
    await expect(p.getByText('Terça · Dia 2 · Mês 1')).toBeVisible()
    await expect(p.getByText('08:00', { exact: true })).toBeVisible()
    await fits(p)
  })
test('reunião completa e retomada no meio do turno', async ({ page: p }) => {
  await start(p)
  await p.getByRole('button', { name: /^Batalha de reunião/ }).click()
  const modal = p.getByRole('dialog')
  for (const [i, name] of ['Apresentar', 'Inglês', 'Solicitar', 'Concordar', 'Apresentar'].entries()) {
    await expect(modal.getByText(new RegExp('Turno ' + (i + 1)))).toBeVisible()
    if (i === 2) {
      await p.reload()
      await expect(modal.getByText(/Turno 3/)).toBeVisible()
    }
    await modal.getByRole('button', { name: new RegExp('^' + name) }).click()
  }
  await expect(modal).toHaveCount(0)
  await expect(p.locator('.news').getByText(/Vitória na reunião/)).toBeVisible()
})
test('30 dias de salário, saldo e fechamento único após reload', async ({ page: p }) => {
  await start(p)
  for (let i = 1; i <= 30; i++) {
    if ((i - 1) % 7 < 5) {
      await expect(p.getByRole('button', { name: /^Trabalhar/ })).toBeEnabled()
      await p.getByRole('button', { name: /^Trabalhar/ }).click()
      await expect(p.locator('.clock')).toHaveText(i === 1 ? '14:00' : '13:00')
      const modal = p.getByRole('dialog')
      if (await modal.count()) {
        const free = modal.locator('button:enabled').filter({ hasNotText: 'R$' })
        if (await free.count()) await free.first().click()
        else await modal.getByRole('button', { name: /Conferir com o financeiro/ }).click()
        await expect(modal).toHaveCount(0)
      }
    }
    await button(p, 'Dormir e encerrar o dia').click()
    await expect(p.locator('.scene .kicker')).toContainText(
      'Dia ' + ((i % 30) + 1) + ' · Mês ' + (i === 30 ? 2 : 1),
    )
  }
  await p.reload()
  await button(p, 'Finanças').click()
  const wallet = p.getByRole('dialog')
  await expect(wallet.getByText(/Salário • mês 1/)).toHaveCount(1)
  await expect(wallet.getByText(/Despesas • mês 1/)).toHaveCount(1)
  const bonuses = await wallet.getByText(/PIX misterioso/).count()
  await expect(wallet.getByText(/Patrimônio/)).toContainText(
    (1900 + 280 * bonuses).toLocaleString('pt-BR'),
  )
})
test('exportação, arquivo inválido, restauração confirmada e exclusão', async ({ page: p }) => {
  await start(p)
  await button(p, 'Configurações').click()
  const event = p.waitForEvent('download')
  await button(p, 'Exportar jogo').click()
  const data = await readFile(await (await event).path())
  const input = p.locator('input[type=file]')
  await input.setInputFiles({
    name: 'erro.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"day":999}'),
  })
  await expect(p.getByRole('alert')).toContainText('preservado')
  await button(p, 'Fechar').click()
  await button(p, 'Dormir e encerrar o dia').click()
  await expect(p.locator('.scene .kicker')).toContainText('Dia 2')
  await button(p, 'Configurações').click()
  await input.setInputFiles({ name: 'save.json', mimeType: 'application/json', buffer: data })
  await button(p, 'Confirmar importação').click()
  await expect(p.locator('.scene .kicker')).toContainText('Dia 1')
  await button(p, 'Configurações').click()
  await button(p, 'Excluir partida').click()
  await button(p, 'Sim, excluir').click()
  await expect(button(p, 'Novo jogo')).toBeVisible()
  await p.reload()
  await expect(button(p, 'Carregar jogo')).toBeVisible()
})

test.describe('celular', () => {
  test.use({ hasTouch: true, viewport: { width: 360, height: 780 } })
  test('toque, compra, saída do expediente e tempo livre', async ({ page: p }) => {
    await start(p)
    await button(p, 'Loja').tap()
    await p.getByRole('button', { name: /Caneca do mês/ }).tap()
    await expect(p.getByRole('button', { name: /Caneca do mês/ })).toBeDisabled()
    await button(p, 'Fechar').tap()
    await p.getByRole('button', { name: /Bater o ponto/ }).tap()
    await expect(p.locator('.clock')).toHaveText('17:00')
    await p.getByRole('button', { name: /^Videogame/ }).tap()
    await expect(p.locator('.clock')).toHaveText('19:00')
    await expect(p.getByRole('dialog')).toBeVisible()
    await fits(p)
    await p.getByRole('dialog').locator('button:enabled').last().tap()
    await expect(p.getByRole('dialog')).toHaveCount(0)
  })
})
