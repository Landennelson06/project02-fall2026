import React, { useState } from 'react';
import Todos from './Todos';
import CreateTodo from './CreateTodo';
import './globals.css';
// Use environment variable for API URL, default to localhost for development
// In production (Railway), this will be empty string since frontend and backend are same origin
// Check if VITE_API_URL is explicitly set (even if empty string), otherwise use localhost
const API_URL =
    import.meta.env.VITE_API_URL !== undefined
        ? import.meta.env.VITE_API_URL // address for production architecture
        : 'http://localhost:8000'; // address for local architecture

export default function App() {
    const [refreshTrigger, setRefreshTrigger] = useState(0); // Add this

    function refreshTodos() {
        // Add this function
        setRefreshTrigger((prev) => prev + 1);
    }
    return (
        <>
            <header>
                <h1>TODO List</h1>
            </header>
            <main>
                <Todos API_URL={API_URL} refreshTrigger={refreshTrigger} />
                <CreateTodo API_URL={API_URL} onTodoCreated={refreshTodos} />
            </main>
        </>
    );
}
