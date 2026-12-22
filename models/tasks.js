const {default : mongoose} = require('mongoose');

//schema for task
const taskSchema = mongoose.Schema({
    id : {
        type : Number,
        required : true
    },

    taskName : {
        type : String,
        required : true
    }
})

//model
const Task = mongoose.model("Task", taskSchema);
module.exports = Task;