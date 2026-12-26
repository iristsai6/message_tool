/**
 * 班級進度同步（搭配「輔導小工具」的「班級進度」分頁）
 * 只儲存班級排程、完成打勾、資料發放狀態與高中班小考標準，不含學生個資。
 *
 * 使用前：專案設定 → 指令碼屬性，新增 SYNC_PASSWORD（至少 8 碼）。
 */
const SHEET_NAME = '同步資料';
const MAX_LENGTH = 45000; // 單一儲存格上限為 50,000 字

function doPost(e) {
  let req;
  try {
    req = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply({ ok: false, error: '請求格式錯誤' });
  }
  const password = PropertiesService.getScriptProperties().getProperty('SYNC_PASSWORD');
  if (!password || password.length < 8) return reply({ ok: false, error: '腳本尚未設定 SYNC_PASSWORD（至少 8 碼）' });
  if (req.password !== password) return reply({ ok: false, error: '密碼錯誤' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
    const range = sheet.getRange('A1:B1'); // A1 = 資料，B1 = 版本號
    const values = range.getValues()[0];
    const version = Number(values[1]) || 0;
    const data = values[0] ? JSON.parse(values[0]) : null;

    if (req.action === 'load') return reply({ ok: true, version: version, data: data });
    if (req.action === 'save') {
      // 別台電腦剛改過：回傳最新資料，讓網頁套用修改後重送
      if (req.baseVersion !== version) return reply({ ok: false, conflict: true, version: version, data: data });
      const json = JSON.stringify(req.data);
      if (!json || json.length > MAX_LENGTH) return reply({ ok: false, error: '資料過大，請刪除舊的資料項目' });
      range.setValues([[json, version + 1]]);
      SpreadsheetApp.flush();
      return reply({ ok: true, version: version + 1 });
    }
    return reply({ ok: false, error: '不支援的動作' });
  } finally {
    lock.releaseLock();
  }
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
