
import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { AuthContext } from "../context/AuthContext";

function Dashboard() {
    const { user, token, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        assignedTo: user?.id || "",
        status: "Todo",
        priority: "Medium",
        dueDate: ""
    });


    // const fetchTasks = async () => {
    //     try {
    //         setLoading(true);
    //         const response = await API.get("/tasks", authConfig);
    //         setTasks(response.data.tasks);
    //     } catch (err) {
    //         setError("Unable to fetch tasks.");
    //     } finally {
    //         setLoading(false);
    //     }
    // };


const fetchTasks = async () => {
    try {
        setLoading(true);

        const response = await API.get("/tasks");

        console.log("Tasks fetched successfully:", response.data);

        setTasks(response.data.tasks);
        setError("");

    } catch (err) {
        console.error("GET TASKS ERROR:", err);
        console.error("Backend response:", err.response?.data);
        console.error("Status code:", err.response?.status);

        setError(
            err.response?.data?.message ||
            "Unable to fetch tasks."
        );

    } finally {
        setLoading(false);
    }
};


    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        fetchTasks();
    }, [token]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setFormData({
            title: "",
            description: "",
            assignedTo: user?.id || "",
            status: "Todo",
            priority: "Medium",
            dueDate: ""
        });
        setEditingTask(null);
        setShowForm(false);
    };

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setError("");

//         try {
//             const taskData = {
//                 ...formData,
//                 dueDate: formData.dueDate || null
//             };

//             console.log("Task data:", taskData);
// console.log("Saved user:", user);
// console.log("Saved token exists:", Boolean(token));

//             if (editingTask) {
//                 await API.put(
//                     `/tasks/${editingTask._id}`,
//                     taskData,
//                     authConfig
//                 );
//             } else {
//                 await API.post("/tasks", taskData, authConfig);
//             }

//             resetForm();
//             fetchTasks();
//         } catch (err) {
//             setError(
//                 err.response?.data?.message ||
//                 "Unable to save task."
//             );
//         }
//     };


const handleSubmit = async (e) => {
    e.preventDefault();

    console.log("1. HandleSubmit started");

    setError("");

    try {
        const taskData = {
            ...formData,
            dueDate: formData.dueDate || null
        };

        console.log("2. Task data:", taskData);
        console.log("3. Token exists:", Boolean(token));

        if (editingTask) {
            console.log("4. Updating task");

            await API.put(
                `/tasks/${editingTask._id}`,
                taskData
            );
        } else {
            console.log("4. Creating task");

            const response = await API.post("/tasks", taskData);

            console.log("5. API response:", response.data);
        }

        resetForm();
        await fetchTasks();

    } catch (err) {
        console.error("Task submission error:", err);
        console.error("Backend response:", err.response?.data);

        setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to save task."
        );
    }
};

    const handleEdit = (task) => {
        setEditingTask(task);

        setFormData({
            title: task.title,
            description: task.description || "",
            assignedTo: task.assignedTo?._id || user?.id || "",
            status: task.status,
            priority: task.priority,
            dueDate: task.dueDate
                ? task.dueDate.split("T")[0]
                : ""
        });

        setShowForm(true);
    };

    // const handleDelete = async (id) => {
    //     const confirmed = window.confirm(
    //         "Are you sure you want to delete this task?"
    //     );

    //     if (!confirmed) return;

    //     try {
    //         await API.delete(`/tasks/${id}`, authConfig);
    //         fetchTasks();
    //     } catch (err) {
    //         setError("Unable to delete task.");
    //     }
    // };

const handleDelete = async (id) => {
    const confirmed = window.confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    console.log("Deleting task ID:", id);

    try {
        const response = await API.delete(`/tasks/${id}`);

        console.log("Delete response:", response.data);

        await fetchTasks();

    } catch (err) {
        console.error("DELETE ERROR:", err);
        console.error("Backend response:", err.response?.data);
        console.error("Status:", err.response?.status);

        setError(
            err.response?.data?.message ||
            "Unable to delete task."
        );
    }
};

const handleLogout = () => {
    const confirmed = window.confirm(
        "Are you sure you want to log out?"
    );

    if (confirmed) {
        logout();
        navigate("/login");
    }
};

    const completedCount = tasks.filter(
        task => task.status === "Completed"
    ).length;

    const pendingCount = tasks.filter(
        task => task.status !== "Completed"
    ).length;

    return (
        <div className="dashboard-layout">

            <aside className="sidebar">
                <h2>TaskFlow</h2>

                <nav>
                    <p className="nav-item active">Dashboard</p>
                </nav>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </aside>

            <main className="dashboard-main">

                <header className="dashboard-header">
                    <div>
                        <h1>Dashboard</h1>
                      <p className="welcome-message">
    Welcome back, {user?.name || "User"}!
</p>

<p className="user-email">
    {user?.email || ""}
</p>
                    </div>

                    <button
                        onClick={() => {
                            resetForm();
                            setShowForm(true);
                        }}
                    >
                        + Create Task
                    </button>
                </header>

                {error && (
                    <p className="error-message">{error}</p>
                )}

                <section className="stats-grid">
                    <div className="stat-card">
                        <p>Total Tasks</p>
                        <h2>{tasks.length}</h2>
                    </div>

                    <div className="stat-card">
                        <p>Pending Tasks</p>
                        <h2>{pendingCount}</h2>
                    </div>

                    <div className="stat-card">
                        <p>Completed Tasks</p>
                        <h2>{completedCount}</h2>
                    </div>
                </section>

                {showForm && (
                    <section className="task-form-card">
                        <h2>
                            {editingTask ? "Edit Task" : "Create New Task"}
                        </h2>

                        <form onSubmit={handleSubmit}>
                            <input
                                type="text"
                                name="title"
                                placeholder="Task title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />

                            <textarea
                                name="description"
                                placeholder="Task description"
                                value={formData.description}
                                onChange={handleChange}
                            />

                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                            >
                                <option value="Todo">Todo</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Completed">Completed</option>
                            </select>

                            <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>

                            <label>Due Date</label>

                            <input
                                type="date"
                                name="dueDate"
                                value={formData.dueDate}
                                onChange={handleChange}
                            />

                            <div className="form-actions">
                                <button type="submit">
                                    {editingTask ? "Update Task" : "Create Task"}
                                </button>

                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={resetForm}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                <section className="tasks-section">
                    <h2>Your Tasks</h2>

                    {loading ? (
                        <p>Loading tasks...</p>
                    ) : tasks.length === 0 ? (
                        <p>No tasks available. Create your first task!</p>
                    ) : (
                        <div className="tasks-grid">
                            {tasks.map(task => (
                                <div className="task-card" key={task._id}>
                                    <div className="task-card-header">
                                        <h3>{task.title}</h3>

                                        <span className={`priority ${task.priority.toLowerCase()}`}>
                                            {task.priority}
                                        </span>
                                    </div>

                                    <p>{task.description}</p>

                                    <p>
                                        Assigned to:{" "}
                                        {task.assignedTo?.name || "Unknown"}
                                    </p>

                                    <div className="task-meta">
                                        <span className={`status ${task.status.toLowerCase().replace(" ", "-")}`}>
                                            {task.status}
                                        </span>

                                        <span>
                                            {task.dueDate
                                                ? new Date(task.dueDate).toLocaleDateString()
                                                : "No due date"}
                                        </span>
                                    </div>

                                    <div className="task-actions">
                                        <button onClick={() => handleEdit(task)}>
                                            Edit
                                        </button>

                                        <button
                                            className="delete-button"
                                            onClick={() => handleDelete(task._id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

            </main>
        </div>
    );
}

export default Dashboard;
