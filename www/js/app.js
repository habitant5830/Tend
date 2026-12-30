import { App } from "@capacitor/app";

console.log("Tend application started");

const screens = {
  home: document.getElementById("home"),
  exercise: document.getElementById("exercise-screen"),
  food: document.getElementById("food-screen"),
  about: document.getElementById("about-screen"),
};
const exerciseButton = document.getElementById("exercise");
const exerciseForm = document.getElementById("exercise-form");
const cancelEditButton = document.getElementById("cancel-edit");
const foodButton = document.getElementById("food");
const foodForm = document.getElementById("food-form");
const foodDescription = document.getElementById("food-description");
const foodCategory = document.getElementById("food-category");
const foodQuantity = document.getElementById("food-quantity");
const foodNotes = document.getElementById("food-notes");
const foodTime = document.getElementById("food-time");
const cancelFoodEditButton = document.getElementById("cancel-food-edit");
const foodCustomOccasion = document.getElementById("food-custom-occasion");
const foodCustomLabel = document.getElementById("food-custom-label");
const appHeader = document.getElementById("app-header");
const universalBackButton = document.getElementById("universal-back");
const aboutButton = document.getElementById("about");
const checkUpdatesButton = document.getElementById("check-updates");
const updateStatus = document.getElementById("update-status");

let editingIndex = null;
let foodEditingIndex = null;

// Navigation handler
function showScreen(screenName) {
  Object.values(screens).forEach(function (screen) {
    screen.hidden = true;
  });

  screens[screenName].hidden = false;
  appHeader.hidden = screenName === "home";
}

const screenHistory = [];

function navigateTo(screenName) {
  if (!screens[screenName]) {
    return;
  }

  const currentScreen = Object.keys(screens).find(function (name) {
    return !screens[name].hidden;
  });

  if (currentScreen === screenName) {
    return;
  }

  screenHistory.push(currentScreen);
  showScreen(screenName);

  // Display history
  if (screenName === "exercise") {
    displayExerciseHistory();
  }

  if (screenName === "food") {
    displayFoodHistory();
  }
}

function goBack() {
  const previousScreen = screenHistory.pop();

  if (!previousScreen) {
    return false;
  }

  showScreen(previousScreen);
  return true;
}

function displayHistory(entries, listElement, emptyMessage, createRecord) {
  listElement.innerHTML = "";

  if (entries.length === 0) {
    listElement.textContent = emptyMessage;
    return;
  }

  const sortedEntries = entries
    .map(function (entry, index) {
      return { entry: entry, originalIndex: index };
    })
    .sort(function (a, b) {
      return new Date(b.entry.date) - new Date(a.entry.date);
    });

  sortedEntries.forEach(function (item) {
    const recordItem = createRecord(item.entry, item.originalIndex);
    recordItem.classList.add("history-entry");
    listElement.appendChild(recordItem);
  });
}

function addHistoryActions(recordItem, onEdit, onDelete, confirmMessage) {
  const editButton = document.createElement("button");
  editButton.textContent = "Edit";

  editButton.addEventListener("click", onEdit);

  const deleteButton = document.createElement("button");
  deleteButton.textContent = "Delete";

  deleteButton.addEventListener("click", function () {
    const confirmed = confirm(confirmMessage);

    if (!confirmed) {
      return;
    }

    onDelete();
  });

  recordItem.appendChild(editButton);
  recordItem.appendChild(deleteButton);
}

