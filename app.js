import express from 'express'
import Tarea from './models/Tarea.js'
import { buildTareaLinks } from './helpers/hateoas.js'

const app = express()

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
    const { id } = req.params

    const tarea = await Tarea.findByPk(id)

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
    const { id } = req.params

    const [updated] = await Tarea.update(req.body, {
      where: { id }
    })

    if (updated === 0) {
      return res.status(404).json({ error: 'Tarea no encontrada' })
    }

    const tareaActualizada = await Tarea.findByPk(id)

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
    const { id } = req.params

    const deleted = await Tarea.destroy({
      where: { id }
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