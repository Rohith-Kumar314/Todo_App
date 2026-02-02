import { useState, useEffect } from 'react'

const API_URL = 'http://localhost:5000/api/todos';

function App() {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [editId, setEditId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  // Fetch all todos
  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Failed to fetch todos');
      const data = await response.json();
      setTodos(data);
      setError('');
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch todos on component mount
  useEffect(() => {
    fetchTodos();
  }, []);

  // Create a new todo
  const submitHandler = async (e) => {
    e.preventDefault();
    
    if (!input.trim()) {
      setError('Please enter a todo');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: input })
      });
      
      if (!response.ok) throw new Error('Failed to add todo');
      const newTodo = await response.json();
      setTodos([...todos, newTodo]);
      setInput('');
      setError('');
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Toggle todo completion
  const toggleTodo = async (id, completed) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !completed })
      });
      
      if (!response.ok) throw new Error('Failed to update todo');
      const updatedTodo = await response.json();
      setTodos(todos.map(t => t._id === id ? updatedTodo : t));
      setError('');
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Delete a todo
  const deleteTodo = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete todo');
      setTodos(todos.filter(t => t._id !== id));
      setError('');
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Start editing a todo
  const startEdit = (id, title) => {
    setEditId(id);
    setEditTitle(title);
  };

  // Update a todo
  const updateTodo = async (id) => {
    if (!editTitle.trim()) {
      setError('Title cannot be empty');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editTitle.trim() })
      });
      
      if (!response.ok) throw new Error('Failed to update todo');
      const updatedTodo = await response.json();
      setTodos(todos.map(t => t._id === id ? updatedTodo : t));
      setEditId(null);
      setEditTitle('');
      setError('');
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditId(null);
    setEditTitle('');
  };

  // Delete all completed todos
  const deleteCompleted = async () => {
    try {
      const response = await fetch(API_URL, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete completed todos');
      await fetchTodos();
      setError('');
    } catch (err) {
      setError(err.message);
      console.error(err);
    }
  };

  const completedCount = todos.filter(t => t.completed).length;

  return (
    <div>
      <h1>My Todos</h1>
      
      {error && <p style={{color: 'red'}}>{error}</p>}
      
      <form onSubmit={submitHandler}>
        <input
          type="text"
          placeholder='Add a new todo...'
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit">Add Todo</button>
      </form>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <div>
            <p>Total: {todos.length} | Completed: {completedCount}</p>
            {completedCount > 0 && (
              <button onClick={deleteCompleted}>Clear Completed</button>
            )}
          </div>

          {todos.length === 0 ? (
            <p>No todos yet. Add one to get started!</p>
          ) : (
            <ul>
              {todos.map(todo => (
                <li key={todo._id}>
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo._id, todo.completed)}
                  />
                  {editId === todo._id ? (
                    <>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        style={{marginLeft: '8px'}}
                      />
                      <button onClick={() => updateTodo(todo._id)}>Save</button>
                      <button onClick={cancelEdit}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <span style={{textDecoration: todo.completed ? 'line-through' : 'none', marginLeft: '8px'}}>
                        {todo.title}
                      </span>
                      <button onClick={() => startEdit(todo._id, todo.title)}>Edit</button>
                      <button onClick={() => deleteTodo(todo._id)}>Delete</button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}

export default App
