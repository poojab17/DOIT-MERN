//task add
//tak get
//task delete
//task edit
require('dotenv').config();

const express = require('express');
const app = express();

const cors = require("cors");   // or: import cors from "cors";



app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// routes go below
app.get("/getTasks", /* ... */);



const router = require('./src/app.js');
const { default: mongoose } = require('mongoose');

const user = encodeURIComponent(process.env.MONGO_USER);
const pass = encodeURIComponent(process.env.MONGO_PASS);
const cluster = process.env.MONGO_CLUSTER;

async function connectDB(){
    try{
        const connect = await mongoose.connect(`mongodb+srv://${user}:${pass}@${cluster}/`);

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

