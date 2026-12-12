import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, Button } from '@edu-gen/ui-library'
import { tasksApi } from '../api/tasksApi'
import type { AnswerRecord, Variant, Task } from '../types/models'

export const DashboardPage: React.FC = () => {
  const [results, setResults] = useState<AnswerRecord[]>([])
  const [myVariants, setMyVariants] = useState<Variant[]>([])
  const [expandedVariantId, setExpandedVariantId] = useState<string | null>(null)

  // Исправленный useEffect для React 19 (без вызова внешних setState)
  useEffect(() => {
    let ignore = false

    const fetchData = async () => {
      try {
        const res = await tasksApi.getResults()
        const vars = await tasksApi.getAllVariants()
        
        if (!ignore) {
          setResults(res)
          setMyVariants(vars)
        }
      } catch (error) {
        console.error('Ошибка загрузки данных:', error)
      }
    }

    fetchData()

    return () => {
      ignore = true
    }
  }, [])

  // Считаем статистику для "Сводки"
  const totalVariants = results.length
  const recentResults = [...results].reverse().slice(0, 3)

  const toggleVariant = (id: string) => {
    setExpandedVariantId(prev => (prev === id ? null : id))
  }

  const handleCopyLink = (id: string) => {
    const url = `${window.location.origin}/task/${id}`
    navigator.clipboard.writeText(url)
      .then(() => alert('Ссылка скопирована в буфер обмена!'))
      .catch(() => alert('Не удалось скопировать ссылку.'))
  }

  // Асинхронное удаление с сервера
  const handleDeleteVariant = async (id: string) => {
    if (window.confirm('Вы уверены, что хотите удалить этот вариант? Студенты больше не смогут по нему перейти.')) {
      try {
        await tasksApi.deleteVariant(id)
        const updatedVariants = await tasksApi.getAllVariants()
        setMyVariants(updatedVariants)
      } catch (error) {
        console.error(error)
        alert('Не удалось удалить вариант.')
      }
    }
  }

  return (
    <div>
      <h1>Личный кабинет</h1>
      <p style={{ color: '#64748b', marginBottom: '30px' }}>
        Добро пожаловать! Здесь вы можете управлять вариантами и просматривать результаты.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginBottom: '30px' }}>
        <Card title="Быстрые действия">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Link to="/generate" style={{ textDecoration: 'none' }}>
              <Button onClick={() => {}}>Создать новый вариант</Button>
            </Link>
            <Link to="/check" style={{ textDecoration: 'none' }}>
              <Button onClick={() => {}}>Проверить работы</Button>
            </Link>
          </div>
        </Card>

        <Card title="Сводка">
          <p style={{ fontSize: '1.2rem', margin: '10px 0' }}>
            Всего сдано работ: <strong>{totalVariants}</strong>
          </p>
          <p style={{ fontSize: '1rem', color: '#64748b' }}>
            Перейдите во вкладку «Статистика», чтобы увидеть детальные цифры.
          </p>
        </Card>
      </div>

      {/* Блок: Мои варианты */}
      <div style={{ marginBottom: '30px' }}>
        <Card title="Мои созданные варианты">
          {myVariants.length === 0 ? (
            <p style={{ color: '#94a3b8' }}>Вы еще не создали ни одного варианта.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[...myVariants].reverse().map((v: Variant) => {
                const isOpen = expandedVariantId === v.id
                return (
                  <div key={v.id} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden', background: '#fff' }}>
                    <div style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: isOpen ? '#f8fafc' : '#fff', flexWrap: 'wrap', gap: '10px' }}>
                      <div>
                        <strong style={{ fontSize: '1.1rem', color: '#0f172a' }}>{v.title}</strong>
                        <div style={{ fontSize: '0.9rem', color: '#64748b', marginTop: '4px' }}>
                          Заданий: {v.tasks.length}
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button 
                          onClick={() => toggleVariant(v.id)}
                          style={{ padding: '8px 16px', background: '#e2e8f0', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500', color: '#334155' }}
                        >
                          {isOpen ? 'Скрыть' : 'Посмотреть'}
                        </button>
                        <button 
                          onClick={() => handleCopyLink(v.id)}
                          style={{ padding: '8px 16px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}
                        >
                          Скопировать ссылку
                        </button>
                        <button 
                          onClick={() => handleDeleteVariant(v.id)}
                          style={{ padding: '8px 16px', background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}
                        >
                          Удалить
                        </button>
                      </div>
                    </div>

                    {/* Раскрывающийся список заданий с ответами */}
                    {isOpen && (
                      <div style={{ padding: '16px', borderTop: '1px solid #e2e8f0', background: '#fafafa' }}>
                        {v.tasks.map((task: Task, i: number) => {
                          const correct = task.type === 'test' && task.options
                            ? `${String.fromCharCode(65 + Number(task.correctAnswer))}. ${task.options[Number(task.correctAnswer)]}`
                            : String(task.correctAnswer)

                          return (
                            <div key={task.id} style={{ marginBottom: '15px', paddingBottom: '10px', borderBottom: '1px dashed #cbd5e1' }}>
                              <p style={{ margin: '0 0 8px 0', fontWeight: 'bold' }}>
                                {i + 1}. [{task.type === 'test' ? 'Тест' : 'Теория'}] {task.question}
                              </p>
                              {task.options && (
                                <ul style={{ margin: '5px 0', paddingLeft: '20px', color: '#475569' }}>
                                  {task.options.map((opt: string, idx: number) => (
                                    <li key={opt} style={{ color: idx === Number(task.correctAnswer) ? '#166534' : '#475569', fontWeight: idx === Number(task.correctAnswer) ? 'bold' : 'normal' }}>
                                      {String.fromCharCode(65 + idx)}. {opt}
                                    </li>
                                  ))}
                                </ul>
                              )}
                              <p style={{ margin: '5px 0', color: '#166534' }}>
                                <strong>Правильный ответ:</strong> {correct}
                              </p>
                              <p style={{ margin: '5px 0', color: '#64748b', fontSize: '0.9rem' }}>
                                💡 {task.explanation}
                              </p>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>

      <Card title="Последние сданные работы">
        {recentResults.length === 0 ? (
          <p style={{ color: '#94a3b8' }}>Пока нет сданных работ.</p>
        ) : (
          <ul style={{ paddingLeft: '20px' }}>
            {recentResults.map(r => (
              <li key={r.id} style={{ marginBottom: '10px' }}>
                <strong>{r.studentName}</strong> сдал(а) «{r.variantTitle}» с результатом <strong>{r.result.correctTasks} из {r.result.totalTasks}</strong>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}