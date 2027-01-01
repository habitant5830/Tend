import { App } from "@capacitor/app";
import { registerPlugin } from "@capacitor/core";
import {
  initializeDatabase,
  getExercises,
  addExercise,
  updateExercise,
  deleteExercise,
  getFoodEntries,
  addFoodEntry,
  updateFoodEntry,
  deleteFoodEntry,
  getWellbeingRecords,
  getWellbeingRecordForWeek,
  addWellbeingRecord,
  getDetoxPeriods,
  startDetoxPeriod,
  endDetoxPeriod,
  getActiveDetoxPeriods,
  getActiveDetoxPeriod,
  getDailyNotes,
  addDailyNote,
} from "./database.js";
import { migrateLocalStorage } from "./migration.js";

console.log("Tend application started");

const screens = {
  home: document.getElementById("home"),
  exercise: document.getElementById("exercise-screen"),
  food: document.getElementById("food-screen"),
  digitalDetox: document.getElementById("digital-detox-screen"),
  about: document.getElementById("about-screen"),
  weeklyReflection: document.getElementById("weekly-reflection-screen"),
  usageInsights: document.getElementById("usage-insights-screen"),
  dailyNotes: document.getElementById("daily-notes-screen"),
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
const digitalDetoxButton = document.getElementById("digital-detox");
const detoxPlatformButtons = document.querySelectorAll(".detox-platform");
const detoxPlatformsSection = document.getElementById("detox-platforms");
const detoxPersonalHabitsSection = document.getElementById(
  "detox-personal-habits",
);
const detoxPlatformDetail = document.getElementById("detox-platform-detail");
const detoxPlatformName = document.getElementById("detox-platform-name");
const detoxPlatformStatus = document.getElementById("detox-platform-status");
const breakDetoxButton = document.getElementById("break-detox");
const breakDetoxForm = document.getElementById("break-detox-form");
const breakCustomTime = document.getElementById("break-custom-time");
const breakDescription = document.getElementById("break-description");
const cancelBreakButton = document.getElementById("cancel-break");
const wellbeingForm = document.getElementById("wellbeing-form");
const wellbeingRating = document.getElementById("wellbeing-rating");
const wellbeingNote = document.getElementById("wellbeing-note");
const wellbeingLastRating = document.getElementById("wellbeing-last-rating");
const openWeeklyReflectionButton = document.getElementById(
  "open-weekly-reflection",
);
const wellbeingHistoryList = document.getElementById("wellbeing-history-list");
const exerciseDate = document.getElementById("exercise-date");
const foodDateInput = document.getElementById("food-date");
const startDetoxButton = document.getElementById("start-detox");
const appVersion = document.getElementById("app-version");
const notesButton = document.getElementById("notes");
const dailyNoteForm = document.getElementById("daily-note-form");
const dailyNoteDate = document.getElementById("daily-note-date");
const dailyNoteTitle = document.getElementById("daily-note-title");
const dailyNoteContent = document.getElementById("daily-note-content");
const dailyNotesList = document.getElementById("daily-notes-list");
const dailyNoteStatus = document.getElementById("daily-note-status");

let editingId = null;
let foodEditingId = null;
let selectedDetoxPlatform = null;
let detoxTimer = null;
let installedPlatforms = new Set();

// Platform supported applications
const platformApps = {
  youtube: [
    "com.google.android.youtube",
    "org.schabi.newpipe",
    "com.github.libretube",
    "free.rm.skytube.oss",
    "free.rm.skytube.legacy.oss",
    "InfinityLoop1309.NewPipeEnhanced",
  ],

  instagram: ["com.instagram.android"],

  facebook: ["com.facebook.katana"],

  reddit: ["com.reddit.frontpage"],

  telegram: [
    "org.telegram.messenger",
    "org.thunderdog.challegram",
    "org.forkgram.messenger",
    "org.forkgram.classic",
    "org.forkclient.messenger",
    "org.forkclient.messenger.beta",
    "tw.nekomimi.nekogram",
    "tw.nekomimi.nekogram.beta",
    "it.belloworld.mercurygram",
    "it.belloworld.mercurygram.beta",
    "com.iMe.android",
    "org.telegram.plus",
    "it.octogram.android",
    "app.nicegram",
  ],

  discord: ["com.discord"],

  matrix: [
    "im.vector.app",
    "io.element.android.x",
    "chat.fluffy.fluffychat",
    "org.mlm.mages",
    "app.kite",
    "im.voyage.app",
    "chat.schildi.android",
    "chat.schildi.revenge",
    "de.spiritcroc.riotx",
  ],

  youtubeMusic: [
    "com.zionhuang.music",
    "net.m4j.ViMusic",
    "com.maxrave.simpmusic",
    "com.metrolist.music",
  ],

  spotify: ["com.spotify.music", "oss.krtirtho.spotube"],

  threads: ["com.instagram.barcelona"],

  whatsapp: ["com.whatsapp"],

  signal: ["org.thoughtcrime.securesms"],

  tiktok: ["com.zhiliaoapp.musically", "com.zhiliaoapp.musically.go"],

  snapchat: ["com.snapchat.android"],

  twitch: ["tv.twitch.android.app"],

  netflix: ["com.netflix.mediaclient"],

  chatgpt: ["com.openai.chatgpt"],

  gemini: ["com.google.android.apps.bard"],

  claude: ["com.anthropic.claude"],

  copilot: ["com.microsoft.office.officehubrow", "com.microsoft.copilot"],

  perplexity: ["ai.perplexity.app.android"],

  x: ["com.twitter.android"],

  bluesky: ["xyz.blueskyweb.app"],

  mastodon: [
    "org.joinmastodon.android",
    "com.keylesspalace.tusky",
    "app.fedilab.android",
    "fr.gouv.etalab.mastodon",
    "app.pachli",
    "org.joinmastodon.android.moshinda",
  ],
};

exerciseDate.value = new Date().toLocaleDateString("en-CA");
foodDateInput.value = new Date().toLocaleDateString("en-CA");
dailyNoteDate.value = getLocalDateTimeValue();

const usageInsightsPlatform = document.getElementById(
  "usage-insights-platform",
);

Object.keys(platformApps).forEach((platformId) => {
  const option = document.createElement("option");

  option.value = platformId;
  option.textContent = platformId
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (letter) => letter.toUpperCase());

  usageInsightsPlatform.appendChild(option);
});

