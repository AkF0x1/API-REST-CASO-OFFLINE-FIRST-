const service = require("../services/avisosService");

function validar(datos) {
  if (!datos.titulo || datos.titulo.trim().length < 5) return "Título obligatorio (mínimo 5 caracteres)";
  if (!datos.descripcion || datos.descripcion.trim().length < 10) return "Descripción obligatoria (mínimo 10 caracteres)";
  if (!datos.categoria) return "Categoría obligatoria";
  if (!["Alta", "Media", "Baja"].includes(datos.prioridad)) return "Prioridad inválida";
  return null;
}

function errorServidor(res, error) {
  console.error(error);
  return res.status(500).json({ success: false, message: "Error interno al procesar avisos." });
}

exports.getAvisos = (req, res) => {
  service.obtenerAvisos((error, data) => {
    if (error) return errorServidor(res, error);
    res.json({ success: true, data });
  });
};

exports.getAvisoById = (req, res) => {
  service.obtenerAviso(req.params.id, (error, data) => {
    if (error) return errorServidor(res, error);
    if (data.length === 0) return res.status(404).json({ success: false, message: "Aviso no encontrado." });
    res.json({ success: true, data: data[0] });
  });
};

exports.crearAviso = (req, res) => {
  const errorValidacion = validar(req.body);
  if (errorValidacion) return res.status(400).json({ success: false, message: errorValidacion });
  service.guardarAviso(req.body, (error, resultado) => {
    if (error) return errorServidor(res, error);
    res.status(201).json({
      success: true,
      data: { id: resultado.insertId, ...req.body, estado: "Activo" },
      message: "Aviso creado"
    });
  });
};

exports.actualizarAviso = (req, res) => {
  const errorValidacion = validar(req.body);
  if (errorValidacion) return res.status(400).json({ success: false, message: errorValidacion });
  service.editarAviso(req.params.id, req.body, (error, resultado) => {
    if (error) return errorServidor(res, error);
    if (resultado.affectedRows === 0) return res.status(404).json({ success: false, message: "Aviso no encontrado." });
    res.json({ success: true, data: { id: Number(req.params.id), ...req.body }, message: "Aviso actualizado" });
  });
};

exports.eliminarAviso = (req, res) => {
  service.borrarAviso(req.params.id, (error, resultado) => {
    if (error) return errorServidor(res, error);
    if (resultado.affectedRows === 0) return res.status(404).json({ success: false, message: "Aviso no encontrado." });
    res.json({ success: true, data: { id: Number(req.params.id) }, message: "Aviso eliminado" });
  });
};
