import React, { useEffect, useRef, useState, type SetStateAction } from "react";
import "./styles.css"
import type { Task } from "../model";
import { FiEdit2 } from "react-icons/fi";
import { AiOutlineDelete } from "react-icons/ai"
import { MdOutlineDoneOutline } from "react-icons/md"
import { draggable, dropTargetForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { combine } from "@atlaskit/pragmatic-drag-and-drop/combine"

interface Props {
    index: number
    task: Task
    tasks: Task[]
    setTasks: React.Dispatch<React.SetStateAction<Task[]>>
}

export const makeEmptyTask = () => ({ id: 0, value: "", isDone: false })
export const isEmptyTask = (task: Task) => (task.id === 0)

export const renderEmptyTask = (tasks: Task[], setTasks: React.Dispatch<SetStateAction<Task[]>>) => {
    return (
        <TaskCard key={0}
            index={0}
            task={makeEmptyTask()}
            tasks={tasks}
            setTasks={setTasks}
        />
    )
}

const TaskCard: React.FC<Props> = ({ index, task, tasks, setTasks }) => {
    const [isEdit, setEdit] = useState<boolean>(false)
    const [taskString, setTaskString] = useState<string>(task.value)
    const [isDragging, setDragging] = useState<boolean>(false)

    const handleDelete = (id: number): void => {
        setTasks(
            tasks.filter((task) => task.id !== id)
        )
    }

    const handleDone = (id: number): void => {
        setTasks(
            tasks.map((task) =>
                task.id === id ? { ...task, isDone: !task.isDone } : task
            )
        )
    }

    const onSubmit = (e: React.FormEvent, id: number) => {
        e.preventDefault()

        setTasks(
            tasks.map((task) =>
                task.id === id ? { ...task, value: taskString } : task
            )
        )

        setEdit(false)
    }

    const renderTask = (
        task.isDone ? (
            <s className="tasks__card--text"> {task.value} </s> // strike -> line over the text
        ) : (
            <span className="tasks__card--text"> {task.value} </span>
        )
    )

    const inputRef = useRef<HTMLInputElement>(null)

    const renderInput = (
        <input
            ref={inputRef}
            type="text"
            className="tasks__card--text"
            value={taskString}
            onChange={(e) => setTaskString(e.target.value)}
        />
    )

    useEffect(() => inputRef.current?.focus(), [isEdit])

    // make draggable
    const cardRef = useRef<HTMLFormElement>(null)

    useEffect(() => {
        const element = cardRef.current

        if (element) {
            const draggableElem = draggable({
                element,

                canDrag: () => (!isEmptyTask(task)),
                getInitialData: () => ({ task }),
                onDragStart: () => setDragging(true),
                onDrop: () => setDragging(false)
            })

            const dropTargetElem = dropTargetForElements({
                element,

                canDrop: ({ source }) => (
                    (source.data.task as Task).id !== task.id &&
                    !isEmptyTask(task)
                ),
                getData: () => ({ task }),
                getIsSticky: () => true,
            })

            return combine(draggableElem, dropTargetElem)
        }
    }, [index, task])

    return (
        <form
            className={`tasks__card ${isDragging ? "dragging" : ""} ${isEmptyTask(task) ? "preview" : ""}`}
            onSubmit={(e) => onSubmit(e, task.id)}
            ref={cardRef}
        >
            {isEdit ? renderInput : renderTask}

            <div style={isEmptyTask(task) ? { opacity: 0 } : undefined}>
                <span className="tasks__card--icon" onClick={() => setEdit(true)}><FiEdit2 /></span>
                <span className="tasks__card--icon" onClick={() => handleDelete(task.id)}><AiOutlineDelete /></span>
                <span className="tasks__card--icon" onClick={() => handleDone(task.id)}><MdOutlineDoneOutline /></span>
            </div >
        </form >
    )
}

export default TaskCard