import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { AlertTriangle, Clock } from 'lucide-react';
import './SprintPlanner.css';

const API_URL = "http://localhost:5001";

const SprintPlanner = () => {
    const [data, setData] = useState({
        tasks: {},
        columns: {
            'todo': { id: 'todo', title: 'To Do', taskIds: [] },
            'in-progress': { id: 'in-progress', title: 'In Progress', taskIds: [] },
            'done': { id: 'done', title: 'Done', taskIds: [] },
        },
        columnOrder: ['todo', 'in-progress', 'done'],
    });

    const [sprintDuration, setSprintDuration] = useState('2 weeks');
    const [capacity] = useState(40);
    const [isAddingTask, setIsAddingTask] = useState(false);
    const [newTask, setNewTask] = useState({ content: '', points: 1, priority: 'Medium' });

    // ✅ FETCH TASKS FROM FLASK
    useEffect(() => {
        fetch(`${API_URL}/tasks`)
            .then(res => res.json())
            .then(tasks => {
                const taskMap = {};
                const todoIds = [];
                const inProgressIds = [];
                const doneIds = [];

                tasks.forEach(task => {
                    taskMap[task.id] = task;
                    if (task.status === "todo") todoIds.push(task.id);
                    else if (task.status === "in-progress") inProgressIds.push(task.id);
                    else if (task.status === "done") doneIds.push(task.id);
                });

                setData(prev => ({
                    ...prev,
                    tasks: taskMap,
                    columns: {
                        ...prev.columns,
                        'todo': { ...prev.columns['todo'], taskIds: todoIds },
                        'in-progress': { ...prev.columns['in-progress'], taskIds: inProgressIds },
                        'done': { ...prev.columns['done'], taskIds: doneIds }
                    }
                }));
            })
            .catch(err => console.error("Error fetching tasks:", err));
    }, []);

    const currentLoad =
        data.columns['in-progress'].taskIds.reduce((acc, id) =>
            acc + (data.tasks[id]?.points || 0), 0
        ) +
        data.columns['todo'].taskIds.reduce((acc, id) =>
            acc + (data.tasks[id]?.points || 0), 0
        );

    const isOverloaded = currentLoad > capacity;

    // ✅ UPDATE TASK STATUS IN BACKEND
    const updateTaskStatus = (taskId, newStatus) => {
        fetch(`${API_URL}/tasks/${taskId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus })
        }).catch(err => console.error("Update error:", err));
    };

    // ✅ CREATE NEW TASK
    const createTask = async (e) => {
        e.preventDefault();
        try {
            // First predict priority using AI
            const res = await fetch(`${API_URL}/predict-priority`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: newTask.content })
            });
            const prediction = await res.json();

            const taskData = {
                title: newTask.content,
                points: newTask.points,
                priority: prediction.predicted_priority,
                status: 'todo'
            };

            const saveRes = await fetch(`${API_URL}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(taskData)
            });

            if (saveRes.ok) {
                window.location.reload();
            }
        } catch (err) {
            console.error("Task creation failed:", err);
        }
    };

    const onDragEnd = (result) => {
        const { destination, source, draggableId } = result;

        if (!destination) return;

        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) return;

        const start = data.columns[source.droppableId];
        const finish = data.columns[destination.droppableId];

        if (start === finish) {
            const newTaskIds = Array.from(start.taskIds);
            newTaskIds.splice(source.index, 1);
            newTaskIds.splice(destination.index, 0, draggableId);

            const newColumn = { ...start, taskIds: newTaskIds };

            setData({
                ...data,
                columns: {
                    ...data.columns,
                    [newColumn.id]: newColumn,
                },
            });
            return;
        }

        const startTaskIds = Array.from(start.taskIds);
        startTaskIds.splice(source.index, 1);

        const finishTaskIds = Array.from(finish.taskIds);
        finishTaskIds.splice(destination.index, 0, draggableId);

        const newStart = { ...start, taskIds: startTaskIds };
        const newFinish = { ...finish, taskIds: finishTaskIds };

        setData({
            ...data,
            columns: {
                ...data.columns,
                [newStart.id]: newStart,
                [newFinish.id]: newFinish,
            },
        });

        // ✅ Call backend update
        updateTaskStatus(draggableId, destination.droppableId);
    };

    // ✅ MOVE TASK MANUALLY (using buttons)
    const moveTask = (taskId, fromColumnId, toColumnId) => {
        const start = data.columns[fromColumnId];
        const finish = data.columns[toColumnId];

        const startTaskIds = Array.from(start.taskIds);
        startTaskIds.splice(startTaskIds.indexOf(taskId), 1);

        const finishTaskIds = Array.from(finish.taskIds);
        finishTaskIds.push(taskId);

        const newStart = { ...start, taskIds: startTaskIds };
        const newFinish = { ...finish, taskIds: finishTaskIds };

        setData({
            ...data,
            columns: {
                ...data.columns,
                [newStart.id]: newStart,
                [newFinish.id]: newFinish,
            },
        });

        // ✅ Call backend update
        updateTaskStatus(taskId, toColumnId);
    };

    // ✅ ML PREDICTION: Predict Priority using Flask Backend
    const predictPriority = async (taskId, content) => {
        try {
            const res = await fetch(`${API_URL}/predict-priority`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content })
            });
            const data = await res.json();

            // Update UI with predicted priority
            setData(prev => ({
                ...prev,
                tasks: {
                    ...prev.tasks,
                    [taskId]: { ...prev.tasks[taskId], priority: data.predicted_priority }
                }
            }));

            console.log(`Predicted priority for "${content}": ${data.predicted_priority}`);
        } catch (err) {
            console.error("Prediction error:", err);
        }
    };

    return (
        <div className="planner-container">
            <div className="planner-header">
                <div className="planner-title">
                    <h2>Sprint Planner</h2>
                    <span className="sprint-badge">Sprint-24</span>
                </div>

                <div className="planner-controls">
                    <div className="duration-selector">
                        <Clock size={16} />
                        <select
                            value={sprintDuration}
                            onChange={(e) => setSprintDuration(e.target.value)}
                        >
                            <option value="1 week">1 Week</option>
                            <option value="2 weeks">2 Weeks</option>
                            <option value="4 weeks">4 Weeks</option>
                        </select>
                    </div>

                    <div className={`capacity-indicator ${isOverloaded ? 'overload' : ''}`}>
                        <span>Capacity: {currentLoad}/{capacity} pts</span>
                    </div>

                    <button
                        className="btn-primary"
                        onClick={() => setIsAddingTask(!isAddingTask)}
                    >
                        {isAddingTask ? 'Cancel' : 'Add Task'}
                    </button>
                </div>
            </div>

            {isAddingTask && (
                <div className="add-task-form-overlay">
                    <form className="add-task-form" onSubmit={createTask}>
                        <h3>✨ Create New Task</h3>
                        <div className="form-group">
                            <label>Task Description</label>
                            <input
                                type="text"
                                value={newTask.content}
                                onChange={(e) => setNewTask({ ...newTask, content: e.target.value })}
                                placeholder="What needs to be done?"
                                required
                            />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Story Points</label>
                                <input
                                    type="number"
                                    min="1" max="13"
                                    value={newTask.points}
                                    onChange={(e) => setNewTask({ ...newTask, points: parseInt(e.target.value) })}
                                />
                            </div>
                            <div className="form-group">
                                <label>AI-Suggested Priority</label>
                                <div className="ai-status">Will be predicted by ML ✨</div>
                            </div>
                        </div>
                        <div className="form-actions">
                            <button type="submit" className="submit-btn">Create Task</button>
                        </div>
                    </form>
                </div>
            )}

            {isOverloaded && (
                <div className="warning-banner">
                    <AlertTriangle size={20} />
                    <span>
                        <strong>Warning:</strong> Sprint capacity exceeded!
                    </span>
                </div>
            )}

            <DragDropContext onDragEnd={onDragEnd}>
                <div className="board-container">
                    {data.columnOrder.map((columnId) => {
                        const column = data.columns[columnId];
                        const tasks = column.taskIds.map((taskId) => data.tasks[taskId]);

                        return (
                            <div className="board-column" key={column.id}>
                                <div className="column-header">
                                    <h3>{column.title}</h3>
                                    <span>{tasks.length}</span>
                                </div>

                                <Droppable droppableId={column.id}>
                                    {(provided) => (
                                        <div
                                            className="task-list"
                                            ref={provided.innerRef}
                                            {...provided.droppableProps}
                                        >
                                            {tasks.map((task, index) => (
                                                <Draggable
                                                    key={task.id}
                                                    draggableId={task.id}
                                                    index={index}
                                                >
                                                    {(provided) => (
                                                        <div
                                                            className="task-card"
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                        >
                                                            <div className="task-content">
                                                                <span>{task?.content}</span>
                                                                <div className="task-footer">
                                                                    <div className="task-meta">
                                                                        <span className={`priority-${task?.priority?.toLowerCase()}`}>
                                                                            {task?.priority}
                                                                        </span> |
                                                                        <span> {task?.points} pts</span>
                                                                    </div>
                                                                    <div className="action-buttons">
                                                                        {columnId === 'todo' && (
                                                                            <button
                                                                                className="move-btn start-btn"
                                                                                onClick={() => moveTask(task.id, 'todo', 'in-progress')}
                                                                            >
                                                                                Start
                                                                            </button>
                                                                        )}
                                                                        {columnId === 'in-progress' && (
                                                                            <button
                                                                                className="move-btn done-btn"
                                                                                onClick={() => moveTask(task.id, 'in-progress', 'done')}
                                                                            >
                                                                                Complete
                                                                            </button>
                                                                        )}
                                                                        <button
                                                                            className="ml-predict-btn"
                                                                            onClick={() => predictPriority(task.id, task.content)}
                                                                            title="Predict Priority with ML"
                                                                        >
                                                                            ✨ Predict
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}
                                        </div>
                                    )}
                                </Droppable>
                            </div>
                        );
                    })}
                </div>
            </DragDropContext>
        </div>
    );
};

export default SprintPlanner;
