const express = require('express');
const myRouter = express.Router();

const myTask = [{
    "id" : 0,
    "name" : "task1"
}];

myRouter.get('/getTasks', (req, res)=>{
    res.send(myTask);
    console.log(myTask);
})

myRouter.post("/addTasks", (req, res)=>{
    const newTask = req.body;
    myTask.push(newTask);
    res.send(myTask);
    console.log(myTask);
})

myRouter.delete("/deleteTasks/:id", (req, res) =>{
    const Id = req.params.id;
    const index = myTask.findIndex(task => task.id === Id);

    myTask.splice(index,1);
    res.send(myTask);
    console.log(myTask);


})

myRouter.put("/editTasks/:id", (req, res) =>{
    const Id = req.params.id;
    const index = myTask.findIndex(task => task.id === Id);
    myTask[index] = req.body;
    res.send(myTask);
    console.log(myTask);
})

module.exports = myRouter;