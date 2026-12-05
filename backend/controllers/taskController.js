const Task = require("../models/Task");
const mongoose = require("mongoose");


// const createTask = async (req, res) => {
//     try {
//         const {
//             title,
//             description,
//             assignedTo,
//             status,
//             priority,
//             dueDate
//         } = req.body;

//         // Validate required fields
//         if (!title || !title.trim() || !assignedTo) {
//             return res.status(400).json({
//                 message: "Title and assigned user are required"
//             });
//         }

//         // Validate status
//         const validStatuses = ["Todo", "In Progress", "Completed"];

//         if (status && !validStatuses.includes(status)) {
//             return res.status(400).json({
//                 message: "Invalid task status"
//             });
//         }

//         // Validate priority
//         const validPriorities = ["Low", "Medium", "High"];

//         if (priority && !validPriorities.includes(priority)) {
//             return res.status(400).json({
//                 message: "Invalid task priority"
//             });
//         }

//         // Validate assigned user ID
//         if (!mongoose.isValidObjectId(assignedTo)) {
//             return res.status(400).json({
//                 message: "Invalid assigned user ID"
//             });
//         }

//         const task = await Task.create({
//             title,
//             description,
//             assignedTo,
//             status,
//             priority,
//             dueDate
//         });

//         return res.status(201).json({
//             message: "Task created successfully",
//             task
//         });

//     } catch (error) {
//         console.error("Error creating task:", error);

//         if (error.name === "ValidationError" ||
//             error.name === "CastError") {
//             return res.status(400).json({
//                 message: error.message
//             });
//         }

//         return res.status(500).json({
//             message: "Server error while creating task"
//         });
//     }
// };


const createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            status,
            priority,
            dueDate
        } = req.body;

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        const validStatuses = ["Todo", "In Progress", "Completed"];
        const validPriorities = ["Low", "Medium", "High"];

        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid task status"
            });
        }

        if (priority && !validPriorities.includes(priority)) {
            return res.status(400).json({
                message: "Invalid task priority"
            });
        }

        const task = await Task.create({
            title: title.trim(),
            description,
            assignedTo: req.user.id,
            status,
            priority,
            dueDate
        });

        return res.status(201).json({
            message: "Task created successfully",
            task
        });

    } catch (error) {
        console.error("Error creating task:", error);

        if (error.name === "ValidationError" ||
            error.name === "CastError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Server error while creating task"
        });
    }
};



const getTasks = async (req, res) => {
    try {
                console.log("Authenticated user:", req.user);
        console.log("User ID:", req.user?.id);

        const tasks = await Task.find({
            assignedTo: req.user.id
        })
        .populate("assignedTo", "name email")
        .sort({ createdAt: -1 });

        return res.status(200).json({
            count: tasks.length,
            tasks
        });

    } catch (error) {
        console.error("Error fetching tasks:", error);

        return res.status(500).json({
            message: "Server error while fetching tasks"
        });
    }
};


const updateTask = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "assignedTo",
            "status",
            "priority",
            "dueDate"
        ];

        const updates = {};

        // Allow only supported fields
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided for update"
            });
        }

        if ("title" in updates &&
            (typeof updates.title !== "string" ||
             !updates.title.trim())) {
            return res.status(400).json({
                message: "Title cannot be empty"
            });
        }

        if ("status" in updates &&
            !["Todo", "In Progress", "Completed"].includes(updates.status)) {
            return res.status(400).json({
                message: "Invalid task status"
            });
        }

        if ("priority" in updates &&
            !["Low", "Medium", "High"].includes(updates.priority)) {
            return res.status(400).json({
                message: "Invalid task priority"
            });
        }

        if ("assignedTo" in updates &&
            !mongoose.isValidObjectId(updates.assignedTo)) {
            return res.status(400).json({
                message: "Invalid assigned user ID"
            });
        }

        const updatedTask = await Task.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        return res.status(200).json({
            message: "Task updated successfully",
            task: updatedTask
        });

    } catch (error) {
        console.error("Update task error:", error);

        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Server error while updating task"
        });
    }
};


// const deleteTask = async(req,res)=>{
//     try{
//         const deletedTask = await Task.findByIdAndDelete(req.params.id);
        
//         if(!deletedTask){
//             return res.status(404).json({
//                 message:"Task not found"
//             });
//         }

//         res.status(200).json({
//             message:"Task deleted successfully"
//         });
//     }catch(error){
//         console.error("Delete task error:",error);

//         res.status(500).json({
//             message:"Server error while deleting task"
//         });
//     }
// };

const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const deletedTask = await Task.findByIdAndDelete(id);

        if (!deletedTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        return res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        console.error("Delete task error:", error);

        return res.status(500).json({
            message: "Server error while deleting task"
        });
    }
};


const getTaskById = async (req, res) => {
    try {
        const { id } = req.params;

        // Check whether the ID is a valid MongoDB ObjectId
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const task = await Task.findById(id)
            .populate("assignedTo", "name email");

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        return res.status(200).json({
            task
        });

    } catch (error) {
        console.error("Error fetching task:", error);

        return res.status(500).json({
            message: "Server error while fetching task"
        });
    }
};


module.exports = {createTask, getTasks, updateTask, deleteTask, getTaskById};