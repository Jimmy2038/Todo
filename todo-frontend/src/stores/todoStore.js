import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useTodoStore = defineStore('todo', () => {
  const todos = ref([])
  const loading = ref(false)
  const error = ref(null)
  const filter = ref('all')

  const fetchTodos = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await fetch('http://localhost:8000/api/tasks')
      if (!response.ok) throw new Error('Erreur de chargement')
      todos.value = await response.json()
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  const addTodo = async (title) => {
    loading.value = true
    error.value = null
    try {
      const response = await fetch('http://localhost:8000/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title })
      })
      
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'Erreur d\'ajout')
      }
      
      const newTodo = await response.json()
      todos.value.push(newTodo)
      return newTodo
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  const toggleTodo = async (id) => {
    try {
      const response = await fetch(`http://localhost:8000/api/tasks/${id}`, {
        method: 'PATCH'
      })
      if (!response.ok) throw new Error('Erreur de mise à jour')
      
      const updatedTodo = await response.json()
      todos.value[index] = updatedTodo

    } catch (err) {
      error.value = err.message
    }
  }

  const deleteTodo = async (id) => {
    try {
      const response = await fetch(`http://localhost:8000/api/tasks/${id}`, {
        method: 'DELETE'
      })
      if (!response.ok) throw new Error('Erreur de suppression')
      
      todos.value = todos.value.filter(todo => todo.id !== id)
    } catch (err) {
      error.value = err.message
    }
  }

  const filteredTodos = computed(() => {
    switch (filter.value) {
      case 'active':
        return todos.value.filter(todo => !todo.is_completed)
      case 'completed':
        return todos.value.filter(todo => todo.is_completed)
      default:
        return todos.value
    }
  })

  const remainingCount = computed(() => {
    return todos.value.filter(todo => !todo.is_completed).length
  })

  return {
    todos,
    loading,
    error,
    filter,
    filteredTodos,
    remainingCount,
    fetchTodos,
    addTodo,
    toggleTodo,
    deleteTodo
  }
});