const UsageStats = registerPlugin("UsageStats");
window.UsageStats = UsageStats;

UsageStats.checkPermission()
  .then((result) => {
    console.log("Usage access granted:", result.granted);
  })
  .catch((error) => {
    console.error("Usage permission check failed:", error);
  });

const endTime = Date.now();
const startTime = endTime - 24 * 60 * 60 * 1000;

UsageStats.getAppUsage({
  packageName: "com.google.android.youtube",
  startTime,
  endTime,
})
  .then((result) => {
    console.log("YouTube usage:", result);
    console.log(
      "Usage in minutes:",
      Math.round(result.totalTimeInForeground / 60000),
    );
  })
  .catch((error) => {
    console.error("Usage query failed:", error);
  });

function getWeekStart(date = new Date()) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - start.getDay());

  return [
    start.getFullYear(),
    String(start.getMonth() + 1).padStart(2, "0"),
    String(start.getDate()).padStart(2, "0"),
  ].join("-");
}

async function displayLastReflection() {
  const currentWeek = getWeekStart();

  const [records, currentRecord] = await Promise.all([
    getWellbeingRecords(),
    getWellbeingRecordForWeek(currentWeek),
  ]);

  wellbeingForm
    .querySelectorAll("select, textarea, button")
    .forEach((field) => {
      field.disabled = Boolean(currentRecord);
    });

  wellbeingLastRating.textContent = currentRecord
    ? "You've already submitted this week's reflection."
    : "You haven't submitted this week's reflection yet.";

  wellbeingHistoryList.replaceChildren();

  records.forEach((record) => {
    const entry = document.createElement("article");
    entry.className = "history-entry";

    const date = document.createElement("h4");
    date.textContent =
      "Week of " +
      new Date(record.weekStart + "T12:00:00").toLocaleDateString();

    const rating = document.createElement("p");
    rating.textContent = `Rating: ${record.rating}/5`;

    entry.append(date, rating);

    if (record.note) {
      const note = document.createElement("p");
      note.textContent = record.note;
      entry.appendChild(note);
    }

    wellbeingHistoryList.appendChild(entry);
  });
}

