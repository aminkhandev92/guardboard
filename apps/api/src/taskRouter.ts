import { join } from "node:path";
import { fileURLToPath } from "node:url";

// import { randomUUID } from "node:crypto";
// import express from "express";
// import { errorResponse, successResponse } from "@aminkhan92/guardkit";
// import { validateBody } from "@aminkhan92/guardkit/express";
// import { requireRole } from "@aminkhan92/guardkit/express";

// type TaskStatus = "todo" | "in-progress" | "done";

// type Task = {
//   id: string;
//   title: string;
//   description: string;
//   tag: string;
//   status: TaskStatus;
//   owner: string;
// };

// const tasks: Task[] = [
//   {
//     id: randomUUID(),
//     title: "Plan the first sprint",
//     description: "Choose the first set of team priorities.",
//     tag: "Planning",
//     status: "todo",
//     owner: "AK",
//   },
//   {
//     id: randomUUID(),
//     title: "Review team requests",
//     description: "Collect and review incoming task requests.",
//     tag: "Team",
//     status: "todo",
//     owner: "SK",
//   },
//   {
//     id: randomUUID(),
//     title: "Build the task board",
//     description: "Connect the board to the GuardBoard API.",
//     tag: "Product",
//     status: "in-progress",
//     owner: "AK",
//   },
//   {
//     id: randomUUID(),
//     title: "Set up GuardBoard API",
//     description: "Create the Express API and connect GuardKit.",
//     tag: "Engineering",
//     status: "done",
//     owner: "AK",
//   },
// ];

// const createTaskSchema = {
//   title: {
//     type: "string",
//     required: true,
//     min: 3,
//     max: 100,
//     trim: true,
//   },
//   description: {
//     type: "string",
//     max: 500,
//     trim: true,
//   },
//   tag: {
//     type: "string",
//     max: 30,
//     trim: true,
//   },
// } as const;

// const statusSchema = {
//   status: {
//     type: "string",
//     required: true,
//     min: 1,
//     max: 20,
//     trim: true,
//   },
// } as const;

// export const taskRouter = express.Router();
// taskRouter.use(requireRole("admin"));

// taskRouter.get("/", (_req, res) => {
//   res.json(successResponse(tasks));
// });

// taskRouter.post("/", validateBody(createTaskSchema), (req, res) => {
//   const input = req.body as {
//     title: string;
//     description?: string;
//     tag?: string;
//   };

//   const task: Task = {
//     id: randomUUID(),
//     title: input.title,
//     description: input.description ?? "",
//     tag: input.tag || "General",
//     status: "todo",
//     owner: "AK",
//   };

//   tasks.unshift(task);
//   res.status(201).json(successResponse(task, "Task created."));
// });

// taskRouter.patch("/:taskId/status", validateBody(statusSchema), (req, res) => {
//   const task = tasks.find((item) => item.id === req.params.taskId);

//   if (!task) {
//     res
//       .status(404)
//       .json(errorResponse("TASK_NOT_FOUND", "The task was not found."));
//     return;
//   }

//   const { status } = req.body as { status: string };

//   if (status !== "todo" && status !== "in-progress" && status !== "done") {
//     res
//       .status(400)
//       .json(
//         errorResponse("INVALID_TASK_STATUS", "That task status is invalid."),
//       );
//     return;
//   }

//   task.status = status;
//   res.json(successResponse(task, "Task status updated."));
// });

// taskRouter.delete("/:taskId", (req, res) => {
//   const taskIndex = tasks.findIndex((item) => item.id === req.params.taskId);

//   if (taskIndex === -1) {
//     res
//       .status(404)
//       .json(errorResponse("TASK_NOT_FOUND", "The task was not found."));
//     return;
//   }

//   const [removedTask] = tasks.splice(taskIndex, 1);

//   res.json(successResponse({ id: removedTask.id }, "Task deleted."));
// });

// ==================================

import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { unlink } from "node:fs/promises";
import express from "express";
import multer from "multer";
import {
  createMemoryCache,
  errorResponse,
  getPagination,
  successResponse,
} from "@aminkhan92/guardkit";

import {
  cacheControl,
  createUploadMiddleware,
  requireRole,
  validateBody,
} from "@aminkhan92/guardkit/express";

type TaskStatus = "todo" | "in-progress" | "done";

type TaskAttachment = {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  storageName: string;
};

type Task = {
  id: string;
  title: string;
  description: string;
  tag: string;
  status: TaskStatus;
  owner: string;
  attachments: TaskAttachment[];
};

const uploadsDirectory = new URL("../uploads/", import.meta.url);
// const uploadsPath = decodeURIComponent(uploadsDirectory.pathname);

const uploadsPath = fileURLToPath(uploadsDirectory);
mkdirSync(uploadsPath, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadsPath);
  },
  filename: (_req, file, callback) => {
    const extension = file.mimetype === "image/png" ? ".png" : ".jpg";
    callback(null, `${randomUUID()}${extension}`);
  },
});

