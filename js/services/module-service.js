export function filtrarAvisos(
  avisos,
  categoria,
  prioridad
){

  let filtrados = avisos;

  if(categoria !== "Todas"){

    filtrados = filtrados.filter(
      aviso =>
      aviso.categoria === categoria
    );

  }

  if(prioridad !== "Todas"){

    filtrados = filtrados.filter(
      aviso =>
      aviso.prioridad === prioridad
    );

  }

  return filtrados;

}