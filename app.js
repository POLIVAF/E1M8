import express from 'express'
import Tarea from './models/Tarea.js'
import { buildTareaLinks } from './helpers/hateoas.js'

const app = express()

const PORT = process.env.PORT || 3000

app.listen(PORT, async() => {
  try {
    await Tarea.sync({ alter: true }) // Sincroniza el modelo con la base de datos
    console.log(`Servidor escuchando en el puerto http://localhost:${PORT}`)
    console.log(`base de datos conectada correctamente`)
  } catch (error) {
    console.error('Error al conectar con la base de datos:', error) 
  }
});   

// 🔥 Middleware obligatorio
app.use(express.json())

/* =========================
   1. GET → Obtener todas las tareas
========================= */
app.get('/tareas', async (req, res) => {
  try {
    const tareas = await Tarea.findAll()

    const tareasConLinks = tareas.map(tarea => ({
      ...tarea.toJSON(),
      links: buildTareaLinks(tarea.id)
    }))

    res.json(tareasConLinks) // 200 OK automático

  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

/* =========================
   2. GET → Obtener una tarea por ID
========================= */
app.get('/tareas/:id', async (req, res) => {
  try {

    if (isNaN(req.params.id)) {  // Validación básica para asegurar que el ID es un número
      return res.status(400).json({ error: 'ID inválido, debe ser un número' })
    } 
    const tarea = await Tarea.findByPk(req.params.id)

    if (!tarea) {
      return res.status(404).json({ error: 'Tarea no encontrada' })
    }

    res.json({
      ...tarea.toJSON(),
      links: buildTareaLinks(tarea.id)
    })

  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

/* =========================
   3. POST → Crear una nueva tarea
========================= */
app.post('/tareas', async (req, res) => {
  try {
    const nuevaTarea = await Tarea.create(req.body)

    if (!nuevaTarea) {
      return res.status(400).json({ error: 'No se pudo crear la tarea' })
    } 

    res.status(201).json({
      ...nuevaTarea.toJSON(),
      links: buildTareaLinks(nuevaTarea.id)
    })

  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

/* =========================
   4. PUT → Actualizar una tarea
========================= */
app.put('/tareas/:id', async (req, res) => {
  try {

    const [updated] = await Tarea.update(req.body, {
      where: { id: req.params.id }
    })

    if (updated === 0) {
      return res.status(404).json({ error: 'Tarea no encontrada' })
    }

    const tareaActualizada = await Tarea.findByPk(req.params.id)

    res.status(200).json({
      mensaje: 'Tarea actualizada correctamente',
      data: tareaActualizada
    })

  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

/* =========================
   5. DELETE → Eliminar una tarea
========================= */
app.delete('/tareas/:id', async (req, res) => {
  try {

    const deleted = await Tarea.destroy({
      where: { id: req.params.id }
    })

    if (deleted === 0) {
      return res.status(404).json({ error: 'Tarea no encontrada' })
    }

    res.status(204).send()

  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default app