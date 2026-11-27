
const form = document.getElementById("admissionForm");
const studentList = document.getElementById("studentList");
const count = document.getElementById("count");
const message = document.getElementById("message");

let totalStudents = 0;

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const course = document.getElementById("course").value;

    if (name === "" || email === "" ||
        phone === "" || course === "") {
        message.textContent = "Please fill all fields.";
        return;
    }

    const row = document.createElement("tr");

    [name, email, phone, course].forEach(function(value) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
    });

    const actionCell = document.createElement("td");
    const deleteButton = document.createElement("button");

    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-btn";

    deleteButton.addEventListener("click", function() {
        row.remove();
        totalStudents--;
        count.textContent = totalStudents;
    });

    actionCell.appendChild(deleteButton);
    row.appendChild(actionCell);

    studentList.appendChild(row);

    totalStudents++;
    count.textContent = totalStudents;

    message.textContent = "Application submitted successfully!";

    form.reset();
});
