const express = require("express");
const fs = require("fs");
const path = require("path");
const { validateTask } = require("../helpers/validator");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");
const filePath = path.join(__dirname, "taskList.json"); // JSON file path

// Read tasks from file
let tasks = [];
if (fs.existsSync(filePath)) {
  const data = fs.readFileSync(filePath, "utf-8");
  tasks = JSON.parse(data);
}

// Save tasks to file
function saveTasksToFile() {
  fs.writeFileSync(filePath, JSON.stringify(tasks, null, 2));
}
// Get all tasks
router.get('/', (req, res) => {
  return res.status(200).json(tasks);
});
// --- Filtering, Sorting, Search ---
// GET /tasks/filter
router.get("/filter", (req, res) => {
  let result = [...tasks];

  // Filter by status (comma separated allowed)
  if (req.query.status) {
    const statuses = req.query.status.split(",").map(s => s.trim());
    result = result.filter(task => statuses.includes(task.status));
  }

  // Search in title/description
  if (req.query.search) {
    const keyword = req.query.search.toLowerCase();
    result = result.filter(
      task =>
        task.title.toLowerCase().includes(keyword) ||
        (task.description && task.description.toLowerCase().includes(keyword))
    );
  }

  // Sorting
  const sortField = req.query.sort || "title"; // default sort by title
  const sortOrder = req.query.order === "desc" ? -1 : 1;
  result.sort((a, b) => {
    if (!a[sortField]) return 0;
    if (a[sortField] < b[sortField]) return -1 * sortOrder;
    if (a[sortField] > b[sortField]) return 1 * sortOrder;
    return 0;
  });

  res.status(200).json(result);
});


// Get Specific id data
// GET /tasks/:id
router.get("/:id", (req, res) => {
  const taskIdPassed = req.params.id; 
  const result = tasks.find(task => task.id === taskIdPassed);

  if (!result) {
    return res.status(404).json({ error: "Requested task not found." });
  }

  return res.status(200).json(result);
});

// Create a new task
router.post("/", (req, res) => {
  const { isValid, errors } = validateTask(req.body);

  if (!isValid) {
    return res.status(400).json({ errors });
  }

  const newTask = {
    // id:tasks.length+1,
  id: uuidv4(),   // unique string id (like: "550e8400-e29b-41d4-a716-446655440000")
  title: req.body.title,
  description: req.body.description || "",
  status: req.body.status
};

  tasks.push(newTask);
  saveTasksToFile(); // save to JSON file

  res.status(201).json(newTask);
});
// Update a task
// PUT /tasks/:id
router.put("/:id", (req, res) => {
  const taskIdPassed = req.params.id;
  const taskIndex = tasks.findIndex(task => task.id === taskIdPassed);

  if (taskIndex === -1) {
    return res.status(404).json({ error: "Task not found." });
  }

  const updates = req.body; // expect { title?, description?, status? }

  // Validate title
  if ("title" in updates && (!updates.title || updates.title.trim() === "")) {
    return res.status(400).json({ error: "Title cannot be empty." });
  }

  // Validate status
  const validStatus = ["To Do", "In Progress", "Completed"];
  if ("status" in updates && !validStatus.includes(updates.status)) {
    return res.status(400).json({ error: `Status must be one of: ${validStatus.join(", ")}` });
  }

  // Apply updates
  tasks[taskIndex] = {
    ...tasks[taskIndex],
    ...updates
  };

  // Save to file
  saveTasksToFile();

  res.status(200).json({ message: "Task updated", task: tasks[taskIndex] });
});
// Delete from json file
// DELETE /tasks/:id
router.delete("/:id", (req, res) => {
  const taskIdPassed = req.params.id;
  const taskIndex = tasks.findIndex(task => task.id === taskIdPassed);

  if (taskIndex === -1) {
    return res.status(404).json({ error: "Task not found." });
  }

  // Remove task from array
  const removedTask = tasks.splice(taskIndex, 1)[0];

  // Save updated tasks to file
  saveTasksToFile();

  res.status(200).json({ message: "Task deleted successfully", task: removedTask });
});



// --- Mark task as Completed ---
router.patch("/:id/complete", (req, res) => {
  const taskIdPassed = req.params.id;
  const task = tasks.find(t => t.id === taskIdPassed);

  if (!task) return res.status(404).json({ error: "Task not found." });

  task.status = "Completed";
  saveTasksToFile();

  res.status(200).json({ message: "Task marked as Completed", task });
});

// --- Update only status ---
router.patch("/:id/status", (req, res) => {
  const taskIdPassed = req.params.id;
  const { status } = req.body;
  const validStatus = ["To Do", "In Progress", "Completed"];

  if (!status || !validStatus.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${validStatus.join(", ")}` });
  }

  const task = tasks.find(t => t.id === taskIdPassed);
  if (!task) return res.status(404).json({ error: "Task not found." });

  task.status = status;
  saveTasksToFile();

  res.status(200).json({ message: "Task status updated", task });
});


module.exports = router;
