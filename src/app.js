


const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const loadTasksBtn = document.getElementById("loadTasksBtn");
const loadingMessage = document.getElementById("loadingMessage");
const errorMessage = document.getElementById("errorMessage");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
async function loadSampleTasks() {
    loadingMessage.textContent = "Loading...";
    errorMessage.textContent = "";

    try {
        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {
            throw new Error("Failed to load tasks");
        }

        const data = await response.json();

        data.forEach(todo => {
            const newTask = {
                id: "api-" + todo.id,
                text: todo.title,
                completed: todo.completed
            };

            const alreadyExists = tasks.some(
    task => task.text === newTask.text
);
            );

            if (!alreadyExists) {
                tasks.push(newTask);
            }
        });

        saveTasks();
        renderTasks();

    } catch (error) {
        errorMessage.textContent =
            "Sorry, could not load tasks. Please try again.";
    } finally {
        loadingMessage.textContent = "";
    }
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}
function getFilteredTasks() {
    return tasks.filter(task => {
        if (currentFilter === "active") {
            return !task.completed;
        }

        if (currentFilter === "done") {
            return task.completed;
        }

        return true;
    });
}

function updateCounter() {
    const remaining = tasks.filter(task => !task.completed).length;

    taskCount.textContent =
        remaining + (remaining === 1 ? " task left" : " tasks left");
}

function renderTasks() {
    taskList.innerHTML = "";

const filteredTasks = getFilteredTasks();


    filteredTasks.forEach(task => {
        const li = document.createElement("li");

        const span = document.createElement("span");
        span.textContent = task.text;

        if (task.completed) {
            span.classList.add("completed");
        }

        span.addEventListener("click", () => {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            renderTasks();
        });

        li.appendChild(span);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });

    const remaining = tasks.filter(task => !task.completed).length;
    taskCount.textContent = remaining + " tasks left";
}

async function addTask() {
    const text = taskInput.value.trim();

    if (text === "") {
        alert("Please enter a task!");
        return;
    }

    tasks.push({
    id: Date.now() + "-" + Math.random().toString(16).slice(2),
    text: text,
    completed: false
});
    

    taskInput.value = "";
    saveTasks();
    renderTasks();
  try {
    const response = await fetch(
        "https://jsonplaceholder.typicode.com/todos",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: text,
                completed: false,
                userId: 1
            })
        }
    );

    if (!response.ok) {
        throw new Error("Failed to send task");
    }

    const result = await response.json();
    console.log("Task sent to API:", result);

} catch (error) {
    errorMessage.textContent =
        "Task added, but could not send it to the API.";
}
}

addBtn.addEventListener("click", addTask);
loadTasksBtn.addEventListener("click", loadSampleTasks);

taskInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        addTask();
    }
});

document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;
        renderTasks();
    });
});

renderTasks();
