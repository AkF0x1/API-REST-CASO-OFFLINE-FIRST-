CREATE TABLE avisos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(100) NOT NULL,
    descripcion TEXT NOT NULL,
    categoria VARCHAR(50),
    fecha_publicacion DATE,
    prioridad VARCHAR(20),
    estado VARCHAR(20)
);

INSERT INTO avisos
(titulo, descripcion, categoria, fecha_publicacion, prioridad, estado)
VALUES
('Examen Final','Examen de Programación Web','Académico','2026-06-01','Alta','Activo'),
('Pago de Matrícula','Último día para cancelar matrícula','Finanzas','2026-06-02','Media','Activo'),
('Festival Cultural','Evento cultural universitario','Eventos','2026-06-03','Baja','Activo'),
('Concurso de Software','Inscripciones abiertas','Académico','2026-06-04','Alta','Activo'),
('Becas 2026','Convocatoria disponible','Finanzas','2026-06-05','Media','Activo');