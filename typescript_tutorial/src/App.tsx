import React, { useState } from 'react'
import './App.css'
import InputFeild from './components/InputFeild'
import type { Task } from "./model"
import TaskList from './components/taskList'

const App: React.FC = () => {
    const [task, setTask] = useState<string>("");
    const [activeTasks, setActiveTasks] = useState<Task[]>([]);
    const [completedTasks, setCompletedTasks] = useState<Task[]>([]);

    let handleAdd = (e: React.FormEvent): void => {
        e.preventDefault()

        if (!task || task === "") return

        let curr_task: Task = {
            id: Date.now(),
            value: task,
            isDone: false,
        }

        setActiveTasks([...activeTasks, curr_task])
        setTask("")
    }

    return (
        <div className='App'>
            <span className="heading">TaskNote</span>
            <InputFeild task={task} setTask={setTask} handleAdd={handleAdd} />
            <TaskList
                activeTasks={activeTasks}
                completedTasks={completedTasks}
                setActiveTasks={setActiveTasks}
                setCompletedTasks={setCompletedTasks}
            />
        </div>
    )
}

export default App
