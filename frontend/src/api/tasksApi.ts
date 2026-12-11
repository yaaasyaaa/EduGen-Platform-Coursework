import type { Task, Variant, VariantAnswer, VariantCheckResult, AnswerRecord } from '../types/models'

const API_URL = 'http://localhost:3001/api'

export const tasksApi = {
  getAllTasks: async (): Promise<Task[]> => {
    const res = await fetch(`${API_URL}/tasks`)

    return res.json()
  },

  createVariant: (title: string, tasks: Task[]): Variant => {
    const variant: Variant = {
      id: Date.now().toString(),
      title,
      topic: 'Смешанный',
      tasks: tasks.map(t => ({ ...t, id: `${t.id}_${Date.now()}` }))
    }
    
    const variants = tasksApi.getAllVariants()

    variants.push(variant)
    localStorage.setItem('edu_gen_variants', JSON.stringify(variants))
    
    return variant
  },

  getAllVariants: (): Variant[] => {
    try {
      const data = localStorage.getItem('edu_gen_variants')

      return data ? JSON.parse(data) : []
    } catch {
      return []
    }
  },

  checkVariant: async (answer: VariantAnswer, tasks: Task[]): Promise<VariantCheckResult> => {
    const res = await fetch(`${API_URL}/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: answer.studentName,
        tasks: tasks,
        answers: answer.answers
      })
    })

    return res.json()
  },

  getResults: async (): Promise<AnswerRecord[]> => {
    const res = await fetch(`${API_URL}/results`)

    return res.json()
  },

  updateStudentResult: async (recordId: string, taskId: string, newCorrect: boolean): Promise<void> => {
    await fetch(`${API_URL}/results/${recordId}/task/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correct: newCorrect })
    })
  },

  // Метод для очистки результатов
  clearResults: async (): Promise<void> => {
    await fetch(`${API_URL}/results`, {
      method: 'DELETE'
    })
  },

  // Метод для удаления одного варианта
  deleteVariant: (id: string): void => {
    const variants = tasksApi.getAllVariants()
    const updatedVariants = variants.filter(v => v.id !== id)

    localStorage.setItem('edu_gen_variants', JSON.stringify(updatedVariants))
  },
}