function displayExerciseHistory() {
  const exercises = JSON.parse(localStorage.getItem("exercises")) || [];
  const exerciseList = document.getElementById("exercise-list");

  displayHistory(
    exercises,
    exerciseList,
    "No exercises recorded yet.",
    function (exercise, index) {
      const exerciseItem = document.createElement("article");

      const exerciseName = document.createElement("h4");
      exerciseName.textContent = exercise.name;

      const exerciseDetails = document.createElement("p");
      exerciseDetails.textContent =
        exercise.duration + " minutes · " + exercise.intensity;

      const exerciseDate = document.createElement("p");
      exerciseDate.textContent = new Date(exercise.date).toLocaleString();

      exerciseItem.appendChild(exerciseName);
      exerciseItem.appendChild(exerciseDetails);
      exerciseItem.appendChild(exerciseDate);

      if (exercise.notes) {
        const exerciseNotes = document.createElement("p");
        exerciseNotes.textContent = exercise.notes;
        exerciseItem.appendChild(exerciseNotes);
      }

      addHistoryActions(
        exerciseItem,
        function () {
          editingIndex = index;
          cancelEditButton.hidden = false;

          document.getElementById("exercise-name").value = exercise.name;
          document.getElementById("exercise-duration").value =
            exercise.duration;
          document.getElementById("exercise-intensity").value =
            exercise.intensity;
          document.getElementById("exercise-notes").value = exercise.notes;

          document.getElementById("exercise-status").textContent =
            "Editing exercise...";

          document.getElementById("exercise-form").scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        },
        function () {
          exercises.splice(index, 1);

          localStorage.setItem("exercises", JSON.stringify(exercises));

          displayExerciseHistory();
        },
        "Are you sure you want to delete this exercise?",
      );

      return exerciseItem;
    },
  );
}

foodTime.value = new Date().toTimeString().slice(0, 5);

function displayFoodHistory() {
  const foodEntries = JSON.parse(localStorage.getItem("foodEntries")) || [];
  const foodList = document.getElementById("food-list");

  displayHistory(
    foodEntries,
    foodList,
    "No food records yet.",
    function (food) {
      const foodItem = document.createElement("article");

      const foodName = document.createElement("h4");
      foodName.textContent = food.description;

      const foodDetails = document.createElement("p");
      const occasion =
        food.category === "custom"
          ? food.customOccasion || "Custom"
          : food.category;

      foodDetails.textContent = occasion + " · " + food.quantity;

      const foodDate = document.createElement("p");
      foodDate.textContent = new Date(food.date).toLocaleString();

      foodItem.appendChild(foodName);
      foodItem.appendChild(foodDetails);
      foodItem.appendChild(foodDate);

      if (food.notes) {
        const foodNotes = document.createElement("p");
        foodNotes.textContent = food.notes;
        foodItem.appendChild(foodNotes);
      }

      addHistoryActions(
        foodItem,
        function () {
          foodEditingIndex = foodEntries.indexOf(food);
          cancelFoodEditButton.hidden = false;

          foodDescription.value = food.description;
          foodCategory.value = food.category;
          foodCustomOccasion.value = food.customOccasion || "";

          const isCustom = food.category === "custom";

          foodCustomOccasion.hidden = !isCustom;
          foodCustomLabel.hidden = !isCustom;
          foodQuantity.value = food.quantity;
          foodTime.value = food.time;
          foodNotes.value = food.notes;

          document.getElementById("food-status").textContent =
            "Editing food entry...";

          foodForm.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        },
        function () {
          const index = foodEntries.indexOf(food);

          foodEntries.splice(index, 1);

          localStorage.setItem("foodEntries", JSON.stringify(foodEntries));

          displayFoodHistory();
        },
        "Are you sure you want to delete this food entry?",
      );
      return foodItem;
    },
  );
}

function compareVersions(latest, installed) {
  const latestParts = latest.split(".").map(Number);
  const installedParts = installed.split(".").map(Number);

  if (!/^\d+\.\d+\.\d+$/.test(latest) || !/^\d+\.\d+\.\d+$/.test(installed)) {
    throw new Error("Invalid version number");
  }

  for (let i = 0; i < 3; i++) {
    if (latestParts[i] > installedParts[i]) {
      return 1;
    }

    if (latestParts[i] < installedParts[i]) {
      return -1;
    }
  }

  return 0;
}