async function updateDetoxPlatformView() {
  if (detoxTimer !== null) {
    clearInterval(detoxTimer);
    detoxTimer = null;
  }

  const isInstalled = installedPlatforms.has(selectedDetoxPlatform);

  if (!isInstalled) {
    detoxPlatformStatus.textContent = "App is not installed.";

    startDetoxButton.hidden = true;
    breakDetoxButton.hidden = true;
  } else {
    const activePeriod = await getActiveDetoxPeriod(selectedDetoxPlatform);

    if (activePeriod) {
      const startDate = new Date(activePeriod.startedAt);

      function updateElapsedTime() {
        const elapsed = Math.floor((Date.now() - startDate.getTime()) / 1000);

        const days = Math.floor(elapsed / 86400);
        const hours = Math.floor((elapsed % 86400) / 3600);
        const minutes = Math.floor((elapsed % 3600) / 60);
        const seconds = elapsed % 60;

        detoxPlatformStatus.textContent =
          "Detoxing since " +
          startDate.toLocaleString() +
          " (" +
          days +
          "d " +
          hours +
          "h " +
          minutes +
          "m " +
          seconds +
          "s)";
      }

      updateElapsedTime();
      detoxTimer = setInterval(updateElapsedTime, 1000);

      startDetoxButton.hidden = true;
      breakDetoxButton.hidden = false;
    } else {
      detoxPlatformStatus.textContent = "Not currently detoxing.";

      startDetoxButton.hidden = false;
      breakDetoxButton.hidden = true;
    }
  }
  await displayDetoxHistory();
}

async function displayDetoxHistory() {
  const historyList = document.getElementById("detox-history-list");
  historyList.replaceChildren();

  const periods = await getDetoxPeriods(selectedDetoxPlatform);

  if (periods.length === 0) {
    const message = document.createElement("p");
    message.textContent = "No detox history yet.";
    historyList.appendChild(message);
    return;
  }

  periods.forEach(function (period) {
    const entry = document.createElement("article");
    entry.className = "history-entry";

    const start = document.createElement("p");
    start.textContent =
      "Started: " + new Date(period.startedAt).toLocaleString();

    entry.appendChild(start);

    if (period.endedAt) {
      const end = document.createElement("p");
      end.textContent = "Ended: " + new Date(period.endedAt).toLocaleString();

      entry.appendChild(end);

      const duration = new Date(period.endedAt) - new Date(period.startedAt);
      const totalMinutes = Math.floor(duration / 60000);

      const days = Math.floor(totalMinutes / 1440);
      const hours = Math.floor((totalMinutes % 1440) / 60);
      const minutes = totalMinutes % 60;

      const durationText = document.createElement("p");
      durationText.textContent =
        "Duration: " + days + "d " + hours + "h " + minutes + "m";

      entry.appendChild(durationText);

      if (period.description) {
        const description = document.createElement("p");
        description.textContent = period.description;
        entry.appendChild(description);
      }
    } else {
      const status = document.createElement("p");
      status.textContent = "Currently active";
      entry.appendChild(status);
    }

    historyList.appendChild(entry);
  });
}

async function displayUsageData(platformId, chart, periodHeading, todayUsage) {
  chart.replaceChildren();

  const packageNames = platformApps[platformId];

  if (!packageNames || packageNames.length === 0) {
    todayUsage.textContent = "Today's usage: Not available.";
    chart.textContent = "Usage tracking is unavailable.";
    periodHeading.textContent = "";
    return;
  }

  try {
    const results = await Promise.all(
      packageNames.map((packageName) =>
        UsageStats.getWeeklyUsage({ packageName }),
      ),
    );

    const usageByDate = new Map();

    results.forEach((result) => {
      result.days.forEach((day) => {
        const previous = usageByDate.get(day.date) || 0;

        usageByDate.set(day.date, previous + day.totalTimeInForeground / 60000);
      });
    });

    const today = new Date();
    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    const todayMinutes = Math.floor(usageByDate.get(todayString) || 0);

    todayUsage.textContent =
      "Today's usage: " +
      Math.floor(todayMinutes / 60) +
      "h " +
      (todayMinutes % 60) +
      "m";

    // Calculate Monday to Sunday.
    const startOfWeek = new Date(today);
    const daysSinceMonday = (today.getDay() + 6) % 7;

    startOfWeek.setDate(today.getDate() - daysSinceMonday);
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    periodHeading.textContent =
      startOfWeek.toLocaleDateString(undefined, {
        month: "long",
        day: "numeric",
      }) +
      " – " +
      endOfWeek.toLocaleDateString(undefined, {
        month: "long",
        day: "numeric",
        year: "numeric",
      });

    const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);

      const dateString = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");

      const minutes = Math.floor(usageByDate.get(dateString) || 0);
      const percentage = Math.round((minutes / 1440) * 100);

      const day = document.createElement("div");
      day.className = "detox-chart-day";

      const percentageLabel = document.createElement("span");
      percentageLabel.className = "detox-chart-percentage";
      percentageLabel.textContent = percentage + "%";

      const barContainer = document.createElement("div");
      barContainer.className = "detox-chart-bar-container";

      const bar = document.createElement("div");
      bar.className = "detox-chart-bar";
      bar.style.height = percentage + "%";

      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;

      bar.title = hours + "h " + remainingMinutes + "m";

      const label = document.createElement("span");
      label.textContent = dayLabels[i];

      day.appendChild(percentageLabel);
      barContainer.appendChild(bar);
      day.appendChild(barContainer);
      day.appendChild(label);

      chart.appendChild(day);
    }
  } catch (error) {
    console.error("Could not load usage:", error);
    todayUsage.textContent = "Today's usage: Unavailable.";
    chart.textContent = "Could not load usage statistics.";
  }
}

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
    displayExerciseHistory().catch(console.error);
  }

  if (screenName === "food") {
    displayFoodHistory().catch(console.error);
  }

  if (screenName === "dailyNotes") {
    displayDailyNotes().catch(console.error);
  }
}

