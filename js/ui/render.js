const listaAvisos = document.getElementById("listaAvisos");
const contador = document.getElementById("contador");

function textoSeguro(elemento, texto) {
  elemento.textContent = texto ?? "";
}

export function mostrarAvisos(lista, eliminarAviso) {
  listaAvisos.innerHTML = "";
  contador.textContent = `Total de avisos: ${lista.length}`;

  if (lista.length === 0) {
    listaAvisos.innerHTML = "<div class=\"estado-vacio\"><h3>No existen avisos</h3><p>Agrega un nuevo aviso</p></div>";
    return;
  }

  lista.forEach((aviso) => {
    const card = document.createElement("article");
    card.className = "card";
    const clasePrioridad = aviso.prioridad === "Alta" ? "alta" : aviso.prioridad === "Media" ? "media" : "baja";

    const titulo = document.createElement("h3");
    textoSeguro(titulo, aviso.titulo);
    const descripcion = document.createElement("p");
    textoSeguro(descripcion, aviso.descripcion);
    const categoria = document.createElement("p");
    textoSeguro(categoria, `Categoría: ${aviso.categoria}`);
    const prioridad = document.createElement("p");
    prioridad.className = clasePrioridad;
    textoSeguro(prioridad, `Prioridad: ${aviso.prioridad}`);

    const estado = document.createElement("p");
    estado.innerHTML = "Estado de sincronización: ";
    const etiqueta = document.createElement("span");
    etiqueta.className = `estado-sync ${aviso.estadoSincronizacion || "sincronizado"}`;
    textoSeguro(etiqueta, aviso.estadoSincronizacion || "sincronizado");
    estado.appendChild(etiqueta);

    const boton = document.createElement("button");
    boton.className = "btnEliminar";
    boton.type = "button";
    boton.textContent = "Eliminar";
    boton.addEventListener("click", () => eliminarAviso(aviso.clientId));

    card.append(titulo, descripcion, categoria, prioridad, estado, boton);
    listaAvisos.appendChild(card);
  });
}
