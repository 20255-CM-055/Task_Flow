const express=require('express');
const cors=require('cors');
require('dotenv').config();

const connectDB=require("./config/db.js");
const authRoutes=require("./routes/authRoutes.js");
const taskRoutes=require("./routes/taskRoutes.js");

const app=express();


app.use(cors());
app.use(express.json());

app.use("/api/auth",authRoutes);
app.use("/api/tasks",taskRoutes);

app.get("/",(req,res)=>{
    res.send("Task Mgt API is running");
});

const PORT=process.env.PORT || 5000;

const startServer=async()=>{
    await connectDB();

    const PORT=process.env.PORT || 5000;

    app.listen(PORT,()=>{
        console.log(`Server is running on port ${PORT}`);
    })
}

startServer();