// Universal back button
function goBack() {
  if (!detoxPlatformDetail.hidden) {
    if (detoxTimer !== null) {
      clearInterval(detoxTimer);
      detoxTimer = null;
    }
    detoxPlatformDetail.hidden = true;
    detoxPlatformsSection.hidden = false;
    detoxPersonalHabitsSection.hidden = false;
    document.getElementById("digital-wellbeing").hidden = false;
    selectedDetoxPlatform = null;
    return true;
  }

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

async function displayExerciseHistory() {
  const exercises = await getExercises();
  const exerciseList = document.getElementById("exercise-list");

  displayHistory(
    exercises,
    exerciseList,
    "No exercises recorded yet.",
    function (exercise) {
      const exerciseItem = document.createElement("article");

      const exerciseName = document.createElement("h4");
      exerciseName.textContent = exercise.name;

      const exerciseDetails = document.createElement("p");
      exerciseDetails.textContent =
        exercise.duration + " minutes · " + exercise.intensity;

      const exerciseDateElement = document.createElement("p");
      exerciseDateElement.textContent = new Date(
        exercise.date,
      ).toLocaleString();

      exerciseItem.append(exerciseName, exerciseDetails, exerciseDateElement);

      if (exercise.notes) {
        const exerciseNotes = document.createElement("p");
        exerciseNotes.textContent = exercise.notes;
        exerciseItem.appendChild(exerciseNotes);
      }

      addHistoryActions(
        exerciseItem,
        function () {
          editingId = exercise.id;
          cancelEditButton.hidden = false;

          document.getElementById("exercise-name").value = exercise.name;
          exerciseDate.value = exercise.date.split("T")[0];
          document.getElementById("exercise-duration").value =
            exercise.duration;
          document.getElementById("exercise-intensity").value =
            exercise.intensity;
          document.getElementById("exercise-notes").value =
            exercise.notes || "";

          document.getElementById("exercise-status").textContent =
            "Editing exercise...";

          exerciseForm.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        },
        async function () {
          await deleteExercise(exercise.id);
          await displayExerciseHistory();
        },
        "Are you sure you want to delete this exercise?",
      );

      return exerciseItem;
    },
  );
}

foodTime.value = new Date().toTimeString().slice(0, 5);

async function displayFoodHistory() {
  const foodEntries = await getFoodEntries();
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

      const foodDateElement = document.createElement("p");
      foodDateElement.textContent = new Date(food.date).toLocaleString();

      foodItem.append(foodName, foodDetails, foodDateElement);

      if (food.notes) {
        const foodNotes = document.createElement("p");
        foodNotes.textContent = food.notes;
        foodItem.appendChild(foodNotes);
      }

      addHistoryActions(
        foodItem,
        function () {
          foodEditingId = food.id;
          cancelFoodEditButton.hidden = false;

          foodDescription.value = food.description;
          foodCategory.value = food.category;
          foodCustomOccasion.value = food.customOccasion || "";

          const isCustom = food.category === "custom";
          foodCustomOccasion.hidden = !isCustom;
          foodCustomLabel.hidden = !isCustom;

          foodQuantity.value = food.quantity;
          foodDateInput.value = new Date(food.date).toLocaleDateString("en-CA");
          foodTime.value = food.time;
          foodNotes.value = food.notes || "";

          document.getElementById("food-status").textContent =
            "Editing food entry...";

          foodForm.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        },
        async function () {
          await deleteFoodEntry(food.id);
          await displayFoodHistory();
        },
        "Are you sure you want to delete this food entry?",
      );

      return foodItem;
    },
  );
}

