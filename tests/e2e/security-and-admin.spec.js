import { test, expect } from '@playwright/test'

test.describe('Seguridad y Panel Admin (/admin)', () => {
  test('Acceso anónimo a /admin redirige obligatoriamente a /admin/login', async ({ page }) => {
    await page.route('https://mock-project.supabase.co/auth/v1/**', async (route) => {
      await route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'unauthorized' }) })
    })

    await page.goto('/admin')
    await expect(page).toHaveURL(/\/admin\/login$/)
    await expect(page.getByRole('heading', { name: /Acceso Admin/i })).toBeVisible()
  })

  test('Login con credenciales inválidas muestra alerta y mantiene el panel inaccesible', async ({ page }) => {
    await page.route('https://mock-project.supabase.co/auth/v1/token*', async (route) => {
      await route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'invalid_grant', error_description: 'Invalid login credentials' }),
      })
    })

    await page.goto('/admin/login')
    await page.getByLabel('Correo Electrónico').fill('intruso@ejemplo.com')
    await page.getByLabel('Contraseña').fill('clave-incorrecta')
    await page.getByRole('button', { name: /INGRESAR AL PANEL/i }).click()

    await expect(page.getByRole('alert')).toContainText('Credenciales inválidas')
    await expect(page).toHaveURL(/\/admin\/login$/)
  })

  test('Usuario autenticado sin rol en admin_users es expulsado y rechazado', async ({ page }) => {
    const fakeSession = {
      access_token: 'fake-jwt-token',
      token_type: 'bearer',
      expires_in: 3600,
      refresh_token: 'fake-refresh',
      user: { id: '22222222-2222-2222-2222-222222222222', email: 'usuario-comun@ejemplo.com' },
    }

    await page.route('https://mock-project.supabase.co/auth/v1/token*', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fakeSession) })
    })
    await page.route('https://mock-project.supabase.co/auth/v1/logout*', async (route) => {
      await route.fulfill({ status: 204, body: '' })
    })
    await page.route('https://mock-project.supabase.co/rest/v1/admin_users*', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(null) })
    })

    await page.goto('/admin/login')
    await page.getByLabel('Correo Electrónico').fill('usuario-comun@ejemplo.com')
    await page.getByLabel('Contraseña').fill('Password123!')
    await page.getByRole('button', { name: /INGRESAR AL PANEL/i }).click()

    await expect(page.getByRole('alert')).toContainText('no tiene permisos de administrador')
    await expect(page).toHaveURL(/\/admin\/login$/)
  })

  test('Admin verificado ingresa al dashboard y puede crear un evento de calendario', async ({ page }) => {
    const adminUser = { id: '99999999-9999-9999-9999-999999999999', email: 'pastor@iglesia.com' }
    const fakeSession = {
      access_token: 'valid-admin-jwt',
      token_type: 'bearer',
      expires_in: 3600,
      refresh_token: 'valid-refresh',
      user: adminUser,
    }

    const storedEvents = []

    await page.route('https://mock-project.supabase.co/auth/v1/token*', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fakeSession) })
    })
    await page.route('https://mock-project.supabase.co/auth/v1/user*', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(adminUser) })
    })
    await page.route('https://mock-project.supabase.co/auth/v1/logout*', async (route) => {
      await route.fulfill({ status: 204, body: '' })
    })
    await page.route('https://mock-project.supabase.co/rest/v1/admin_users*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ user_id: adminUser.id }),
      })
    })
    await page.route('https://mock-project.supabase.co/rest/v1/calendar_events*', async (route) => {
      if (route.request().method() === 'POST') {
        const body = route.request().postDataJSON()
        const item = Array.isArray(body) ? body[0] : body
        storedEvents.push({ id: 'evt-new-1', ...item })
        await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify(storedEvents) })
      } else {
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(storedEvents) })
      }
    })
    await page.route('https://mock-project.supabase.co/rest/v1/regular_services*', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) })
    })
    await page.route('https://mock-project.supabase.co/rest/v1/ministries*', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) })
    })

    await page.goto('/admin/login')
    await page.getByLabel('Correo Electrónico').fill('pastor@iglesia.com')
    await page.getByLabel('Contraseña').fill('SuperSeguro123!')
    await page.getByRole('button', { name: /INGRESAR AL PANEL/i }).click()

    await expect(page).toHaveURL(/\/admin$/)
    await expect(page.getByRole('heading', { name: /Eventos y Calendario/i })).toBeVisible()

    // Desplegar guía explicativa de la sección y alternar modo oscuro en el Admin
    const guideBtn = page.getByRole('button', { name: /¿Para qué sirve Eventos y Calendario\?/i })
    await guideBtn.click()
    await expect(guideBtn).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText(/Se muestra en:/i)).toBeVisible()

    await page.getByRole('button', { name: /Cambiar a modo oscuro/i }).click()
    await expect(page.locator('html')).toHaveClass(/\bdark\b/)

    // Crear nuevo evento verificando campos limpios (sin entrada/costo ni invitados) y selector horario
    await page.getByRole('button', { name: /NUEVO EVENTO/i }).click()
    await expect(page.getByLabel(/Entrada \/ Costo/i)).toHaveCount(0)
    await expect(page.getByLabel(/Subtítulo de Invitados/i)).toHaveCount(0)
    await expect(page.getByLabel('Pastor (opcional)', { exact: true })).toBeVisible()

    const eventTimeInput = page.getByLabel('Horario 1', { exact: true })
    await expect(eventTimeInput).toHaveAttribute('type', 'time')
    await expect(eventTimeInput).toHaveValue('20:00')
    await page.getByRole('button', { name: /Sumar 1 hora \(Horario 1\)/i }).click()
    await expect(eventTimeInput).toHaveValue('21:00')
    await page.getByRole('button', { name: /Restar 1 hora \(Horario 1\)/i }).click()
    await expect(eventTimeInput).toHaveValue('20:00')
    await page.getByRole('button', { name: /Sumar 15 minutos \(Horario 1\)/i }).click()
    await expect(eventTimeInput).toHaveValue('20:15')

    await page.getByLabel(/Título del Evento/i).fill('Campaña de Verano')
    await page.getByLabel(/Fecha de Inicio/i).fill('2026-12-25')
    await page.getByLabel('Pastor (opcional)', { exact: true }).fill('Pastor Juan Pérez')
    await page.getByRole('button', { name: /PUBLICAR EVENTO/i }).click()

    await expect(page.getByRole('status')).toContainText('Evento creado correctamente')
    await expect(page.getByText('Campaña de Verano')).toBeVisible()
    await expect(page.getByText('20:15 hs')).toBeVisible()

    // Navegar a pestaña Horarios Regulares y verificar selector horario estructurado
    await page.getByRole('tab', { name: /Horarios Regulares/i }).click()
    await expect(page.getByRole('heading', { name: /Horarios Regulares de Servicios/i })).toBeVisible()
    await page.getByRole('button', { name: /Nuevo horario/i }).click()
    const svcTimeInput = page.locator('#svc-time')
    await expect(svcTimeInput).toHaveAttribute('type', 'time')
    await expect(svcTimeInput).toHaveValue('20:00')
    await page.getByRole('button', { name: /Sumar 1 hora \(Horario de la reunión\)/i }).click()
    await expect(svcTimeInput).toHaveValue('21:00')

    // Navegar a pestaña Ministerios y verificar que no existe el campo Slug URL
    await page.getByRole('tab', { name: /Ministerios y Videos/i }).click()
    await page.getByRole('button', { name: /Nuevo ministerio/i }).click()
    await expect(page.getByLabel(/Slug URL/i)).toHaveCount(0)
    await expect(page.getByLabel(/Nombre del Ministerio/i)).toBeVisible()
  })

  test('Sesión admin expira automáticamente tras 30 minutos de inactividad', async ({ page }) => {
    const adminUser = { id: '99999999-9999-9999-9999-999999999999', email: 'pastor@iglesia.com' }
    const fakeSession = {
      access_token: 'valid-admin-jwt',
      token_type: 'bearer',
      expires_in: 3600,
      refresh_token: 'valid-refresh',
      user: adminUser,
    }

    await page.route('https://mock-project.supabase.co/auth/v1/token*', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fakeSession) })
    })
    await page.route('https://mock-project.supabase.co/auth/v1/user*', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(adminUser) })
    })
    await page.route('https://mock-project.supabase.co/auth/v1/logout*', async (route) => {
      await route.fulfill({ status: 204, body: '' })
    })
    await page.route('https://mock-project.supabase.co/rest/v1/admin_users*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ user_id: adminUser.id }),
      })
    })
    await page.route('https://mock-project.supabase.co/rest/v1/calendar_events*', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) })
    })

    await page.goto('/admin/login')
    await page.getByLabel('Correo Electrónico').fill('pastor@iglesia.com')
    await page.getByLabel('Contraseña').fill('SuperSeguro123!')
    await page.getByRole('button', { name: /INGRESAR AL PANEL/i }).click()
    await expect(page).toHaveURL(/\/admin$/)

    // Simular 31 minutos sin actividad y recargar
    await page.evaluate(() => {
      window.localStorage.setItem('iccvm_admin_last_activity', String(Date.now() - 31 * 60 * 1000))
    })
    await page.reload()

    await expect(page).toHaveURL(/\/admin\/login$/)
    await expect(page.getByRole('status')).toContainText(/expiró por inactividad/i)
  })

  test('Seguridad XSS: MinistryDetail bloquea iframes con URLs javascript: o dominios no confiables', async ({
    page,
  }) => {
    await page.route('https://mock-project.supabase.co/rest/v1/ministries*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 99,
            slug: 'xss-test',
            title: 'Test Seguridad',
            description: 'Prueba de defensa contra iframe malicioso.',
            image: '/logo.webp',
            featured_video: 'javascript:alert("xss")',
            galleryVideos: [],
          },
        ]),
      })
    })
    await page.route('https://mock-project.supabase.co/rest/v1/calendar_events*', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([]) })
    })

    await page.goto('/ministerios/xss-test')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Test Seguridad')
    await expect(page.locator('iframe')).toHaveCount(0)
    await expect(page.getByText(/Video no disponible o enlace no admitido/i)).toBeVisible()
  })
})