async function checkForUpdates() {
  updateStatus.textContent = "Checking for updates...";

  checkUpdatesButton.disabled = true;

  try {
    const appInfo = await App.getInfo();
    const installedVersion = appInfo.version;
    const response = await fetch(
      "https://api.github.com/repos/habitant5830/Tend/releases/latest",
    );

    if (response.status === 404) {
      updateStatus.textContent = "No public release has been published yet.";
      return;
    }

    if (!response.ok) {
      throw new Error("GitHub request failed: " + response.status);
    }
    const release = await response.json();
    if (!release || !release.tag_name || !release.html_url) {
      throw new Error("Invalid release information");
    }
    const releaseTag = release.tag_name;

    if (
      typeof releaseTag !== "string" ||
      !/^v?\d+\.\d+\.\d+$/.test(releaseTag)
    ) {
      throw new Error("Invalid release version");
    }

    const latestVersion = releaseTag.replace(/^v/, "");
    const comparison = compareVersions(latestVersion, installedVersion);

    if (comparison > 0) {
      updateStatus.textContent = "Tend " + latestVersion + " is available! ";

      const releaseLink = document.createElement("a");
      releaseLink.href = release.html_url;
      releaseLink.textContent = "View release and download";
      releaseLink.target = "_blank";
      releaseLink.rel = "noopener noreferrer";

      updateStatus.appendChild(releaseLink);
    } else if (comparison === 0) {
      updateStatus.textContent = "You're using the latest version.";
    } else {
      updateStatus.textContent =
        "Your installed version is newer than the latest release.";
    }
  } catch (error) {
    console.error("Update check failed:", error);
    updateStatus.textContent = "Unable to check for updates. Try again later.";
  } finally {
    checkUpdatesButton.disabled = false;
  }
}

// Event listeners
exerciseButton.addEventListener("click", function () {
  navigateTo("exercise");
});

foodButton.addEventListener("click", function () {
  navigateTo("food");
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

  if (editingIndex === null) {
    exercises.push(exercise);
  } else {
    exercises[editingIndex] = exercise;
  }

  localStorage.setItem("exercises", JSON.stringify(exercises));

  editingIndex = null;

  displayExerciseHistory();

  document.getElementById("exercise-status").textContent =
    "Exercise saved successfully!";

  exerciseForm.reset();

  console.log("Exercise saved:", exercise);
});

foodForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const food = {
    description: foodDescription.value,
    category: foodCategory.value,
    quantity: foodQuantity.value,
    time: foodTime.value,
    notes: foodNotes.value,
    customOccasion: foodCustomOccasion.value.trim(),
  };

  const [hours, minutes] = food.time.split(":").map(Number);

  const foodEntries = JSON.parse(localStorage.getItem("foodEntries")) || [];

  const foodDate =
    foodEditingIndex === null
      ? new Date()
      : new Date(foodEntries[foodEditingIndex].date);

  foodDate.setHours(hours, minutes, 0, 0);

  food.date = foodDate.toISOString();

  if (foodEditingIndex === null) {
    foodEntries.push(food);
  } else {
    foodEntries[foodEditingIndex] = food;
  }

  foodEditingIndex = null;

  localStorage.setItem("foodEntries", JSON.stringify(foodEntries));

  displayFoodHistory();

  document.getElementById("food-status").textContent =
    "Food entry saved successfully!";

  foodForm.reset();
  foodCustomOccasion.hidden = true;
  foodCustomLabel.hidden = true;
  foodTime.value = new Date().toTimeString().slice(0, 5);
  cancelFoodEditButton.hidden = true;

  console.log("Food saved:", food);
});

foodCategory.addEventListener("change", function () {
  const isCustom = foodCategory.value === "custom";

  foodCustomOccasion.hidden = !isCustom;
  foodCustomLabel.hidden = !isCustom;

  if (!isCustom) {
    foodCustomOccasion.value = "";
  }
});

cancelEditButton.addEventListener("click", function () {
  editingIndex = null;
  exerciseForm.reset();

  document.getElementById("exercise-status").textContent = "";

  cancelEditButton.hidden = true;
});

cancelFoodEditButton.addEventListener("click", function () {
  foodEditingIndex = null;

  foodForm.reset();

  foodTime.value = new Date().toTimeString().slice(0, 5);

  document.getElementById("food-status").textContent = "";

  cancelFoodEditButton.hidden = true;
});

universalBackButton.addEventListener("click", goBack);

aboutButton.addEventListener("click", function () {
  navigateTo("about");
});

checkUpdatesButton.addEventListener("click", checkForUpdates);

App.addListener("backButton", function () {
  const wentBack = goBack();

  if (!wentBack) {
    App.exitApp();
  }
});
