//task add
//tak get
//task delete
//task edit

const express = require('express');
const app = express();

const router = require('./src/app.js');

app.use(express.json());
app.use(router);
const port = 8000;

app.listen(port, ()=>{
    console.log("server is running");
});

