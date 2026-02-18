import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { AlertTriangle, Clock, Calendar, CheckSquare } from 'lucide-react';
import './SprintPlanner.css';

const initialData = {
    tasks: {
        'task-1': { id: 'task-1', content: 'Setup React Project', points: 3, priority: 'High', assignee: 'Alice' },
        'task-2': { id: 'task-2', content: 'Design Database Schema', points: 5, priority: 'High', assignee: 'Bob' },
        'task-3': { id: 'task-3', content: 'Create Login API', points: 5, priority: 'Medium', assignee: 'Charlie' },
        'task-4': { id: 'task-4', content: 'Implement Sidebar', points: 3, priority: 'Low', assignee: 'Alice' },
        'task-5': { id: 'task-5', content: 'Unit Tests', points: 2, priority: 'Low', assignee: 'Diana' },
    },
    columns: {
        'todo': {
            id: 'todo',
            title: 'To Do',
            taskIds: ['task-1', 'task-2', 'task-3', 'task-4', 'task-5'],
        },
        'in-progress': {
            id: 'in-progress',
            title: 'In Progress',
            taskIds: [],
        },
        'done': {
            id: 'done',
            title: 'Done',
            taskIds: [],
        },
    },
    columnOrder: ['todo', 'in-progress', 'done'],
};

const SprintPlanner = () => {
    const [data, setData] = useState(initialData);
    const [sprintDuration, setSprintDuration] = useState('2 weeks');
    const [capacity] = useState(40);

    const currentLoad = Object.values(data.columns['in-progress'].taskIds).reduce((acc, taskId) => {
        return acc + data.tasks[taskId].points;
    }, 0) + Object.values(data.columns['todo'].taskIds).reduce((acc, taskId) => {
        // Assuming todo counts towards planned capacity
        return acc + data.tasks[taskId].points;
    }, 0);

    const isOverloaded = currentLoad > capacity;

    const onDragEnd = (result) => {
        const { destination, source, draggableId } = result;

        if (!destination) return;

        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) {
            return;
        }

        const start = data.columns[source.droppableId];
        const finish = data.columns[destination.droppableId];

        if (start === finish) {
            const newTaskIds = Array.from(start.taskIds);
            newTaskIds.splice(source.index, 1);
            newTaskIds.splice(destination.index, 0, draggableId);

            const newColumn = {
                ...start,
                taskIds: newTaskIds,
            };

            setData({
                ...data,
                columns: {
                    ...data.columns,
                    [newColumn.id]: newColumn,
                },
            });
            return;
        }

        // Moving from one list to another
        const startTaskIds = Array.from(start.taskIds);
        startTaskIds.splice(source.index, 1);
        const newStart = {
            ...start,
            taskIds: startTaskIds,
        };

        const finishTaskIds = Array.from(finish.taskIds);
        finishTaskIds.splice(destination.index, 0, draggableId);
        const newFinish = {
            ...finish,
            taskIds: finishTaskIds,
        };

        setData({
            ...data,
            columns: {
                ...data.columns,
                [newStart.id]: newStart,
                [newFinish.id]: newFinish,
            },
        });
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
                        <div className="capacity-bar">
                            <div
                                className="capacity-fill"
                                style={{ width: `${Math.min((currentLoad / capacity) * 100, 100)}%` }}
                            ></div>
                        </div>
                    </div>
                </div>
            </div>

            {isOverloaded && (
                <div className="warning-banner">
                    <AlertTriangle size={20} />
                    <span><strong>Warning:</strong> Sprint capacity exceeded by {currentLoad - capacity} points! Consider moving tasks to the backlog.</span>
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
                                    <span className="task-count">{tasks.length}</span>
                                </div>
                                <Droppable droppableId={column.id}>
                                    {(provided, snapshot) => (
                                        <div
                                            className={`task-list ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
                                            ref={provided.innerRef}
                                            {...provided.droppableProps}
                                        >
                                            {tasks.map((task, index) => (
                                                <Draggable key={task.id} draggableId={task.id} index={index}>
                                                    {(provided, snapshot) => (
                                                        <div
                                                            className={`task-card ${snapshot.isDragging ? 'dragging' : ''}`}
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                        >
                                                            <div className="task-content">
                                                                <span className="task-text">{task.content}</span>
                                                                <div className="task-meta">
                                                                    <span className={`priority-tag ${task.priority.toLowerCase()}`}>
                                                                        {task.priority}
                                                                    </span>
                                                                    <span className="points-badge">{task.points} pts</span>
                                                                </div>
                                                                <div className="assignee-row">
                                                                    <div className="avatar-xs">{task.assignee[0]}</div>
                                                                    <span className="assignee-name">{task.assignee}</span>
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
