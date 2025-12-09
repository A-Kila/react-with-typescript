import React, { useEffect, useState, useRef } from "react"
import "./styles.css"
import type { Task } from "../model"
import { dropTargetForElements, monitorForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter"
import TaskCard, { makeEmptyTask } from "./taskCard"
import type { DropTargetRecord } from "@atlaskit/pragmatic-drag-and-drop/dist/types/internal-types"

interface Props {
    activeTasks: Task[]
    completedTasks: Task[]
    setActiveTasks: React.Dispatch<React.SetStateAction<Task[]>>
    setCompletedTasks: React.Dispatch<React.SetStateAction<Task[]>>
}

const TaskList: React.FC<Props> = ({ activeTasks, completedTasks, setActiveTasks, setCompletedTasks }) => {
    type ListType = "Active" | "Completed"

    const renderTasks = (
        type: ListType
    ) => {
        const [isDraggedOn, setDraggedOn] = useState<boolean>(false)
        const tasksRef = useRef<HTMLDivElement>(null)
        const headRef = useRef<HTMLSpanElement>(null)

        let tasks = type === "Active" ? activeTasks : completedTasks;
        let setTasks = type === "Active" ? setActiveTasks : setCompletedTasks;

        useEffect(() => {
            if (tasksRef.current) {
                return dropTargetForElements({
                    element: tasksRef.current!,

                    getData: () => ({ type }),
                    onDragEnter: () => setDraggedOn(true),
                    onDragLeave: () => setDraggedOn(false),
                    onDrop: () => setDraggedOn(false),
                })
            }
        }, [type])

        useEffect(() => {
            if (headRef.current) {
                return dropTargetForElements({
                    element: headRef.current!,

                    getData: () => ({ isHeader: true, type }),
                    getIsSticky: () => true
                })
            }
        }, [type])

        return (
            <div ref={tasksRef} className={`${type.toLowerCase()} tasks ${isDraggedOn ? "draggedOn" : ""}`}>
                <span ref={headRef} className="tasks__heading">{type} Tasks</span>
                {tasks.map((task, index) => (
                    <TaskCard key={task.id}
                        index={index}
                        task={task}
                        tasks={tasks}
                        setTasks={setTasks}
                    />
                ))}
            </div>
        )
    }

    const isDataTask = (value: Record<string | symbol, unknown>): boolean => {
        return value && ("task" in value)
    }

    const isDataHeader = (value: Record<string | symbol, unknown>): boolean => {
        return value && ("isHeader" in value)
    }

    const getTargetData = (targets: DropTargetRecord[]) => {
        const data = targets[0]?.data
        const column = (isDataTask(data) ?
            targets[1]?.data.type : data?.type) as ListType

        const task = isDataTask(data) ? (data?.task as Task) : null

        return { task, data, column }
    }

    const moveTask = (
        task: Task, addEmpty: boolean,
        initTargets: DropTargetRecord[],
        prevTargets: DropTargetRecord[],
        nextTargets: DropTargetRecord[]
    ) => {
        const initColumn = initTargets[0].data.type as ListType // 0 will be column, self is not droppable
        const { column: prevColumn } = getTargetData(prevTargets)
        const { task: targetTask, data: nextData, column: nextColumn } = getTargetData(nextTargets)

        const setColumn = (column: ListType) => (column === "Active" ? setActiveTasks : setCompletedTasks)

        const setPrevTasks = setColumn(prevColumn)
        const setInitTasks = setColumn(initColumn)
        const setNextTasks = setColumn(nextColumn)

        if (!addEmpty && !isDataHeader(nextData) && !isDataTask(nextData)) return

        // remove Blank
        setPrevTasks(tasks => {
            let prevTasks = [...tasks]

            const blankIndex = prevTasks.findIndex((task) => task.id === 0)
            if (blankIndex !== -1) prevTasks.splice(blankIndex, 1)

            return prevTasks
        })

        // remove initial task from the list if necessary
        if (!addEmpty) {
            setInitTasks(tasks => {
                let initTasks = [...tasks]
                const index = initTasks.findIndex((currTask) => currTask.id === task.id)

                if (isDataTask(nextData) || (nextColumn && nextColumn !== initColumn))
                    initTasks.splice(index, 1)

                return initTasks
            })
        }

        // add new task
        setNextTasks(tasks => {
            let nextTasks = [...tasks]
            const initIndex = nextTasks.findIndex((currTask) => currTask.id === task.id)
            const nextIndex = nextTasks.findIndex((currTask) => currTask.id === targetTask?.id)
            const addTask = addEmpty ? makeEmptyTask() : task

            if (isDataHeader(nextData)) {
                if (initIndex !== 0) nextTasks.splice(0, 0, addTask);
            } else if (nextIndex >= 0) {
                if (!addEmpty || initIndex !== (nextIndex + 1) || nextColumn !== initColumn)
                    nextTasks.splice(nextIndex + 1, 0, addTask)
            }

            return nextTasks
        })
    }

    useEffect(() => {
        return monitorForElements({
            onDropTargetChange: ({ source, location }) => {
                const sourceTask = (source.data.task as Task)
                const initTargets = location.initial.dropTargets
                const prevTargets = location.previous.dropTargets
                const nextTargets = location.current.dropTargets

                moveTask(sourceTask, true, initTargets, prevTargets, nextTargets)
            },

            onDrop: ({ source, location }) => {
                const sourceTask = (source.data.task as Task)
                const initTargets = location.initial.dropTargets
                const prevTargets = location.previous.dropTargets
                const nextTargets = location.current.dropTargets

                moveTask(sourceTask, false, initTargets, prevTargets, nextTargets)
            }
        })
    }, [setActiveTasks, setCompletedTasks])

    return (
        <div className="container">
            {renderTasks("Active")}
            {renderTasks("Completed")}
        </div>
    )
}

export default TaskList