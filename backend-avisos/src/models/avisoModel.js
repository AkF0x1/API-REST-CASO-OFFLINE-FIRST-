const db = require("../config/db");

const getAllAvisos = (callback)=>{

db.query(

"SELECT * FROM avisos",

callback

);

};


const getAvisoById = (

id,

callback

)=>{

db.query(

"SELECT * FROM avisos WHERE id=?",

[id],

callback

);

};


const crearAviso=(

aviso,

callback

)=>{

const sql=`

INSERT INTO avisos

(

titulo,

descripcion,

categoria,

fecha_publicacion,

prioridad,

estado

)

VALUES(

?,

?,

?,

CURDATE(),

?,

'Activo'

)

`;

db.query(

sql,

[

aviso.titulo,

aviso.descripcion,

aviso.categoria,

aviso.prioridad

],

callback

);

};


const actualizarAviso=(

id,

aviso,

callback

)=>{

const sql=`

UPDATE avisos

SET

titulo=?,

descripcion=?,

categoria=?,

prioridad=?

WHERE id=?

`;

db.query(

sql,

[

aviso.titulo,

aviso.descripcion,

aviso.categoria,

aviso.prioridad,

id

],

callback

);

};


const eliminarAviso=(

id,

callback

)=>{

db.query(

"DELETE FROM avisos WHERE id=?",

[id],

callback

);

};


module.exports={

getAllAvisos,

getAvisoById,

crearAviso,

actualizarAviso,

eliminarAviso

};