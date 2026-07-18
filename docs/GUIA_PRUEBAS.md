# Actividad 13 - Docencia, Parte 2

## Ejecución

1. Configure `backend-avisos/.env` a partir de `.env.example` con las credenciales de MySQL.
2. Ejecute el esquema `backend-avisos/src/database/schema.sql`.
3. En `backend-avisos`, ejecute `npm start`.
4. Sirva la carpeta raíz de la aplicación con un servidor estático, por ejemplo `npx serve .`, y abra la URL indicada.

## Endpoints consumidos

| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/avisos` | Refresco remoto posterior a mostrar la caché. |
| POST | `/api/avisos` | Envía avisos creados sin conexión. |
| PUT | `/api/avisos/:id` | Disponible en `AvisosRepository.actualizar` para futuras pantallas de edición. |
| DELETE | `/api/avisos/:id` | Envía eliminaciones registradas localmente. |

## Evidencia sugerida

### Caso exitoso en línea

1. Inicie backend y aplicación.
2. Cree un aviso válido.
3. Verifique que aparece de inmediato con estado `pendiente` y luego `sincronizado`.
4. Pulse **Sincronizar ahora** y capture la lista más el mensaje de éxito.

### Caso offline-first

1. Con DevTools active **Network > Offline** o detenga el backend.
2. Cree un aviso. La lista debe permanecer visible y el nuevo registro debe decir `pendiente`.
3. Pulse **Sincronizar ahora**. Debe mostrarse el aviso de falta de conexión y el registro conservarse.
4. Restablezca la conexión y pulse **Sincronizar ahora**. El estado pasa a `sincronizado`.

## Bitácora de sincronización

La cola se guarda en `localStorage` bajo la clave `avisos.offline-first.v1`.

| Evento | Registro local | Cola | Resultado esperado |
|---|---|---|---|
| Crear sin red | `pendiente` | `CREAR` | Visible de inmediato. |
| Fallo de red | `error` | `CREAR`, con intentos y último error | No se pierde el aviso. |
| Reintento manual | `sincronizado` | Operación retirada | La API devuelve el ID remoto. |
| Eliminar sin red | Oculto mediante tumba local | `ELIMINAR` | La eliminación se envía al recuperar conexión. |

## Prueba automática incluida

Ejecute desde la carpeta raíz:

```powershell
node --experimental-default-type=module tests/offline-first-test.mjs
```

La prueba simula una caída de red, verifica el estado `error` y luego confirma el reintento exitoso.
