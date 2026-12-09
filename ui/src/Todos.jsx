import React, { useState, useEffect } from 'react';
import { Card, Button, Tag, Empty, message } from 'antd';

export default function Todos({ API_URL, refreshTrigger }) {
    const [todoList, setTodoList] = useState([]);

    async function fetchTodos() {
        const response = await fetch(`${API_URL}/todos`);
        const data = await response.json();
        setTodoList(data);
    }

    useEffect(() => {
        fetchTodos();
    }, [refreshTrigger]);

    async function deleteTodo(todoId) {
        const response = await fetch(`${API_URL}/todos/${todoId}`, {
            method: 'DELETE',
        });
        if (response.ok) {
            message.success('Deleted');
        }
        fetchTodos();
    }

    return (
        <div className="todos-container">
            <div className="todo-cards">
                {todoList.length === 0 ? (
                    <Empty description="No todos yet" />
                ) : (
                    todoList.map((todo) => (
                        <Card
                            key={todo.id}
                            className="todo-card"
                            title={
                                <div className="top">
                                    <div>
                                        <Tag
                                            color={
                                                todo.completed
                                                    ? 'success'
                                                    : 'processing'
                                            }
                                        >
                                            {todo.completed
                                                ? 'Completed'
                                                : 'In Progress'}
                                        </Tag>
                                        {todo.title}
                                    </div>

                                    <Button
                                        danger
                                        onClick={() => deleteTodo(todo.id)}
                                    >
                                        Delete
                                    </Button>
                                </div>
                            }
                        >
                            <div>{todo.description}</div>

                            <div className="categories">
                                {todo.categories.map((cat) => (
                                    <span
                                        key={cat.id}
                                        style={{
                                            backgroundColor: cat.color,
                                            padding: '3px 8px',
                                            borderRadius: '5px',
                                            color: 'white',
                                        }}
                                    >
                                        {cat.name}
                                    </span>
                                ))}
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
