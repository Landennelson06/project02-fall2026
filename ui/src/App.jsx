import React, { useState } from 'react';
import Todos from './Todos';
import CreateTodo from './CreateTodo';
import './globals.css';
const API_URL = 'http://localhost:8000';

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
