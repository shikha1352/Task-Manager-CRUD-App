const express = require("express");
const bodyParser = require("body-parser");
const tasksList = require("./routes/taskList");

const app = express();
const port = 3000;

app.use(bodyParser.json());   
app.use("/tasks", tasksList);
app.listen(port, (err) => {
  if (!err) {
    console.log(`Server running at http://localhost:${port}`);
  } else {
    console.log("Server error:", err);
  }
});
