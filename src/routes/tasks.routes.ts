import express, { type Request, type Response } from "express";

const router = express.Router();

export interface Task {
  id: number;
  title: string;
  completed: boolean;
  createdAt: string;
}

// Temporary in-memory "database"
const tasks: Task[] = [
  {
    id: 1,
    title: "Learn Express routing",
    completed: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: "Build CRUD endpoints",
    completed: false,
    createdAt: new Date().toISOString(),
  },
];

let nextId = 3;

// GET /api/v1/tasks?completed=true&limit=10
router.get("/", (req: Request, res: Response) => {
  const { completed, limit } = req.query;
  let result = [...tasks];

  if (!!completed && (completed == "true" || completed == "false")) {
    const filterCompleted = completed === "true";
    result = result.filter((task) => task.completed === filterCompleted);
  }

  if (!!limit) {
    if (isNaN(Number(limit)) || Number(limit) < 1) {
      res.status(400).json({
        error: {
          code: "INVALID_QUERY",
          message: "limit should be a positive number",
        },
      });
      return;
    }
    result = result.slice(0, Number(limit));
  }

  res.status(200).json({
    data: result,
  });
});

// GET /api/v1/tasks/:id
router.get("/:id", (req: Request, res: Response) => {
  if (Number.isNaN(req.params.id)) {
    res.status(400).json({
      error: {
        code: "INVALID_ID",
        message: "Id must be a number!",
      },
    });
    return;
  }

  const taskData = tasks.find((task) => task.id === Number(req.params.id));

  if (!taskData) {
    res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: `No task found by id: ${req.params.id}`,
      },
    });
    return;
  }

  res.status(200).json({
    data: taskData,
  });
});

// POST /api/v1/tasks
router.post("/", (req: Request, res: Response) => {
  const { title, completed } = req.body;

  if (typeof title !== "string" || String(title).trim() === "") {
    res.status(400).json({
      error: {
        code: "INVALID_DATA",
        message: "Title should not be empty",
      },
    });
    return;
  }

  if (completed && typeof completed !== "boolean") {
    res.status(400).json({
      error: {
        code: "INVALID_DATA",
        message: "Invalid type completed",
      },
    });
    return;
  }

  const newTaskObj: Task = {
    id: nextId,
    title: String(title).trim(),
    completed: !!completed,
    createdAt: new Date().toISOString(),
  };
  tasks.push(newTaskObj);
  nextId++;

  res.status(201).json({
    data: newTaskObj,
    message: "New Task added successfully!",
  });
});

// PATCH /api/v1/tasks/:id
router.patch("/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const { title, completed } = req.body;

  if (Number.isNaN(id)) {
    res.status(400).json({
      error: {
        code: "INVALID_ID",
        message: "Id should be a number",
      },
    });
    return;
  } else {
    const toBeUpdatedTaskIdx = tasks.findIndex(
      (task) => task.id === Number(id),
    );
    let updatedTask = {} as Task;
    if (toBeUpdatedTaskIdx < 0) {
      res.status(404).json({
        error: {
          code: "NOT_FOUND",
          message: `No task found by id: ${id}`,
        },
      });
      return;
    }

    if (typeof title !== "undefined") {
      if (title.toString().trim() === "") {
        res.status(400).json({
          error: {
            code: "INVALID_DATA",
            message: "Title should not be empty",
          },
        });
        return;
      }
      updatedTask = {
        ...tasks[toBeUpdatedTaskIdx],
        title: title.toString().trim(),
      };
    }

    if (typeof completed !== "undefined") {
      if (typeof completed !== "boolean") {
        res.status(400).json({
          error: {
            code: "INVALID_DATA",
            message: "Invalid data received",
          },
        });
        return;
      }
      updatedTask = {
        ...tasks[toBeUpdatedTaskIdx],
        completed,
      };
    }

    tasks[toBeUpdatedTaskIdx] = updatedTask;
    res.status(200).json({
      data: tasks[toBeUpdatedTaskIdx],
      message: `Task id: ${toBeUpdatedTaskIdx} updated successfully`,
    });
  }
});

// DELETE /api/v1/tasks/:id
router.delete("/:id", (req: Request, res: Response) => {
  const { id } = req.params;

  if (Number.isNaN(id)) {
    res.status(400).json({
      error: {
        code: "INVALID_ID",
        message: "Task Id must be a number",
      },
    });
    return;
  }

  const taskIdToBeUpdated = tasks.findIndex((task) => task.id === Number(id));
  if (taskIdToBeUpdated < 0) {
    res.status(404).json({
      error: "NOT_FOUND",
      message: `Task with id: ${taskIdToBeUpdated} not found`,
    });
    return;
  }

  let deletedTask = tasks[taskIdToBeUpdated];
  tasks.splice(taskIdToBeUpdated, 1);
  nextId--;
  res.status(200).json({
    data: deletedTask,
    message: `Task with id: ${taskIdToBeUpdated} is deleted successfully`,
  });
});

export default router;
