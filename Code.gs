const SPREADSHEET_ID = "1Oj3ddIxCQ3lrziUGxy0hF3HHgflWYE1KIgJkwHM6dYg";

function json(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function clean(value) {
  if (value === null || value === undefined) return "";

  const text = String(value).trim();

  // Prevent spreadsheet formula injection.
  return /^[=+@]/.test(text) ? "'" + text : text;
}

function parseDate(value, required) {
  if (!value) {
    if (required) throw new Error("A date is required.");
    return "";
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));

  if (!match) throw new Error("Invalid date format.");

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    throw new Error("Invalid calendar date.");
  }

  return date;
}

function requireFields(data, fields) {
  fields.forEach(function (field) {
    if (
      data[field] === undefined ||
      data[field] === null ||
      String(data[field]).trim() === ""
    ) {
      throw new Error("Missing required field: " + field);
    }
  });
}

function firstEmptyRow(sheet) {
  const startRow = 4;
  const numberOfRows = sheet.getMaxRows() - startRow + 1;

  const values = sheet
    .getRange(startRow, 1, numberOfRows, 1)
    .getValues();

  const index = values.findIndex(function (row) {
    return row[0] === "" || row[0] === null;
  });

  if (index === -1) {
    throw new Error("No empty rows available in " + sheet.getName());
  }

  return startRow + index;
}

function doGet() {
  return json({
    ok: true,
    message: "Swasthara API is running."
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();

  try {
    const expectedToken = PropertiesService
      .getScriptProperties()
      .getProperty("API_TOKEN");

    let data = {};
    try {
      data = JSON.parse(e && e.postData ? e.postData.contents : "{}");
    } catch (parseError) {
      data = {};
    }

    const suppliedToken =
      (e && e.parameter && e.parameter.token) ||
      (data && data.token) ||
      "";

    if (!expectedToken || suppliedToken !== expectedToken) {
      return json({ ok: false, message: "Unauthorized." });
    }

    lock.waitLock(10000);

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

    let sheet;
    let row;

    // DAILY WORK LOG
    if (data.form === "daily") {
      sheet = ss.getSheetByName("Daily Work Log");
      if (!sheet) throw new Error("Daily Work Log sheet not found.");

      requireFields(data, [
        "date",
        "person",
        "taskId",
        "whatDid",
        "hours",
        "status"
      ]);

      const hours = Number(data.hours);

      if (!Number.isFinite(hours) || hours < 0 || hours > 24) {
        throw new Error("Hours must be between 0 and 24.");
      }

      const people = [
        "Arjun Sawant",
        "Calvin Dsouza",
        "Yukta Sawant",
        "Ayush Pawar",
        "Lavanya Kammar",
        "Kartik Lonandkar"
      ];

      const statuses = [
        "Not Started",
        "In Progress",
        "In Review",
        "Blocked",
        "Done"
      ];

      if (!people.includes(data.person)) {
        throw new Error("Select a valid person.");
      }

      if (!statuses.includes(data.status)) {
        throw new Error("Select a valid work status.");
      }

      row = firstEmptyRow(sheet);

      // A:B = Date, Person
      sheet.getRange(row, 1, 1, 2).setValues([[
        parseDate(data.date, true),
        clean(data.person)
      ]]);

      // C:D are formulas. E = Task ID. F is a formula.
      sheet.getRange(row, 5).setValue(clean(data.taskId));

      // G:N = user-entered work details.
      sheet.getRange(row, 7, 1, 8).setValues([[
        clean(data.whatDid),
        hours,
        clean(data.status),
        clean(data.blocker),
        clean(data.founderHelp),
        clean(data.evidence),
        clean(data.learning),
        clean(data.nextStep)
      ]]);

    // RISK REGISTER
    } else if (data.form === "risk") {
      sheet = ss.getSheetByName("Risk Register");
      if (!sheet) throw new Error("Risk Register sheet not found.");

      requireFields(data, [
        "category",
        "issue",
        "likelihood",
        "impact",
        "status",
        "owner"
      ]);

      const likelihood = Number(data.likelihood);
      const impact = Number(data.impact);

      if (
        ![1, 2, 3, 4, 5].includes(likelihood) ||
        ![1, 2, 3, 4, 5].includes(impact)
      ) {
        throw new Error("Likelihood and impact must be 1–5.");
      }

      if (!["Open", "Mitigated", "Accepted", "Closed"].includes(data.status)) {
        throw new Error("Select a valid risk status.");
      }

      row = firstEmptyRow(sheet);

      const riskId = "R-" + Utilities.getUuid().slice(0, 8);

      sheet.getRange(row, 1, 1, 10).setValues([[
        riskId,
        clean(data.category),
        clean(data.issue),
        likelihood,
        impact,
        clean(data.status),
        clean(data.mitigation),
        clean(data.owner),
        parseDate(data.reviewDate, false),
        clean(data.residualRisk)
      ]]);

    // FINANCE TRACKER
    } else if (data.form === "finance") {
      sheet = ss.getSheetByName("Finance Tracker");
      if (!sheet) throw new Error("Finance Tracker sheet not found.");

      requireFields(data, [
        "category",
        "vendor",
        "description",
        "amount",
        "date",
        "owner",
        "paymentStatus"
      ]);

      const amount = Number(data.amount);

      if (!Number.isFinite(amount) || amount < 0) {
        throw new Error("Enter a valid non-negative amount.");
      }

      if (!["No", "Monthly", "Annual", "Usage-based"].includes(data.recurring || "No")) {
        throw new Error("Select a valid recurring option.");
      }

      if (!["Planned", "Due", "Paid", "Cancelled"].includes(data.paymentStatus)) {
        throw new Error("Select a valid payment status.");
      }

      row = firstEmptyRow(sheet);

      const expenseId = "E-" + Utilities.getUuid().slice(0, 8);

      // A:K only. Columns M:N contain the budget summary.
      sheet.getRange(row, 1, 1, 11).setValues([[
        expenseId,
        clean(data.category),
        clean(data.vendor),
        clean(data.description),
        amount,
        parseDate(data.date, true),
        clean(data.recurring || "No"),
        clean(data.budgetCategory),
        clean(data.owner),
        clean(data.paymentStatus),
        clean(data.notes)
      ]]);

    } else {
      throw new Error("Invalid form type.");
    }

    SpreadsheetApp.flush();

    return json({
      ok: true,
      message: "Submission saved successfully.",
      row: row
    });

  } catch (error) {
    return json({
      ok: false,
      message: error.message || "An unexpected error occurred."
    });

  } finally {
    if (lock.hasLock()) {
      lock.releaseLock();
    }
  }
}
