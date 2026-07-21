// ====== CONFIG ======
const SHEET_NAME = 'Posts'; // must match the tab name in your Google Sheet
// =====================

function doGet(e) {
  try {
    const action = e.parameter.action;
    if (action === 'next') {
      return jsonOutput(getNextPost());
    }
    return jsonOutput({ error: 'Unknown action: ' + action });
  } catch (err) {
    return jsonOutput({ error: err.message });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.action === 'submit') {
      return jsonOutput(submitCoding(body));
    }
    return jsonOutput({ error: 'Unknown action: ' + body.action });
  } catch (err) {
    return jsonOutput({ error: err.message });
  }
}

function getSheet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error('Sheet tab "' + SHEET_NAME + '" not found.');
  return sheet;
}

// Column layout (row 1 = headers):
// A: id | B: text | C: category | D: note | E: coderId | F: timestamp | G: status
function getNextPost() {
  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();

  let total = 0;
  let coded = 0;

  for (let i = 1; i < data.length; i++) {
    const id = data[i][0];
    if (id === '' || id === null) continue;
    total++;
    if (data[i][6] === 'coded') coded++;
  }

  for (let i = 1; i < data.length; i++) {
    const id = data[i][0];
    if (id === '' || id === null) continue;
    if (data[i][6] !== 'coded') {
      return {
        done: false,
        post: { id: id, text: data[i][1] },
        coded: coded,
        total: total
      };
    }
  }

  return { done: true, coded: coded, total: total };
}

function submitCoding(body) {
  if (!body.postId || !body.category || !body.coderId) {
    return { error: 'Missing required fields.' };
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet();
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(body.postId)) {
        const rowNum = i + 1; // 1-indexed sheet row
        sheet.getRange(rowNum, 3).setValue(body.category);     // C
        sheet.getRange(rowNum, 4).setValue(body.note || '');   // D
        sheet.getRange(rowNum, 5).setValue(body.coderId);      // E
        sheet.getRange(rowNum, 6).setValue(new Date());        // F
        sheet.getRange(rowNum, 7).setValue('coded');            // G
        return { success: true };
      }
    }
    return { error: 'Post ID not found: ' + body.postId };
  } finally {
    lock.releaseLock();
  }
}

function jsonOutput(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
