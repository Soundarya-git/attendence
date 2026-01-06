const today = new Date().toISOString().split("T")[0];
document.getElementById("today").innerText = today;

// DATABASE
let db = JSON.parse(localStorage.getItem("attendanceDB")) || {
  classes: {},
  attendance: {}
};

function saveDB(){
  localStorage.setItem("attendanceDB", JSON.stringify(db));
}

// MENU NAVIGATION
function showScreen(id){
  document.querySelectorAll(".screen").forEach(s=>s.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");

  if(id === "students") loadStudents();
  if(id === "attendance") loadAttendance();
}

// CLASS MANAGEMENT
function loadClasses(){
  const select = document.getElementById("classSelect");
  select.innerHTML = "";

  const classes = Object.keys(db.classes);
  if(classes.length === 0){
    select.innerHTML = `<option value="">-- Create Class --</option>`;
    return;
  }

  classes.forEach(c=>{
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    select.appendChild(opt);
  });
}

function addClass(){
  const c = prompt("Enter class name");
  if(!c) return;

  if(!db.classes[c]){
    db.classes[c] = [];
    saveDB();
    loadClasses();
    alert("Class added");
  }
}

// called when dropdown changes
function onClassChange(){
  loadStudents();
  loadAttendance();
}

// STUDENT MANAGEMENT
function addStudent(){
  const cls = document.getElementById("classSelect").value;
  const r = document.getElementById("roll").value.trim();
  const n = document.getElementById("name").value.trim();

  if(!cls) return alert("Please create/select a class first");
  if(!r || !n) return alert("Enter roll number and name");

  db.classes[cls].push({ roll: r, name: n });
  saveDB();

  document.getElementById("roll").value = "";
  document.getElementById("name").value = "";

  loadStudents();
}

function loadStudents(){
  const cls = document.getElementById("classSelect").value;
  const body = document.getElementById("studentList");
  body.innerHTML = "";

  if(!cls || !db.classes[cls]) return;

  db.classes[cls].forEach(s=>{
    body.innerHTML += `
      <tr>
        <td>${s.roll}</td>
        <td>${s.name}</td>
      </tr>`;
  });
}

// ATTENDANCE
function loadAttendance(){
  const cls = document.getElementById("classSelect").value;
  const body = document.getElementById("attendanceList");
  body.innerHTML = "";

  if(!cls || !db.classes[cls]) return;

  const key = cls + "_" + today;
  if(!db.attendance[key]) db.attendance[key] = [];

  db.classes[cls].forEach((s,i)=>{
    if(!db.attendance[key][i]) db.attendance[key][i] = "Absent";

    body.innerHTML += `
      <tr>
        <td>${s.roll}</td>
        <td>${s.name}</td>
        <td>
          <span class="${db.attendance[key][i]==="Present"?"present":"absent"}">
            ${db.attendance[key][i]}
          </span>
        </td>
        <td>
          <button onclick="toggleAttendance('${key}',${i})">Toggle</button>
        </td>
      </tr>`;
  });
}

function toggleAttendance(key,i){
  db.attendance[key][i] =
    db.attendance[key][i] === "Present" ? "Absent" : "Present";
  saveDB();
  loadAttendance();
}

// PDF EXPORT
function downloadPDF(){
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF();
  let y = 10;

  pdf.text("Attendance Report", 10, y);
  y += 10;

  Object.keys(db.attendance).forEach(key=>{
    pdf.text(key, 10, y);
    y += 6;

    db.attendance[key].forEach((status,i)=>{
      pdf.text(`Student ${i+1}: ${status}`, 12, y);
      y += 6;
    });
    y += 4;
  });

  pdf.save("attendance-report.pdf");
}

// INIT
loadClasses();
showScreen("dashboard");