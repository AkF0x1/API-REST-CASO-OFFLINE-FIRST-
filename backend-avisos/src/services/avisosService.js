const model =
require("../models/avisoModel");

module.exports={

obtenerAvisos:

(cb)=>

model.getAllAvisos(cb),

obtenerAviso:

(id,cb)=>

model.getAvisoById(id,cb),

guardarAviso:

(data,cb)=>

model.crearAviso(data,cb),

editarAviso:

(id,data,cb)=>

model.actualizarAviso(

id,

data,

cb

),

borrarAviso:

(id,cb)=>

model.eliminarAviso(

id,

cb

)

};