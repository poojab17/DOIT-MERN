

const express = require('express');
const myRouter = express.Router();
const Task = require('/Users/poojasribhogavalli/Documents/taskmanager_api/models/tasks.js');
const myTask = [{
    "id" : 0,
    "name" : "task1"
}];

const cors = require("cors");   // or: import cors from "cors";

const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// routes go below
app.get("/getTasks", /* ... */);

myRouter.get('/getTasks', async (req, res)=>{
    
    try{
        const tasks = await Task.find();
        res.send(tasks);
    }

    catch(error){
        console.log(error);
    }
})

myRouter.post("/addTasks", async(req, res)=>{
    try{
    await Task.create(req.body);
    res.send("added");
    }

    catch(error){
        console.log(error);
    }
   
})

myRouter.delete("/deleteTasks/:id", async (req, res) =>{
    const {id} = req.params;
    try{
        await Task.findByIdAndDelete(id);
        res.send("Task deleted");
    }
    catch(error){
        console.log(error);
    }
});

module.exports = myRouter;