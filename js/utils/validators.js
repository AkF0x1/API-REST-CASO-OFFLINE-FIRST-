export function validarTitulo(
  titulo
){

  return titulo.trim().length >= 5;

}

export function validarDescripcion(
  descripcion
){

  return descripcion.trim().length >= 10;

}

export function validarPrioridad(
  prioridad
){

  return prioridad !== "";

}