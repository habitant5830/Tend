import { CapacitorSQLite, SQLiteConnection } from "@capacitor-community/sqlite";

const sqlite = new SQLiteConnection(CapacitorSQLite);

let db = null;

export async function initializeDatabase() {
  const consistency = await sqlite.checkConnectionsConsistency();
  const connectionExists = await sqlite.isConnection("tend", false);

  if (consistency.result && connectionExists.result) {
    db = await sqlite.retrieveConnection("tend", false);
  } else {
    db = await sqlite.createConnection(
      "tend",
      false,
      "no-encryption",
      1,
      false,
    );
  }

  await db.open();

  await createTables();

  console.log("Tend database opened successfully.");

  return db;
}

async function createTables() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS exercises (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      duration INTEGER NOT NULL,
      intensity TEXT NOT NULL,
      notes TEXT,
      date TEXT NOT NULL
    );
  `);

  await db.execute(`
  CREATE TABLE IF NOT EXISTS food_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    quantity TEXT NOT NULL,
    time TEXT NOT NULL,
    notes TEXT,
    custom_occasion TEXT,
    date TEXT NOT NULL
  );
`);

  await db.execute(`
  CREATE TABLE IF NOT EXISTS wellbeing_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    week_start TEXT NOT NULL UNIQUE,
    rating INTEGER NOT NULL,
    note TEXT,
    saved_at INTEGER NOT NULL
  );
`);

  await db.execute(`
  CREATE TABLE IF NOT EXISTS detox_periods (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    platform TEXT NOT NULL,
    started_at TEXT NOT NULL,
    ended_at TEXT,
    description TEXT
  );
`);

  await db.execute(`
  CREATE TABLE IF NOT EXISTS detox_usage (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    platform TEXT NOT NULL,
    date TEXT NOT NULL,
    minutes INTEGER NOT NULL,
    UNIQUE(platform, date)
  );
`);

  await db.execute(`
  CREATE TABLE IF NOT EXISTS app_metadata (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

  await db.execute(`
  CREATE TABLE IF NOT EXISTS daily_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    date_time TEXT NOT NULL
  );

`);

  console.log("App metadata table created.");
  console.log("Exercises table created.");
  console.log("Food entries table created.");
  console.log("Wellbeing records table created.");
  console.log("Detox periods table created.");
  console.log("Detox usage table created.");
  console.log("Daily notes table created.");
}

export function getDatabase() {
  return db;
}

// EXERCISES

export async function getExercises() {
  const db = getDatabase();

  const result = await db.query("SELECT * FROM exercises;");

  return result.values || [];
}

export async function addExercise(exercise) {
  const db = getDatabase();

  return db.run(
    `INSERT INTO exercises
      (name, duration, intensity, notes, date)
     VALUES (?, ?, ?, ?, ?);`,
    [
      exercise.name,
      exercise.duration,
      exercise.intensity,
      exercise.notes,
      exercise.date,
    ],
  );
}

export async function updateExercise(id, exercise) {
  const db = getDatabase();

  return db.run(
    `UPDATE exercises
     SET name = ?, duration = ?, intensity = ?, notes = ?, date = ?
     WHERE id = ?;`,
    [
      exercise.name,
      exercise.duration,
      exercise.intensity,
      exercise.notes,
      exercise.date,
      id,
    ],
  );
}

export async function deleteExercise(id) {
  const db = getDatabase();

  return db.run("DELETE FROM exercises WHERE id = ?;", [id]);
}

// FOOD

export async function getFoodEntries() {
  const db = getDatabase();

  const result = await db.query("SELECT * FROM food_entries;");

  return (result.values || []).map((food) => ({
    id: food.id,
    description: food.description,
    category: food.category,
    quantity: food.quantity,
    time: food.time,
    notes: food.notes,
    customOccasion: food.custom_occasion,
    date: food.date,
  }));
}

export async function addFoodEntry(food) {
  const db = getDatabase();

  return db.run(
    `INSERT INTO food_entries
      (description, category, quantity, time, notes, custom_occasion, date)
     VALUES (?, ?, ?, ?, ?, ?, ?);`,
    [
      food.description,
      food.category,
      food.quantity,
      food.time,
      food.notes,
      food.customOccasion || null,
      food.date,
    ],
  );
}

export async function updateFoodEntry(id, food) {
  const db = getDatabase();

  return db.run(
    `UPDATE food_entries
     SET description = ?, category = ?, quantity = ?, time = ?,
         notes = ?, custom_occasion = ?, date = ?
     WHERE id = ?;`,
    [
      food.description,
      food.category,
      food.quantity,
      food.time,
      food.notes,
      food.customOccasion || null,
      food.date,
      id,
    ],
  );
}

