const API_URL = "http://localhost:3000/api/avisos";

export class ApiError extends Error {
  constructor(message, { status = 0, tipo = "red" } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.tipo = tipo;
  }
}

async function solicitar(ruta = "", opciones = {}) {
  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      headers: { "Content-Type": "application/json", ...opciones.headers },
      ...opciones
    });
  } catch (_) {
    throw new ApiError("No hay conexión con el servidor.", { tipo: "red" });
  }

  let cuerpo;
  try {
    cuerpo = await respuesta.json();
  } catch (_) {
    throw new ApiError("La API devolvió una respuesta inválida.", {
      status: respuesta.status,
      tipo: "respuesta"
    });
  }

  if (!respuesta.ok || cuerpo.success === false) {
    throw new ApiError(cuerpo.message || "La API rechazó la operación.", {
      status: respuesta.status,
      tipo: "api"
    });
  }

  return cuerpo.data;
}

export const avisosRemotos = {
  listar: () => solicitar(),
  crear: (aviso) => solicitar("", { method: "POST", body: JSON.stringify(aviso) }),
  actualizar: (id, aviso) => solicitar(`/${id}`, { method: "PUT", body: JSON.stringify(aviso) }),
  eliminar: (id) => solicitar(`/${id}`, { method: "DELETE" })
};
