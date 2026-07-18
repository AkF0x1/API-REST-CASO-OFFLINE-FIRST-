import {
  borrarTumba,
  encolarOperacion,
  guardarAvisoLocal,
  marcarEliminado,
  obtenerAvisosLocales,
  obtenerOperacionesPendientes,
  quitarOperacion,
  quitarOperacionesPorCliente,
  reemplazarAvisosSincronizados,
  actualizarOperacion
} from "../services/storage.js";
import { ApiError, avisosRemotos } from "../services/remote-service.js";

function datosParaApi(aviso) {
  return {
    titulo: aviso.titulo,
    descripcion: aviso.descripcion,
    categoria: aviso.categoria,
    prioridad: aviso.prioridad
  };
}

function actualizarLocal(clientId, cambios) {
  const aviso = obtenerAvisosLocales().find((item) => item.clientId === clientId);
  return aviso ? guardarAvisoLocal({ ...aviso, ...cambios }) : null;
}

export const avisosRepository = {
  leerLocal: obtenerAvisosLocales,

  async refrescarDesdeApi() {
    const remotos = await avisosRemotos.listar();
    return reemplazarAvisosSincronizados(remotos);
  },

  crear(datos) {
    const aviso = guardarAvisoLocal({
      ...datos,
      id: `local-${Date.now()}`,
      estado: "Activo",
      estadoSincronizacion: "pendiente"
    });
    encolarOperacion("CREAR", aviso);
    return aviso;
  },

  actualizar(clientId, cambios) {
    const aviso = actualizarLocal(clientId, {
      ...cambios,
      estadoSincronizacion: "pendiente"
    });
    if (!aviso) return null;
    encolarOperacion("ACTUALIZAR", aviso);
    return aviso;
  },

  eliminar(clientId) {
    const aviso = marcarEliminado(clientId);
    if (!aviso) return;

    if (String(aviso.id).startsWith("local-")) {
      quitarOperacionesPorCliente(clientId);
      borrarTumba(clientId);
      return;
    }
    encolarOperacion("ELIMINAR", aviso);
  },

  async sincronizar() {
    const operaciones = obtenerOperacionesPendientes();
    let completadas = 0;
    let fallidas = 0;

    for (const operacion of operaciones) {
      try {
        if (operacion.tipo === "CREAR") {
          const remoto = await avisosRemotos.crear(datosParaApi(operacion.aviso));
          actualizarLocal(operacion.clientId, {
            ...remoto,
            clientId: operacion.clientId,
            estadoSincronizacion: "sincronizado"
          });
        } else if (operacion.tipo === "ACTUALIZAR") {
          await avisosRemotos.actualizar(operacion.aviso.id, datosParaApi(operacion.aviso));
          actualizarLocal(operacion.clientId, { estadoSincronizacion: "sincronizado" });
        } else if (operacion.tipo === "ELIMINAR") {
          try {
            await avisosRemotos.eliminar(operacion.aviso.id);
          } catch (error) {
            if (!(error instanceof ApiError) || error.status !== 404) throw error;
          }
          borrarTumba(operacion.clientId);
        }
        quitarOperacion(operacion.id);
        completadas += 1;
      } catch (error) {
        actualizarOperacion(operacion.id, {
          intentos: operacion.intentos + 1,
          ultimoError: error.message,
          ultimoIntento: new Date().toISOString()
        });
        if (operacion.tipo !== "ELIMINAR") {
          actualizarLocal(operacion.clientId, { estadoSincronizacion: "error" });
        }
        fallidas += 1;
      }
    }
    return { completadas, fallidas, pendientes: obtenerOperacionesPendientes().length };
  }
};