export async function deleteFoodEntry(id) {
  const db = getDatabase();

  return db.run("DELETE FROM food_entries WHERE id = ?;", [id]);
}

// WEEKLY WELLBEING

export async function getWellbeingRecords() {
  const db = getDatabase();

  const result = await db.query(
    "SELECT * FROM wellbeing_records ORDER BY saved_at DESC;",
  );

  return (result.values || []).map((record) => ({
    weekStart: record.week_start,
    rating: record.rating,
    note: record.note,
    savedAt: record.saved_at,
  }));
}

export async function getWellbeingRecordForWeek(weekStart) {
  const db = getDatabase();

  const result = await db.query(
    "SELECT * FROM wellbeing_records WHERE week_start = ?;",
    [weekStart],
  );

  const record = result.values?.[0];

  if (!record) return null;

  return {
    weekStart: record.week_start,
    rating: record.rating,
    note: record.note,
    savedAt: record.saved_at,
  };
}

export async function addWellbeingRecord(record) {
  const db = getDatabase();

  return db.run(
    `INSERT INTO wellbeing_records
      (week_start, rating, note, saved_at)
     VALUES (?, ?, ?, ?);`,
    [record.weekStart, record.rating, record.note, record.savedAt],
  );
}

// DIGITAL DETOX — PERIODS

export async function getDetoxPeriods(platform) {
  const db = getDatabase();

  const result = await db.query(
    `SELECT * FROM detox_periods
     WHERE platform = ?
     ORDER BY started_at DESC;`,
    [platform],
  );

  return (result.values || []).map((period) => ({
    id: period.id,
    startedAt: period.started_at,
    endedAt: period.ended_at,
    description: period.description,
  }));
}

export async function getActiveDetoxPeriods() {
  const db = getDatabase();

  const result = await db.query(
    `SELECT * FROM detox_periods
     WHERE ended_at IS NULL;`,
  );

  return result.values || [];
}

export async function startDetoxPeriod(platform, startedAt) {
  const db = getDatabase();

  const active = await db.query(
    `SELECT id FROM detox_periods
     WHERE platform = ? AND ended_at IS NULL
     LIMIT 1;`,
    [platform],
  );

  if (active.values?.length) {
    return false;
  }

  return db.run(
    `INSERT INTO detox_periods
      (platform, started_at, ended_at, description)
     VALUES (?, ?, NULL, NULL);`,
    [platform, startedAt],
  );
}

export async function endDetoxPeriod(id, endedAt, description) {
  const db = getDatabase();

  return db.run(
    `UPDATE detox_periods
     SET ended_at = ?, description = ?
     WHERE id = ? AND ended_at IS NULL;`,
    [endedAt, description, id],
  );
}

// DIGITAL DETOX — USAGE

export async function getDetoxUsage(platform) {
  const db = getDatabase();

  const result = await db.query(
    `SELECT * FROM detox_usage
     WHERE platform = ?
     ORDER BY date DESC;`,
    [platform],
  );

  return result.values || [];
}

export async function saveDetoxUsage(platform, date, minutes) {
  const db = getDatabase();

  return db.run(
    `INSERT INTO detox_usage (platform, date, minutes)
     VALUES (?, ?, ?)
     ON CONFLICT(platform, date)
     DO UPDATE SET minutes = excluded.minutes;`,
    [platform, date, minutes],
  );
}

export async function getActiveDetoxPeriod(platform) {
  const db = getDatabase();

  const result = await db.query(
    `SELECT * FROM detox_periods
     WHERE platform = ? AND ended_at IS NULL
     LIMIT 1;`,
    [platform],
  );

  const period = result.values?.[0];

  if (!period) {
    return null;
  }

  return {
    id: period.id,
    startedAt: period.started_at,
    endedAt: period.ended_at,
    description: period.description,
  };
}

// DAILY NOTES
export async function getDailyNotes() {
  const db = getDatabase();

  const result = await db.query(
    "SELECT * FROM daily_notes ORDER BY date_time DESC;",
  );

  return result.values || [];
}

export async function addDailyNote(note) {
  const db = getDatabase();

  return db.run(
    `INSERT INTO daily_notes (title, content, date_time)
     VALUES (?, ?, ?);`,
    [note.title, note.content, note.dateTime],
  );
}
