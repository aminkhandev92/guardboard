import { randomUUID } from "node:crypto";
import express from "express";
import { errorResponse, successResponse } from "@aminkhan92/guardkit";
import { validateBody } from "@aminkhan92/guardkit/express";
import { requireRole } from "@aminkhan92/guardkit/express";

type TaskStatus = "todo" | "in-progress" | "done";

type Task = {
  id: string;
  title: string;
  description: string;
  tag: string;
  status: TaskStatus;
  owner: string;
};

const tasks: Task[] = [
  {
    id: randomUUID(),
    title: "Plan the first sprint",
    description: "Choose the first set of team priorities.",
    tag: "Planning",
    status: "todo",
    owner: "AK",
  },
  {
    id: randomUUID(),
    title: "Review team requests",
    description: "Collect and review incoming task requests.",
    tag: "Team",
    status: "todo",
    owner: "SK",
  },
  {
    id: randomUUID(),
    title: "Build the task board",
    description: "Connect the board to the GuardBoard API.",
    tag: "Product",
    status: "in-progress",
    owner: "AK",
  },
  {
    id: randomUUID(),
    title: "Set up GuardBoard API",
    description: "Create the Express API and connect GuardKit.",
    tag: "Engineering",
    status: "done",
    owner: "AK",
  },
];

const createTaskSchema = {
  title: {
    type: "string",
    required: true,
    min: 3,
    max: 100,
    trim: true,
  },
  description: {
    type: "string",
    max: 500,
    trim: true,
  },
  tag: {
    type: "string",
    max: 30,
    trim: true,
  },
} as const;

const statusSchema = {
  status: {
    type: "string",
    required: true,
    min: 1,
    max: 20,
    trim: true,
  },
} as const;

export const taskRouter = express.Router();
taskRouter.use(requireRole("admin"));

taskRouter.get("/", (_req, res) => {
  res.json(successResponse(tasks));
});

taskRouter.post("/", validateBody(createTaskSchema), (req, res) => {
  const input = req.body as {
    title: string;
    description?: string;
    tag?: string;
  };

  const task: Task = {
    id: randomUUID(),
    title: input.title,
    description: input.description ?? "",
    tag: input.tag || "General",
    status: "todo",
    owner: "AK",
  };

  tasks.unshift(task);
  res.status(201).json(successResponse(task, "Task created."));
});

taskRouter.patch("/:taskId/status", validateBody(statusSchema), (req, res) => {
  const task = tasks.find((item) => item.id === req.params.taskId);

  if (!task) {
    res
      .status(404)
      .json(errorResponse("TASK_NOT_FOUND", "The task was not found."));
    return;
  }

  const { status } = req.body as { status: string };

  if (status !== "todo" && status !== "in-progress" && status !== "done") {
    res
      .status(400)
      .json(
        errorResponse("INVALID_TASK_STATUS", "That task status is invalid."),
      );
    return;
  }

  task.status = status;
  res.json(successResponse(task, "Task status updated."));
});

taskRouter.delete("/:taskId", (req, res) => {
  const taskIndex = tasks.findIndex((item) => item.id === req.params.taskId);

  if (taskIndex === -1) {
    res
      .status(404)
      .json(errorResponse("TASK_NOT_FOUND", "The task was not found."));
    return;
  }

  const [removedTask] = tasks.splice(taskIndex, 1);

  res.json(successResponse({ id: removedTask.id }, "Task deleted."));
});