async function displayDailyNotes() {
  const notes = await getDailyNotes();

  dailyNotesList.replaceChildren();

  if (notes.length === 0) {
    const message = document.createElement("p");
    message.textContent = "No notes yet.";
    dailyNotesList.appendChild(message);
    return;
  }

  notes.forEach(function (note) {
    const entry = document.createElement("article");
    entry.classList.add("history-entry");

    const title = document.createElement("h4");
    title.textContent = note.title;

    const date = document.createElement("p");
    date.textContent = new Date(note.date_time).toLocaleString();

    const content = document.createElement("p");
    content.textContent = note.content;

    entry.append(title, date, content);
    dailyNotesList.appendChild(entry);
  });
}

function getLocalDateTimeValue(date = new Date()) {
  const offset = date.getTimezoneOffset() * 60000;

  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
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

async function updateInstalledPlatforms() {
  const packageNames = Object.values(platformApps).flat();

  try {
    const result = await UsageStats.checkInstalledApps({ packageNames });
    const installedApps = result.installedApps;

    const installedCount = Object.values(platformApps).filter((packages) =>
      packages.some((packageName) => installedApps[packageName]),
    ).length;

    const installedPackages = Object.keys(installedApps).filter(
      (packageName) => installedApps[packageName],
    );

    const usageResults = await Promise.all(
      installedPackages.map((packageName) =>
        UsageStats.getWeeklyUsage({ packageName }),
      ),
    );

    const today = new Date();
    const todayString = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    const totalMinutes = usageResults.reduce((total, result) => {
      const todayUsage = result.days.find((day) => day.date === todayString);

      return total + (todayUsage?.totalTimeInForeground || 0) / 60000;
    }, 0);

    const hours = Math.floor(totalMinutes / 60);
    const minutes = Math.floor(totalMinutes % 60);

    document.getElementById("wellbeing-usage").textContent =
      `${hours}h ${minutes}m`;

    document.getElementById("wellbeing-installed-count").textContent =
      installedCount;

    installedPlatforms.clear();

    document.querySelectorAll(".detox-platform").forEach((button) => {
      const platformId = button.dataset.platform;
      const packages = platformApps[platformId];
      const platformName = button.dataset.name;

      button.classList.remove("uninstalled", "not-detectable");

      if (!packages || packages.length === 0) {
        button.classList.add("not-detectable");
        button.textContent = platformName + " (Not detectable)";
        return;
      }

      const isInstalled = packages.some(
        (packageName) => installedApps[packageName],
      );

      button.classList.toggle("uninstalled", !isInstalled);
      button.textContent = isInstalled
        ? platformName
        : platformName + " (Uninstalled)";

      if (isInstalled) {
        installedPlatforms.add(platformId);
      } else {
        installedPlatforms.delete(platformId);
      }
    });
  } catch (error) {
    console.error("Could not detect installed apps:", error);
  }
}

async function updateDetoxCount() {
  try {
    const activePeriods = await getActiveDetoxPeriods();

    const activePlatforms = new Set(
      activePeriods.map((period) => period.platform),
    );

    document.querySelectorAll(".detox-platform").forEach((button) => {
      const isActive = activePlatforms.has(button.dataset.platform);

      button.classList.toggle("active-detox", isActive);
    });

    document.getElementById("wellbeing-detox-count").textContent =
      activePlatforms.size;
  } catch (error) {
    console.error("Could not update detox count:", error);
  }
}

async function displayAppVersion() {
  try {
    const info = await App.getInfo();
    appVersion.textContent = `Version ${info.version}`;
  } catch (error) {
    console.error("Could not retrieve app version:", error);
    appVersion.textContent = "Version unavailable";
  }
}

// Event listeners
exerciseButton.addEventListener("click", function () {
  document.getElementById("exercise-status").textContent = "";
  navigateTo("exercise");
});

foodButton.addEventListener("click", function () {
  document.getElementById("food-status").textContent = "";
  navigateTo("food");
});

exerciseForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const exercise = {
    name: document.getElementById("exercise-name").value,
    duration: Number(document.getElementById("exercise-duration").value),
    intensity: document.getElementById("exercise-intensity").value,
    notes: document.getElementById("exercise-notes").value,
    date: exerciseDate.value,
  };

  try {
    if (editingId === null) {
      await addExercise(exercise);
    } else {
      await updateExercise(editingId, exercise);
    }

    editingId = null;

    await displayExerciseHistory();

    document.getElementById("exercise-status").textContent =
      "Exercise saved successfully!";

    exerciseForm.reset();
    exerciseDate.value = new Date().toLocaleDateString("en-CA");
    cancelEditButton.hidden = true;

    console.log("Exercise saved:", exercise);
  } catch (error) {
    console.error("Could not save exercise:", error);
    document.getElementById("exercise-status").textContent =
      "Could not save exercise. Please try again.";
  }
});

foodForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const foodDate = new Date(foodDateInput.value + "T" + foodTime.value);

  if (Number.isNaN(foodDate.getTime())) {
    document.getElementById("food-status").textContent =
      "Please enter a valid date and time.";
    return;
  }

  const food = {
    description: foodDescription.value,
    category: foodCategory.value,
    quantity: foodQuantity.value,
    time: foodTime.value,
    notes: foodNotes.value,
    customOccasion: foodCustomOccasion.value.trim(),
    date: foodDate.toISOString(),
  };

  try {
    if (foodEditingId === null) {
      await addFoodEntry(food);
    } else {
      await updateFoodEntry(foodEditingId, food);
    }

    foodEditingId = null;

    await displayFoodHistory();

    document.getElementById("food-status").textContent =
      "Food entry saved successfully!";

    foodForm.reset();
    foodDateInput.value = new Date().toLocaleDateString("en-CA");

    foodCustomOccasion.hidden = true;
    foodCustomLabel.hidden = true;
    foodTime.value = new Date().toTimeString().slice(0, 5);
    cancelFoodEditButton.hidden = true;

    console.log("Food saved:", food);
  } catch (error) {
    console.error("Could not save food entry:", error);
    document.getElementById("food-status").textContent =
      "Could not save food entry. Please try again.";
  }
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
  editingId = null;

  exerciseForm.reset();
  exerciseDate.value = new Date().toLocaleDateString("en-CA");

  document.getElementById("exercise-status").textContent = "";

  cancelEditButton.hidden = true;
});

cancelFoodEditButton.addEventListener("click", function () {
  foodEditingId = null;

  foodForm.reset();
  foodDateInput.value = new Date().toLocaleDateString("en-CA");

  foodTime.value = new Date().toTimeString().slice(0, 5);

  document.getElementById("food-status").textContent = "";

  cancelFoodEditButton.hidden = true;
});

digitalDetoxButton.addEventListener("click", function () {
  navigateTo("digitalDetox");
  updateInstalledPlatforms();
});

openWeeklyReflectionButton.addEventListener("click", function () {
  navigateTo("weeklyReflection");
});

notesButton.addEventListener("click", function () {
  navigateTo("dailyNotes");
});

dailyNoteForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const title = dailyNoteTitle.value.trim();
  const content = dailyNoteContent.value.trim();
  const dateTime = dailyNoteDate.value;

  if (!title || !content || !dateTime) {
    dailyNoteStatus.textContent = "Please complete all fields.";
    return;
  }

  const parsedDate = new Date(dateTime);

  if (Number.isNaN(parsedDate.getTime())) {
    dailyNoteStatus.textContent = "Please enter a valid date and time.";
    return;
  }

  try {
    await addDailyNote({
      title: title,
      content: content,
      dateTime: parsedDate.toISOString(),
    });

    dailyNoteForm.reset();
    dailyNoteDate.value = getLocalDateTimeValue();

    dailyNoteStatus.textContent = "Note saved successfully.";

    await displayDailyNotes();
  } catch (error) {
    console.error("Could not save daily note:", error);
    dailyNoteStatus.textContent = "Could not save note.";
  }
});

