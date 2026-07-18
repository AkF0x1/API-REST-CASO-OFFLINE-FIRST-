# Actividad 13 - Docencia, Parte 2

Implementación offline-first del módulo de avisos universitarios. La interfaz muestra de inmediato la copia local y después intenta sincronizar con `http://localhost:3000/api/avisos`.

## Cambios principales

- `js/services/storage.js`: caché local y cola persistente en `localStorage`.
- `js/services/remote-service.js`: cliente REST con control de red, JSON inválido y errores HTTP.
- `js/repositories/avisos-repository.js`: repositorio unificado para GET, POST, PUT y DELETE.
- `js/main.js`: lectura local inicial, actualización remota, estado visual y botón **Sincronizar ahora**.
- `backend-avisos`: respuestas REST uniformes y respuesta de creación con el ID insertado.

## Ejecución

1. Cree `backend-avisos/.env` a partir de `backend-avisos/.env.example` y configure MySQL.
2. Ejecute `backend-avisos/src/database/schema.sql` en la base de datos.
3. Desde `backend-avisos`, ejecute `npm install` y `npm start`.
4. Sirva esta carpeta con un servidor estático y abra la URL en el navegador.

## Prueba automatizada

```powershell
node --experimental-default-type=module tests/offline-first-test.mjs
```

La prueba valida creación offline, manejo de error de red y reintento exitoso.

La guía de demostración y bitácora está en [docs/GUIA_PRUEBAS.md](docs/GUIA_PRUEBAS.md). El informe de entrega está en `Informe_Actividad13_Parte2.pdf`.
