import { datosSemilla } from "../data/seed.js";

const STORAGE_KEY = "avisos.offline-first.v1";

function crearIdLocal() {
  return globalThis.crypto?.randomUUID?.() ||
    `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizarAviso(aviso, sincronizacion = "sincronizado") {
  return {
    ...aviso,
    id: aviso.id ?? crearIdLocal(),
    clientId: aviso.clientId ?? crearIdLocal(),
    estado: aviso.estado ?? "Activo",
    estadoSincronizacion: aviso.estadoSincronizacion ?? sincronizacion,
    eliminado: Boolean(aviso.eliminado)
  };
}

function leerBase() {
  try {
    const guardado = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (guardado?.avisos && Array.isArray(guardado.operaciones)) return guardado;
  } catch (_) {
    // Una caché corrupta se reemplaza por una estructura limpia y utilizable.
  }

  return {
    avisos: datosSemilla.map((aviso) => normalizarAviso(aviso)),
    operaciones: []
  };
}

let base = leerBase();

function persistir() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(base));
}

persistir();

export function obtenerAvisosLocales() {
  return base.avisos.filter((aviso) => !aviso.eliminado);
}

export function obtenerOperacionesPendientes() {
  return [...base.operaciones];
}

export function guardarAvisoLocal(aviso) {
  const normalizado = normalizarAviso(aviso, aviso.estadoSincronizacion ?? "pendiente");
  const indice = base.avisos.findIndex((item) => item.clientId === normalizado.clientId);

  if (indice >= 0) base.avisos[indice] = normalizado;
  else base.avisos.push(normalizado);

  persistir();
  return normalizado;
}

export function reemplazarAvisosSincronizados(remotos) {
  const localesNoSincronizados = base.avisos.filter(
    (aviso) => aviso.estadoSincronizacion !== "sincronizado" || aviso.eliminado
  );
  const remotosNormalizados = remotos.map((aviso) =>
    normalizarAviso(aviso, "sincronizado")
  );

  const idsLocales = new Set(localesNoSincronizados.map((aviso) => String(aviso.id)));
  base.avisos = [
    ...remotosNormalizados.filter((aviso) => !idsLocales.has(String(aviso.id))),
    ...localesNoSincronizados
  ];
  persistir();
  return obtenerAvisosLocales();
}

export function encolarOperacion(tipo, aviso) {
  base.operaciones = base.operaciones.filter(
    (operacion) => !(operacion.clientId === aviso.clientId && operacion.tipo === tipo)
  );
  base.operaciones.push({
    id: crearIdLocal(),
    tipo,
    clientId: aviso.clientId,
    aviso: { ...aviso },
    intentos: 0,
    creadaEn: new Date().toISOString()
  });
  persistir();
}

export function actualizarOperacion(id, cambios) {
  const operacion = base.operaciones.find((item) => item.id === id);
  if (operacion) Object.assign(operacion, cambios);
  persistir();
}

export function quitarOperacion(id) {
  base.operaciones = base.operaciones.filter((operacion) => operacion.id !== id);
  persistir();
}

export function quitarOperacionesPorCliente(clientId) {
  base.operaciones = base.operaciones.filter((operacion) => operacion.clientId !== clientId);
  persistir();
}

export function marcarEliminado(clientId) {
  const aviso = base.avisos.find((item) => item.clientId === clientId);
  if (aviso) {
    aviso.eliminado = true;
    aviso.estadoSincronizacion = "pendiente";
    persistir();
  }
  return aviso;
}

export function borrarTumba(clientId) {
  base.avisos = base.avisos.filter((aviso) => aviso.clientId !== clientId);
  persistir();
}
