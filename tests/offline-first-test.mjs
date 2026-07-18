import assert from "node:assert/strict";

const memoria = new Map();
globalThis.localStorage = {
  getItem: (clave) => memoria.get(clave) ?? null,
  setItem: (clave, valor) => memoria.set(clave, valor)
};

let enLinea = false;
globalThis.fetch = async () => {
  if (!enLinea) throw new TypeError("Failed to fetch");
  return {
    ok: true,
    status: 201,
    json: async () => ({
      success: true,
      data: { id: 99, titulo: "Aviso offline de prueba", descripcion: "Registro creado sin conexión local", categoria: "Académico", prioridad: "Alta", estado: "Activo" }
    })
  };
};

const { avisosRepository } = await import("../js/repositories/avisos-repository.js");

const aviso = avisosRepository.crear({
  titulo: "Aviso offline de prueba",
  descripcion: "Registro creado sin conexión local",
  categoria: "Académico",
  prioridad: "Alta"
});
assert.equal(aviso.estadoSincronizacion, "pendiente");
assert.equal((await avisosRepository.sincronizar()).fallidas, 1);
assert.equal(avisosRepository.leerLocal().find((item) => item.clientId === aviso.clientId).estadoSincronizacion, "error");

enLinea = true;
assert.equal((await avisosRepository.sincronizar()).completadas, 1);
const sincronizado = avisosRepository.leerLocal().find((item) => item.clientId === aviso.clientId);
assert.equal(sincronizado.id, 99);
assert.equal(sincronizado.estadoSincronizacion, "sincronizado");

console.log("OK: creación offline, error de red y reintento de sincronización validados.");
