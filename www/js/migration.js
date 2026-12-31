import { getDatabase } from "./database.js";

export async function isMigrationComplete() {
  const db = getDatabase();

  const result = await db.query(
    "SELECT value FROM app_metadata WHERE key = 'localStorage_migration_v1';",
  );

  return result.values.length > 0;
}

function readLocalStorage(key, fallback) {
  const storedData = localStorage.getItem(key);

  if (storedData === null) {
    return fallback;
  }

  try {
    return JSON.parse(storedData);
  } catch (error) {
    throw new Error(`Invalid JSON in localStorage key: ${key}`);
  }
}

function assertDatabaseSuccess(result, operation) {
  if (!result || result.changes?.changes === -1) {
    throw new Error(`Database operation failed: ${operation}`);
  }
}

export async function migrateLocalStorage() {
  const db = getDatabase();

  if (await isMigrationComplete()) {
    console.log("LocalStorage migration already completed.");
    return result.values?.some((row) => row.value === "completed") ?? false;
  }

  console.log("Starting localStorage migration.");

  const exercises = readLocalStorage("exercises", []);
  const foodEntries = readLocalStorage("foodEntries", []);
  const wellbeingRecords = readLocalStorage("tend-wellbeing-records", []);
  const detoxRecords = readLocalStorage("tend-detox-records", {});

  if (
    !Array.isArray(exercises) ||
    !Array.isArray(foodEntries) ||
    !Array.isArray(wellbeingRecords) ||
    typeof detoxRecords !== "object" ||
    detoxRecords === null ||
    Array.isArray(detoxRecords)
  ) {
    throw new Error("Invalid localStorage data structure.");
  }

  let transactionStarted = false;

  try {
    const transactionResult = await db.beginTransaction();

    assertDatabaseSuccess(transactionResult, "begin migration transaction");

    transactionStarted = true;

    const transaction = await db.isTransactionActive();

    if (!transaction.result) {
      throw new Error("SQLite transaction did not start.");
    }

    console.log("Migration transaction started.");

    for (const exercise of exercises) {
      if (
        !exercise ||
        typeof exercise !== "object" ||
        typeof exercise.name !== "string" ||
        typeof exercise.duration !== "number" ||
        !Number.isFinite(exercise.duration) ||
        typeof exercise.intensity !== "string" ||
        typeof exercise.date !== "string" ||
        (exercise.notes != null && typeof exercise.notes !== "string")
      ) {
        throw new Error("Invalid exercise record found.");
      }

      const result = await db.run(
        `INSERT INTO exercises (
    name, duration, intensity, notes, date
  ) VALUES (?, ?, ?, ?, ?);`,
        [
          exercise.name,
          exercise.duration,
          exercise.intensity,
          exercise.notes ?? "",
          exercise.date,
        ],
        false,
      );
      assertDatabaseSuccess(result, "exercise insert");
    }

    console.log(`Migrated ${exercises.length} exercise records.`);

    for (const food of foodEntries) {
      if (
        !food ||
        typeof food !== "object" ||
        typeof food.description !== "string" ||
        typeof food.category !== "string" ||
        typeof food.quantity !== "string" ||
        typeof food.time !== "string" ||
        typeof food.date !== "string" ||
        (food.notes != null && typeof food.notes !== "string") ||
        (food.customOccasion != null && typeof food.customOccasion !== "string")
      ) {
        throw new Error("Invalid food record found.");
      }

      const result = await db.run(
        `INSERT INTO food_entries (
      description, category, quantity, time,
      notes, custom_occasion, date
    ) VALUES (?, ?, ?, ?, ?, ?, ?);`,
        [
          food.description,
          food.category,
          food.quantity,
          food.time,
          food.notes ?? "",
          food.customOccasion ?? "",
          food.date,
        ],
        false,
      );
      assertDatabaseSuccess(result, "food insert");
    }

    console.log(`Migrated ${foodEntries.length} food records.`);

    for (const record of wellbeingRecords) {
      if (
        !record ||
        typeof record !== "object" ||
        typeof record.weekStart !== "string" ||
        typeof record.rating !== "number" ||
        !Number.isFinite(record.rating) ||
        typeof record.savedAt !== "number" ||
        (record.note != null && typeof record.note !== "string") ||
        !Number.isFinite(record.savedAt)
      ) {
        throw new Error("Invalid wellbeing record found.");
      }

      const result = await db.run(
        `INSERT INTO wellbeing_records (
      week_start, rating, note, saved_at
    ) VALUES (?, ?, ?, ?);`,
        [record.weekStart, record.rating, record.note ?? "", record.savedAt],
        false,
      );
      assertDatabaseSuccess(result, "wellbeing insert");
    }

    console.log(`Migrated ${wellbeingRecords.length} wellbeing records.`);

    for (const [platform, data] of Object.entries(detoxRecords)) {
      if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data) ||
        !Array.isArray(data.periods)
      ) {
        throw new Error(`Invalid detox periods for: ${platform}`);
      }

      for (const period of data.periods) {
        if (
          !period ||
          typeof period !== "object" ||
          typeof period.startedAt !== "string" ||
          (period.endedAt != null && typeof period.endedAt !== "string") ||
          (period.description != null && typeof period.description !== "string")
        ) {
          throw new Error(`Invalid detox period for: ${platform}`);
        }

        const result = await db.run(
          `INSERT INTO detox_periods (
        platform, started_at, ended_at, description
      ) VALUES (?, ?, ?, ?);`,
          [
            platform,
            period.startedAt,
            period.endedAt ?? null,
            period.description ?? "",
          ],
          false,
        );
        assertDatabaseSuccess(result, "detox period insert");
      }
    }

    const detoxPeriodCount = Object.values(detoxRecords).reduce(
      (total, data) => total + data.periods.length,
      0,
    );

    console.log(`Migrated ${detoxPeriodCount} detox periods.`);

    let detoxUsageCount = 0;

    for (const [platform, data] of Object.entries(detoxRecords)) {
      const usageRecords = data.usage ?? [];

      if (!Array.isArray(usageRecords)) {
        throw new Error(`Invalid detox usage for: ${platform}`);
      }

      for (const usage of usageRecords) {
        if (
          !usage ||
          typeof usage !== "object" ||
          typeof usage.date !== "string" ||
          typeof usage.minutes !== "number" ||
          !Number.isFinite(usage.minutes)
        ) {
          throw new Error(`Invalid detox usage record for: ${platform}`);
        }

        const result = await db.run(
          `INSERT INTO detox_usage (
        platform, date, minutes
      ) VALUES (?, ?, ?);`,
          [platform, usage.date, usage.minutes],
          false,
        );

        assertDatabaseSuccess(result, "detox usage insert");

        detoxUsageCount++;
      }
    }

    console.log(`Migrated ${detoxUsageCount} detox usage records.`);
    const result = await db.run(
      "INSERT INTO app_metadata (key, value) VALUES (?, ?);",
      ["localStorage_migration_v1", "completed"],
      false,
    );

    assertDatabaseSuccess(result, "migration marker insert");

    const commitResult = await db.commitTransaction();

    assertDatabaseSuccess(commitResult, "commit migration transaction");

    console.log("LocalStorage migration completed successfully.");
  } catch (error) {
    if (transactionStarted) {
      try {
        const rollbackResult = await db.rollbackTransaction();

        assertDatabaseSuccess(rollbackResult, "rollback migration transaction");
      } catch (rollbackError) {
        console.error("Migration rollback failed:", rollbackError);
      }
    }

    throw error;
  }
}
