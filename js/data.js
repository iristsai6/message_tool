// 預設資料、班級與分校、訊息標籤
// --- 預設資料 ---
// 以等級為單位：「350TU」「CC_350TU」都套用 350 的標準；另外新增的完整班級名稱優先
const defaultStandards = {
    "100": { test: 90, book: 3, groupName: "100 等級" },
    "150": { test: 90, book: 3.5, groupName: "150 等級（時事 L2）" },
    "200": { test: 90, book: 4, groupName: "200 等級" },
    "250": { test: 85, book: 4, groupName: "250 等級" },
    "300": { test: 85, book: 5, groupName: "300 等級（時事 L3）" },
    "350": { test: 85, book: 6, groupName: "350 等級" },
    "400": { test: 85, book: 6, groupName: "400 等級" },
    "450": { test: 85, book: 8, groupName: "450 等級" }
};
const classKey = (name) => String(name).replace(/\s/g, "").toUpperCase();
const isLevelKey = (name) => /^\d{3}$/.test(classKey(name));
const levelOf = (c) => Number((classKey(c).match(/\d{3}/) || [999])[0]);
// 名稱裡沒有等級數字的班級（如 SU1D），用當初新增時所選的等級
const levelIn = (c, levels) => levelOf(c) !== 999 ? levelOf(c) : Number(levels?.[classKey(c)] || 999);
// 在群組管理手動增減的班級；只影響清單，不會動到班級進度的紀錄
const CLASS_EDITS_KEY = 'app_class_edits';
const applyClassEdits = (list, edits) => [...new Map([...list, ...edits.added].map(c => [classKey(c), c])).values()]
    .filter(c => !edits.removed.includes(classKey(c)))
    .sort((a, b) => levelOf(a) - levelOf(b));
// 依分校排序，光華排前面且不加小標，其他分校才加
// 名稱帶等級數字的（100 SA、150 TH、250 F）是光華分校；像 SU1D 這種是自由分校；手動填的分校優先
const BRANCHES = ["光華分校", "自由分校"];
// 內建兩間可改名或刪除：renames 記新名字，空字串代表已刪除
const builtinBranch = (i, edits) => edits.renames?.[BRANCHES[i]] ?? BRANCHES[i];
const branchOf = (c, edits) => edits.branches?.[classKey(c)] || builtinBranch(levelOf(c) === 999 ? 1 : 0, edits);
const allBranches = (edits) => [...new Set([builtinBranch(0, edits), builtinBranch(1, edits), ...(edits.branchNames || []), ...Object.values(edits.branches || {})])].filter(Boolean);
// to 給空字串就是刪除
const changeBranch = (edits, from, to) => ({
    ...edits,
    renames: { ...edits.renames, ...Object.fromEntries(BRANCHES.map((n, i) => [n, i]).filter(([, i]) => builtinBranch(i, edits) === from).map(([n]) => [n, to])) },
    branchNames: (edits.branchNames || []).map(n => n === from ? to : n).filter(Boolean),
    branches: Object.fromEntries(Object.entries(edits.branches || {}).map(([k, v]) => [k, v === from ? to : v]).filter(([, v]) => v))
});
const byBranch = (list, edits) => {
    const main = builtinBranch(0, edits);
    return list.map(c => [c, branchOf(c, edits)]).sort((a, b) => (a[1] !== main) - (b[1] !== main) || a[1].localeCompare(b[1], "zh-Hant"));
};
const findStandard = (standards, className, levels) => {
    const cls = classKey(className);
    const level = (cls.match(/\d{3}/) || [])[0] || levels?.[cls];
    const keys = Object.keys(standards);
    const key = keys.find(k => classKey(k) === cls) || keys.find(k => classKey(k) === level);
    return key ? standards[key] : {};
};

