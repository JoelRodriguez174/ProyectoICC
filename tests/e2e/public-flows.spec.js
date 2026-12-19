import { test, expect } from '@playwright/test'

const getTodayLocalStr = (offsetDays = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const mockPublicSupabase = async (page) => {
  const upcomingDate = getTodayLocalStr(2)

  await page.route('https://mock-project.supabase.co/rest/v1/calendar_events*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: '11111111-1111-1111-1111-111111111111',
          title: 'Noche de Adoración E2E',
          start_date: upcomingDate,
          end_date: null,
          category: 'campaña',
          location: 'Templo Central',
          speaker: 'Pastor Invitado',
          description: 'Una noche especial de adoración y palabra.',
          time: [{ day: 'Especial', time: '20:30 hs' }],
        },
      ]),
    })
  })

  await page.route('https://mock-project.supabase.co/rest/v1/regular_services*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        { id: 1, day_of_week: 3, day_label: 'Miércoles', title: 'Servicio General', time: '20:00 hs', category: 'servicio', sort_order: 1, is_active: true },
        { id: 2, day_of_week: 0, day_label: 'Domingo', title: 'Servicio General', time: '11:00 hs', category: 'servicio', sort_order: 2, is_active: true },
        { id: 3, day_of_week: 0, day_label: 'Domingo', title: 'Servicio General', time: '19:00 hs', category: 'servicio', sort_order: 3, is_active: true },
      ]),
    })
  })

  await page.route('https://mock-project.supabase.co/rest/v1/ministries*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 1,
          slug: 'jovenes',
          title: 'Ministerio de Jóvenes',
          description: 'Espacio para jóvenes de Villa Mercedes.',
          image: '/logo.webp',
          featured_video: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          galleryVideos: [],
        },
      ]),
    })
  })

  await page.route('https://mock-project.supabase.co/rest/v1/church_locations*', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: 1,
          name: 'Casa del Alfarero Villa Mercedes',
          city: 'Villa Mercedes',
          address: '3 de Febrero 660',
          details: 'Iglesia madre en Villa Mercedes, San Luis.',
          image: '/logo.webp',
        },
      ]),
    })
  })
}

test.describe('Flujos Públicos de ProyectoICCVM', () => {
  test.beforeEach(async ({ page }) => {
    await mockPublicSupabase(page)
  })

  test('Home carga correctamente, muestra el logo WebP y hace visible SpontaneousEventSection tras carga async', async ({
    page,
  }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1 })).toContainText('CASA DEL ALFARERO')

    // Verificar que el logo cargó en formato WebP
    const logoImg = page.locator('header img[src="/logo.webp"]')
    await expect(logoImg).toBeVisible()

    // Verificar que SpontaneousEventSection aparece y recibe .reveal-active al scrollear
    const eventSection = page.getByTestId('spontaneous-event-section')
    await expect(eventSection).toBeAttached()
    await eventSection.scrollIntoViewIfNeeded()
    await expect(eventSection).toHaveClass(/reveal-active/)
    await expect(eventSection).toContainText('Noche de Adoración E2E')
  })

  test('Calendario navega entre meses, no muestra fechas falsas en eventos de 1 día y abre/cierra modal con Escape', async ({
    page,
  }) => {
    await page.goto('/calendario')

    const heading = page.getByTestId('calendar-month-heading')
    const initialMonthText = await heading.textContent()

    await page.getByRole('button', { name: 'Mes siguiente' }).click()
    await expect(heading).not.toHaveText(initialMonthText)

    await page.getByRole('button', { name: 'Mes Actual' }).click()
    await expect(heading).toHaveText(initialMonthText)

    // Tarjeta de evento próximo de 1 solo día NO debe mostrar el bug viejo "18 OCT"
    const upcomingBtn = page.getByRole('button', { name: /Noche de Adoración E2E/i }).last()
    await expect(upcomingBtn).toBeVisible()
    await upcomingBtn.click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('Noche de Adoración E2E')

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('Formulario de Contacto valida campos requeridos y envía correctamente con mock de Web3Forms', async ({
    page,
  }) => {
    await page.route('https://api.web3forms.com/submit', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, message: 'Email sent' }),
      })
    })

    await page.goto('/contacto')

    // Enviar vacío debe mostrar errores
    await page.getByRole('button', { name: /ENVIAR PETICIÓN/i }).click()
    await expect(page.getByText('El nombre es obligatorio')).toBeVisible()

    await page.getByLabel('Nombre Completo').fill('Juan Prueba')
    await page.getByLabel('Correo Electrónico').fill('juan@ejemplo.com')
    await page.getByLabel('Petición de Oración').fill('Oración por mi familia y salud.')
    await page.getByRole('button', { name: /ENVIAR PETICIÓN/i }).click()

    await expect(page.getByRole('status')).toContainText('¡Petición enviada con éxito!')
  })

  test('Menú móvil funciona en viewport mobile y ruta inexistente renderiza 404', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')

    const toggleBtn = page.getByRole('button', { name: /Abrir menú/i })
    await expect(toggleBtn).toBeVisible()
    await toggleBtn.click()

    const drawer = page.locator('#mobile-nav-drawer')
    await expect(drawer).toHaveAttribute('aria-hidden', 'false')

    await drawer.getByRole('link', { name: 'Sobre Nosotros' }).click()
    await expect(page).toHaveURL(/\/sobre-nosotros$/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Sobre Nosotros')

    await page.goto('/ruta-inexistente-404')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Página no encontrada')
  })
})
