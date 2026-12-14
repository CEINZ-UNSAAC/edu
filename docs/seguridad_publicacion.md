# Seguridad y publicacion (estrategia)

## Objetivo
Evitar exponer codigo/activos privados (backend propietario `.gs`, credenciales, configs sensibles) en repositorios publicos o sincronizaciones publicas.

## Reglas
- **Frontend publico**: `frontend/` puede ser publico.
- **Backend privado**: `backend/` contiene logica propietaria (`.gs`, configs). **No debe publicarse** en un remoto publico ni sincronizarse sin exclusion.
- **No depender solo de `.gitignore`**: `.gitignore` ayuda a evitar commits accidentales, pero no garantiza proteccion ante historiales, ramas mal configuradas, o sincronizaciones externas (clasp) si no se configura exclusion.

## Estrategia recomendada (a implementar cuando se cree el repo Git/clasp)
1. **Repositorio Git**
   - Si el remoto es publico: mantener `backend/` fuera del tracking o en un repo privado separado. Alternativa: usar una rama privada y nunca pushear `backend/` a remoto publico; documentar el procedimiento.
   - Mantener `.gitignore` con exclusiones basicas (ej. `node_modules/`, archivos temporales, `.env`, claves). No listar aqui secretos reales.
2. **clasp (Apps Script)**
   - Configurar `.claspignore` para excluir del push/sync cualquier archivo que no deba ir al proyecto Apps Script publico o para excluir secretos. Tambien considerar excluir `backend/` del area que se sincroniza a un remoto publico si se usa el mismo repo.
   - Verificar con `clasp status` antes de cualquier `clasp push`.
3. **Entregas de Claude (`claude/incoming/`)**
   - Tratar como material de trabajo local. No commitear ZIPs con contenido sensible a remotos publicos sin revision.
4. **Revision manual obligatoria** antes de:
   - `git push` a remoto publico.
   - `clasp push`.
   - Cualquier despliegue/publicacion.

## Checklist rapida (antes de publicar/sincronizar)
- [ ] Confirmar que `backend/` no se incluye en el remoto publico.
- [ ] Revisar `.gitignore` y `.claspignore` (si existen).
- [ ] Buscar patrones de secretos en archivos staged (`API_KEY`, tokens, correos privados si no corresponden, etc.).
- [ ] Documentar excepciones en `docs/decisiones.md` si se toma alguna.

## Pendiente
- Definir si `backend/` se versiona en repo privado separado o se maneja con exclusiones estrictas en el mismo repo. Esto requiere aprobacion si cambia la estrategia acordada.
