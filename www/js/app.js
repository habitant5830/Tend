console.log("Tend application started");

const homeScreen = document.getElementById("home");
const exerciseScreen = document.getElementById("exercise-screen");
const exerciseButton = document.getElementById("exercise");
const backButton = document.getElementById("back-home");
const exerciseForm = document.getElementById("exercise-form");

exerciseButton.addEventListener("click", function () {
  homeScreen.hidden = true;
  exerciseScreen.hidden = false;
});

backButton.addEventListener("click", function () {
  exerciseScreen.hidden = true;
  homeScreen.hidden = false;
});

exerciseForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const exercise = {
    name: document.getElementById("exercise-name").value,
    duration: document.getElementById("exercise-duration").value,
    intensity: document.getElementById("exercise-intensity").value,
    notes: document.getElementById("exercise-notes").value,
  };

  const exercises = JSON.parse(localStorage.getItem("exercises")) || [];

  exercise.duration = Number(exercise.duration);
  exercise.date = new Date().toISOString();

  exercises.push(exercise);

  localStorage.setItem("exercises", JSON.stringify(exercises));
  document.getElementById("exercise-status").textContent =
    "Exercise saved successfully!";

  exerciseForm.reset();

  console.log("Exercise saved:", exercise);
});
