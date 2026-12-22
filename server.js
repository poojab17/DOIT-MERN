//task add
//tak get
//task delete
//task edit

const express = require('express');
const app = express();

const router = require('./src/app.js');
const { default: mongoose } = require('mongoose');

async function connectDB(){
    try{
        const connect = await mongoose.connect("mongodb+srv://poojasreebhogavalli_db_user:mCLs4a9JPgwDJi1H@cluster0.zc9qs8w.mongodb.net/");

        if(connect){
            console.log("Database connected");
        }
    }

    catch(error){
        console.log(error);
    }
}

connectDB();

app.use(express.json());
app.use(router);
const port = 8000;

app.listen(port, ()=>{
    console.log("server is running");
});

