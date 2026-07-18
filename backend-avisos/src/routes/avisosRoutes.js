const express=
require("express");

const router=
express.Router();

const controller=
require(

"../controllers/avisosController"

);


router.get(

"/",

controller.getAvisos

);


router.get(

"/:id",

controller.getAvisoById

);


router.post(

"/",

controller.crearAviso

);


router.put(

"/:id",

controller.actualizarAviso

);


router.delete(

"/:id",

controller.eliminarAviso

);


module.exports=
router;