const defaultTemplates = {
    "預設英文學習狀況回報": "家長您好，和您分享孩子近期的英文學習狀況。\n\n{姓名}本次小考成績為 {小考分數} 分，目前小說讀本累積 {小說分數} 分。\n\n目前需要加強的是\n\n🔺 {加強項目}。\n\n請協助提醒孩子於下週上課前完成小說閱讀與複習，謝謝您！",
    "給 GPT 的資料": "中文名：{名字}\n英文名：{英文名}\n小考分數：{小考分數}\n小說成績：{小說分數}\n單字錯：{單字錯}\n句子錯：{句子錯}\n老師備註：{老師留言}",
    "群發訊息": "家長您好，提醒您{姓名}本週須參加{班級}大會考唷！逾時十分鐘則不予入場考試!!",
    "短版提醒通知": "家長您好，提醒您孩子本週英文小考成績為 {小考分數} 分，小說分數為 {小說分數} 分，尚未達到班級標準，再請協助提醒孩子完成進度與複習唷！",
    "小說閱讀提醒（留校）": "家長您好～😊\n\n老師近期有觀察到{姓名}的小說閱讀量較不足，希望能協助{姓名}建立更穩定的英文閱讀習慣。\n\n想請問家長，今天下課後方便讓{姓名}留在教室閱讀至晚上 10:00 嗎？我們這邊也會與{姓名}溝通，提醒{姓名}平時要安排固定的閱讀時間，並養成主動還書的習慣。\n\n希望透過老師與家長一起督促，讓{姓名}慢慢提升閱讀量，持續累積英文實力唷！❤️",
    "缺席關懷（先打電話）": "{姓名}家長您好 ❤️\n剛剛有撥電話過去但未接通。\n因目前還沒有看到{姓名}到班，想先跟您確認一下，{姓名}今天是否有臨時行程或請假的安排呢？\n因為我們很關心{姓名}的出席狀況，再麻煩家長有空時回覆我們喔~謝謝您！",
    "缺席關懷（家長回覆後）": "好的!了解了！❤️\n謝謝您告知我們，讓我們能掌握{姓名}的狀況。\n這邊再麻煩家長協助完成請假申請，我們收到後會依照班級規定協助提供請假補課連結給您。\n之後若有需要請假，都可以透過官方LINE下方表單填寫請假申請，讓我們能更完整地掌握{姓名}的出席及課程安排。\n如果操作上有任何問題，也都可以再跟我們說，我們會協助您處理喔！",
    "請假補課通知": "📚 親愛的家長您好：\n已收到今天的請假通知，提醒您記得安排後續補課 💛\n✅補完課程也請回覆告知我們孩子補課完成的日期,讓我們講師更確定孩子的狀況\n✅補課時請同步做好筆記，將不清楚的內容記下來，下次到班帶著教材與問題詢問老師。若補課安排上有任何困難，也歡迎告訴我們，一起協調。\n\n以下是 {日期} {班級} 的【補課資料連結】，資料會於隔天下午 15:00 前陸續同步完成。\n🔗 補課連結：{補課連結}\n📌 補課完成步驟：\n\n① 考卷練習\n請先開啟考卷，完成 30 分鐘練習。\n\n② 觀看課程影片\n點開影片，完整觀看本次課程內容。\n\n③ 抄寫並完成作業\n請準備一張空白紙，抄寫作業並完成，於下次上課時繳交。\n\n④ 抄寫單字\n請將本次課程單字抄寫在字卡上，下次上課會進行考試，請孩子務必提前複習喔！📖✨\n\n再麻煩家長協助提醒孩子按時完成，謝謝家長的配合與支持❤️"
};

// 舊版預設模板含寫死的成績與缺交敘述；瀏覽器若存有「未修改過」的舊版，自動換成新版
const LEGACY_DEFAULT_TEMPLATE = "家長您好，和您分享孩子近期的英文學習狀況。\n\n{studentName}最近三次小考成績從 70 分、80 分進步到{test_score} 分，單字掌握比之前穩定；課堂上也開始能用完整句子回答問題。\n\n目前需要加強的是\n\n🔺 {加強項目}。\n🔺 閱讀提升一個level的小說。\n🔺 本班講師規定目標，目前累積到{BookScore}分！\n\n另外，本週有一項錄音尚未繳交。\n📍老師檢查方式會先確認完成狀況，再檢查發音與流暢度。\n\n我們已與講師確認，接下來會先帶孩子示範一次故事摘要，與朗讀。請孩子於下週上課前完成小說閱讀及補交錄音。";

// 給老師看的中文標籤；舊的英文代碼仍然可以使用
// 只取名、不帶姓；複姓整個去掉，非中文姓名原樣保留
const COMPOUND_SURNAMES = ['歐陽', '司馬', '諸葛', '上官', '司徒', '夏侯', '皇甫', '尉遲', '公孫', '張簡', '張廖', '范姜', '江謝', '翁林'];
const givenName = (full) => {
    const name = String(full || '').trim();
    if (!/^[\u3400-\u9fff○〇OＯ]{2,}$/.test(name) || !/[\u3400-\u9fff]/.test(name)) return name;
    return name.slice(name.length > 2 && COMPOUND_SURNAMES.includes(name.slice(0, 2)) ? 2 : 1);
};
const INSERT_TAGS = ["姓名", "名字", "英文名", "班級", "小考分數", "小說分數", "單字錯", "句子錯", "加強項目", "老師留言", "日期", "補課連結"];
// 請假通知的日期顯示成 12/25（五）
const todayInput = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const formatLeaveDate = (v) => { if (!v) return ""; const d = new Date(`${v}T00:00:00`); return `${d.getMonth() + 1}/${d.getDate()}（${"日一二三四五六"[d.getDay()]}）`; };
const toChineseTags = (text) => text
    .replace(/\{studentName\}/g, "{姓名}")
    .replace(/\{englishName\}/g, "{英文名}")
    .replace(/\{class\}/g, "{班級}")
    .replace(/\{test_score\}/g, "{小考分數}")
    .replace(/\{BookScore\}/g, "{小說分數}");

// 讀本欄名容錯：允許空格、底線、全形括號、BookCount，以及 01 / 1 月；回傳月份數字
const bookColumnMonth = (header) => {
    const key = String(header).normalize('NFKC').replace(/[\s_]/g, '').toLowerCase();
    const m = key.match(/^book(?:score|count)\((\d{1,2})月?\)$/);
    return m ? Number(m[1]) : null;
};
