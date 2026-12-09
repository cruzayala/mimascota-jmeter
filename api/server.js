// MiMascota API de sincronizacion
// Servicio que recibe los cambios que la app MiMascota guarda sin conexion
// (cola de sincronizacion) y entrega el listado de mascotas y vacunas.
// Autor: Maximo Junior Perez Morel - UAPA
const express = require('express');
const app = express();
app.use(express.json({ limit: '200kb' }));

const mascotas = [
  { id: 1, nombre: 'Luna', especie: 'Perro', raza: 'Labrador', nacimiento: '2022-03-14', dueno: 'Ana Rodriguez' },
  { id: 2, nombre: 'Coco', especie: 'Gato', raza: 'Siames', nacimiento: '2023-07-02', dueno: 'Luis Gomez' },
  { id: 3, nombre: 'Max', especie: 'Perro', raza: 'Beagle', nacimiento: '2021-11-20', dueno: 'Carla Diaz' },
  { id: 4, nombre: 'Kiwi', especie: 'Ave', raza: 'Periquito', nacimiento: '2024-01-09', dueno: 'Jose Mena' }
];
const vacunas = [
  { id: 1, mascotaId: 1, nombre: 'Antirrabica', fecha: '2026-11-28', proxima: '2027-11-28' },
  { id: 2, mascotaId: 1, nombre: 'Parvovirus', fecha: '2026-06-10', proxima: '2027-06-10' },
  { id: 3, mascotaId: 2, nombre: 'Triple felina', fecha: '2026-09-15', proxima: '2027-09-15' },
  { id: 4, mascotaId: 3, nombre: 'Moquillo', fecha: '2026-04-03', proxima: '2027-04-03' }
];
const historial = [];
let sigMascota = 5, sigCambio = 1;

app.get('/api/salud', (req, res) => res.json({ estado: 'ok', servicio: 'MiMascota API', hora: new Date().toISOString() }));

app.get('/api/mascotas', (req, res) => res.json(mascotas));

app.get('/api/mascotas/:id', (req, res) => {
  const m = mascotas.find(x => x.id === Number(req.params.id));
  if (!m) return res.status(404).json({ error: 'Mascota no encontrada' });
  res.json({ ...m, vacunas: vacunas.filter(v => v.mascotaId === m.id) });
});

app.get('/api/vacunas', (req, res) => {
  const id = Number(req.query.mascota);
  res.json(id ? vacunas.filter(v => v.mascotaId === id) : vacunas);
});

// Recibe un cambio de la cola offline de la app (alta de mascota o vacuna)
app.post('/api/sync', (req, res) => {
  const c = req.body || {};
  if (!c.tipo || !c.datos || !c.datos.nombre) {
    return res.status(400).json({ error: 'Cambio incompleto: se requiere tipo y datos.nombre' });
  }
  let creado;
  if (c.tipo === 'mascota') {
    creado = { id: sigMascota++, ...c.datos };
    if (mascotas.length < 500) mascotas.push(creado);
  } else if (c.tipo === 'vacuna') {
    creado = { id: vacunas.length + 1, ...c.datos };
    if (vacunas.length < 500) vacunas.push(creado);
  } else {
    return res.status(400).json({ error: 'Tipo desconocido' });
  }
  const registro = { cambio: sigCambio++, tipo: c.tipo, recibido: new Date().toISOString() };
  if (historial.length > 1000) historial.shift();
  historial.push(registro);
  res.status(201).json({ confirmado: true, ...registro, creado });
});

app.get('/api/sync/historial', (req, res) => res.json(historial.slice(-20)));

const PUERTO = process.env.PORT || 3000;
app.listen(PUERTO, () => console.log('MiMascota API escuchando en http://localhost:' + PUERTO));