document
  .getElementById("open-usage-insights")
  .addEventListener("click", function () {
    navigateTo("usageInsights");
    displayUsageData(
      usageInsightsPlatform.value,
      document.getElementById("insights-usage-chart"),
      document.getElementById("insights-chart-period"),
      document.getElementById("insights-today-usage"),
    );
  });

usageInsightsPlatform.addEventListener("change", function () {
  displayUsageData(
    usageInsightsPlatform.value,
    document.getElementById("insights-usage-chart"),
    document.getElementById("insights-chart-period"),
    document.getElementById("insights-today-usage"),
  );
});

detoxPlatformButtons.forEach(function (button) {
  button.addEventListener("click", async function () {
    selectedDetoxPlatform = button.dataset.platform;

    detoxPlatformName.textContent = button.textContent;
    detoxPlatformsSection.hidden = true;
    detoxPersonalHabitsSection.hidden = true;
    detoxPlatformDetail.hidden = false;

    window.scrollTo(0, 0);
    document.getElementById("digital-wellbeing").hidden = true;

    try {
      await updateDetoxPlatformView();
    } catch (error) {
      console.error("Could not load detox platform:", error);
    }
  });
});

wellbeingForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const rating = Number(wellbeingRating.value);
  const note = wellbeingNote.value.trim();
  const weekStart = getWeekStart();

  if (!rating) return;

  try {
    const existingRecord = await getWellbeingRecordForWeek(weekStart);

    if (existingRecord) {
      await displayLastReflection();
      return;
    }

    await addWellbeingRecord({
      weekStart,
      rating,
      note,
      savedAt: Date.now(),
    });

    wellbeingForm.reset();
    await displayLastReflection();
  } catch (error) {
    console.error("Could not save wellbeing reflection:", error);
    wellbeingLastRating.textContent =
      "Could not save your reflection. Please try again.";
  }
});

startDetoxButton.addEventListener("click", async function () {
  try {
    const result = await startDetoxPeriod(
      selectedDetoxPlatform,
      new Date().toISOString(),
    );

    if (result === false) {
      return;
    }

    await updateDetoxPlatformView();
    await updateDetoxCount();
  } catch (error) {
    console.error("Could not start detox:", error);
  }
});

breakDetoxForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const selectedOption = breakDetoxForm.querySelector(
    'input[name="break-time"]:checked',
  );

  if (!selectedOption) {
    return;
  }

  const selectedTime = selectedOption.value;

  let endedAt;

  if (selectedTime === "now") {
    endedAt = new Date();
  } else {
    if (!breakCustomTime.value) {
      alert("Please select a date and time.");
      return;
    }

    endedAt = new Date(breakCustomTime.value);

    if (Number.isNaN(endedAt.getTime())) {
      alert("Invalid date and time.");
      return;
    }

    if (endedAt > new Date()) {
      alert("The break time cannot be in the future.");
      return;
    }
  }

  try {
    const activePeriod = await getActiveDetoxPeriod(selectedDetoxPlatform);

    if (!activePeriod) {
      return;
    }

    if (endedAt < new Date(activePeriod.startedAt)) {
      alert("The break cannot be before the detox started.");
      return;
    }

    await endDetoxPeriod(
      activePeriod.id,
      endedAt.toISOString(),
      breakDescription.value.trim(),
    );

    breakDetoxForm.reset();
    breakCustomTime.hidden = true;
    breakDetoxForm.hidden = true;

    await updateDetoxPlatformView();
    await updateDetoxCount();
  } catch (error) {
    console.error("Could not end detox:", error);
  }
});

breakDetoxButton.addEventListener("click", function () {
  breakDetoxButton.hidden = true;
  breakDetoxForm.hidden = false;
});

breakDetoxForm
  .querySelectorAll('input[name="break-time"]')
  .forEach(function (radio) {
    radio.addEventListener("change", function () {
      breakCustomTime.hidden = radio.value !== "custom";
    });
  });

cancelBreakButton.addEventListener("click", function () {
  breakDetoxForm.reset();
  breakCustomTime.hidden = true;
  breakDetoxForm.hidden = true;
  breakDetoxButton.hidden = false;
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

async function startApp() {
  try {
    await initializeDatabase();
    await migrateLocalStorage();

    await displayLastReflection();
    await updateDetoxCount();
  } catch (error) {
    console.error("Tend failed to initialize:", error);
  }
}

startApp();
displayAppVersion();
