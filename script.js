// DOM Elements
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const pendingCountElement = document.getElementById('pending-count');
const clearCompletedBtn = document.getElementById('clear-completed');

// State Management
let todos = [];

// Initialize Application
function init() {
    // Load from Local Storage
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
    }
    
    // Initial Render
    renderTodos();
    
    // Event Listeners
    todoForm.addEventListener('submit', handleAddTodo);
    clearCompletedBtn.addEventListener('click', clearCompletedTodos);
}

// Save State to LocalStorage
function saveState() {
    localStorage.setItem('todos', JSON.stringify(todos));
    updateUI();
}

// Update UI Summary (Count, clear button, empty state)
function updateUI() {
    const pendingCount = todos.filter(todo => !todo.completed).length;
    const hasCompleted = todos.some(todo => todo.completed);
    
    pendingCountElement.textContent = pendingCount;
    
    // Toggle Clear Completed Button
    clearCompletedBtn.style.display = hasCompleted ? 'block' : 'none';
    
    // Toggle Empty State
    if (todos.length === 0) {
        emptyState.classList.add('show');
        todoList.style.display = 'none';
    } else {
        emptyState.classList.remove('show');
        todoList.style.display = 'flex';
    }
}

// Handlers
function handleAddTodo(e) {
    e.preventDefault();
    
    const text = todoInput.value.trim();
    if (!text) return;
    
    const newTodo = {
        id: Date.now().toString(),
        text: text,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    todos.unshift(newTodo); // Add to beginning
    todoInput.value = '';
    
    saveState();
    renderTodos();
}

function handleToggleComplete(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, completed: !todo.completed };
        }
        return todo;
    });
    
    saveState();
    
    // Visual update without full re-render for better UX
    const item = document.querySelector(`[data-id="${id}"]`);
    if (item) {
        item.classList.toggle('completed');
    }
}

function handleDeleteTodo(id) {
    const item = document.querySelector(`[data-id="${id}"]`);
    
    // Animate out
    if (item) {
        item.style.animation = 'slideOut 0.3s forwards ease-in';
        
        // Wait for animation to finish before removing from state
        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveState();
            renderTodos();
        }, 300);
    } else {
        // Fallback if element not found
        todos = todos.filter(todo => todo.id !== id);
        saveState();
        renderTodos();
    }
}

function clearCompletedTodos() {
    todos = todos.filter(todo => !todo.completed);
    saveState();
    renderTodos();
}

// Render Functions
function renderTodos() {
    todoList.innerHTML = '';
    
    todos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;
        
        li.innerHTML = `
            <label class="checkbox-container">
                <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="handleToggleComplete('${todo.id}')">
                <span class="checkmark"></span>
            </label>
            <span class="todo-text">${escapeHTML(todo.text)}</span>
            <button class="delete-btn" onclick="handleDeleteTodo('${todo.id}')" aria-label="Delete Todo">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 7L18.1327 19.1425C18.0579 20.1891 17.187 21 16.1378 21H7.86224C6.81296 21 5.94208 20.1891 5.86732 19.1425L5 7M10 11V17M14 11V17M15 7V4C15 3.44772 14.5523 3 14 3H10C9.44772 3 9 3.44772 9 4V7M4 7H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </button>
        `;
        
        todoList.appendChild(li);
    });
    
    updateUI();
}

// Utility to prevent XSS
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Expose handlers to global scope for inline event listeners in rendered HTML
window.handleToggleComplete = handleToggleComplete;
window.handleDeleteTodo = handleDeleteTodo;

// Boot
document.addEventListener('DOMContentLoaded', init);
