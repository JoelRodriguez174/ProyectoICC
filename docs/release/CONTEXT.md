# Release Gate — ProyectoICCVM

One job: verificar que ningún cambio pase a producción con bugs rotos, regresiones E2E, vulnerabilidades conocidas o políticas RLS abiertas.

## Inputs
- Working (this run): `git diff` contra `Main`
- Reference (every run): `../map/effects/CONTEXT.md`

Do NOT load: tarjetas del mapa que no figuren en `effects/CONTEXT.md` para los archivos modificados.

## Process
1. Ejecutar lint: `npm run lint`
2. Ejecutar tests unitarios: `npm run test:unit`
3. Verificar build de producción: `npm run build`
4. Auditar vulnerabilidades: `npm audit --audit-level=high`
5. Ejecutar suite E2E: `npm run test:e2e`
6. Si se tocaron tablas/políticas en Supabase, ejecutar Security Advisors (`get_advisors` tipo `security`) y confirmar RLS habilitado.
7. Si cambiaron contratos, tablas o flujos, actualizar tarjetas en `docs/map/`, regenerar índices con `python -I docs/map/_tools/index.py` y validar con `python -I docs/map/_tools/links.py docs/map`.

## Outputs
- Todos los comandos anteriores con código de salida `0`.

## Check
Persona aprueba explícitamente antes de cualquier `git push` a `Main` o merge de rama.
