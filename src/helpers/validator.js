
function validateTask(task) {
  const errors = [];

  // Title check
  if (!task.title || task.title.trim() === "") {
    errors.push("Title is required");
  }

  // Status check
  const validStatus = ["To Do", "In Progress", "Completed"];
  if (!task.status || !validStatus.includes(task.status)) {
    errors.push("Status must be one of: To Do, In Progress, Completed");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

module.exports = { validateTask };