const uploadAttachment = createUploadMiddleware(
  {
    fieldName: "file",
    maxFileSizeBytes: 5 * 1024 * 1024,
    maxFiles: 1,
    allowedMimeTypes: ["image/jpeg", "image/png"],
  },
  storage,
);

const tasks: Task[] = [
  {
    id: randomUUID(),
    title: "Plan the first sprint",
    description: "Choose the first set of team priorities.",
    tag: "Planning",
    status: "todo",
    owner: "AK",
    attachments: [],
  },
  {
    id: randomUUID(),
    title: "Review team requests",
    description: "Collect and review incoming task requests.",
    tag: "Team",
    status: "todo",
    owner: "SK",
    attachments: [],
  },
  {
    id: randomUUID(),
    title: "Build the task board",
    description: "Connect the board to the GuardBoard API.",
    tag: "Product",
    status: "in-progress",
    owner: "AK",
    attachments: [],
  },
  {
    id: randomUUID(),
    title: "Set up GuardBoard API",
    description: "Create the Express API and connect GuardKit.",
    tag: "Engineering",
    status: "done",
    owner: "AK",
    attachments: [],
  },
];

function publicTask(task: Task) {
  return {
    ...task,
    attachments: task.attachments.map(
      ({ storageName: _storageName, ...attachment }) => attachment,
    ),
  };
}

const taskListCache = createMemoryCache<{
  items: ReturnType<typeof publicTask>[];
  pagination: ReturnType<typeof getPagination>;
}>({
  maxEntries: 100,
  defaultTtlMs: 5_000,
});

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

taskRouter.get(
  "/",
  cacheControl({ visibility: "private", maxAgeSeconds: 5 }),
  (req, res) => {
    const pageValue = req.query.page;
    const limitValue = req.query.limit;

    const page =
      pageValue === undefined
        ? 1
        : typeof pageValue === "string"
          ? Number(pageValue)
          : Number.NaN;

    const limit =
      limitValue === undefined
        ? 6
        : typeof limitValue === "string"
          ? Number(limitValue)
          : Number.NaN;

    if (
      !Number.isInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 50
    ) {
      res
        .status(400)
        .json(
          errorResponse(
            "INVALID_PAGINATION",
            "Page must be positive and limit must be between 1 and 50.",
          ),
        );
      return;
    }

    const cacheKey = `admin:${page}:${limit}`;
    const cachedPage = taskListCache.get(cacheKey);

    if (cachedPage) {
      res.json(successResponse(cachedPage));
      return;
    }

    const pagination = getPagination(page, limit, tasks.length);
    const result = {
      items: tasks
        .slice(pagination.offset, pagination.offset + limit)
        .map(publicTask),
      pagination,
    };

    taskListCache.set(cacheKey, result);
    res.json(successResponse(result));
  },
);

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
    attachments: [],
  };

  tasks.unshift(task);
  taskListCache.clear();
  res.status(201).json(successResponse(publicTask(task), "Task created."));
});

taskRouter.post(
  "/:taskId/attachments",
  (req, res, next) => {
    const taskExists = tasks.some((task) => task.id === req.params.taskId);

    if (!taskExists) {
      res
        .status(404)
        .json(errorResponse("TASK_NOT_FOUND", "The task was not found."));
      return;
    }

    next();
  },
  uploadAttachment,
  (req, res) => {
    const task = tasks.find((item) => item.id === req.params.taskId);
    const file = req.file;

    if (!task || !file) {
      res
        .status(400)
        .json(errorResponse("FILE_REQUIRED", "Choose an image to upload."));
      return;
    }

    task.attachments.push({
      id: randomUUID(),
      originalName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      storageName: file.filename,
    });

    res
      .status(201)
      .json(successResponse(publicTask(task), "Image attached to task."));
  },
);

taskRouter.get("/:taskId/attachments/:attachmentId", (req, res, next) => {
  const task = tasks.find((item) => item.id === req.params.taskId);
  const attachment = task?.attachments.find(
    (item) => item.id === req.params.attachmentId,
  );

  if (!attachment) {
    res
      .status(404)
      .json(errorResponse("FILE_NOT_FOUND", "The attachment was not found."));
    return;
  }

  res.download(
    // new URL(attachment.storageName, uploadsDirectory),
    join(uploadsPath, attachment.storageName),
    attachment.originalName,
    (error) => {
      if (error) {
        next(error);
      }
    },
  );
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
  taskListCache.clear();
  res.json(successResponse(publicTask(task), "Task status updated."));
});

taskRouter.delete("/:taskId", async (req, res) => {
  const taskIndex = tasks.findIndex((item) => item.id === req.params.taskId);

  if (taskIndex === -1) {
    res
      .status(404)
      .json(errorResponse("TASK_NOT_FOUND", "The task was not found."));
    return;
  }

  const [removedTask] = tasks.splice(taskIndex, 1);
  taskListCache.clear();

  await Promise.all(
    removedTask.attachments.map((attachment) =>
      unlink(new URL(attachment.storageName, uploadsDirectory)).catch(() => {}),
    ),
  );

  taskListCache.clear();
  res.json(successResponse({ id: removedTask.id }, "Task deleted."));
});
