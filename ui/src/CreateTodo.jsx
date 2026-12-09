import React, { useState } from 'react';
import {
    Form,
    Input,
    Checkbox,
    Button,
    ColorPicker,
    Modal,
    message,
} from 'antd';

const CATEGORY_OPTIONS = [
    { name: 'School', color: '#3B82F6' },
    { name: 'Work', color: '#8B5CF6' },
    { name: 'Personal', color: '#EC4899' },
    { name: 'Programming', color: '#10B981' },
    { name: 'Errands', color: '#F59E0B' },
    { name: 'Fun', color: '#06B6D4' },
    { name: 'Chores', color: '#EF4444' },
];

export default function CreateTodo({ API_URL, onTodoCreated }) {
    const [form] = Form.useForm();
    const [open, setOpen] = useState(false);
    const [categories, setCategories] = useState([]);
    const [customCategoryEnabled, setCustomCategoryEnabled] = useState(false);
    const [customCategory, setCustomCategory] = useState('');
    const [customColor, setCustomColor] = useState('#64748B');

    function handleCategoryChange(category) {
        setCategories((prev) =>
            prev.includes(category)
                ? prev.filter((c) => c !== category)
                : [...prev, category]
        );
    }

    function resetForm() {
        form.resetFields();
        setCategories([]);
        setCustomCategoryEnabled(false);
        setCustomCategory('');
        setCustomColor('#64748B');
    }

    async function handleSubmit(values) {
        const finalCategories = [
            ...categories.map((name) => ({
                name,
                color: CATEGORY_OPTIONS.find((c) => c.name === name).color,
            })),
            ...(customCategoryEnabled && customCategory.trim()
                ? [
                      {
                          name: customCategory.trim(),
                          color: customColor,
                      },
                  ]
                : []),
        ];

        const response = await fetch(`${API_URL}/todos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: values.title,
                description: values.description || '',
                completed: false,
                categories: finalCategories,
            }),
        });

        if (response.ok) {
            onTodoCreated?.();
            resetForm();
            setOpen(false);
            message.success('TODO created successfully!');
        } else {
            message.error('Error');
        }
    }

    return (
        <>
            <Button type="primary" onClick={() => setOpen(true)}>
                Add TODO
            </Button>

            <Modal
                title="Create TODO"
                open={open}
                onCancel={() => {
                    setOpen(false);
                    resetForm();
                }}
                footer={null}
                destroyOnHidden
            >
                <Form
                    form={form}
                    layout="vertical"
                    className="form-container"
                    onFinish={handleSubmit}
                >
                    <Form.Item
                        name="title"
                        rules={[
                            { required: true, message: 'Please enter a title' },
                        ]}
                    >
                        <Input placeholder="Title" />
                    </Form.Item>

                    <Form.Item name="description">
                        <Input placeholder="Description" />
                    </Form.Item>

                    <div className="category-list">
                        {CATEGORY_OPTIONS.map((category) => (
                            <Checkbox
                                key={category.name}
                                checked={categories.includes(category.name)}
                                onChange={() =>
                                    handleCategoryChange(category.name)
                                }
                            >
                                <span
                                    style={{
                                        backgroundColor: category.color,
                                        padding: '3px 8px',
                                        borderRadius: '5px',
                                        color: 'white',
                                    }}
                                >
                                    {category.name}
                                </span>
                            </Checkbox>
                        ))}

                        <Checkbox
                            checked={customCategoryEnabled}
                            onChange={(e) =>
                                setCustomCategoryEnabled(e.target.checked)
                            }
                        >
                            <b>Or make your own!</b>
                        </Checkbox>

                        {customCategoryEnabled && (
                            <div>
                                <Input
                                    placeholder="Enter custom category"
                                    value={customCategory}
                                    onChange={(e) =>
                                        setCustomCategory(e.target.value)
                                    }
                                />

                                <div style={{ marginTop: '10px' }}>
                                    <label>Custom color: </label>
                                    <ColorPicker
                                        value={customColor}
                                        onChange={(color) =>
                                            setCustomColor(color.toHexString())
                                        }
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <Form.Item style={{ marginTop: '20px', marginBottom: 0 }}>
                        <Button type="primary" htmlType="submit" block>
                            Create TODO
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </>
    );
}
