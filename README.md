# MiMascota API · Pruebas de carga con Apache JMeter

**Calidad de Software (ISW-203) · Semana V · UAPA**
Máximo Junior Pérez Morel · Matrícula 100073842

## Caso de estudio
**MiMascota** es la aplicación móvil (Ionic + Angular) que desarrollé en la carrera para registrar mascotas, su ficha y sus vacunas. Funciona sin internet y sincroniza los cambios con el servidor cuando vuelve la conexión.

**Objetivo del sistema:** llevar el control de las mascotas y de su calendario de vacunación desde el teléfono, sin perder información cuando no hay señal.

Con JMeter se probó la **API de sincronización** (Node.js + Express), que recibe los cambios de todos los teléfonos.

| Método y ruta | Qué hace |
|---|---|
| `GET /api/salud` | Indica que el servicio está activo |
| `GET /api/mascotas` | Lista de mascotas |
| `GET /api/mascotas/{id}` | Ficha de una mascota con sus vacunas |
| `POST /api/sync` | Recibe un cambio de la cola sin conexión (responde 201) |

## Cómo ejecutar
```bash
cd api && npm install && node server.js        # http://localhost:3000
jmeter -n -t plan/MiMascota_API_carga.jmx -l resultados.jtl -e -o reporte
```
O abrir `plan/MiMascota_API_carga.jmx` en la interfaz de JMeter 5.6.3 y pulsar **Iniciar**.

## Plan de pruebas
- 50 usuarios virtuales, arranque en 10 s, 20 repeticiones cada uno (4.000 peticiones).
- 4 peticiones HTTP por repetición, con aserciones de código, de contenido y de duración (< 500 ms).
- Pausa aleatoria de 100 a 300 ms entre acciones.

## Resultados
| Petición | Muestras | Máx. (ms) | Errores | Pet./s |
|---|---|---|---|---|
| 1. Salud del servicio | 1000 | 40 | 0 % | 39,4 |
| 2. Listar mascotas | 1000 | 25 | 0 % | 39,5 |
| 3. Ficha de una mascota con vacunas | 1000 | 17 | 0 % | 39,3 |
| 4. Sincronizar vacuna (POST) | 1000 | 31 | 0 % | 39,3 |
| **Total** | **4000** | **40** | **0 %** | **153,1** |

El 90 % de las respuestas tardó 2 ms o menos.

🎬 Video: https://cruzayala.github.io/mimascota-jmeter/
