import { mostrarAvisos } from "./ui/render.js";
import { validarTitulo, validarDescripcion, validarPrioridad } from "./utils/validators.js";
import { filtrarAvisos } from "./services/module-service.js";
import { avisosRepository } from "./repositories/avisos-repository.js";

const filtroCategoria = document.getElementById("filtroCategoria");
const filtroPrioridad = document.getElementById("filtroPrioridad");
const busqueda = document.getElementById("busqueda");
const btnAgregar = document.getElementById("btnAgregar");
const btnSincronizar = document.getElementById("btnSincronizar");
const estadoConexion = document.getElementById("estadoConexion");
const modal = document.getElementById("modal");
const modalMensaje = document.getElementById("modalMensaje");
const btnOk = document.getElementById("btnOk");
const btnCancelar = document.getElementById("btnCancelar");

let accionConfirmada = null;

function mostrarModal(texto, accion = null) {
  modalMensaje.textContent = texto;
  modal.style.display = "flex";
  accionConfirmada = accion;
  btnCancelar.style.display = accion ? "inline-block" : "none";
}

btnOk.addEventListener("click", () => {
  modal.style.display = "none";
  if (accionConfirmada) {
    const accion = accionConfirmada;
    accionConfirmada = null;
    accion();
  }
});

btnCancelar.addEventListener("click", () => {
  modal.style.display = "none";
  accionConfirmada = null;
});

function cambiarEstado(texto, tipo = "") {
  estadoConexion.textContent = texto;
  estadoConexion.className = `estado-conexion ${tipo}`;
}

function avisosFiltrados() {
  let lista = filtrarAvisos(
    avisosRepository.leerLocal(),
    filtroCategoria.value,
    filtroPrioridad.value
  );
  const termino = busqueda.value.trim().toLocaleLowerCase();
  if (termino) {
    lista = lista.filter((aviso) =>
      `${aviso.titulo} ${aviso.descripcion} ${aviso.categoria}`.toLocaleLowerCase().includes(termino)
    );
  }
  return lista;
}

function renderizar() {
  mostrarAvisos(avisosFiltrados(), solicitarEliminar);
}

function solicitarEliminar(clientId) {
  mostrarModal("¿Desea eliminar el aviso?", () => {
    avisosRepository.eliminar(clientId);
    renderizar();
    cambiarEstado("Eliminación registrada localmente. Se enviará al sincronizar.", "offline");
  });
}

async function sincronizar({ mostrarResultado = true } = {}) {
  if (!navigator.onLine) {
    cambiarEstado("Sin conexión: las operaciones permanecen pendientes en este dispositivo.", "offline");
    renderizar();
    return;
  }

  cambiarEstado("Sincronizando con la API...", "");
  btnSincronizar.disabled = true;
  try {
    const resultado = await avisosRepository.sincronizar();
    await avisosRepository.refrescarDesdeApi();
    renderizar();
    const texto = resultado.fallidas
      ? `${resultado.completadas} operación(es) sincronizada(s); ${resultado.pendientes} pendiente(s) con error.`
      : `Sincronización completada: ${resultado.completadas} operación(es) enviada(s).`;
    cambiarEstado(texto, resultado.fallidas ? "error" : "ok");
    if (mostrarResultado) mostrarModal(texto);
  } catch (error) {
    cambiarEstado(`No fue posible refrescar desde la API: ${error.message}`, "error");
    renderizar();
    if (mostrarResultado) mostrarModal("No se pudo conectar. Los avisos locales se conservaron para reintentar.");
  } finally {
    btnSincronizar.disabled = false;
  }
}

async function iniciar() {
  renderizar();
  cambiarEstado("Mostrando caché local. Actualizando desde la API...", "");
  await sincronizar({ mostrarResultado: false });
}

[filtroCategoria, filtroPrioridad].forEach((control) => control.addEventListener("change", renderizar));
busqueda.addEventListener("input", renderizar);
btnSincronizar.addEventListener("click", () => sincronizar());

btnAgregar.addEventListener("click", () => {
  const titulo = document.getElementById("titulo").value.trim();
  const descripcion = document.getElementById("descripcion").value.trim();
  const categoria = document.getElementById("categoria").value;
  const prioridad = document.getElementById("prioridad").value;

  if (!validarTitulo(titulo)) return mostrarModal("El título debe tener mínimo 5 caracteres");
  if (!validarDescripcion(descripcion)) return mostrarModal("La descripción debe tener mínimo 10 caracteres");
  if (!validarPrioridad(prioridad)) return mostrarModal("Seleccione una prioridad");

  avisosRepository.crear({ titulo, descripcion, categoria, prioridad });
  document.getElementById("titulo").value = "";
  document.getElementById("descripcion").value = "";
  renderizar();
  cambiarEstado("Aviso guardado localmente como pendiente de sincronización.", "offline");
  mostrarModal("Aviso guardado localmente. Se enviará a la API al sincronizar.");
  if (navigator.onLine) sincronizar({ mostrarResultado: false });
});

window.addEventListener("online", () => sincronizar({ mostrarResultado: false }));
window.addEventListener("offline", () => cambiarEstado("Sin conexión: modo offline activo.", "offline"));

iniciar();
