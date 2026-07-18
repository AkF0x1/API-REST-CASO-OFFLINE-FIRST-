export class Aviso {

  constructor(
    titulo,
    descripcion,
    categoria,
    prioridad
  ){

    this.titulo = titulo;
    this.descripcion = descripcion;
    this.categoria = categoria;
    this.prioridad = prioridad;
    this.estado = "Pendiente";

  }

}