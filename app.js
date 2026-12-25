const { useState, useEffect, useRef, useMemo } = React;

const APP_VERSION = "v3.1.7";

// --- SVG 圖示元件 ---
const SettingsIcon = ({size=24, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>);
const RotateCwIcon = ({size=24, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="23 4 23 10 17 10"></polyline><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path></svg>);
const UploadIcon = ({size=24, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>);
const SaveIcon = ({size=24, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>);
const HistoryIcon = ({size=24, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>);
const CopyIcon = ({size=24, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>);
const CheckCircleIcon = ({size=24, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>);
const TrashIcon = ({size=24, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>);
const PlusIcon = ({size=24, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>);
const XIcon = ({size=24, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>);
const LinkIcon = ({size=24, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>);
const DownloadIcon = ({size=24, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>);
const FolderPlusIcon = ({size=24, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path><line x1="12" y1="11" x2="12" y2="17"></line><line x1="9" y1="14" x2="15" y2="14"></line></svg>);
const BookOpenIcon = ({size=24, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>);
const ArchiveIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line></svg>);
const EditIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>);
const BulbIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"></path></svg>);
const CameraIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg>);
const AlertIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>);
const ChevronDownIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>);
const ChevronUpIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><polyline points="18 15 12 9 6 15"></polyline></svg>);
const ChevronRightIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>);
const CheckIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>);
const CircleIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><circle cx="12" cy="12" r="9"></circle></svg>);
const PhoneIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.100 9.900a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.700 2z"></path></svg>);
const ZapIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>);
const CompassIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9"></polygon></svg>);
const HelpIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>);
const ChartIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>);
const FileIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="8" y1="13" x2="16" y2="13"></line><line x1="8" y1="17" x2="16" y2="17"></line></svg>);
const SearchIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>);
const FolderIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>);
const CalendarIcon = ({size=16, className=""}) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>);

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

// 頁面內的兩段式確認（有些預覽環境會封鎖瀏覽器的 confirm 彈窗）
function ConfirmButton({ label, title, onConfirm, confirmLabel = "確定刪除" }) {
    const [asking, setAsking] = useState(false);
    if (!asking) {
        return <button type="button" title={title} onClick={() => setAsking(true)} className="text-xs text-rose-400 hover:text-rose-300 whitespace-nowrap">{label}</button>;
    }
    return (
        <span className="relative z-30 inline-flex items-center gap-2 text-xs whitespace-nowrap bg-slate-800 border border-slate-600 rounded p-1 shadow-lg">
            <button type="button" onClick={() => { setAsking(false); onConfirm(); }} className="bg-rose-500 text-white rounded px-2 py-0.5">{confirmLabel}</button>
            <button type="button" onClick={() => setAsking(false)} className="text-slate-400">取消</button>
        </span>
    );
}

// --- AI Speak 導入排程（甘特圖） ---
const SCHEDULE_KEY = 'app_schedule_v2';
// [班級, 分組, 第一週日期, 已完成週數]
const DEFAULT_SCHEDULE = [
    ["150 TH", "low", "2026-12-17", 1], ["200 TH", "low", "2026-12-17", 1], ["250 TH", "low", "2026-12-17", 2],
    ["250 F", "low", "2026-12-04", 3], ["100 SA", "low", "2026-12-19", 1], ["200 SA", "low", "2026-12-12", 2],
    ["200 SA1", "low", "2026-12-12", 2],
    ["300 TU", "high", "2026-12-15", 1], ["350 TU", "high", "2026-12-15", 1], ["300 F", "high", "2026-12-18", 1],
    ["450 SA", "high", "2026-12-12", 2], ["400 SA", "high", "2026-12-12", 2]
].map(([name, group, demo, n]) => ({ name, group, demo, done: Object.fromEntries([...Array(n).keys()].map(i => [i, true])) }));
const DEFAULT_PLAN = {
    title: "AI Speak 導入排程",
    groups: {
    low: {
        title: "300 段以下", end: "2027-01-10",
        steps: [
            ["示範·回條", "老師示範操作，發放家長試用回條"],
            ["收回條·試用1", "收回條、發放操作手冊，第一次試用"],
            ["試用2", "第二次試用"],
            ["試用3·傳單", "第三次試用，通知免費基本版及付費評測版，發 AI Speak 方案傳單"],
            ["試用4", "第四次試用"],
            ["正式轉移", "正式轉移至 AI Speak"]
        ]
    },
    high: {
        title: "300 段以上", end: "2026-12-31",
        steps: [
            ["手冊·試用1", "收回條、發放操作手冊，第一次試用"],
            ["第 2 週", "（排程表上未填內容）"],
            ["試用2", "第二次試用"],
            ["試用3·傳單", "第三次試用，通知免費基本版及付費評測版，發 AI Speak 方案傳單"],
            ["試用4", "第四次試用"],
            ["正式轉移", "正式轉移至 AI Speak"]
        ]
    }
    }
};
// 週次底色比照原本的 Excel 排程表
const WEEK_COLORS = [
    "bg-emerald-500/30 border-emerald-400 text-emerald-100", "bg-yellow-500/30 border-yellow-400 text-yellow-100",
    "bg-slate-700 border-slate-500 text-slate-200", "bg-sky-500/30 border-sky-400 text-sky-100",
    "bg-slate-700 border-slate-500 text-slate-200", "bg-orange-500/30 border-orange-400 text-orange-100"
];

const dayNo = (iso) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d) / 86400000; };
const shortDate = (n) => { const d = new Date(n * 86400000); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`; };

function ScheduleChart({ plan, rows, classOptions, onChange, onRename }) {
    const GROUPS = plan.groups;
    const maxSteps = Math.max(1, ...Object.values(GROUPS).map(g => g.steps.length));
    const [newName, setNewName] = useState("");
    const [picked, setPicked] = useState([]);
    const todayText = new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD，本地日期
    const [newDemo, setNewDemo] = useState(todayText); // 預設今天，少點一次
    const [newGroup, setNewGroup] = useState("low");
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
    const DAY = 15; // 每天的像素寬
    const starts = rows.map(r => dayNo(r.demo));
    let first = Math.min(dayNo("2026-12-01"), ...starts);
    first -= (first + 3) % 7; // 對齊到星期一
    const last = Math.max(...Object.values(GROUPS).map(g => dayNo(g.end) + 7), ...starts.map(n => n + maxSteps * 7));
    const width = (last - first) * DAY;
    const x = (n) => (n - first) * DAY;
    const weeks = [];
    for (let n = first; n < last; n += 7) weeks.push(n);

    const patch = (name, change) => onChange(list => list.map(r => r.name === name ? { ...r, ...change(r) } : r));
    const removeRow = (name) => onChange(list => list.filter(r => r.name !== name));
    const available = classOptions.filter(name => !rows.some(r => r.name === name));
    const togglePick = (name) => setPicked(list => list.includes(name) ? list.filter(n => n !== name) : [...list, name]);
    // 打勾的班級和手動輸入的班級一起加入
    const toAdd = [...new Set([...picked.filter(n => available.includes(n)), newName.trim()])]
        .filter(name => name && !rows.some(r => r.name === name));
    const addRow = (e) => {
        e.preventDefault();
        if (!toAdd.length || !newDemo) return;
        const group = GROUPS[newGroup] ? newGroup : Object.keys(GROUPS)[0];
        const added = toAdd.map(name => ({ name, group, demo: newDemo, done: {} }));
        onChange(list => [...list, ...added.filter(row => !list.some(r => r.name === row.name))]);
        setPicked([]);
        setNewName("");
    };
    const lines = (end) => (
        <React.Fragment>
            {today >= first && today < last && <div className="absolute top-0 bottom-0 w-0.5 bg-white/70 z-10 pointer-events-none" style={{ left: x(today) }} />}
            <div className="absolute top-0 bottom-0 w-0.5 bg-rose-500 z-10 pointer-events-none" style={{ left: x(dayNo(end) + 1) }} />
        </React.Fragment>
    );
    const late = Object.values(GROUPS).map(g => ({
        g, names: rows.filter(r => GROUPS[r.group] === g && dayNo(r.demo) + (g.steps.length - 1) * 7 > dayNo(g.end)).map(r => r.name)
    })).filter(l => l.names.length > 0);

    return (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex flex-col gap-3">
            {late.map(({ g, names }) => (
                <p key={g.title} className="text-sm text-rose-300"><AlertIcon size={14} className="inline mr-1 align-[-2px]" />{names.join("、")} 的第 {g.steps.length} 週晚於{g.title}試用期限 {shortDate(dayNo(g.end))}。</p>
            ))}
            <p className="text-xs text-slate-400"><BulbIcon size={13} className="inline mr-1 align-[-2px]" />滑鼠指到色塊上（hover），可以看該週的細項重點。</p>
            <div className="overflow-x-auto custom-scrollbar">
                <div style={{ width: width + 220 }}>
                    <div className="flex text-xs text-slate-400">
                        <div className="w-[220px] shrink-0">班級／示範日</div>
                        <div className="relative h-5" style={{ width }}>
                            {weeks.map(n => <span key={n} className="absolute border-l border-slate-600 pl-1" style={{ left: x(n) }}>{shortDate(n)}</span>)}
                        </div>
                    </div>
                    {Object.entries(GROUPS).map(([key, group]) => (
                        <React.Fragment key={key}>
                            <div className="border-t border-slate-600 pt-2 text-xs font-bold text-slate-400">{group.title}（試用至 {shortDate(dayNo(group.end))}）</div>
                            {rows.filter(r => r.group === key).map(row => (
                                <div key={row.name} id={rows.length && row.name === rows[0].name ? "tour-step-schedule-row" : undefined} className="flex items-center border-t border-slate-700 py-1">
                                    <div className="w-[220px] shrink-0 flex items-center gap-2 text-sm">
                                        <input key={row.name} defaultValue={row.name} title="點一下可改班級名稱"
                                            onBlur={(e) => { const next = e.target.value.trim(); if (next && next !== row.name && !rows.some(r => r.name === next)) onRename(row.name, next); else e.target.value = row.name; }}
                                            className="w-16 font-semibold bg-transparent border border-transparent hover:border-slate-600 focus:border-amber-500 rounded outline-none" />
                                        <input type="date" value={row.demo} onChange={(e) => { const demo = e.target.value; if (demo) patch(row.name, () => ({ demo })); }}
                                            className="bg-slate-900 border border-slate-600 rounded px-1 text-xs" />
                                        <ConfirmButton label={<XIcon size={13} />} title="刪除班級" onConfirm={() => removeRow(row.name)} />
                                    </div>
                                    <div className="relative h-8" style={{ width }}>
                                        {group.steps.map(([label, detail], i) => {
                                            const start = dayNo(row.demo) + i * 7;
                                            const done = !!row.done[i];
                                            const current = today >= start && today < start + 7;
                                            return (
                                                <button key={i} onClick={() => patch(row.name, r => ({ done: { ...r.done, [i]: !done } }))}
                                                    title={`第 ${i + 1} 週（${shortDate(start)}–${shortDate(start + 6)}）${detail}`}
                                                    className={`absolute top-1 h-6 rounded border text-[11px] whitespace-nowrap overflow-hidden ${WEEK_COLORS[i % WEEK_COLORS.length]} ${current ? "ring-2 ring-white/70" : ""} ${done ? "font-bold" : "opacity-60"}`}
                                                    style={{ left: x(start) + 1, width: 7 * DAY - 2 }}>
                                                    {done && <CheckIcon size={11} className="inline mr-0.5 align-[-1px]" />}{label}
                                                </button>
                                            );
                                        })}
                                        {lines(group.end)}
                                    </div>
                                </div>
                            ))}
                        </React.Fragment>
                    ))}
                </div>
            </div>
            <form id="tour-step-add-class" onSubmit={addRow} className="flex flex-col gap-2 text-sm border-t border-slate-700 pt-3">
                <span className="font-bold text-slate-300">新增班級</span>
                {available.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        {available.map(name => (
                            <label key={name} className="flex items-center gap-1.5 cursor-pointer">
                                <input type="checkbox" checked={picked.includes(name)} onChange={() => togglePick(name)} />
                                {name}
                            </label>
                        ))}
                        <button type="button" onClick={() => setPicked(picked.length === available.length ? [] : available)} className="text-sky-300">
                            {picked.length === available.length ? "全部取消" : "全選"}
                        </button>
                    </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                    <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="手動輸入班級" className="bg-slate-900 border border-slate-600 rounded px-2 py-1 w-32" />
                    {Object.keys(GROUPS).length > 1 && (
                        <select value={newGroup} onChange={(e) => setNewGroup(e.target.value)} className="bg-slate-900 border border-slate-600 rounded px-2 py-1">
                            {Object.entries(GROUPS).map(([key, g]) => <option key={key} value={key}>{g.title}</option>)}
                        </select>
                    )}
                    <label className="flex items-center gap-1.5">第一週日期
                        <input type="date" value={newDemo} onChange={(e) => setNewDemo(e.target.value)} className="bg-slate-900 border border-slate-600 rounded px-2 py-1" />
                    </label>
                    <button type="submit" disabled={!toAdd.length || !newDemo} className="bg-slate-700 hover:bg-slate-600 disabled:opacity-40 rounded px-3 py-1">
                        ＋ 加入排程{toAdd.length > 0 ? `（${toAdd.length} 班）` : ""}
                    </button>
                </div>
            </form>
            <p className="text-xs text-slate-400">打勾的是已完成，點色塊可切換；滑鼠停在色塊上看該週工作。白線是今天，紅線是該組的試用期限。</p>
        </div>
    );
}

// --- 自訂排程內容：名稱、各組期限、每週工作 ---
function PlanEditor({ plan, rows, onChange }) {
    const input = "bg-slate-900 border border-slate-600 rounded px-2 py-1";
    const setTitle = (title) => onChange(d => ({ ...d, plan: { ...d.plan, title } }));
    const setGroup = (key, fn) => onChange(d => ({ ...d, plan: { ...d.plan, groups: { ...d.plan.groups, [key]: fn(d.plan.groups[key]) } } }));
    const setStep = (key, i, j, value) => setGroup(key, g => ({ ...g, steps: g.steps.map((st, n) => n === i ? st.map((v, m) => m === j ? value : v) : st) }));
    const addGroup = () => {
        const key = `g${Date.now()}`;
        const steps = [1, 2, 3, 4, 5, 6].map(n => [`第 ${n} 週`, "請填寫工作內容"]);
        onChange(d => ({ ...d, plan: { ...d.plan, groups: { ...d.plan.groups, [key]: { title: "新分組", end: "2027-01-31", steps } } } }));
    };
    // 只刪除沒有班級的分組，避免班級跟著消失
    const removeGroup = (key) => onChange(d => {
        if (d.schedule.some(r => r.group === key) || Object.keys(d.plan.groups).length <= 1) return d;
        const { [key]: removed, ...groups } = d.plan.groups;
        return { ...d, plan: { ...d.plan, groups } };
    });
    const moveClass = (name, group) => onChange(d => d.plan.groups[group]
        ? { ...d, schedule: d.schedule.map(r => r.name === name ? { ...r, group } : r) }
        : d);
    // 刪掉某一週時，後面週次的打勾要跟著往前移
    const removeStep = (key, i) => onChange(d => ({
        ...d,
        plan: { ...d.plan, groups: { ...d.plan.groups, [key]: { ...d.plan.groups[key], steps: d.plan.groups[key].steps.filter((_, n) => n !== i) } } },
        schedule: d.schedule.map(r => r.group !== key ? r : {
            ...r,
            done: Object.fromEntries(Object.entries(r.done).filter(([n]) => Number(n) !== i).map(([n, v]) => [Number(n) > i ? Number(n) - 1 : Number(n), v]))
        })
    }));
    // 輸入框離開時才儲存
    const field = (value, save, extra = "", type = "text") => (
        <input key={value} type={type} defaultValue={value} className={`${input} ${extra}`}
            onBlur={(e) => { const next = e.target.value.trim(); if (next && next !== value) save(next); else e.target.value = value; }} />
    );

    return (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 flex flex-col gap-3 text-sm">
                    <label className="flex items-center gap-2">排程名稱 {field(plan.title, setTitle, "flex-1")}</label>
                    {Object.entries(plan.groups).map(([key, group]) => (
                        <div key={key} className="flex flex-col gap-2 border-t border-slate-700 pt-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <span>分組名稱</span> {field(group.title, v => setGroup(key, g => ({ ...g, title: v })), "w-36")}
                                <span>試用期限</span> {field(group.end, v => setGroup(key, g => ({ ...g, end: v })), "", "date")}
                                {Object.keys(plan.groups).length > 1 && (rows.some(r => r.group === key)
                                    ? <span className="text-xs text-slate-500">（組內還有班級，移走後才能刪除）</span>
                                    : <ConfirmButton label="刪除分組" onConfirm={() => removeGroup(key)} />)}
                            </div>
                            {group.steps.map(([label, detail], i) => (
                                <div key={i} className="flex flex-wrap items-center gap-2">
                                    <span className="w-14 text-slate-400">第 {i + 1} 週</span>
                                    {field(label, v => setStep(key, i, 0, v), "w-32")}
                                    {field(detail, v => setStep(key, i, 1, v), "flex-1 min-w-[12rem]")}
                                    {group.steps.length > 1 && <ConfirmButton label="刪除" onConfirm={() => removeStep(key, i)} />}
                                </div>
                            ))}
                            <button type="button" onClick={() => setGroup(key, g => ({ ...g, steps: [...g.steps, [`第 ${g.steps.length + 1} 週`, "請填寫工作內容"]] }))}
                                className="self-start text-sky-300">＋ 加一週</button>
                        </div>
                    ))}
                    <button type="button" onClick={addGroup} className="self-start bg-slate-700 hover:bg-slate-600 rounded px-3 py-1">＋ 新增分組</button>
                    <div className="border-t border-slate-700 pt-3 flex flex-col gap-2">
                        <span className="font-bold">班級分組</span>
                        <div className="flex flex-wrap gap-3">
                            {rows.map(row => (
                                <label key={row.name} className="flex items-center gap-1">
                                    {row.name}
                                    <select value={row.group} onChange={(e) => moveClass(row.name, e.target.value)} className={input}>
                                        {Object.entries(plan.groups).map(([key, g]) => <option key={key} value={key}>{g.title}</option>)}
                                    </select>
                                </label>
                            ))}
                        </div>
                    </div>
        </div>
    );
}

// --- 歷史紀錄：保留修改前的版本（存在這台電腦） ---
const HISTORY_KEY = 'app_progress_history';
const HISTORY_LIMIT = 30;

function addHistory(data, note) {
    const list = readJson(HISTORY_KEY, []);
    const now = Date.now();
    if (!note && list[0] && JSON.stringify(list[0].data) === JSON.stringify(data)) return; // 內容沒變不重複記
    // 一分鐘內的連續自動紀錄只留第一筆，避免洗版
    if (!note && list[0] && !list[0].note && now - list[0].time < 60000) return;
    const next = [{ time: now, note: note || "", data }, ...list].slice(0, HISTORY_LIMIT);
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(next)); } catch (e) { console.warn("歷史紀錄儲存失敗", e); }
}

// pick 取出紀錄裡屬於自己的那一部分，還原也只改那一部分
function HistoryPanel({ data, pick, onRestore }) {
    const [note, setNote] = useState("");
    const [, setTick] = useState(0);
    const current = JSON.stringify(pick(data));
    let last = current;
    // 和下一筆（較新的）內容相同的自動紀錄不重複列出
    const list = readJson(HISTORY_KEY, []).filter(entry => {
        const view = pick(entry.data);
        if (!view) return false;
        const text = JSON.stringify(view);
        const show = !!entry.note || text !== last;
        last = text;
        return show;
    });
    const save = (e) => {
        e.preventDefault();
        addHistory(data, note.trim() || "手動儲存");
        setNote("");
        setTick(t => t + 1);
    };
    const restore = (entry) => {
        addHistory(data, "還原前的版本");
        onRestore(pick(entry.data));
        setTick(t => t + 1);
    };

    return (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 flex flex-col gap-2 text-sm">
            <form onSubmit={save} className="flex flex-wrap gap-2">
                <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="備註，例如：12 月底進度" className="flex-1 min-w-[12rem] bg-slate-900 border border-slate-600 rounded px-2 py-1" />
                <button type="submit" className="bg-amber-500 text-slate-900 font-bold rounded px-3 py-1">儲存目前版本</button>
            </form>
            {list.length === 0 && <p className="text-slate-500">還沒有紀錄。修改後會自動保留修改前的版本。</p>}
            {list.map(entry => (
                <div key={entry.time} className="flex flex-wrap items-center gap-3 border-t border-slate-700 pt-2">
                    <span className="text-slate-300">{new Date(entry.time).toLocaleString("zh-TW")}</span>
                    <span className="text-slate-400">{entry.note || "自動紀錄（修改前）"}</span>
                    <span className="ml-auto"><ConfirmButton label="還原" confirmLabel="確定還原" onConfirm={() => restore(entry)} /></span>
                </div>
            ))}
            <p className="text-xs text-slate-400">全部最多保留 {HISTORY_LIMIT} 筆，只存在這台電腦。開啟同步時，還原會覆蓋大家看到的內容。</p>
        </div>
    );
}

// --- 班級進度的儲存與跨電腦同步（Google Apps Script，程式在 gas/Code.gs） ---
const MATERIALS_KEY = 'app_materials';
const PLAN_KEY = 'app_schedule_plan';
const EXTRA_KEY = 'app_extra_activities'; // 第二個以後的活動：[{ id, plan, schedule }]
const COLLAPSED_KEY = 'app_schedule_collapsed'; // 收合中的活動，只存在這台電腦
const SYNC_KEY = 'app_sync_config'; // { url, password }，只存在各台電腦的瀏覽器
const SYNC_INTERVAL = 30000;

const readJson = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
};
const loadLocalProgress = () => ({
    schedule: readJson(SCHEDULE_KEY, DEFAULT_SCHEDULE),
    materials: readJson(MATERIALS_KEY, []),
    plan: readJson(PLAN_KEY, DEFAULT_PLAN),
    extra: readJson(EXTRA_KEY, [])
});
const saveLocalProgress = (data) => {
    localStorage.setItem(SCHEDULE_KEY, JSON.stringify(data.schedule));
    localStorage.setItem(MATERIALS_KEY, JSON.stringify(data.materials));
    localStorage.setItem(PLAN_KEY, JSON.stringify(data.plan || DEFAULT_PLAN));
    localStorage.setItem(EXTRA_KEY, JSON.stringify(data.extra || []));
};

async function callSync(config, body) {
    // 不設定 Content-Type：以純文字送出，Apps Script 才不會被 CORS 預檢擋下
    const res = await fetch(config.url, { method: "POST", body: JSON.stringify({ ...body, password: config.password }) });
    const json = await res.json();
    if (!json.ok && !json.conflict) throw new Error(json.error || "同步失敗");
    return json;
}

function useSharedProgress() {
    const [data, setData] = useState(loadLocalProgress);
    const [config, setConfig] = useState(() => readJson(SYNC_KEY, null));
    const [status, setStatus] = useState("");
    // base = 雲端最後一次確認的資料；queue = 尚未寫回雲端的修改
    const sync = useRef({ config: null, base: null, version: null, queue: [], busy: false, run: 0 });

    const show = () => {
        const s = sync.current;
        const view = s.queue.reduce((d, fn) => fn(d), s.base);
        setData(view);
        saveLocalProgress(view);
    };

    const flush = async (pull) => {
        const s = sync.current;
        if (!s.config || s.busy) return;
        s.busy = true;
        const run = s.run;
        const stale = () => run !== sync.current.run;
        try {
            if (pull || s.version === null) {
                const res = await callSync(s.config, { action: "load" });
                if (stale()) return;
                s.version = res.version;
                if (res.data) s.base = res.data;
                show();
            }
            // 版本 0 代表雲端還是空的：由這台電腦上傳
            while (s.queue.length > 0 || s.version === 0) {
                const count = s.queue.length;
                const next = s.queue.slice(0, count).reduce((d, fn) => fn(d), s.base);
                setStatus("儲存中…");
                const res = await callSync(s.config, { action: "save", baseVersion: s.version, data: next });
                if (stale()) return;
                s.version = res.version;
                if (res.conflict) {
                    if (res.data) s.base = res.data;
                } else {
                    s.base = next;
                    s.queue.splice(0, count);
                }
                show();
            }
            const t = new Date();
            setStatus(`已同步 ${t.getHours()}:${String(t.getMinutes()).padStart(2, "0")}`);
        } catch (e) {
            if (!stale()) setStatus(`同步失敗：${e.message}${s.queue.length ? "（有修改尚未上傳，請先不要關閉網頁）" : ""}`);
        } finally {
            if (!stale()) s.busy = false;
        }
    };

    useEffect(() => {
        const s = sync.current;
        sync.current = { config, base: loadLocalProgress(), version: null, queue: [], busy: false, run: s.run + 1 };
        if (!config) { setStatus(""); return; }
        setStatus("連線中…");
        flush(true);
        const refresh = () => flush(true);
        const warn = (e) => { if (sync.current.queue.length) { e.preventDefault(); e.returnValue = ""; } };
        const timer = setInterval(refresh, SYNC_INTERVAL);
        window.addEventListener("focus", refresh);
        window.addEventListener("beforeunload", warn);
        return () => {
            clearInterval(timer);
            window.removeEventListener("focus", refresh);
            window.removeEventListener("beforeunload", warn);
        };
    }, [config]);

    const change = (fn) => {
        const s = sync.current;
        addHistory(s.config ? s.queue.reduce((d, f) => f(d), s.base) : loadLocalProgress());
        if (!s.config) {
            const next = fn(loadLocalProgress());
            saveLocalProgress(next);
            setData(next);
            return;
        }
        s.queue.push(fn);
        show();
        flush(false);
    };

    const connect = (next) => {
        if (next) localStorage.setItem(SYNC_KEY, JSON.stringify(next));
        else localStorage.removeItem(SYNC_KEY);
        setConfig(next);
    };

    return { data, change, config, connect, status, refresh: () => flush(true) };
}

function SyncPanel({ config, status, onConnect, onRefresh }) {
    const [open, setOpen] = useState(false);
    const [url, setUrl] = useState(config ? config.url : "");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const submit = (e) => {
        e.preventDefault();
        if (!url.trim().startsWith("https://script.google.com/") || !url.trim().endsWith("/exec")) {
            setError("網址要以 https://script.google.com/ 開頭、/exec 結尾");
            return;
        }
        if (!password) { setError("請輸入同步密碼"); return; }
        setError("");
        onConnect({ url: url.trim(), password });
        setPassword("");
        setOpen(false);
    };
    const input = "bg-slate-900 border border-slate-600 rounded px-2 py-1";

    return (
        <div id="tour-step-sync" className="bg-slate-800 border border-slate-700 rounded-xl p-3 flex flex-col gap-2 text-sm">
            <div className="flex flex-wrap items-center gap-3">
                <span className="text-slate-300">{status.startsWith("同步失敗") && <AlertIcon size={14} className="inline mr-1 align-[-2px] text-amber-400" />}{config ? status : "尚未開啟同步，紀錄只存在這台電腦"}</span>
                {config && <button type="button" onClick={onRefresh} className="text-sky-300">立即更新</button>}
                <button type="button" onClick={() => setOpen(!open)} className="ml-auto bg-slate-700 hover:bg-slate-600 rounded px-3 py-1">同步設定</button>
            </div>
            {open && (
                <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
                    <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Apps Script 網頁應用程式網址" className={`${input} flex-1 min-w-[16rem]`} />
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="同步密碼" className={input} />
                    <button type="submit" className="bg-amber-500 text-slate-900 font-bold rounded px-3 py-1">連線</button>
                    {config && <button type="button" onClick={() => { onConnect(null); setOpen(false); }} className="text-rose-400">停止同步</button>}
                    {error && <p className="w-full text-rose-300">{error}</p>}
                    <p className="w-full text-xs text-slate-400">雲端已有資料時，連線後這台電腦會改用雲端資料。設定步驟見 gas/README.md。</p>
                </form>
            )}
        </div>
    );
}

// 新活動的起始內容：一個分組、六週，班級自己加
const newActivity = (title) => {
    const end = new Date(Date.now() + 42 * 86400000).toLocaleDateString("sv-SE");
    const steps = [1, 2, 3, 4, 5, 6].map(n => [`第 ${n} 週`, "請填寫工作內容"]);
    return { id: `a${Date.now()}`, plan: { title, groups: { all: { title: "全部班級", end, steps } } }, schedule: [] };
};

// --- 一個排程一區，可以收合 ---
const TOOL_BUTTON = "flex items-center gap-1.5 rounded px-3 py-1 text-sm";

function NewScheduleForm({ onAdd }) {
    const [name, setName] = useState("");
    const submit = (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        onAdd(name.trim());
        setName("");
    };
    return (
        <form onSubmit={submit} className="flex flex-wrap items-center gap-2 text-sm">
            <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="新排程名稱，例如：寒假閱讀營"
                className="flex-1 min-w-[12rem] max-w-xs bg-slate-900 border border-slate-600 rounded px-2 py-1" />
            <button type="submit" className="bg-amber-500 text-slate-900 font-bold rounded px-3 py-1">建立排程</button>
        </form>
    );
}

function ScheduleSection({ plan, rows, classOptions, open, onToggle, onChange, onRename, onArchive }) {
    const [editing, setEditing] = useState(false);
    return (
        <section className="flex flex-col gap-3 border border-slate-700 rounded-xl p-2">
            <div className="flex items-center gap-2">
                <button type="button" onClick={onToggle} aria-expanded={open} className="flex flex-1 items-center gap-1.5 text-left font-bold text-amber-400 px-2 py-1">
                    {open ? <ChevronDownIcon size={16} /> : <ChevronRightIcon size={16} />}
                    {plan.title}
                    <span className="ml-1 text-xs font-normal text-slate-400">{rows.length} 個班</span>
                </button>
                {open && (
                    <React.Fragment>
                        <button type="button" id="tour-step-plan" title="自訂排程內容" aria-label="自訂排程內容" aria-expanded={editing} onClick={() => setEditing(!editing)}
                            className={`rounded p-2 ${editing ? "bg-amber-500 text-slate-900" : "bg-slate-700 hover:bg-slate-600"}`}>
                            <EditIcon size={16} />
                        </button>
                        <span id="tour-step-archive">
                            <ConfirmButton label={<span title="封存排程" aria-label="封存排程" className="inline-flex p-1"><ArchiveIcon size={16} /></span>} confirmLabel="確定封存" onConfirm={onArchive} />
                        </span>
                    </React.Fragment>
                )}
            </div>
            {open && (
                <React.Fragment>
                    {editing && <PlanEditor plan={plan} rows={rows} onChange={onChange} />}
                    <ScheduleChart plan={plan} rows={rows} classOptions={classOptions} onChange={(fn) => onChange(d => ({ ...d, schedule: fn(d.schedule) }))} onRename={onRename} />
                </React.Fragment>
            )}
        </section>
    );
}

// 封存的排程：資料原封不動，可查看、取消封存
function ArchivedList({ items, onUnarchive, onDelete }) {
    const [viewing, setViewing] = useState(null);
    return (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 flex flex-col gap-2 text-sm">
            {items.length === 0 && <p className="text-slate-500">還沒有封存的排程。</p>}
            {items.map(({ id, plan, schedule }) => (
                <div key={id} className="border-t border-slate-700 pt-2 flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="font-bold text-slate-200">{plan.title}</span>
                        <span className="text-xs text-slate-400">{schedule.length} 個班</span>
                        <button type="button" onClick={() => setViewing(viewing === id ? null : id)} className="ml-auto text-sky-300">{viewing === id ? "收起" : "查看紀錄"}</button>
                        <button type="button" onClick={() => onUnarchive(id)} className="text-amber-300">取消封存</button>
                        {id !== "main" && <ConfirmButton label="永久刪除" confirmLabel="刪掉就救不回來" onConfirm={() => onDelete(id)} />}
                    </div>
                    {viewing === id && schedule.map(row => {
                        const steps = plan.groups[row.group] ? plan.groups[row.group].steps : [];
                        return (
                            <p key={row.name} className="text-slate-400">
                                {row.name}：第一週 {shortDate(dayNo(row.demo))}，完成 {steps.filter((_, i) => row.done[i]).length} / {steps.length} 週
                            </p>
                        );
                    })}
                </div>
            ))}
        </div>
    );
}

function ProgressTab({ touring }) {
    const { data, change, config, connect, status, refresh } = useSharedProgress();
    const changeMaterials = (fn) => change(d => ({ ...d, materials: fn(d.materials) }));
    const [collapsed, setCollapsed] = useState(() => readJson(COLLAPSED_KEY, []));
    const [showMaterialHistory, setShowMaterialHistory] = useState(false);
    const [panel, setPanel] = useState(null); // 活動排程標題列："new" | "history" | "archive"
    const [historyId, setHistoryId] = useState(null);
    const toggle = (id) => {
        const next = collapsed.includes(id) ? collapsed.filter(c => c !== id) : [...collapsed, id];
        localStorage.setItem(COLLAPSED_KEY, JSON.stringify(next));
        setCollapsed(next);
    };
    // 第一個排程沿用原本的資料位置（id 固定為 main），其他放在 extra
    const all = [{ id: "main", plan: data.plan || DEFAULT_PLAN, schedule: data.schedule }, ...(data.extra || [])];
    const active = all.filter(a => !a.plan.archived);
    const archived = all.filter(a => a.plan.archived);
    const changeOne = (id) => (fn) => change(d => id === "main"
        ? fn({ ...d, plan: d.plan || DEFAULT_PLAN })
        : { ...d, extra: (d.extra || []).map(a => a.id === id ? fn(a) : a) });
    const setArchived = (id, value) => {
        addHistory(data, value ? "封存前" : "取消封存前");
        changeOne(id)(a => ({ ...a, plan: { ...a.plan, archived: value } }));
    };
    const addSchedule = (title) => {
        const item = newActivity(title);
        change(d => (d.extra || []).some(a => a.id === item.id) ? d : { ...d, extra: [...(d.extra || []), item] });
    };
    const removeSchedule = (id) => {
        addHistory(data, "刪除排程前");
        change(d => ({ ...d, extra: (d.extra || []).filter(a => a.id !== id) }));
    };
    // 改班級名稱時，資料發放的紀錄一起搬過去；別的排程還在用舊名稱時改成複製
    const renameClass = (id) => (from, to) => change(d => {
        const rename = (rows) => rows.some(r => r.name === to) ? rows : rows.map(r => r.name === from ? { ...r, name: to } : r);
        const next = id !== "main"
            ? { ...d, extra: (d.extra || []).map(a => a.id === id ? { ...a, schedule: rename(a.schedule) } : a) }
            : { ...d, schedule: rename(d.schedule) };
        const stillUsed = [next.schedule, ...(next.extra || []).map(a => a.schedule)].some(rows => rows.some(r => r.name === from));
        return {
            ...next,
            materials: d.materials.map(i => {
                if (!(from in i.status) || to in i.status) return i;
                const { [from]: value, ...rest } = i.status;
                return { ...i, status: { ...(stillUsed ? i.status : rest), [to]: value } };
            })
        };
    });
    // 某個排程在一筆紀錄裡的內容
    const pickSchedule = (id) => (d) => {
        if (id === "main") return { plan: d.plan || DEFAULT_PLAN, schedule: d.schedule };
        const found = (d.extra || []).find(a => a.id === id);
        return found ? { plan: found.plan, schedule: found.schedule } : null;
    };
    const restoreSchedule = (id) => (view) => changeOne(id)(a => ({ ...a, plan: { ...view.plan, archived: false }, schedule: view.schedule }));
    const historyTarget = active.find(a => a.id === historyId) || active[0];
    const headerButton = (key, id, icon, label) => (
        <button type="button" id={id} title={label} aria-label={label} aria-expanded={panel === key} onClick={() => setPanel(panel === key ? null : key)}
            className={`rounded p-2 ${panel === key ? "bg-amber-500 text-slate-900" : "bg-slate-700 hover:bg-slate-600"}`}>
            {icon}
        </button>
    );
    const classes = [...new Set(active.flatMap(a => a.schedule.map(r => r.name)))];
    // 打勾清單：預設班級，加上任何排程裡出現過的班級
    const classOptions = [...new Set([...DEFAULT_SCHEDULE.map(r => r.name), ...all.flatMap(a => a.schedule.map(r => r.name))])];
    return (
        <div className="flex flex-col gap-4 w-full">
            <SyncPanel config={config} status={status} onConnect={connect} onRefresh={refresh} />
            <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-bold text-slate-200 mr-1">活動排程</h2>
                {headerButton("new", "tour-step-new-schedule", <PlusIcon size={16} />, "新增排程")}
                {headerButton("history", "tour-step-progress-history", <HistoryIcon size={16} />, "排程紀錄")}
                {headerButton("archive", "tour-step-archive-list", <ArchiveIcon size={16} />, "已封存的排程")}
            </div>
            {(panel === "new" || active.length === 0) && <NewScheduleForm onAdd={(name) => { addSchedule(name); setPanel(null); }} />}
            {panel === "history" && historyTarget && (
                <div className="flex flex-col gap-2">
                    {active.length > 1 && (
                        <div className="flex flex-wrap gap-2 text-sm">
                            {active.map(a => (
                                <button key={a.id} type="button" aria-pressed={a.id === historyTarget.id} onClick={() => setHistoryId(a.id)}
                                    className={`${TOOL_BUTTON} ${a.id === historyTarget.id ? "bg-amber-500 text-slate-900 font-bold" : "bg-slate-700 hover:bg-slate-600"}`}>
                                    {a.plan.title}
                                </button>
                            ))}
                        </div>
                    )}
                    <HistoryPanel key={historyTarget.id} data={data} pick={pickSchedule(historyTarget.id)} onRestore={restoreSchedule(historyTarget.id)} />
                </div>
            )}
            {panel === "archive" && <ArchivedList items={archived} onUnarchive={(id) => setArchived(id, false)} onDelete={removeSchedule} />}
            {active.map(a => (
                <ScheduleSection key={a.id} plan={a.plan} rows={a.schedule} classOptions={classOptions} open={!collapsed.includes(a.id) || (touring && a === active[0])} onToggle={() => toggle(a.id)}
                    onChange={changeOne(a.id)} onRename={renameClass(a.id)} onArchive={() => setArchived(a.id, true)} />
            ))}
            <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-bold text-slate-200">資料發放與回收</h2>
                <button type="button" aria-expanded={showMaterialHistory} onClick={() => setShowMaterialHistory(!showMaterialHistory)} className={`bg-slate-700 hover:bg-slate-600 ${TOOL_BUTTON}`}>
                    <HistoryIcon size={14} />發放紀錄
                </button>
            </div>
            {showMaterialHistory && <HistoryPanel data={data} pick={(d) => d.materials} onRestore={(old) => changeMaterials(() => old)} />}
            <MaterialsTab classes={classes} items={data.materials} onChange={changeMaterials} />
        </div>
    );
}

// --- 資料發放進度分頁：依班級記錄回條、傳單、說明書等發放狀態 ---
function MaterialsTab({ classes, items, onChange }) {
    const [name, setName] = useState("");
    const [needReturn, setNeedReturn] = useState(false);

    const addItem = (e) => {
        e.preventDefault();
        if (!name.trim()) return;
        const item = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name: name.trim(), needReturn, status: {} };
        onChange(list => list.some(i => i.id === item.id) ? list : [...list, item]);
        setName("");
        setNeedReturn(false);
    };
    // 點一下換下一個狀態：未發 → 已發 →（回條類）已收齊 → 未發
    const cycle = (item, cls) => {
        const steps = item.needReturn ? 3 : 2;
        const next = ((item.status[cls] || 0) + 1) % steps;
        onChange(list => list.map(i => i.id === item.id ? { ...i, status: { ...i.status, [cls]: next } } : i));
    };
    const removeItem = (item) => onChange(list => list.filter(i => i.id !== item.id));

    const labels = ["未發", "已發", "已收齊"];
    const styles = [
        "bg-slate-900 text-slate-400 border-slate-600",
        "bg-amber-500/20 text-amber-300 border-amber-500/40",
        "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
    ];
    const isDone = (item, cls) => (item.status[cls] || 0) === (item.needReturn ? 2 : 1);

    return (
        <div className="flex flex-col gap-4 w-full">
            <form id="tour-step-add-material" onSubmit={addItem} className="flex flex-wrap items-center gap-3 bg-slate-800 border border-slate-700 rounded-xl p-4">
                <input
                    className="flex-1 min-w-[12rem] bg-slate-900 border border-slate-600 rounded-lg p-2 outline-none focus:border-amber-500"
                    placeholder="資料名稱，例如：校外教學回條"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <label className="flex items-center gap-2 text-sm text-slate-300">
                    <input type="checkbox" checked={needReturn} onChange={(e) => setNeedReturn(e.target.checked)} />
                    需要收回（回條）
                </label>
                <button type="submit" className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-lg px-4 py-2 text-sm">＋ 新增資料</button>
            </form>

            <div id="tour-step-materials">
            {items.length === 0 ? (
                <p className="text-slate-500 text-center py-10">還沒有資料。輸入名稱後按「新增資料」。</p>
            ) : (
                <div className="overflow-x-auto custom-scrollbar bg-slate-800 border border-slate-700 rounded-xl">
                    <table className="w-full text-sm text-center">
                        <thead>
                            <tr className="border-b border-slate-700 text-slate-400">
                                <th className="p-3 text-left">資料</th>
                                {classes.map(cls => (
                                    <th key={cls} className="p-3">
                                        {cls}
                                        <div className="text-xs font-normal">完成 {items.filter(i => isDone(i, cls)).length} / {items.length}</div>
                                    </th>
                                ))}
                                <th className="p-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map(item => (
                                <tr key={item.id} className="border-b border-slate-700/60">
                                    <td className="p-3 text-left">
                                        {item.name}
                                        {item.needReturn && <span className="ml-2 text-xs text-slate-400">（需收回）</span>}
                                    </td>
                                    {classes.map(cls => (
                                        <td key={cls} className="p-2">
                                            <button onClick={() => cycle(item, cls)} className={`border rounded-full px-3 py-1 text-xs font-semibold ${styles[item.status[cls] || 0]}`}>
                                                {item.status[cls] === 2 && <CheckIcon size={11} className="inline mr-0.5 align-[-1px]" />}{labels[item.status[cls] || 0]}
                                            </button>
                                        </td>
                                    ))}
                                    <td className="p-2">
                                        <ConfirmButton label="刪除" onConfirm={() => removeItem(item)} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            </div>
            <p className="text-xs text-slate-400">點狀態按鈕可切換。</p>
        </div>
    );
}

// --- 名單對照：實際學生名單 vs 資料庫名單（只在瀏覽器裡比對，不儲存、不上傳） ---
const ROSTER_FIELDS = {
    id: ['studentmec', '學號', '学号', 'id'],
    name: ['studentname', 'name', '姓名', '學生姓名', '中文姓名', '中文名字'],
    en: ['englishname', 'enname', '英文名', '英文名字', '英文姓名'],
    cls: ['class', '班級', '班级']
};
const headerKey = (h) => String(h ?? '').normalize('NFKC').replace(/[\s_]/g, '').toLowerCase();
const cellText = (v) => String(v ?? '').normalize('NFKC').trim();
const sameText = (a, b) => a.replace(/\s/g, '').toLowerCase() === b.replace(/\s/g, '').toLowerCase();

// 姓名比對：實際名單常把中間字遮成 O／○，遮住的字視為相符
const isMask = (c) => 'Oo○〇◯*'.includes(c);
const sameName = (a, b) => {
    const x = [...a.replace(/\s/g, '')], y = [...b.replace(/\s/g, '')];
    if (!/[\u3400-\u9fff]/.test(a)) return sameText(a, b);
    return x.length === y.length && x.every((c, i) => c === y[i] || isMask(c) || isMask(y[i]));
};
const hasMask = (name) => /[\u3400-\u9fff]/.test(name) && [...name].some(isMask);

// 中文姓名去識別化：只留頭尾字，兩個字只留姓
const maskName = (name) => {
    const c = [...name];
    if (c.length < 2 || !/[\u3400-\u9fff]/.test(name)) return name;
    return c.length === 2 ? `${c[0]}O` : `${c[0]}${'O'.repeat(c.length - 2)}${c[c.length - 1]}`;
};

// 沒有標題列時，依內容猜哪一欄是學號、姓名、英文名
function guessColumns(rows) {
    const tests = { id: /^\d{4,5}$/, name: /^(?=.*[\u3400-\u9fff])[\u3400-\u9fffOo○〇◯*]{2,5}$/, en: /^[A-Za-z][A-Za-z .'-]*$/ };
    const width = Math.max(0, ...rows.map(r => r.length));
    const col = {};
    Object.entries(tests).forEach(([field, re]) => {
        for (let i = 0; i < width; i++) {
            const cells = rows.map(r => cellText(r[i])).filter(Boolean);
            if (cells.length && cells.filter(c => re.test(c)).length >= cells.length * 0.8) { col[field] = i; break; }
        }
    });
    return col.name !== undefined && col.en !== undefined ? col : null;
}

// 在前 10 列裡找標題列：要有學號＋姓名（或英文名），或姓名＋英文名
function parseRoster(sheet) {
    const rows = window.XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
    const build = (h, col, scoreCols, months) => ({
        col, months,
        list: rows.slice(h + 1).map((r, i) => {
            const get = (f) => col[f] === undefined ? '' : cellText(r[col[f]]);
            let id = get('id');
            if (/^\d{1,4}$/.test(id)) id = id.padStart(5, '0');
            const scores = Object.fromEntries(months.map(m => [m, cellText(r[scoreCols[m]])]));
            return { row: h + i + 2, id, name: get('name'), en: get('en'), cls: get('cls'), scores };
        }).filter(r => r.id || r.name || r.en)
    });
    for (let h = 0; h < Math.min(rows.length, 10); h++) {
        const heads = rows[h].map(headerKey);
        const col = {};
        Object.entries(ROSTER_FIELDS).forEach(([field, names]) => {
            const found = names.map(n => heads.indexOf(n)).find(i => i >= 0);
            if (found !== undefined) col[field] = found;
        });
        const hasName = col.name !== undefined, hasEn = col.en !== undefined;
        if (!((col.id !== undefined && (hasName || hasEn)) || (hasName && hasEn))) continue;
        // 小說分數欄：BookScore(11) 這類；同一個月同時有 count 和 score 時用 score
        const scoreCols = {};
        rows[h].forEach((title, i) => {
            const m = bookColumnMonth(title);
            if (m !== null && (scoreCols[m] === undefined || /score/i.test(String(title).normalize('NFKC')))) scoreCols[m] = i;
        });
        return build(h, col, scoreCols, Object.keys(scoreCols).map(Number).sort((a, b) => a - b));
    }
    const guessed = guessColumns(rows);
    if (guessed) return build(-1, guessed, {}, []);
    return { error: "看不懂這個工作表。需要有學號加姓名（或英文名），或是姓名加英文名兩欄。" };
}

const sameScore = (a, b) => a === b || (a !== '' && b !== '' && Number(a) === Number(b));
const scoreNote = (a, d, months) => months.filter(m => !sameScore(a.scores[m], d.scores[m]))
    .map(m => `${m}月小說分數不同（實際 ${a.scores[m] || '未填'}／資料庫 ${d.scores[m] || '未填'}）`);

function compareRosters(actual, db) {
    // 兩份都有的月份才比分數
    const months = actual.months.filter(m => db.months.includes(m));
    const out = [];
    const group = (list) => list.reduce((m, r) => (r.id ? m.set(r.id, [...(m.get(r.id) || []), r]) : m), new Map());
    const A = group(actual.list), D = group(db.list);
    const onlyA = [], onlyD = [];
    [["實際名單", actual.list, A], ["資料庫", db.list, D]].forEach(([label, list, map]) => {
        const source = label === "實際名單" ? actual : db;
        if (source.col.id !== undefined) list.filter(r => !r.id).forEach(r => out.push({ type: "缺學號", note: `${label}第 ${r.row} 列`, a: label === "實際名單" ? r : null, d: label === "資料庫" ? r : null }));
        map.forEach((rs) => { if (rs.length > 1) out.push({ type: "學號重複", note: `${label}第 ${rs.map(r => r.row).join('、')} 列`, a: label === "實際名單" ? rs[0] : null, d: label === "資料庫" ? rs[0] : null }); });
    });
    const pair = (a, d) => {
        // 兩邊都有該欄位才比較
        const diff = [["name", "姓名"], ["en", "英文名"]]
            .filter(([f]) => actual.col[f] !== undefined && db.col[f] !== undefined && !(f === "name" ? sameName : sameText)(a[f], d[f]))
            .map(([, label]) => label);
        const scores = scoreNote(a, d, months);
        out.push({
            type: diff.length ? "資料不同" : scores.length ? "分數不同" : "一致",
            note: [diff.length ? `${diff.join('、')}不同` : "", ...scores].filter(Boolean).join('；'), a, d
        });
    };
    const byName = actual.col.id === undefined || db.col.id === undefined;
    if (byName) {
        // 其中一份沒有學號：先配姓名＋英文名，再配只有一個人符合的姓名
        const restA = actual.list.slice(), restD = db.list.slice();
        const take = (match, onlyUnique) => [...restA].forEach(a => {
            const found = restD.filter(d => match(a, d));
            if (!found.length || (onlyUnique && found.length > 1)) return;
            restA.splice(restA.indexOf(a), 1);
            restD.splice(restD.indexOf(found[0]), 1);
            pair(a, found[0]);
        });
        take((a, d) => a.name && sameName(a.name, d.name) && sameText(a.en, d.en), false);
        take((a, d) => a.name && sameName(a.name, d.name), true);
        onlyA.push(...restA);
        onlyD.push(...restD);
    } else {
        A.forEach(([a], id) => { if (D.has(id)) pair(a, D.get(id)[0]); else onlyA.push(a); });
        D.forEach(([d], id) => { if (!A.has(id)) onlyD.push(d); });
    }
    // 學號對不上、但姓名相同：很可能是學號打錯
    onlyA.forEach(a => {
        const i = byName ? -1 : onlyD.findIndex(d => a.name && d.name && sameName(a.name, d.name));
        if (i >= 0) {
            const d = onlyD.splice(i, 1)[0];
            out.push({ type: "學號可能有誤", note: ["姓名相同、學號不同", ...scoreNote(a, d, months)].join('；'), a, d });
        }
        else out.push({ type: "資料庫沒有", note: "", a, d: null });
    });
    onlyD.forEach(d => out.push({ type: "實際名單沒有", note: "", a: null, d }));
    return out;
}

const ROSTER_TYPES = ["分數不同", "資料不同", "學號可能有誤", "資料庫沒有", "實際名單沒有", "學號重複", "缺學號", "一致"];

// 貼上的名單：從試算表複製會是 Tab 分隔；手打的可用逗號或空白
function pastedRows(text) {
    return text.split(/\r?\n/).filter(line => line.trim()).map(line => {
        if (/\t/.test(line)) return line.split('\t').map(c => c.trim());
        if (/[,，]/.test(line)) return line.split(/[,，]/).map(c => c.trim());
        // 空白分隔：連續的英文單字算同一個英文名
        return line.trim().split(/\s+/).reduce((cells, word) => {
            const latin = /^[A-Za-z.'-]+$/;
            if (cells.length && latin.test(word) && latin.test(cells[cells.length - 1].split(' ')[0])) cells[cells.length - 1] += ' ' + word;
            else cells.push(word);
            return cells;
        }, []);
    });
}

function RosterPicker({ label, hint, onLoad }) {
    const [book, setBook] = useState(null);
    const [sheet, setSheet] = useState("");
    const [info, setInfo] = useState("");

    const pick = (wb, name) => {
        setSheet(name);
        const parsed = parseRoster(wb.Sheets[name]);
        setInfo(parsed.error || `讀到 ${parsed.list.length} 位`);
        onLoad(parsed.error ? null : parsed);
    };
    const paste = (text) => {
        setBook(null);
        if (!text.trim()) { setInfo(""); onLoad(null); return; }
        const parsed = parseRoster(window.XLSX.utils.aoa_to_sheet(pastedRows(text)));
        setInfo(parsed.error || `讀到 ${parsed.list.length} 位`);
        onLoad(parsed.error ? null : parsed);
    };
    const open = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            const buffer = await file.arrayBuffer();
            let wb;
            if (/\.csv$/i.test(file.name)) {
                let text;
                try { text = new TextDecoder('utf-8', { fatal: true }).decode(buffer); }
                catch (err) { text = new TextDecoder('big5').decode(buffer); }
                wb = window.XLSX.read(text, { type: 'string', raw: true });
            } else {
                wb = window.XLSX.read(buffer, { type: 'array' });
            }
            setBook(wb);
            pick(wb, wb.SheetNames[0]);
        } catch (err) {
            setInfo("檔案讀取失敗");
            onLoad(null);
        }
    };

    return (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex flex-col gap-2 text-sm flex-1 min-w-[16rem]">
            <span className="font-bold text-slate-200">{label}</span>
            <span className="text-xs text-slate-400">{hint}</span>
            <input type="file" accept=".xlsx,.xls,.csv" onChange={open} />
            <textarea aria-label={`貼上${label}`} rows={4} onChange={(e) => paste(e.target.value)} placeholder={"或直接貼上，一行一位，例如：\n王O明\tKevin"}
                className="bg-slate-900 border border-slate-600 rounded px-2 py-1 text-slate-100" />
            {book && book.SheetNames.length > 1 && (
                <label className="flex items-center gap-2">工作表
                    <select value={sheet} onChange={(e) => pick(book, e.target.value)} className="bg-slate-900 border border-slate-600 rounded px-2 py-1">
                        {book.SheetNames.map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                </label>
            )}
            {info && <span className="text-amber-300">{info}</span>}
        </div>
    );
}

// 學號、姓名旁的複製鈕：有些預覽環境擋住 clipboard API，改用舊方法備援
// 常見複姓取兩個字，其他取第一個字
const DOUBLE_SURNAMES = ['歐陽', '司馬', '上官', '諸葛', '司徒', '皇甫', '范姜', '張簡', '欧阳', '司马', '诸葛', '张简'];
const surnameOf = (name) => DOUBLE_SURNAMES.find(x => name.startsWith(x)) || [...name][0] || "";

function CopyButton({ text, what, label = "複製", skipTab }) {
    const [state, setState] = useState("");
    useEffect(() => { setState(""); }, [text]);
    const copy = async () => {
        let ok = true;
        try { await navigator.clipboard.writeText(text); }
        catch (err) {
            const box = document.createElement('textarea');
            box.value = text;
            document.body.appendChild(box);
            box.select();
            ok = document.execCommand('copy');
            box.remove();
        }
        setState(ok ? "已複製" : "複製失敗");
        setTimeout(() => setState(""), 1500);
    };
    return (
        <button type="button" onClick={copy} tabIndex={skipTab ? -1 : 0} disabled={!text} aria-label={`複製${what} ${text}`}
            className="text-xs rounded border border-slate-600 px-2 py-1 text-sky-300 hover:bg-slate-700 whitespace-nowrap disabled:opacity-40">
            {state || label}
        </button>
    );
}

// Enter 往下一列同一欄，Shift+Enter 往上（中文選字中的 Enter 不算）
const moveDownOnEnter = (e) => {
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
    e.preventDefault();
    const cells = [...e.target.closest('tbody').querySelectorAll(`input[data-col="${e.target.dataset.col}"]`)];
    const next = cells[cells.indexOf(e.target) + (e.shiftKey ? -1 : 1)];
    if (next) { next.focus(); next.select(); }
};

// 依姓名（第一個字起）的筆畫排序
const STROKE_ORDER = new Intl.Collator('zh-Hant-TW-u-co-stroke');

// 名單對照的歷史紀錄：只存在這台電腦的瀏覽器，姓名一律去識別化後才存
const ROSTER_HISTORY_KEY = 'app_roster_history';
const loadRosterHistory = () => {
    try { const v = JSON.parse(localStorage.getItem(ROSTER_HISTORY_KEY)); return Array.isArray(v) ? v : []; }
    catch (err) { return []; }
};

function RosterHistory({ entries, onDelete, onLoad }) {
    const [open, setOpen] = useState(null);
    const exportEntry = (entry) => {
        const months = [...new Set(entry.rows.flatMap(r => Object.keys(r.scores)))].map(Number).sort((a, b) => a - b);
        const rows = entry.rows.map(r => ({ "學號": r.id, "結果": r.status, "姓名": r.name, "英文名": r.en, ...Object.fromEntries(months.map(m => [`BookScore(${m})`, r.scores[m] || ""])) }));
        const wb = window.XLSX.utils.book_new();
        window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(rows), "歷史紀錄");
        window.XLSX.writeFile(wb, "名單對照紀錄.xlsx");
    };
    return (
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm flex flex-col gap-2">
            <span className="font-bold text-slate-200">歷史紀錄（{entries.length}）</span>
            <span className="text-xs text-slate-400">匯出或按「儲存紀錄」時會留一筆，最多 30 筆。只存在這台電腦，姓名以去識別化方式保存。</span>
            {entries.map(entry => (
                <div key={entry.key} className="border-t border-slate-700 pt-2">
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-amber-300">#{entry.no}</span><span>{entry.time}</span>
                        <span className="text-slate-400">{entry.note}　共 {entry.rows.length} 位，有問題 {entry.rows.filter(r => r.status !== "一致").length} 位</span>
                        <button type="button" onClick={() => setOpen(open === entry.key ? null : entry.key)} className="text-xs text-sky-300">{open === entry.key ? "收合" : "查看"}</button>
                        <button type="button" onClick={() => onLoad(entry)} className="text-xs text-amber-300 font-bold">載回修改</button>
                        <button type="button" onClick={() => exportEntry(entry)} className="text-xs text-emerald-300">匯出</button>
                        <ConfirmButton label="刪除" title="刪除這筆紀錄" onConfirm={() => onDelete(entry.key)} />
                    </div>
                    {open === entry.key && (
                        <ul className="mt-2 flex flex-col gap-1">
                            {entry.rows.map((r, i) => (
                                <li key={i} className="flex flex-wrap items-center gap-2">
                                    <span className={`w-24 text-xs ${r.status === "一致" ? "text-emerald-300" : "text-rose-300"}`}>{r.status}</span>
                                    <span>{r.id}</span>{r.id && <CopyButton text={r.id} what="學號" />}<span>{r.name}</span><span className="text-slate-400">{r.en}</span>
                                    {Object.entries(r.scores).map(([m, v]) => v && <span key={m} className="text-xs text-slate-400">{m}月小說：{v}</span>)}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            ))}
        </div>
    );
}

function RosterTab() {
    const [actual, setActual] = useState(null);
    const [db, setDb] = useState(null);
    const [filter, setFilter] = useState("problem");
    const [order, setOrder] = useState("asc"); // asc = 筆畫少到多
    // 網頁上直接修正：以比對結果為索引，換檔案就清空
    const [edits, setEdits] = useState(new Map());
    // 從歷史紀錄載回來修改的清單（姓名是儲存時去識別化的版本）
    const [restored, setRestored] = useState(null);
    const merged = (r) => {
        if (r.saved) return r.saved;
        const { a, d } = r;
        if (!a || !d) return a || d;
        return {
            id: a.id || d.id, name: !a.name || hasMask(a.name) ? d.name : a.name, en: a.en || d.en, cls: a.cls || d.cls,
            scores: { ...d.scores, ...Object.fromEntries(Object.entries(a.scores).filter(([, v]) => v !== '')) }
        };
    };
    const fixed = (r) => ({ ...merged(r), ...edits.get(r) });
    const setFix = (r, change) => setEdits(prev => new Map(prev).set(r, { ...prev.get(r), ...change }));
    const results = useMemo(() => {
        if (restored) return restored.rows.map((v, i) => ({ type: v.status, note: "", saved: v, a: v.status === "資料庫沒有" ? { ...v, row: i } : null, d: null, key: `saved-${restored.key}-${i}` }));
        return actual && db ? compareRosters(actual, db) : [];
    }, [actual, db, restored]);
    // 按「刪除」的列：不顯示、不匯出、不存進紀錄
    const [removed, setRemoved] = useState([]);
    useEffect(() => { setEdits(new Map()); setRemoved([]); }, [results]);
    const live = results.filter(r => !removed.includes(r));
    // 依目前選的筆畫順序排；沒有姓名的放最後
    const byName = (x, y) => {
        if (!x || !y) return x ? -1 : y ? 1 : 0;
        return (order === "desc" ? -1 : 1) * STROKE_ORDER.compare(x, y);
    };
    const shown = live.filter(r => filter === "ALL" || (filter === "problem" ? r.type !== "一致" : r.type === filter));
    const count = (t) => live.filter(r => r.type === t).length;

    const months = [...new Set(restored ? restored.rows.flatMap(v => Object.keys(v.scores)).map(Number)
        : [...(actual ? actual.months : []), ...(db ? db.months : [])])].sort((a, b) => a - b);
    const loadEntry = (entry) => {
        setRestored(entry);
        setAdded([]);
        setFilter("ALL");
        setNote(entry.note);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const leaveRestored = () => { setRestored(null); setAdded([]); setNote(""); };
    // 重新放入名單時，回到一般比對
    const loadActual = (v) => { leaveRestored(); setActual(v); };
    const loadDb = (v) => { leaveRestored(); setDb(v); };
    const scoreOf = (v, m) => (v && v.scores && v.scores[m]) || "";
    const scoreCells = (prefix, v) => Object.fromEntries(months.map(m => [`${prefix}BookScore(${m})`, scoreOf(v, m)]));

    // 手動新增的學生：排在清單最上面，一起匯出
    const [added, setAdded] = useState([]);
    const [draft, setDraft] = useState({ id: "", name: "", en: "", scores: {} });
    const [addError, setAddError] = useState("");
    // 用比對時的姓名排序，打字修改時列才不會跳來跳去
    const items = [...shown.map(r => ({ r, name: merged(r).name })), ...added.map(v => ({ v, name: v.name }))]
        .sort((x, y) => byName(x.name, y.name));
    const addStudent = (e) => {
        e.preventDefault();
        let id = cellText(draft.id);
        if (/^\d{1,4}$/.test(id)) id = id.padStart(5, '0');
        const name = cellText(draft.name), en = cellText(draft.en);
        if (!id && !name && !en) { setAddError("請先填寫學號或姓名"); return; }
        if (id && (added.some(x => x.id === id) || live.some(r => fixed(r).id === id))) { setAddError(`學號 ${id} 已經在清單裡`); return; }
        setAdded(prev => [{ key: Date.now(), id, name, en, scores: draft.scores }, ...prev]);
        setDraft({ id: "", name: "", en: "", scores: {} });
        setAddError("");
    };

    const [history, setHistory] = useState(loadRosterHistory);
    const [note, setNote] = useState("");
    const storeHistory = (next) => {
        setHistory(next);
        try { localStorage.setItem(ROSTER_HISTORY_KEY, JSON.stringify(next)); } catch (err) { /* 空間不足時只留在畫面上 */ }
    };
    const saveSnapshot = (label) => {
        const rows = [...live.map(r => ({ status: r.type, v: fixed(r), name: merged(r).name })), ...added.map(v => ({ status: "手動新增", v, name: v.name }))]
            .sort((x, y) => byName(x.name, y.name))
            .map(({ status, v }) => ({ status, id: v.id, name: maskName(v.name), en: v.en, scores: { ...v.scores } }));
        const same = history[0] && JSON.stringify(history[0].rows) === JSON.stringify(rows);
        if (same && !note.trim()) return;
        const entry = { key: Date.now(), no: Math.max(0, ...history.map((h, i) => h.no || history.length - i)) + 1, time: new Date().toLocaleString('zh-TW', { hour12: false }), note: note.trim() || label, rows };
        storeHistory([entry, ...(same ? history.slice(1) : history)].slice(0, 30));
        setNote("");
    };

    const exportResult = () => {
        saveSnapshot("匯出時自動儲存");
        // 只放實際與修正後；實際名單沒有的欄位（學號、班級、分數）就不輸出
        const source = restored ? { col: {}, months: [], list: [] } : actual;
        const has = (f) => source.col[f] !== undefined;
        const rows = items.map(({ r, v: extra }) => {
            if (extra) return { "學號": extra.id, "修正後_姓名": maskName(extra.name), "修正後_英文名": extra.en, ...scoreCells("修正後_", extra) };
            const a = r.a || {}, v = fixed(r);
            return {
                "學號": v.id,
                ...(has("id") ? { "實際_學號": a.id || "" } : {}),
                "實際_姓名": maskName(a.name || ""), "實際_英文名": a.en || "",
                ...(has("cls") ? { "實際_班級": a.cls || "" } : {}),
                ...Object.fromEntries(source.months.map(m => [`實際_BookScore(${m})`, scoreOf(a, m)])),
                "修正後_姓名": maskName(v.name), "修正後_英文名": v.en, ...scoreCells("修正後_", v)
            };
        });
        // 以實際名單為準的完整清單，套用網頁上的修正
        const byRow = new Map(results.filter(r => r.a).map(r => [r.a, r]));
        const corrected = [...(restored ? live.map(fixed) : source.list.filter(a => !removed.includes(byRow.get(a))).map(a => (byRow.has(a) ? fixed(byRow.get(a)) : a))), ...added]
            .sort((x, y) => byName(x.name, y.name))
            .map(v => ({ studentMec: v.id, studentName: maskName(v.name), englishName: v.en, class: v.cls, ...scoreCells("", v) }));
        const wb = window.XLSX.utils.book_new();
        // 固定欄位順序：新增的學生排在第一列時，欄位才不會亂掉
        const header = ["學號", ...(has("id") ? ["實際_學號"] : []), "實際_姓名", "實際_英文名", ...(has("cls") ? ["實際_班級"] : []),
            ...source.months.map(m => `實際_BookScore(${m})`), "修正後_姓名", "修正後_英文名", ...months.map(m => `修正後_BookScore(${m})`)];
        window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(rows, { header }), "對照結果");
        window.XLSX.utils.book_append_sheet(wb, window.XLSX.utils.json_to_sheet(corrected, { header: ["studentMec", "studentName", "englishName", "class", ...months.map(m => `BookScore(${m})`)] }), "修正後名單");
        window.XLSX.writeFile(wb, "名單對照結果.xlsx");
    };
    const person = (r, copyName) => r ? <span>{r.id && <React.Fragment>{r.id} <CopyButton text={r.id} what="學號" />　</React.Fragment>}{r.name}{copyName && r.name && <React.Fragment> <CopyButton text={surnameOf(r.name)} what="姓" label="複製姓" /></React.Fragment>}　<span className="text-slate-400">{r.en}{copyName && r.en && <React.Fragment> <CopyButton text={r.en} what="英文名" label="複製英文名" /></React.Fragment>}　{r.cls}</span>{Object.keys(r.scores).map(m => <span key={m} className="block text-xs text-slate-400">{m}月小說：{r.scores[m] || "未填"}</span>)}</span> : <span className="text-slate-500">—</span>;
    const chip = (key, label) => (
        <button key={key} type="button" onClick={() => setFilter(key)}
            className={`rounded-full px-3 py-1 text-xs border ${filter === key ? "bg-amber-500 text-slate-900 border-amber-500 font-bold" : "bg-slate-800 text-slate-300 border-slate-600"}`}>
            {label}
        </button>
    );

    return (
        <div className="flex flex-col gap-4 w-full">
            <div id="tour-step-roster-files" className="flex flex-wrap gap-4">
                <RosterPicker label="① 實際學生名單" hint="現在真的在班上的學生" onLoad={loadActual} />
                <RosterPicker label="② 資料庫名單" hint="從資料庫匯出的名單" onLoad={loadDb} />
            </div>
            <p className="text-xs text-slate-400">有學號就用學號比對，名單沒有學號時改用姓名＋英文名（姓名中間的 O 視為相符）。小說分數欄名如 BookScore(11)，兩份都有的月份才比。檔案只在這台電腦的瀏覽器裡處理，不會上傳；網頁上的修正在重新整理後會消失，要留下來請匯出或儲存紀錄。</p>
            <div id="tour-step-roster-result" className="flex flex-col gap-3">
                {!(restored || (actual && db)) ? (
                    <p className="text-slate-500 text-center py-8">兩份名單都選好後，這裡會列出差異。</p>
                ) : (
                    <React.Fragment>
                        {restored && (
                            <div className="flex flex-wrap items-center gap-3 bg-amber-500/10 border border-amber-500/40 rounded-xl p-3 text-sm text-amber-200">
                                <span>正在修改歷史紀錄：{restored.time}　{restored.note}（姓名為去識別化版本）。改完請按「儲存紀錄」或匯出。</span>
                                <button type="button" onClick={leaveRestored} className="border border-amber-500/60 rounded px-3 py-1">結束修改</button>
                            </div>
                        )}
                        <form onSubmit={addStudent} className="flex flex-wrap items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm">
                            <span className="font-bold text-slate-200">新增學生</span>
                            {[["id", "w-28", "學號"], ["name", "w-32", "姓名"], ["en", "w-32", "英文名"]].map(([f, w, label]) => (
                                <input key={f} aria-label={`新增${label}`} placeholder={label} value={draft[f]} onChange={(e) => setDraft({ ...draft, [f]: e.target.value })}
                                    className={`${w} bg-slate-900 border border-slate-600 rounded px-2 py-1`} />
                            ))}
                            {months.map(m => (
                                <input key={m} aria-label={`新增${m}月小說分數`} placeholder={`${m}月小說分數`} inputMode="numeric" value={draft.scores[m] || ""}
                                    onChange={(e) => setDraft({ ...draft, scores: { ...draft.scores, [m]: e.target.value.trim() } })}
                                    className="w-32 bg-slate-900 border border-slate-600 rounded px-2 py-1" />
                            ))}
                            <button type="submit" className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded px-3 py-1">新增</button>
                            {addError && <span className="text-rose-300">{addError}</span>}
                        </form>
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                            <input aria-label="紀錄備註" placeholder="備註（例如班級、月份）" value={note} onChange={(e) => setNote(e.target.value)} className="w-56 bg-slate-900 border border-slate-600 rounded px-2 py-1" />
                            <button type="button" onClick={() => saveSnapshot("手動儲存")} className="border border-slate-600 rounded px-3 py-1 text-slate-200 hover:bg-slate-700">儲存紀錄</button>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            {chip("problem", `有問題 ${live.length - count("一致")}`)}
                            {chip("ALL", `全部 ${live.length}`)}
                            {removed.length > 0 && (
                                <span className="text-xs text-slate-400">已刪除 {removed.length} 筆
                                    <button type="button" onClick={() => setRemoved(removed.slice(0, -1))} className="ml-2 text-sky-300">復原</button>
                                </span>
                            )}
                            <select value={order} onChange={(e) => setOrder(e.target.value)} className="ml-auto bg-slate-900 border border-slate-600 rounded px-2 py-1 text-sm">
                                <option value="desc">姓名筆畫：多 → 少</option>
                                <option value="asc">姓名筆畫：少 → 多</option>
                            </select>
                            <button type="button" onClick={exportResult} disabled={!shown.length && !added.length} className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded px-3 py-1 text-sm disabled:opacity-40">匯出 Excel</button>
                        </div>
                        <details className="bg-sky-500/10 border border-sky-500/30 rounded-xl px-3 py-2 text-xs text-slate-200">
                            <summary className="cursor-pointer font-bold text-sky-300"><BulbIcon size={13} className="inline mr-1 align-[-2px]" />小提示：查學號和小說分數（點擊展開／收合）</summary>
                            <ol className="list-decimal pl-5 pt-2 leading-relaxed">
                                <li>到「學員明細」搜尋該班學生的姓名，找到學號。</li>
                                <li>到借書紀錄網站用學號查詢，取得小說分數。</li>
                                <li className="list-none -ml-5 pt-2 flex flex-wrap items-start gap-2"><img src="guide/lookup-list.jpg" alt="學員明細：借書碼欄位（示範資料）" loading="lazy" className="w-full max-w-2xl rounded" /><img src="guide/lookup-student.jpg" alt="借書紀錄：小說分數位置（示範資料）" loading="lazy" className="w-56 rounded" /></li>
                            </ol>
                        </details>
                        <p className="text-xs text-slate-400"><BulbIcon size={13} className="inline mr-1 align-[-2px]" />修改資料時：按 Enter 往下一列，Shift＋Enter 往上一列，按 Tab 往右一格。</p>
                        <p className="text-xs text-slate-400"><span className="text-rose-300 font-bold">刪除</span>：移除整筆不需要的資料，讓匯出的表單只保留需要的內容（按錯可以復原）。</p>
                        <div className="overflow-x-auto custom-scrollbar bg-slate-800 border border-slate-700 rounded-xl">
                            <table className="w-full text-sm text-left">
                                <thead className="text-slate-400 border-b border-slate-700">
                                    <tr><th className="p-3">結果</th><th className="p-3">實際名單</th><th className="p-3">資料庫</th><th className="p-3">修正後（可直接改）{items.length > 0 && months.map(m => (
                                        <span key={m} className="ml-2 inline-block"><CopyButton text={items.map(({ r, v }) => scoreOf(v || fixed(r), m)).join("\n")} what={`整欄${m}月小說分數`} label={`複製整欄 ${m}月分數`} skipTab /></span>
                                    ))}</th></tr>
                                </thead>
                                <tbody>
                                    {items.length === 0 && <tr><td className="p-3 text-emerald-300" colSpan="4"><CheckIcon size={14} className="inline mr-1 align-[-2px]" />沒有需要處理的項目</td></tr>}
                                    {items.map(({ r, v }) => v ? (
                                        <tr key={v.key} className="border-b border-slate-700/60 bg-amber-500/10">
                                            <td className="p-3 text-amber-300">手動新增<div className="mt-1"><ConfirmButton label="刪除" title="刪除這位新增的學生" onConfirm={() => setAdded(prev => prev.filter(x => x.key !== v.key))} /></div></td>
                                            <td className="p-3 text-slate-500">—</td>
                                            <td className="p-3 text-slate-500">—</td>
                                            <td className="p-3">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span>{v.id}</span>{v.id && <CopyButton text={v.id} what="學號" />}<span>{v.name}</span><span className="text-slate-400">{v.en}</span>
                                                    {months.map(m => scoreOf(v, m) && <span key={m} className="text-xs text-slate-400">{m}月小說：{scoreOf(v, m)} <CopyButton text={scoreOf(v, m)} what={`${m}月小說分數`} /></span>)}
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        <tr key={r.key || `${r.type}-${r.a ? r.a.row : ""}-${r.d ? r.d.row : ""}-${r.note}`} className="border-b border-slate-700/60">
                                            <td className={`p-3 ${r.type === "一致" ? "text-emerald-300" : "text-rose-300"}`}>{r.type}<div className="text-xs text-slate-400">{r.note}</div><button type="button" onClick={() => setRemoved(prev => [...prev, r])} title="刪除整筆資料，不會匯出" className="mt-1 text-xs text-rose-300 border border-rose-400/40 rounded px-2 py-0.5 hover:bg-rose-500/10">刪除</button></td>
                                            <td className="p-3">{person(r.a, r.type === "資料庫沒有")}</td>
                                            <td className="p-3">{person(r.d)}</td>
                                            <td className="p-3">
                                                <div className="flex flex-wrap items-center gap-1">
                                                    {[["id", "w-20", "學號"], ["name", "w-24", "姓名"], ["en", "w-24", "英文名"]].map(([f, w, label]) => (
                                                        <React.Fragment key={f}>
                                                            <input data-col={f} onKeyDown={moveDownOnEnter} aria-label={`修正後${label}`} value={fixed(r)[f]} onChange={(e) => setFix(r, { [f]: e.target.value })}
                                                                className={`${w} bg-slate-900 border border-slate-600 rounded px-2 py-1`} />
                                                            {f === "id" && <CopyButton text={fixed(r).id} what="學號" skipTab />}
                                                        </React.Fragment>
                                                    ))}
                                                    {months.map(m => (
                                                        <label key={m} className="text-xs text-slate-400 flex items-center gap-1">{m}月
                                                            <input data-col={`score-${m}`} onKeyDown={moveDownOnEnter} aria-label={`修正後${m}月小說分數`} value={scoreOf(fixed(r), m)} onChange={(e) => setFix(r, { scores: { ...fixed(r).scores, [m]: e.target.value } })}
                                                                className="w-14 bg-slate-900 border border-slate-600 rounded px-2 py-1 text-sm text-slate-100" />
                                                            <CopyButton text={scoreOf(fixed(r), m)} what={`${m}月小說分數`} skipTab />
                                                        </label>
                                                    ))}
                                                    {r.a && r.d && r.type !== "一致" && (
                                                        <React.Fragment>
                                                            <button type="button" onClick={() => setFix(r, { id: r.a.id, name: r.a.name, en: r.a.en, scores: r.a.scores })} className="text-xs text-sky-300">用實際</button>
                                                            <button type="button" onClick={() => setFix(r, { id: r.d.id, name: r.d.name, en: r.d.en, scores: r.d.scores })} className="text-xs text-sky-300">用資料庫</button>
                                                        </React.Fragment>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </React.Fragment>
                )}
            </div>
            <RosterHistory entries={history} onLoad={loadEntry} onDelete={(key) => storeHistory(history.filter(e => e.key !== key))} />
        </div>
    );
}

const ROSTER_TOUR_STEPS = [
    { targetId: "tour-step-roster-files", icon: <FolderIcon size={22} className="text-amber-400" />, title: "第一步：放入兩份名單", desc: "左邊放實際學生名單，右邊放資料庫匯出的名單，可以選檔案或直接貼上。檔案有多個工作表時，可以選要比對哪一個。", tip: "資料庫名單要有學號；實際名單只有姓名和英文名也可以。" },
    { targetId: "tour-step-roster-result", icon: <SearchIcon size={22} className="text-amber-400" />, title: "第二步：看差異、修改、匯出", desc: "可切換「有問題」和「全部」、依姓名筆畫排序、新增學生，再匯出成 Excel（姓名會去識別化）。匯出或儲存過的紀錄在下方，可以載回修改。", tip: "在「修正後」欄：Enter 往下一列（Shift+Enter 往上），Tab 往右一格。" }
];

// --- 節日彩蛋：聖誕下雪、過年鞭炮與舞龍舞獅、中秋玉兔吃月餅 ---
// 農曆日期用瀏覽器內建的曆法換算，不用每年更新
const lunarDate = (date) => {
    const parts = new Intl.DateTimeFormat("en-US-u-ca-chinese", { month: "numeric", day: "numeric" }).formatToParts(date);
    const get = (type) => parts.find(p => p.type === type).value;
    return { month: get("month"), day: Number(get("day")) };
};
const currentHoliday = (now = new Date()) => {
    const forced = new URLSearchParams(location.search).get("egg"); // 網址加 ?egg=xmas / cny / moon 可以隨時看
    if (forced) return forced;
    if (now.getMonth() === 11 && now.getDate() >= 24 && now.getDate() <= 26) return "xmas";
    const today = lunarDate(now);
    const tomorrow = lunarDate(new Date(now.getTime() + 86400000));
    if ((tomorrow.month === "1" && tomorrow.day === 1) || (today.month === "1" && today.day <= 5)) return "cny";
    if (today.month === "8" && today.day >= 14 && today.day <= 16) return "moon";
    return null;
};

// 一口一口被吃掉的月餅：遮罩上的缺口依序出現，吃完再換一塊
const Mooncake = ({ id, x, y, r }) => (
    <g>
        <mask id={id} maskUnits="userSpaceOnUse" x={x - 2 * r} y={y - 2 * r} width={4 * r} height={4 * r}>
            <rect x={x - 2 * r} y={y - 2 * r} width={4 * r} height={4 * r} fill="#fff" />
            <circle className="egg-bite b1" cx={x - 0.7 * r} cy={y - 0.7 * r} r={0.75 * r} />
            <circle className="egg-bite b2" cx={x + 0.5 * r} cy={y - 0.8 * r} r={0.85 * r} />
            <circle className="egg-bite b3" cx={x - 0.6 * r} cy={y + 0.4 * r} r={0.9 * r} />
            <circle className="egg-bite b4" cx={x} cy={y} r={1.6 * r} />
        </mask>
        <g mask={`url(#${id})`}>
            <circle cx={x} cy={y} r={r} fill="#d97706" stroke="#92400e" strokeWidth="2" strokeDasharray="5 2" />
            <path d={`M${x - r / 2} ${y}h${r}M${x} ${y - r / 2}v${r}`} stroke="#92400e" strokeWidth="1.6" />
        </g>
    </g>
);

// 抬龍舞獅的小人
const Dancer = ({ x }) => (
    <g stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" fill="none">
        <circle cx={x} cy="42" r="4" fill="#fcd9b6" stroke="none" />
        <path d={`M${x} 46v9M${x} 55l-4 7M${x} 55l4 7M${x} 49l-5-5M${x} 49l5-5`} />
    </g>
);

function HolidayEgg() {
    const [holiday] = useState(() => currentHoliday());
    if (holiday === "xmas") return (
        <React.Fragment>
            <div aria-hidden="true" className="egg-snow">
                {Array.from({ length: 45 }, (_, i) => (
                    <i key={i} style={{ left: `${(i * 37) % 100}%`, width: `${3 + i % 4}px`, height: `${3 + i % 4}px`, animationDuration: `${3 + (i % 5) * 0.8}s`, animationDelay: `-${(i * 0.53) % 6}s` }} />
                ))}
            </div>
            {/* 聖誕燈串 */}
            <div aria-hidden="true" className="egg-string">
                {Array.from({ length: 24 }, (_, i) => {
                    const color = ["#ef4444", "#22c55e", "#fbbf24", "#38bdf8"][i % 4];
                    return <i key={i} style={{ background: color, color, animationDelay: `-${(i % 4) * 0.3}s` }} />;
                })}
            </div>
            <div role="img" aria-label="Merry Christmas：聖誕樹、雪人和聖誕老人" className="egg-strip">
                <svg viewBox="0 0 176 64" width="176" height="64">
                    {/* 聖誕樹 */}
                    <rect x="22" y="53" width="8" height="10" fill="#92400e" />
                    <path d="M26 8l13 17H31l13 15H34l14 15H4l14-15H8l13-15h-8z" fill="#16a34a" />
                    <path d="M26 0l2.4 5 5.4.6-4 3.7 1.1 5.3-4.9-2.7-4.9 2.7 1.1-5.3-4-3.7 5.4-.6z" fill="#fde047" />
                    {[[24, 22, "#ef4444"], [32, 34, "#38bdf8"], [18, 36, "#fbbf24"], [26, 46, "#f472b6"], [38, 50, "#ef4444"], [14, 51, "#38bdf8"]].map(([x, y, color], i) => (
                        <circle key={i} className="egg-light" cx={x} cy={y} r="2.8" fill={color} style={{ animationDelay: `-${i * 0.4}s` }} />
                    ))}
                    {/* 雪人 */}
                    <g transform="translate(62 0)">
                        <circle cx="22" cy="48" r="15" fill="#f8fafc" />
                        <circle cx="22" cy="25" r="11" fill="#f8fafc" />
                        <path d="M13 16h18M16 16V5h12v11" stroke="#475569" strokeWidth="3" fill="#475569" />
                        <circle cx="18" cy="23" r="1.6" fill="#111827" /><circle cx="26" cy="23" r="1.6" fill="#111827" />
                        <path d="M22 27l10 2-10 2z" fill="#fb923c" />
                        <path d="M13 34q9 5 18 0M28 36l3 11" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" fill="none" />
                        <path d="M8 44L0 34M36 44l8-10" stroke="#b45309" strokeWidth="2" strokeLinecap="round" />
                        <circle cx="22" cy="46" r="1.8" fill="#111827" /><circle cx="22" cy="54" r="1.8" fill="#111827" />
                    </g>
                    {/* 聖誕老人和禮物袋 */}
                    <g transform="translate(120 0)">
                        <circle cx="42" cy="46" r="11" fill="#a16207" /><path d="M38 36l4-5 4 5" stroke="#fbbf24" strokeWidth="2" fill="none" />
                        <path d="M8 58q0-30 16-30t16 30z" fill="#dc2626" />
                        <path d="M9 47h30" stroke="#111827" strokeWidth="4" /><rect x="21" y="44.5" width="6" height="5" fill="#fbbf24" />
                        <ellipse cx="16" cy="60" rx="7" ry="3.5" fill="#111827" /><ellipse cx="32" cy="60" rx="7" ry="3.5" fill="#111827" />
                        <circle cx="24" cy="20" r="9" fill="#fcd9b6" />
                        <path d="M14 22q2 18 10 16t10-16q-10 8-20 0z" fill="#fff" />
                        <path d="M14 17Q20-2 38 10L34 17z" fill="#dc2626" />
                        <path d="M14 16h20" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
                        <circle cx="39" cy="11" r="3.5" fill="#fff" />
                        <circle cx="21" cy="21" r="1.4" fill="#111827" /><circle cx="28" cy="21" r="1.4" fill="#111827" />
                        <circle cx="24.5" cy="25" r="2" fill="#fb7185" />
                    </g>
                </svg>
                <span className="egg-text egg-merry">
                    {[..."Merry Christmas"].map((ch, i) => <b key={i} style={{ color: i % 2 ? "#22c55e" : "#ef4444" }}>{ch === " " ? "\u00a0" : ch}</b>)}
                </span>
            </div>
        </React.Fragment>
    );
    if (holiday === "cny") return (
        <div role="img" aria-label="新年快樂：放鞭炮、舞龍舞獅" className="egg-strip">
            <svg viewBox="0 0 70 64" className="egg-crackers">
                <path d="M20 0v52" stroke="#b45309" strokeWidth="2" />
                {[6, 16, 26, 36, 46].map((y, i) => (
                    <g key={y} className="egg-pop" style={{ animationDelay: `${(4 - i) * 0.3}s` }}>
                        <rect x={i % 2 ? 21 : 9} y={y} width="10" height="7" rx="2" fill="#ef4444" stroke="#fbbf24" />
                    </g>
                ))}
                <g className="egg-spark" stroke="#fde047" strokeWidth="2" strokeLinecap="round">
                    <path d="M20 54v8M14 53l-7 6M26 53l7 6M12 48H3M28 48h9" />
                </g>
                <Dancer x={55} />
            </svg>
            <div className="egg-march">
                <svg viewBox="0 0 190 64" width="148" height="50">
                    {[0, 1, 2, 3, 4, 5, 6].map(i => (
                        <g key={i} className="egg-wave" style={{ animationDelay: `-${i * 0.18}s` }}>
                            <path d={`M${20 + i * 17} 30v18`} stroke="#b45309" strokeWidth="2" />
                            <circle cx={20 + i * 17} cy="24" r="11" fill={i % 2 ? "#ef4444" : "#dc2626"} stroke="#fbbf24" strokeWidth="2" />
                            <path d={`M${16 + i * 17} 14l4-7 4 7z`} fill="#fbbf24" />
                        </g>
                    ))}
                    <g className="egg-wave" style={{ animationDelay: "-1.3s" }}>
                        <path d="M150 34v16" stroke="#b45309" strokeWidth="2" />
                        <path d="M138 14q14-12 30 0l14 8-12 4 10 8q-18 6-42 0z" fill="#dc2626" stroke="#fbbf24" strokeWidth="2" />
                        <path d="M148 8l-4-8M160 8l6-8" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
                        <circle cx="156" cy="19" r="4" fill="#fff" /><circle cx="157" cy="19" r="2" fill="#111" />
                    </g>
                    {[37, 88, 150].map(x => <Dancer key={x} x={x} />)}
                </svg>
                <svg viewBox="0 0 80 64" width="62" height="50" className="egg-hop">
                    <path d="M4 38q14-16 34-6l-2 18H10z" fill="#f59e0b" stroke="#fde68a" strokeWidth="2" />
                    <path d="M14 50l-2 12M28 50l2 12M50 48l-2 14M62 48l2 14" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
                    <circle cx="54" cy="28" r="21" fill="#ef4444" stroke="#fde68a" strokeWidth="4" strokeDasharray="6 3" />
                    <circle cx="47" cy="23" r="6" fill="#fff" /><circle cx="62" cy="23" r="6" fill="#fff" />
                    <circle cx="48" cy="24" r="3" fill="#111" /><circle cx="63" cy="24" r="3" fill="#111" />
                    <path d="M43 35q11 12 23 0z" fill="#7f1d1d" stroke="#fde68a" strokeWidth="2" />
                    <path d="M54 7V1" stroke="#22c55e" strokeWidth="4" strokeLinecap="round" />
                </svg>
            </div>
            <span className="egg-text" style={{ color: "#f87171" }}>新年快樂</span>
        </div>
    );
    if (holiday === "moon") return (
        <div role="img" aria-label="中秋節快樂：嫦娥和吃月餅的玉兔" className="egg-strip">
            <svg viewBox="0 0 176 64" width="176" height="64">
                <circle cx="24" cy="24" r="18" fill="#fde68a" />
                <circle cx="18" cy="18" r="4" fill="#fcd34d" /><circle cx="30" cy="30" r="3" fill="#fcd34d" />
                {/* 嫦娥：雙髻、長裙和飄帶 */}
                <g transform="translate(128 0)">
                    <path d="M6 30C-4 16 14 2 24 6S44 22 40 40S46 56 44 60" stroke="#f9a8d4" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                    <path d="M16 30h16l10 31q-18 5-36 0z" fill="#c4b5fd" />
                    <path d="M18 42h12" stroke="#f472b6" strokeWidth="3" />
                    <path d="M17 32l-9 14 8 2 6-10M31 32l8 12-8 4-4-10" fill="#ddd6fe" />
                    <circle cx="24" cy="21" r="10" fill="#1f2937" />
                    <circle cx="17" cy="10" r="4.5" fill="#1f2937" /><circle cx="31" cy="10" r="4.5" fill="#1f2937" />
                    <circle cx="24" cy="23" r="7.5" fill="#fcd9b6" />
                    <path d="M19.5 22q1.5-2 3 0M25.5 22q1.5-2 3 0M22 26q2 2 4 0" stroke="#111827" strokeWidth="1.2" strokeLinecap="round" fill="none" />
                    <circle cx="24" cy="12" r="2" fill="#fbbf24" />
                    <Mooncake id="egg-cake-change" x={24} y={36} r={7} />
                    <circle cx="17" cy="38" r="2.5" fill="#fcd9b6" /><circle cx="31" cy="38" r="2.5" fill="#fcd9b6" />
                </g>
                {/* 坐著的兔子，雙手捧著咬了一口的月餅 */}
                <ellipse cx="78" cy="46" rx="17" ry="17" fill="#f8fafc" />
                <circle cx="61" cy="54" r="5" fill="#e2e8f0" />
                <ellipse cx="72" cy="61" rx="10" ry="3" fill="#e2e8f0" />
                <ellipse cx="92" cy="61" rx="10" ry="3" fill="#e2e8f0" />
                <ellipse cx="78" cy="9" rx="4" ry="11" fill="#f8fafc" transform="rotate(-12 78 9)" />
                <ellipse cx="90" cy="9" rx="4" ry="11" fill="#f8fafc" transform="rotate(10 90 9)" />
                <ellipse cx="78" cy="9" rx="1.5" ry="7" fill="#fda4af" transform="rotate(-12 78 9)" />
                <ellipse cx="90" cy="9" rx="1.5" ry="7" fill="#fda4af" transform="rotate(10 90 9)" />
                <circle cx="85" cy="27" r="13" fill="#f8fafc" />
                <path d="M84 24q3-3 6 0" stroke="#111827" strokeWidth="1.8" strokeLinecap="round" fill="none" />
                <circle cx="86" cy="31" r="2.5" fill="#fecdd3" />
                <Mooncake id="egg-cake-rabbit" x={100} y={40} r={11} />
                <circle cx="96" cy="31" r="2" fill="#fb7185" />
                <ellipse cx="90" cy="44" rx="6" ry="4" fill="#e2e8f0" />
                <ellipse cx="108" cy="46" rx="4" ry="5" fill="#e2e8f0" />
            </svg>
            <span className="egg-text" style={{ color: "#fde68a" }}>中秋節快樂</span>
        </div>
    );
    return null;
}

function App() {
    const [standards, setStandards] = useState(defaultStandards);
    const [templates, setTemplates] = useState(defaultTemplates);
    const [currentTemplateName, setCurrentTemplateName] = useState("給 GPT 的資料");
    const [templateText, setTemplateText] = useState(defaultTemplates["給 GPT 的資料"]);
    
    const [month, setMonth] = useState(() => String(new Date().getMonth() + 1)); // 預設為電腦目前的月份，可手動改
    const [defaultTest, setDefaultTest] = useState("85");
    const [defaultBook, setDefaultBook] = useState("6");
    const [todayClass, setTodayClass] = useState("");
    
    const [isBroadcast, setIsBroadcast] = useState(false);
    const [filterTest, setFilterTest] = useState(false);
    const [filterBook, setFilterBook] = useState(false);
    const [selectedClassFilter, setSelectedClassFilter] = useState("ALL");
    const [classEdits, setClassEdits] = useState(() => { try { return JSON.parse(localStorage.getItem(CLASS_EDITS_KEY)) || { added: [], removed: [] }; } catch (e) { return { added: [], removed: [] }; } });
    
    const [excelData, setExcelData] = useState([]);
    const keyingRef = useRef(false); // 在確認區打字時，不要收合已展開的列
    // 署名：每則訊息最後附上「by 姓名」，只存在這台電腦
    const [signature, setSignature] = useState(() => localStorage.getItem('app_signature') || "");
    const [fileName, setFileName] = useState("");
    const [results, setResults] = useState([]);
    
    const [showSettings, setShowSettings] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [showHelpModal, setShowHelpModal] = useState(false);
    const [showTour, setShowTour] = useState(false);
    const [showParams, setShowParams] = useState(false); // 參數面板預設收合

    // --- v2.0.0 新增：縮網址小工具狀態 ---
    const [longUrl, setLongUrl] = useState("");
    const [shortUrl, setShortUrl] = useState("");
    const [isShortening, setIsShortening] = useState(false);

    // 請假補課通知：日期預設今天（可改）、今日帶班班級
    const [leaveDate, setLeaveDate] = useState(todayInput);
    const [leaveClass, setLeaveClass] = useState("");
    const [leaveCopied, setLeaveCopied] = useState("");

    // --- 欄寬自由調整狀態 (action 置於第一欄) ---
    const [colWidths, setColWidths] = useState({
        action: 120,
        mec: 110,
        class: 100,
        name: 140,
        score: 200,
        preview: 350
    });

    const [expandedRows, setExpandedRows] = useState({});
    const [rowHeights, setRowHeights] = useState({});

    const toggleRowExpand = (idx) => {
        setExpandedRows(prev => ({ ...prev, [idx]: !prev[idx] }));
    };

    const handleColResize = (e, key) => {
        const startX = e.clientX;
        const startWidth = colWidths[key];

        const onMouseMove = (moveEvent) => {
            const delta = moveEvent.clientX - startX;
            const newWidth = Math.max(60, startWidth + delta);
            setColWidths(prev => ({ ...prev, [key]: newWidth }));
        };

        const onMouseUp = () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
    };

    const handleRowResize = (e, index) => {
        const startY = e.clientY;
        const currentHeight = rowHeights[index] || 80;

        const onMouseMove = (moveEvent) => {
            const delta = moveEvent.clientY - startY;
            const newHeight = Math.max(45, currentHeight + delta);
            setRowHeights(prev => ({ ...prev, [index]: newHeight }));
        };

        const onMouseUp = () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', onMouseUp);
        };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);
    };

    const fileInputRef = useRef(null);
    const [page, setPage] = useState("messages");
    // 第一次進「班級進度」時自動開啟該頁導覽
    useEffect(() => {
        if (page === "progress" && !localStorage.getItem('app_has_seen_progress_tour')) setShowTour(true);
    }, [page]);
    // 已傳送紀錄：同一位學員 + 同一段訊息，名單重算後仍保留標記
    const sentKeysRef = useRef(new Set());
    const sentKey = (r) => JSON.stringify([r.studentClass, r.studentMec, r.studentName, r.baseText]);

    useEffect(() => {
        const savedStandards = localStorage.getItem('app_standards');
        const savedTemplates = localStorage.getItem('app_templates');
        if (savedStandards) {
            let parsed = JSON.parse(savedStandards);
            // 一次性更新成各等級標準：沒改過的舊版 150TH／200TH 拿掉，自己新增或改過的保留
            if (!localStorage.getItem('app_level_standards')) {
                [["150TH", 85, 6], ["200TH", 80, 4]].forEach(([k, t, b]) => { if (parsed[k] && parsed[k].test === t && parsed[k].book === b) delete parsed[k]; });
                parsed = { ...defaultStandards, ...parsed };
                localStorage.setItem('app_standards', JSON.stringify(parsed));
            }
            // v3.1.5：450 小考改 85；剛存過舊預設的一起更新
            if (parsed["450"] && parsed["450"].test === 90 && parsed["450"].book === 8 && !localStorage.getItem('app_450_85')) {
                parsed["450"] = defaultStandards["450"];
                localStorage.setItem('app_standards', JSON.stringify(parsed));
            }
            // v3.1.6：拿掉 W2B、TS（之後自己新增的同名群組不受影響）
            if (!localStorage.getItem('app_no_w2b_ts')) {
                delete parsed["W2B"]; delete parsed["TS"];
                localStorage.setItem('app_standards', JSON.stringify(parsed));
            }
            setStandards(parsed);
        }
        localStorage.setItem('app_450_85', 'true');
        localStorage.setItem('app_no_w2b_ts', 'true');
        localStorage.setItem('app_level_standards', 'true');
        if (savedTemplates) {
            const parsedTpls = JSON.parse(savedTemplates);
            if (parsedTpls["預設英文學習狀況回報"] === LEGACY_DEFAULT_TEMPLATE) {
                parsedTpls["預設英文學習狀況回報"] = defaultTemplates["預設英文學習狀況回報"];
                localStorage.setItem('app_templates', JSON.stringify(parsedTpls));
            }
            Object.keys(parsedTpls).forEach(k => { parsedTpls[k] = toChineseTags(parsedTpls[k]); });
            // 已存過模板的瀏覽器：新增的預設模板只補一次（之後刪掉就不會再出現）
            [["app_added_gpt_tpl", "給 GPT 的資料"], ["app_added_reading_tpl", "小說閱讀提醒（留校）"], ["app_added_absence_tpl", "缺席關懷（先打電話）"], ["app_added_reply_tpl", "缺席關懷（家長回覆後）"], ["app_added_leave_tpl", "請假補課通知"]].forEach(([flag, tpl]) => {
                if (localStorage.getItem(flag)) return;
                if (!parsedTpls[tpl]) parsedTpls[tpl] = defaultTemplates[tpl];
                localStorage.setItem('app_templates', JSON.stringify(parsedTpls));
                localStorage.setItem(flag, 'true');
            });
            setTemplates(parsedTpls);
            if (parsedTpls["給 GPT 的資料"]) {
                setCurrentTemplateName("給 GPT 的資料");
                setTemplateText(parsedTpls["給 GPT 的資料"]);
            } else {
                const firstKey = Object.keys(parsedTpls)[0];
                if (firstKey) {
                    setCurrentTemplateName(firstKey);
                    setTemplateText(parsedTpls[firstKey]);
                }
            }
        }

        // 檢查是否為首次使用，自動開啟引導式彈窗
        const hasSeenTour = localStorage.getItem('app_has_seen_tour_v2_features');
        if (!hasSeenTour) {
            setShowTour(true);
        }
    }, []);

    const handleCloseTour = () => {
        setShowTour(false);
        if (page !== "roster") localStorage.setItem(page === "progress" ? 'app_has_seen_progress_tour' : 'app_has_seen_tour_v2_features', 'true');
    };

    const templateRef = useRef(null);
    const insertTag = (tag) => {
        const box = templateRef.current;
        const start = box.selectionStart, end = box.selectionEnd;
        const token = `{${tag}}`;
        setTemplateText(templateText.slice(0, start) + token + templateText.slice(end));
        requestAnimationFrame(() => {
            box.focus();
            box.setSelectionRange(start + token.length, start + token.length);
        });
    };

    const [newTplName, setNewTplName] = useState(null); // null = 沒有在命名
    const saveAsMyTemplate = () => {
        const name = (newTplName || "").trim();
        if (!name) return;
        setNewTplName(null);
        const next = { ...templates, [name]: templateText };
        setTemplates(next);
        setCurrentTemplateName(name);
        localStorage.setItem('app_templates', JSON.stringify(next));
    };

    const handleTemplateChange = (e) => {
        const name = e.target.value;
        setCurrentTemplateName(name);
        setTemplateText(templates[name] || "");
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setFileName(file.name);

        const reader = new FileReader();
        reader.onload = (evt) => {
            if (!window.XLSX) {
                alert("Excel 處理模組載入失敗，請檢查網路連線。");
                return;
            }
            const buffer = evt.target.result;
            let wb;
            if (/\.csv$/i.test(file.name)) {
                // CSV 先自行解碼：優先 UTF-8，失敗則視為 Big5（繁中版 Excel 預設）
                let text;
                try {
                    text = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
                } catch (e) {
                    text = new TextDecoder('big5').decode(buffer);
                }
                wb = window.XLSX.read(text, { type: 'string' });
            } else {
                wb = window.XLSX.read(buffer, { type: 'array' });
            }
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            const data = window.XLSX.utils.sheet_to_json(ws);
            sentKeysRef.current.clear(); // 匯入新名單時重新計算傳送狀態
            setExcelData(data);
            setSelectedClassFilter("ALL");
        };
        reader.readAsArrayBuffer(file);
        e.target.value = null;
    };

    const fieldKey = (row, field) => {
        const keys = Object.keys(row);
        if (field !== 'book') return keys.find(k => k.toLowerCase().trim() === field) || field;
        const books = keys.filter(k => bookColumnMonth(k) === Number(month));
        return books.find(k => /score/i.test(k.normalize('NFKC'))) || books[0] || `BookScore(${month})`;
    };
    const keyIn = (rowIndex, field, value) => {
        keyingRef.current = true;
        setExcelData(prev => prev.map((row, i) => {
            if (i !== rowIndex) return row;
            return { ...row, [fieldKey(row, field)]: value, __keyed: true };
        }));
    };

    const reloadData = () => {
        if (excelData.length === 0) {
            alert("請先選擇 Excel 檔案！");
            return;
        }
        
        const bookScoreCol = `bookscore(${month})`.toLowerCase();
        const defT = parseFloat(defaultTest) || 85.0;
        const defB = parseFloat(defaultBook) || 6.0;

        const newResults = [];
        const pattern = /__(.*?)__|{(.*?)}/g;

        excelData.forEach((row, index) => {
            const lowerRow = {};
            Object.keys(row).forEach(k => lowerRow[k.toLowerCase().trim()] = row[k]);
            // 同一個月同時有 book_count（本數）和 book_score（分數）時，一定取分數；只有 count 欄時才用它
            const bookKeys = Object.keys(row).filter(k => bookColumnMonth(k) === Number(month));
            const bookKey = bookKeys.find(k => /score/i.test(k.normalize('NFKC'))) || bookKeys[0];
            if (bookKey !== undefined) lowerRow[bookScoreCol] = row[bookKey];

            // 學號欄名容錯：Student MEC、student_mec、學號 都視為 studentMec
            const mecKey = ['studentmec', '學號', '学号', 'id']
                .map(name => Object.keys(row).find(k => k.normalize('NFKC').replace(/[\s_]/g, '').toLowerCase() === name))
                .find(k => k !== undefined);
            if (mecKey !== undefined) lowerRow['studentmec'] = row[mecKey];
            // 學號一律五碼：Excel 常把開頭的 0 吃掉，純數字不足五碼時補回
            let studentMec = lowerRow['studentmec'] !== undefined ? lowerRow['studentmec'] : (index + 1);
            if (lowerRow['studentmec'] !== undefined && /^\d{1,4}$/.test(String(studentMec).trim())) {
                studentMec = String(studentMec).trim().padStart(5, '0');
                lowerRow['studentmec'] = studentMec;
            }
            const studentName = String(lowerRow['studentname'] || lowerRow['name'] || `學員 ${index + 1}`).trim();
            const englishName = String(lowerRow['englishname'] || lowerRow['en_name'] || lowerRow['英文名'] || '').trim();
            const studentClass = String(lowerRow['class'] || '預設班級').trim();
            
            const testScore = parseFloat(row['test_score'] !== undefined ? row['test_score'] : lowerRow['test_score']) || 0.0;
            const rawBook = lowerRow[bookScoreCol] !== undefined ? lowerRow[bookScoreCol] : lowerRow[`book_score(${month})`];
            const bookScore = parseFloat(rawBook) || 0.0;

            // 尋找對應的班級群組標準（不分大小寫匹配）
            const clsStd = findStandard(standards, studentClass, classEdits.levels);
            const passTestScore = clsStd.test !== undefined ? clsStd.test : defT;
            const passBookScore = clsStd.book !== undefined ? clsStd.book : defB;

            const isTestPassed = testScore >= passTestScore;
            const isBookPassed = bookScore >= passBookScore;

            let shouldKeep = false;
            if (isBroadcast) {
                shouldKeep = true;
            } else if (filterTest && filterBook) {
                if (!isTestPassed || !isBookPassed) shouldKeep = true;
            } else if (filterTest) {
                if (!isTestPassed) shouldKeep = true;
            } else if (filterBook) {
                if (!isBookPassed) shouldKeep = true;
            } else {
                if (!isTestPassed || !isBookPassed) shouldKeep = true;
            }

            if (!shouldKeep && !row.__keyed) return; // 打過分數的學生，達標了也留在名單上

            let currentText = templateText;
            currentText = currentText.replace(pattern, (match, p1, p2) => {
                let varName = (p1 || p2).trim().toLowerCase();
                if (varName === '姓名') return studentName;
                if (varName === '英文名') return englishName;
                if (varName === '名字') return givenName(studentName);
                if (varName === '班級') return studentClass;
                if (varName === '日期') return formatLeaveDate(leaveDate);
                if (varName === '補課連結') return shortUrl || '{補課連結}';
                varName = { '小考分數': 'test_score', '小說分數': 'bookscore' }[varName] || varName;
                let targetCol = varName.includes('bookscore') || varName.includes('book_score') ? bookScoreCol : varName;
                if (lowerRow[targetCol] !== undefined) return String(lowerRow[targetCol]);
                if (targetCol === bookScoreCol && lowerRow[`book_score(${month})`] !== undefined) {
                    return String(lowerRow[`book_score(${month})`]);
                }
                if (row[(p1 || p2).trim()] !== undefined) return String(row[(p1 || p2).trim()]);
                return ['單字錯', '句子錯'].includes(varName) ? '＿' : ''; // 沒填時留底線，傳出去前看得到
            });

            const note = String(lowerRow['老師留言'] ?? '').trim();
            if (note && !templateText.includes('{老師留言}')) {
                currentText += `\n\n${note}`;
            }

            const baseText = currentText; // 不含署名，改署名時「已傳送」標記仍保留
            if (signature.trim()) currentText += `\n\nby ${signature.trim()}`;

            newResults.push({
                rowIndex: index,
                studentMec,
                studentClass,
                studentName,
                englishName,
                testScore, passTestScore,
                bookScore, passBookScore,
                isTestPassed, isBookPassed,
                generatedText: currentText,
                baseText,
                processed: sentKeysRef.current.has(sentKey({ studentClass, studentMec, studentName, baseText }))
            });
        });

        setResults(newResults);
        if (!keyingRef.current) {
            setRowHeights({});
            setExpandedRows({});
        }
        keyingRef.current = false;
    };

    useEffect(() => {
        if (excelData.length > 0) {
            reloadData();
        }
    }, [excelData, templateText, month, defaultTest, defaultBook, isBroadcast, filterTest, filterBook, standards, signature, leaveDate, shortUrl, classEdits]);

    // 選定月份找不到讀本欄位時，提示老師（否則分數會全部當成 0）
    const bookColumnWarning = useMemo(() => {
        if (excelData.length === 0) return "";
        const headers = [...new Set(excelData.flatMap(row => Object.keys(row)))];
        if (headers.some(h => bookColumnMonth(h) === Number(month))) return "";
        const found = headers.filter(h => bookColumnMonth(h) !== null);
        return `檔案裡沒有 ${month} 月的小說分數欄 BookScore(${month})，目前分數都當成 0。` +
            (found.length ? `檔案裡有：${found.join('、')}，請確認上方月份。` : '請確認 Excel 第一列的欄名。');
    }, [excelData, month]);

    // 分校篩選：清單來自群組管理裡填過的分校名稱
    const [branchFilter, setBranchFilter] = useState("");
    const branchList = allBranches(classEdits).sort((a, b) => a.localeCompare(b, "zh-Hant"));
    const activeBranch = branchList.includes(branchFilter) ? branchFilter : "";
    const inBranch = (cls) => !activeBranch || branchOf(cls, classEdits) === activeBranch;
    const branchResults = results.filter(r => inBranch(r.studentClass));

    // 選了今天帶的班級，下面的小考／小說標準自動帶入
    useEffect(() => {
        if (!todayClass) return;
        const std = findStandard(standards, todayClass, classEdits.levels);
        if (std.test !== undefined) setDefaultTest(String(std.test));
        if (std.book !== undefined) setDefaultBook(String(std.book));
    }, [todayClass, standards, classEdits]);

    // 依班級群組區分顯示的篩選清單
    const availableClassGroups = useMemo(() => {
        const set = new Set([...Object.keys(standards).filter(k => !isLevelKey(k)), ...results.map(r => r.studentClass)]);
        return Array.from(set).filter(c => c && inBranch(c));
    }, [standards, results, classEdits, activeBranch]);

    const displayedResults = useMemo(() => {
        if (selectedClassFilter === "ALL") return branchResults;
        return branchResults.filter(r => r.studentClass.toLowerCase() === selectedClassFilter.toLowerCase());
    }, [results, selectedClassFilter, classEdits, activeBranch]);

    const executeCopy = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
        } catch (error) {
            console.warn("Clipboard API blocked, using fallback:", error);
            const textArea = document.createElement("textarea");
            textArea.value = text;
            textArea.style.position = "fixed";
            textArea.style.left = "-999999px";
            textArea.style.top = "-999999px";
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
            } catch (err) {
                console.error('Fallback copy failed', err);
                alert("複製失敗，請檢查瀏覽器權限或手動複製。");
            }
            document.body.removeChild(textArea);
        }
    };

    const handleCopy = async (targetItem) => {
        await executeCopy(targetItem.generatedText);
        sentKeysRef.current.add(sentKey(targetItem));
        setResults(prev => prev.map(item => 
            item === targetItem ? { ...item, processed: true } : item
        ));
    };

    const handleCopyAll = async () => {
        if (displayedResults.length === 0) return;
        const allText = displayedResults.map(r => r.generatedText).join('\n\n--- 隔開 ---\n\n');
        await executeCopy(allText);
        const groupLabel = selectedClassFilter === "ALL" ? "全部" : `${selectedClassFilter} 班級群組`;
        alert(`已將「${groupLabel}」共 ${displayedResults.length} 筆生成內容複製到剪貼簿！`);
    };

// --- 縮網址功能：主要用 spoo.me（實測 Dropbox 連結直接跳轉、無警告頁），備援 clck.ru ---
    const handleShortenUrl = async () => {
        const rawUrl = longUrl.trim();
        if (!rawUrl) {
            alert("請先貼上要縮短的長網址！");
            return;
        }
        const formattedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;

        const viaSpoo = async () => {
            const res = await fetch("https://spoo.me/", {
                method: "POST",
                headers: { Accept: "application/json" },
                body: new URLSearchParams({ url: formattedUrl })
            });
            if (!res.ok) throw new Error(`spoo.me ${res.status}`);
            const data = await res.json();
            if (!data.short_url) throw new Error("spoo.me 沒有回傳短網址");
            return data.short_url.replace(/^http:/, "https:");
        };
        const viaClck = async () => {
            const res = await fetch(`https://clck.ru/--?url=${encodeURIComponent(formattedUrl)}`);
            const text = (await res.text()).trim();
            if (!res.ok || !text.startsWith("http")) throw new Error(`clck.ru ${res.status}`);
            return text;
        };

        setIsShortening(true);
        setShortUrl("");
        try {
            const result = await viaSpoo().catch(viaClck);
            setShortUrl(result);
            await executeCopy(result);
        } catch (err) {
            console.error("Shorten URL error:", err);
            alert("縮網址服務暫時無法使用，請直接貼原網址，或稍後再試。");
        } finally {
            setIsShortening(false);
        }
    };

    // 請假通知：模板裡有 {補課連結} 就顯示側欄設定，不需要上傳 Excel
    const isLeaveTemplate = templateText.includes("{補課連結}");
    // 班級清單（排程＋自己新增的群組），依等級由低到高排；「150 TH」和「150TH」視為同一班
    const baseClasses = [
        ...Object.keys(standards).filter(k => !isLevelKey(k)),
        ...readJson(SCHEDULE_KEY, DEFAULT_SCHEDULE).map(r => r.name),
        ...readJson(EXTRA_KEY, []).flatMap(a => (a.schedule || []).map(r => r.name))
    ];
    const allClasses = applyClassEdits(baseClasses, classEdits);
    const leaveClasses = isLeaveTemplate ? allClasses.filter(inBranch) : [];
    const groupKeys = Object.keys(standards).filter(k => isLevelKey(k) || !standards[String(levelIn(k, classEdits.levels))]).sort((a, b) => levelOf(a) - levelOf(b));
    const membersOf = (key) => isLevelKey(key) ? allClasses.filter(c => levelIn(c, classEdits.levels) === Number(key) && classKey(c) !== key) : [];
    // 有自己標準的班級，在所屬等級那一列標出分數
    const ownStandard = (c) => standards[Object.keys(standards).find(k => !isLevelKey(k) && classKey(k) === classKey(c))];
    const leaveReady = leaveClass.trim() && leaveDate && shortUrl;
    const leaveMessage = templateText
        .split("{日期}").join(formatLeaveDate(leaveDate) || "{日期}")
        .split("{班級}").join(leaveClass.trim() || "{班級}")
        .split("{補課連結}").join(shortUrl || "{補課連結}")
        + (signature.trim() ? `\n\nby ${signature.trim()}` : "");

    // --- v2.0.0 新增：輸出/複製 Excel 範本 ---
    const handleExportTemplateExcel = () => {
        const bookCol = `BookScore(${month})`;
        // 依訊息框裡用到的標籤決定欄位；篩選名單需要的欄位一定保留
        const tags = [...new Set((toChineseTags(templateText).match(/\{[^{}\n]+\}/g) || []).map(t => t.slice(1, -1).trim()))];
        const builtIn = ["姓名", "名字", "班級", "小考分數", "小說分數", "英文名", "老師留言", "日期", "補課連結"];
        const extraCols = tags.filter(t => !builtIn.includes(t) && !/^(studentmec|class|studentname|englishname|test_score|book_?score.*)$/i.test(t));
        const allRows = [
            {
                studentMec: "01234",
                class: "150TH",
                studentName: "周傑倫",
                englishName: "Jay",
                test_score: 53,
                [bookCol]: 3,
                "單字錯": 3,
                "句子錯": 1,
                "加強項目": "小說,小考",
                "老師留言": "本週上課很專心，繼續加油！"
            },
            {
                studentMec: "10450",
                class: "200TH",
                studentName: "昆琳",
                englishName: "Hannah",
                test_score: 84,
                [bookCol]: 3,
                "單字錯": 0,
                "句子錯": 2,
                "加強項目": "小說,小考",
                "老師留言": ""
            }
        ];

        // 學號、班級、姓名、兩個成績固定保留（篩選名單要用），其他欄位跟著目前模板的標籤走
        const headers = ["studentMec", "class", "studentName",
            ...(tags.includes("英文名") ? ["englishName"] : []),
            "test_score", bookCol, ...extraCols,
            ...(tags.includes("老師留言") ? ["老師留言"] : [])];
        const sampleRows = allRows.map(r => Object.fromEntries(headers.map(h => [h, r[h] ?? "（請填寫）"])));
        const tsvContent = [
            headers.join("\t"),
            ...sampleRows.map(r => headers.map(h => r[h]).join("\t"))
        ].join("\n");
        executeCopy(tsvContent);

        if (window.XLSX) {
            const ws = window.XLSX.utils.json_to_sheet(sampleRows, { header: headers });
            ws['!cols'] = headers.map(h => ({ wch: h === "老師留言" ? 40 : 14 }));
            const wb = window.XLSX.utils.book_new();
            window.XLSX.utils.book_append_sheet(wb, ws, "成績範本");
            window.XLSX.writeFile(wb, `成績匯入範本_${month}月.xlsx`);
        }
        alert(`已下載「成績匯入範本_${month}月.xlsx」，並同時將表格欄位複製到剪貼簿，您也可直接在 Excel 中按 Ctrl+V 貼上！`);
    };

    const saveToLocalDB = () => {
        if (results.length === 0) {
            alert("目前沒有可儲存的生成結果！");
            return;
        }
        try {
            const existingHistory = JSON.parse(localStorage.getItem('app_history') || '[]');
            const newRecord = {
                date: new Date().toLocaleString(),
                template: templateText,
                records: results
            };
            
            const updatedHistory = [newRecord, ...existingHistory].slice(0, 20);
            localStorage.setItem('app_history', JSON.stringify(updatedHistory));
            alert("已成功儲存至本機歷史紀錄！");
        } catch (e) {
            alert(`儲存失敗：${e.message}`);
        }
    };

    const rightTitle = useMemo(() => {
        if (isBroadcast) return "全體學生群發名單與即時確認區 (群發模式)：";
        if (filterTest && filterBook) return "未達標學生名單 (小考或小說未達標)：";
        if (filterTest) return "小考未達標：";
        if (filterBook) return "小說未達標：";
        return "未達標學生名單與即時確認區：";
    }, [isBroadcast, filterTest, filterBook]);

    const totalTableWidth = colWidths.action + colWidths.mec + colWidths.class + colWidths.name + colWidths.score + colWidths.preview;

    return (
        <div className="flex-1 flex flex-col p-4 max-w-full">
            {/* Header */}
            <header className="relative flex flex-wrap items-center justify-between gap-2 mb-4 pb-4 border-b border-slate-700 shrink-0">
                <div className="flex items-center gap-3">
                    <img 
                        src="icon.png" 
                        alt="App Icon" 
                        className="w-8 h-8 object-contain"
                        onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                    />
                    <div className="w-8 h-8 rounded bg-amber-500 hidden items-center justify-center text-slate-900 font-bold"><FileIcon size={18} /></div>
                    <h1 className="text-xl font-bold text-white tracking-wide flex items-center gap-2">
                        輔導小工具
                        <span className="text-xs font-mono bg-amber-500/20 text-amber-400 border border-amber-500/40 px-2 py-0.5 rounded-full">{APP_VERSION}</span>
                    </h1>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <button 
                        onClick={() => setShowTour(true)}
                        className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors shadow-sm"
                        title="開啟聚光燈新手導覽"
                    >
                        <BulbIcon size={15} /> 功能導覽
                    </button>
                    <button 
                        id="tour-step-export"
                        onClick={handleExportTemplateExcel}
                        className="flex items-center gap-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors"
                        title="下載標準 Excel 範本並複製欄位格式供直接貼上"
                    >
                        <DownloadIcon size={15} /> 輸出Excel 範本
                    </button>
                    <button 
                        id="tour-step-guide"
                        onClick={() => setShowHelpModal(true)}
                        className="flex items-center gap-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 border border-amber-500/40 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors"
                        title="檢視操作說明與常見問題 Q&A"
                    >
                        <BookOpenIcon size={15} /> 操作說明 & Q&A
                    </button>
                    <a
                        href="guide.html"
                        target="_blank"
                        rel="noopener"
                        className="flex items-center gap-1.5 bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/40 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors"
                        title="用截圖看三個分頁怎麼用（開新分頁）"
                    >
                        <CameraIcon size={15} /> 圖文教學
                    </a>
                </div>
                <HolidayEgg />
            </header>

            {/* 分頁切換 */}
            <nav className="flex flex-wrap items-center gap-2 mb-4">
                {page === "messages" && (
                    <select aria-label="選擇分校" value={activeBranch}
                        onChange={(e) => { if (e.target.value === "__manage") { setShowSettings(true); return; } setBranchFilter(e.target.value); setSelectedClassFilter("ALL"); setLeaveClass(""); }}
                        className="bg-slate-800 border border-amber-500/40 rounded-lg px-3 py-2 text-sm font-bold text-amber-400 outline-none focus:border-amber-500">
                        <option value="">全部分校</option>
                        {branchList.map(n => <option key={n} value={n}>{n}</option>)}
                        <option value="__manage">＋ 新增分校…</option>
                    </select>
                )}
                {[["messages", "訊息發送"], ["progress", "班級進度"], ["roster", "名單對照"]].map(([key, label]) => (
                    <button
                        key={key}
                        onClick={() => setPage(key)}
                        className={`px-4 py-2 rounded-lg text-sm font-bold border ${page === key ? "bg-amber-500 text-slate-900 border-amber-500" : "bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700"}`}
                    >
                        {label}
                    </button>
                ))}
            </nav>

            <div className={page === "progress" ? "w-full" : "hidden"}><ProgressTab touring={showTour && page === "progress"} /></div>
            <div className={page === "roster" ? "w-full" : "hidden"}><RosterTab /></div>

            {/* Main Content Splitter */}
            <div className={page === "messages" ? "flex flex-col lg:flex-row gap-6 flex-1 w-full" : "hidden"}>
                
                {/* 左側面板 */}
                <div className="w-full lg:w-96 flex flex-col gap-4 shrink-0 pr-0 lg:pr-2">
                    
                    {/* 模板選擇與編輯 */}
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                            <label className="font-bold text-slate-300">選一則訊息，可直接修改文字</label>
                            <button type="button" onClick={() => setShowSettings("templates")}
                                className="shrink-0 flex items-center gap-1 text-xs font-bold text-amber-300 border border-amber-500/40 rounded px-2 py-1 hover:bg-amber-500/10">
                                <EditIcon size={12} />管理模板
                            </button>
                        </div>
                        <select 
                            className="bg-slate-800 border border-slate-600 rounded-lg p-2 text-slate-200 outline-none focus:border-amber-500"
                            value={currentTemplateName}
                            onChange={handleTemplateChange}
                        >
                            {Object.keys(templates).map(k => <option key={k} value={k}>{k}</option>)}
                        </select>
                        {currentTemplateName === "缺席關懷（先打電話）" && (
                            <p className="text-sm font-bold text-rose-400"><PhoneIcon size={14} className="inline mr-1 align-[-2px]" />一定要先打電話，未接再傳訊息！</p>
                        )}
                        {isLeaveTemplate && (
                            <div className="bg-slate-800 border border-amber-500/40 rounded-xl p-3 flex flex-col gap-2 text-sm">
                                <p className="text-xs text-slate-400">日期預設今天，需要時可點日期更改。選今日帶班班級、貼上補課連結，會自動套入訊息。</p>
                                <label className="flex items-center gap-2"><span className="shrink-0 text-slate-300">日期</span>
                                    <input type="date" value={leaveDate} onChange={(e) => setLeaveDate(e.target.value)} className="flex-1 min-w-0 bg-slate-900 border border-slate-600 rounded px-2 py-1 [color-scheme:dark]" />
                                </label>
                                <span className="text-slate-300">今日帶班班級</span>
                                <div className="flex flex-wrap gap-1.5">
                                    {leaveClasses.map(c => (
                                        <button key={c} type="button" onClick={() => setLeaveClass(c)} aria-pressed={leaveClass === c}
                                            className={`rounded-full px-2.5 py-1 text-xs border ${leaveClass === c ? "bg-amber-500 text-slate-900 border-amber-500 font-bold" : "bg-slate-900 text-slate-300 border-slate-600"}`}>{c}</button>
                                    ))}
                                    <input aria-label="其他班級" placeholder="其他班級" value={leaveClasses.includes(leaveClass) ? "" : leaveClass} onChange={(e) => setLeaveClass(e.target.value)} className="w-24 bg-slate-900 border border-slate-600 rounded-full px-2.5 py-1 text-xs" />
                                </div>
                                <div className="flex gap-1.5">
                                    <input aria-label="補課連結" placeholder="貼上補課長網址..." value={longUrl} onChange={(e) => { setLongUrl(e.target.value); setShortUrl(""); }} onKeyDown={(e) => e.key === 'Enter' && handleShortenUrl()}
                                        className="flex-1 min-w-0 bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs" />
                                    <button type="button" onClick={handleShortenUrl} disabled={isShortening} className="bg-amber-500 text-slate-900 font-bold rounded px-3 py-1 text-xs whitespace-nowrap disabled:opacity-50">{isShortening ? "縮短中..." : "縮短並套入"}</button>
                                </div>
                                <pre className="whitespace-pre-wrap break-all font-sans text-xs text-slate-200 bg-slate-900 rounded p-2 max-h-48 overflow-auto custom-scrollbar">{leaveMessage}</pre>
                                <button type="button" disabled={!leaveReady} onClick={async () => { await executeCopy(leaveMessage); setLeaveCopied(leaveMessage); }}
                                    className="bg-emerald-600 text-white font-bold rounded py-2 disabled:opacity-40">{leaveCopied === leaveMessage ? "已複製" : "複製請假通知"}</button>
                                {!leaveReady && <p className="text-xs text-rose-300">還需要：{[!leaveDate && "日期", !leaveClass.trim() && "班級", !shortUrl && "補課連結"].filter(Boolean).join("、")}</p>}
                            </div>
                        )}
                        <textarea 
                            ref={templateRef}
                            className="bg-slate-800 border border-slate-600 rounded-lg p-3 text-slate-200 h-44 resize-none outline-none focus:border-amber-500 mt-1"
                            value={templateText}
                            onChange={(e) => setTemplateText(e.target.value)}
                        />
                        <p className="text-xs text-slate-400">點一下插入，產生訊息時會自動換成每位學生的資料：</p>
                        <div className="flex flex-wrap gap-1.5">
                            {INSERT_TAGS.map(tag => (
                                <button
                                    key={tag}
                                    type="button"
                                    onClick={() => insertTag(tag)}
                                    className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-600 rounded-full px-2.5 py-1 transition-colors"
                                >
                                    ＋ {tag}
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={() => setNewTplName("我的訊息")}
                            className="flex items-center justify-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-lg py-2 text-sm font-bold transition-colors"
                        >
                            <SaveIcon size={15} /> 存成我的訊息
                        </button>
                        {newTplName !== null && (
                            <div className="col-span-full flex flex-wrap items-center gap-2 text-sm">
                                <input autoFocus value={newTplName} onChange={(e) => setNewTplName(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && !e.nativeEvent.isComposing && saveAsMyTemplate()}
                                    className="flex-1 min-w-0 bg-slate-900 border border-slate-600 rounded px-2 py-1" />
                                <button type="button" onClick={saveAsMyTemplate} className="bg-amber-500 text-slate-900 font-bold rounded px-3 py-1">
                                    {templates[newTplName.trim()] !== undefined ? "覆蓋儲存" : "儲存"}
                                </button>
                                <button type="button" onClick={() => setNewTplName(null)} className="text-slate-400">取消</button>
                            </div>
                        )}
                    </div>

                    {/* 署名 */}
                    <label className="bg-slate-800 border border-slate-700 rounded-xl p-3 flex items-center gap-2 text-sm">
                        <span className="shrink-0 text-slate-300">署名　by</span>
                        <input value={signature} placeholder="你的名字（留空就不加）"
                            onChange={(e) => { setSignature(e.target.value); localStorage.setItem('app_signature', e.target.value); }}
                            className="flex-1 min-w-0 bg-slate-900 border border-slate-600 rounded px-2 py-1" />
                    </label>

                    {/* 參數設定區 */}
                    <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex flex-col gap-3.5">
                        <div className="flex items-center justify-between">
                            <button type="button" onClick={() => setShowParams(!showParams)} aria-expanded={showParams || showTour}
                                className="flex items-center gap-1.5 text-sm font-semibold text-slate-400 uppercase tracking-wider hover:text-amber-300">
                                <span aria-hidden="true">{showParams || showTour ? "▾" : "▸"}</span>參數設定與班級群組
                            </button>
                            <button 
                                onClick={() => setShowSettings(true)}
                                className="text-xs flex items-center gap-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/40 px-2.5 py-1 rounded-lg font-semibold transition-colors"
                            >
                                <FolderPlusIcon size={14} /> 群組與模板管理
                            </button>
                        </div>

                        {bookColumnWarning && <p className="text-xs text-rose-400 leading-relaxed"><AlertIcon size={13} className="inline mr-1 align-[-2px]" />{bookColumnWarning}</p>}
                        <div className={showParams || showTour ? "flex flex-col gap-3.5" : "hidden"}>
                        <p className="text-xs text-slate-400">點一列，下面的小考／小說標準會自動帶入。</p>
                        {/* 每一列是一個等級：小考、小說標準和時事備註 */}
                        <div className="flex flex-col gap-1 bg-slate-900/60 p-2 rounded-lg border border-slate-700/80">
                            {groupKeys.map(key => {
                                const val = standards[key];
                                const extra = ((val.groupName || "").match(/（(.+)）/) || [])[1];
                                return (
                                    <button type="button" key={key} aria-pressed={todayClass === key} onClick={() => { setTodayClass(key); setDefaultTest(String(val.test)); setDefaultBook(String(val.book)); }}
                                        className={`flex items-center gap-2 text-left text-xs rounded-md px-1.5 py-1 border ${todayClass === key ? "border-amber-400 bg-amber-500/15" : "border-transparent hover:border-slate-600"}`}>
                                        <strong className="text-amber-400 w-14 shrink-0">{key}</strong>
                                        <span className="text-slate-200 w-16 shrink-0">小考 {val.test}</span>
                                        <span className="text-slate-200 w-16 shrink-0">小說 {val.book}</span>
                                        <span className="text-slate-400">{extra}</span>
                                    </button>
                                );
                            })}
                        </div>
                        
                        <div className="flex items-center justify-between gap-2">
                            <label className="text-sm text-slate-300">對應讀本月份:</label>
                            <select 
                                className="bg-slate-700 border border-slate-600 rounded-lg p-1.5 px-3 outline-none text-sm font-semibold text-amber-400"
                                value={month} onChange={e => setMonth(e.target.value)}
                            >
                                {["12","11","10","9","8","7","6","5","4","3","2","1"].map(m => (
                                    <option key={m} value={m}>{m} 月</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <label className="text-xs text-slate-400 whitespace-nowrap">預設小考:</label>
                            <input type="number" className="bg-slate-700 border border-slate-600 rounded-lg p-1.5 w-full outline-none text-sm text-center" value={defaultTest} onChange={e => setDefaultTest(e.target.value)} />
                            <label className="text-xs text-slate-400 whitespace-nowrap ml-1">預設小說:</label>
                            <input type="number" className="bg-slate-700 border border-slate-600 rounded-lg p-1.5 w-full outline-none text-sm text-center" value={defaultBook} onChange={e => setDefaultBook(e.target.value)} />
                        </div>

                        {/* 化簡項目改為按鈕/膠囊切換形式 */}
                        <div className="flex flex-wrap gap-2 pt-1">
                            <button
                                type="button"
                                onClick={() => setIsBroadcast(prev => !prev)}
                                className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                                    isBroadcast 
                                    ? 'bg-amber-500 text-slate-900 border-amber-400 shadow-sm' 
                                    : 'bg-slate-900/60 text-slate-400 border-slate-700 hover:border-slate-500'
                                }`}
                            >
                                {isBroadcast ? <CheckIcon size={13} /> : <CircleIcon size={11} />} 群發模式
                            </button>
                            <button
                                type="button"
                                disabled={isBroadcast}
                                onClick={() => setFilterTest(prev => !prev)}
                                className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                                    isBroadcast ? 'opacity-40 cursor-not-allowed bg-slate-900 text-slate-500 border-slate-800' :
                                    filterTest 
                                    ? 'bg-blue-500 text-white border-blue-400 shadow-sm' 
                                    : 'bg-slate-900/60 text-slate-400 border-slate-700 hover:border-slate-500'
                                }`}
                            >
                                {filterTest ? <CheckIcon size={13} /> : <CircleIcon size={11} />} 小考未達標
                            </button>
                            <button
                                type="button"
                                disabled={isBroadcast}
                                onClick={() => setFilterBook(prev => !prev)}
                                className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                                    isBroadcast ? 'opacity-40 cursor-not-allowed bg-slate-900 text-slate-500 border-slate-800' :
                                    filterBook 
                                    ? 'bg-blue-500 text-white border-blue-400 shadow-sm' 
                                    : 'bg-slate-900/60 text-slate-400 border-slate-700 hover:border-slate-500'
                                }`}
                            >
                                {filterBook ? <CheckIcon size={13} /> : <CircleIcon size={11} />} 小說未達標
                            </button>
                        </div>
                        </div>
                    </div>

                    {/* 聚光燈步驟 3：縮網址 URL 小工具 */}
                    <div id="tour-step-shortener" className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex flex-col gap-2.5">
                        <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-1.5">
                            <LinkIcon size={15} className="text-amber-400" /> 縮網址 URL 小工具
                        </h3>
                        <div className="flex gap-1.5">
                            <input 
                                type="url" 
                                placeholder="貼上長網址 (例如 Dropbox 連結)..."
                                className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-amber-500"
                                value={longUrl}
                                onChange={(e) => setLongUrl(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleShortenUrl()}
                            />
                            <button 
                                onClick={handleShortenUrl}
                                disabled={isShortening}
                                className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-900 font-bold px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors"
                            >
                                {isShortening ? "縮短中..." : "縮短"}
                            </button>
                        </div>
                        {shortUrl && (
                            <div className="flex items-center justify-between bg-slate-900/90 border border-emerald-500/40 rounded-lg px-2.5 py-1.5 text-xs">
                                <span className="text-emerald-400 font-mono truncate mr-2">{shortUrl}</span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                    <button 
                                        onClick={() => {
                                            setTemplateText(prev => prev + (prev.endsWith('\n') || !prev ? '' : '\n') + shortUrl);
                                        }}
                                        className="text-amber-400 hover:text-amber-300 underline text-xs font-semibold"
                                        title="直接插入目前訊息模板尾端"
                                    >
                                        插入模板
                                    </button>
                                    <button 
                                        onClick={() => { executeCopy(shortUrl); alert("已複製短網址！"); }}
                                        className="text-slate-300 hover:text-white p-1"
                                        title="複製短網址"
                                    >
                                        <CopyIcon size={13} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 檔案操作區 */}
                    <div className="flex flex-col gap-2.5">
                        <div className="text-xs text-slate-400 truncate flex justify-between items-center">
                            <span>{fileName ? `已選擇：${fileName}` : "尚未選擇 Excel 檔案"}</span>
                        </div>
                        <div className="flex gap-2">
                            <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="flex-1 flex items-center justify-center gap-1.5 bg-slate-200 hover:bg-white text-slate-900 font-semibold py-2 rounded-lg text-sm transition-colors"
                            >
                                <UploadIcon size={16} /> 選擇 Excel
                            </button>
                            <input type="file" accept=".xlsx, .xls, .csv, .json" className="hidden" ref={fileInputRef} onChange={handleFileUpload} /> 
                            
                            <button 
                                onClick={reloadData}
                                className="flex-1 flex items-center justify-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/50 font-semibold py-2 rounded-lg text-sm transition-colors"
                            >
                                <RotateCwIcon size={16} /> 重新載入
                            </button>
                        </div>
                        
                        {/* 聚光燈步驟 4：歷史紀錄按鈕組 */}
                        <div id="tour-step-history" className="flex flex-col gap-2">
                            <button 
                                onClick={saveToLocalDB}
                                className="w-full flex items-center justify-center gap-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 border border-blue-500/50 font-semibold py-2.5 rounded-lg text-sm transition-colors"
                            >
                                <SaveIcon size={16} /> 將結果儲存至歷史紀錄
                            </button>
                            
                            <button 
                                onClick={() => setShowHistory(true)}
                                className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-semibold py-2.5 rounded-lg text-sm transition-colors"
                            >
                                <HistoryIcon size={16} /> 查看本機歷史紀錄
                            </button>
                        </div>
                    </div>
                </div>

                {/* 右側結果表格 */}
                <div className="flex-1 flex flex-col bg-slate-800 border border-slate-700 rounded-xl overflow-hidden min-h-[400px]">
                    <div className="p-3.5 border-b border-slate-700 font-bold text-white bg-slate-800/50 text-sm flex flex-wrap justify-between items-center gap-2 shrink-0">
                        <span>{rightTitle}</span>
                        <span className="text-xs font-normal text-slate-400"><BulbIcon size={13} className="inline mr-1 align-[-2px]" />提示：支援雙向捲動與欄寬/列高拖曳</span>
                    </div>

                    {/* 班級群組區分切換頁籤 */}
                    <div className="px-3.5 py-2 border-b border-slate-700/80 bg-slate-900/40 flex items-center gap-2 overflow-x-auto custom-scrollbar shrink-0">
                        <span className="text-xs text-slate-400 font-semibold whitespace-nowrap">班級群組區分：</span>
                        <button
                            onClick={() => setSelectedClassFilter("ALL")}
                            className={`px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap transition-colors ${
                                selectedClassFilter === "ALL"
                                ? "bg-amber-500 text-slate-900 shadow-sm"
                                : "bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700"
                            }`}
                        >
                            全部班級 ({branchResults.length})
                        </button>
                        {availableClassGroups.map(cls => {
                            const count = branchResults.filter(r => r.studentClass.toLowerCase() === cls.toLowerCase()).length;
                            const isActive = selectedClassFilter.toLowerCase() === cls.toLowerCase();
                            return (
                                <button
                                    key={cls}
                                    onClick={() => setSelectedClassFilter(cls)}
                                    className={`px-2.5 py-1 rounded-md text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1 ${
                                        isActive
                                        ? "bg-amber-500 text-slate-900 shadow-sm"
                                        : "bg-slate-800 text-amber-400/90 hover:bg-slate-700 border border-slate-700"
                                    }`}
                                >
                                    <span>{cls}</span>
                                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isActive ? 'bg-slate-900/20 text-slate-900' : 'bg-slate-700 text-slate-300'}`}>
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    
                    <div className="flex-1 overflow-auto custom-scrollbar w-full">
                        <table className="text-left border-collapse text-sm table-fixed" style={{ width: `${totalTableWidth}px`, minWidth: '100%' }}>
                            <thead className="sticky top-0 bg-slate-900 border-b border-slate-700 shadow-md z-20">
                                <tr>
                                    <th className="py-2.5 px-3 text-center text-slate-400 font-medium relative select-none" style={{ width: `${colWidths.action}px` }}>
                                        快速操作
                                        <div className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-amber-500/50 transition-colors" onMouseDown={(e) => handleColResize(e, 'action')} title="拖曳調整欄寬" />
                                    </th>
                                    <th className="py-2.5 px-3 text-center text-slate-400 font-medium relative select-none" style={{ width: `${colWidths.mec}px` }}>
                                        學號/項次
                                        <div className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-amber-500/50 transition-colors" onMouseDown={(e) => handleColResize(e, 'mec')} title="拖曳調整欄寬" />
                                    </th>
                                    <th className="py-2.5 px-3 text-slate-400 font-medium relative select-none" style={{ width: `${colWidths.class}px` }}>
                                        班級群組
                                        <div className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-amber-500/50 transition-colors" onMouseDown={(e) => handleColResize(e, 'class')} title="拖曳調整欄寬" />
                                    </th>
                                    <th className="py-2.5 px-3 text-slate-400 font-medium relative select-none" style={{ width: `${colWidths.name}px` }}>
                                        學員姓名 (英)
                                        <div className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-amber-500/50 transition-colors" onMouseDown={(e) => handleColResize(e, 'name')} title="拖曳調整欄寬" />
                                    </th>
                                    <th className="py-2.5 px-3 text-slate-400 font-medium relative select-none" style={{ width: `${colWidths.score}px` }}>
                                        小考/小說成績
                                        <div className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-amber-500/50 transition-colors" onMouseDown={(e) => handleColResize(e, 'score')} title="拖曳調整欄寬" />
                                    </th>
                                    <th className="py-2.5 px-3 text-slate-400 font-medium relative select-none" style={{ width: `${colWidths.preview}px` }}>
                                        生成預覽內容 (可折疊)
                                        <div className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-amber-500/50 transition-colors" onMouseDown={(e) => handleColResize(e, 'preview')} title="拖曳調整欄寬" />
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700/50">
                                {displayedResults.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="p-8 text-center text-slate-500">
                                            {results.length === 0 ? "尚未載入資料或無符合條件之學員" : `目前「${selectedClassFilter}」班級群組無符合條件之學員`}
                                        </td>
                                    </tr>
                                ) : (
                                    displayedResults.map((item, idx) => {
                                        let statusStr = "";
                                        if (isBroadcast) {
                                            statusStr = `班級:${item.studentClass} (群發)`;
                                        } else {
                                            const reasons = [];
                                            if (!item.isTestPassed) reasons.push("單字未達標");
                                            if (!item.isBookPassed) reasons.push("小說未達標");
                                            const reasonDesc = reasons.length ? reasons.join(" & ") : "皆達標";
                                            statusStr = `[${reasonDesc}] 單字:${item.testScore}/${item.passTestScore} | 書:${item.bookScore}/${item.passBookScore}`;
                                        }

                                        const isExpanded = !!expandedRows[idx];
                                        const customHeight = rowHeights[idx] ? `${rowHeights[idx]}px` : 'auto';

                                        return (
                                            <tr 
                                                key={item.studentMec + '-' + idx} 
                                                style={{ height: customHeight }}
                                                className={`transition-colors relative align-top ${item.processed ? 'bg-emerald-900/20' : 'hover:bg-slate-700/30'}`}
                                            >
                                                <td className="py-2.5 px-3 text-center relative" style={{ width: `${colWidths.action}px` }}>
                                                    {item.processed ? (
                                                        <button className="w-full flex items-center justify-center gap-1 bg-emerald-500/25 text-emerald-400 border border-emerald-500/40 py-1 rounded text-xs font-bold pointer-events-none">
                                                            <CheckCircleIcon size={14} /> 已傳送
                                                        </button>
                                                    ) : (
                                                        <button 
                                                            onClick={() => handleCopy(item)}
                                                            className="w-full flex items-center justify-center gap-1 bg-blue-500 text-white py-1.5 rounded text-xs font-bold hover:bg-blue-600 transition-colors shadow-sm"
                                                        >
                                                            <CopyIcon size={14} /> 複製訊息
                                                        </button>
                                                    )}
                                                    <div className="absolute left-0 right-0 bottom-0 h-1.5 cursor-row-resize hover:bg-amber-500/60 transition-colors z-20" onMouseDown={(e) => handleRowResize(e, idx)} title="拖曳調整列高" />
                                                </td>

                                                <td className="py-2.5 px-3 text-center text-slate-400 text-xs font-mono truncate relative" style={{ width: `${colWidths.mec}px` }}>
                                                    {item.studentMec}
                                                    <div className="absolute left-0 right-0 bottom-0 h-1.5 cursor-row-resize hover:bg-amber-500/60 transition-colors z-20" onMouseDown={(e) => handleRowResize(e, idx)} title="拖曳調整列高" />
                                                </td>

                                                <td className="py-2.5 px-3 font-semibold text-xs truncate relative" style={{ width: `${colWidths.class}px` }}>
                                                    <span className="inline-block px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                                                        {item.studentClass}
                                                    </span>
                                                    <div className="absolute left-0 right-0 bottom-0 h-1.5 cursor-row-resize hover:bg-amber-500/60 transition-colors z-20" onMouseDown={(e) => handleRowResize(e, idx)} title="拖曳調整列高" />
                                                </td>

                                                <td className="py-2.5 px-3 font-bold text-slate-200 text-xs truncate relative" style={{ width: `${colWidths.name}px` }}>
                                                    {item.studentName} {item.englishName ? `(${item.englishName})` : ''}
                                                    <div className="absolute left-0 right-0 bottom-0 h-1.5 cursor-row-resize hover:bg-amber-500/60 transition-colors z-20" onMouseDown={(e) => handleRowResize(e, idx)} title="拖曳調整列高" />
                                                </td>

                                                <td className="py-2.5 px-3 text-slate-300 text-xs leading-relaxed relative" style={{ width: `${colWidths.score}px` }}>
                                                    {statusStr}
                                                    <div className="grid grid-cols-2 gap-1 mt-1.5 pb-1">
                                                        {[["test_score", "小考"], ["book", "小說"], ["單字錯", "單字錯"], ["句子錯", "句子錯"], ["老師留言", "備註"]].map(([field, label]) => (
                                                            <label key={field} className={`${field === "老師留言" ? "col-span-2 " : ""}flex items-center gap-1 text-[11px] text-slate-400 whitespace-nowrap`}>
                                                                <span className="w-9 shrink-0">{label}</span>
                                                                <input inputMode={field === "老師留言" ? "text" : "decimal"} aria-label={`${item.studentName} ${label}`} value={excelData[item.rowIndex]?.[fieldKey(excelData[item.rowIndex], field)] ?? ""} onChange={(e) => keyIn(item.rowIndex, field, e.target.value)}
                                                                    className="w-full min-w-0 bg-slate-900 border border-slate-600 rounded px-1 py-0.5 text-xs text-white outline-none focus:border-amber-500" />
                                                            </label>
                                                        ))}
                                                    </div>
                                                    <div className="absolute left-0 right-0 bottom-0 h-1.5 cursor-row-resize hover:bg-amber-500/60 transition-colors z-20" onMouseDown={(e) => handleRowResize(e, idx)} title="拖曳調整列高" />
                                                </td>

                                                <td className="py-2.5 px-3 text-slate-300 relative" style={{ width: `${colWidths.preview}px` }}>
                                                    <div className={`text-xs opacity-90 whitespace-pre-wrap custom-scrollbar pr-1 ${isExpanded ? '' : 'line-clamp-3'}`}>
                                                        {item.generatedText}
                                                    </div>
                                                    <button 
                                                        onClick={() => toggleRowExpand(idx)}
                                                        className="mt-1.5 text-xs text-amber-400 hover:text-amber-300 font-semibold underline underline-offset-2 inline-block focus:outline-none"
                                                    >
                                                        {isExpanded ? <ChevronUpIcon size={12} className="inline mr-0.5" /> : <ChevronDownIcon size={12} className="inline mr-0.5" />}{isExpanded ? "收合內容" : "展開完整內容"}
                                                    </button>
                                                    <div className="absolute left-0 right-0 bottom-0 h-1.5 cursor-row-resize hover:bg-amber-500/60 transition-colors z-20" onMouseDown={(e) => handleRowResize(e, idx)} title="拖曳調整列高" />
                                                </td>
                                            </tr>
                                        )
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-3 border-t border-slate-700 bg-slate-900/50 shrink-0">
                        <button 
                            onClick={handleCopyAll}
                            className="w-full bg-slate-200 hover:bg-white text-slate-900 font-bold py-2.5 rounded-xl transition-colors shadow-lg text-sm"
                        >
                            {selectedClassFilter === "ALL" 
                                ? `一鍵複製全部未達標生成結果 (${displayedResults.length} 筆)` 
                                : `一鍵複製「${selectedClassFilter}」班級群組生成結果 (${displayedResults.length} 筆)`}
                        </button>
                    </div>
                </div>
            </div>

            {/* 設定 Modal */}
            {showSettings && (
                <SettingsModal 
                    startTemplate={showSettings === "templates" ? currentTemplateName : null}
                    baseClasses={baseClasses}
                    classEdits={classEdits}
                    onSaveClasses={(next) => { setClassEdits(next); localStorage.setItem(CLASS_EDITS_KEY, JSON.stringify(next)); }}
                    standards={standards} 
                    templates={templates} 
                    onClose={() => setShowSettings(false)} 
                    onSave={(newStds, newTpls) => {
                        setStandards(newStds);
                        setTemplates(newTpls);
                        localStorage.setItem('app_standards', JSON.stringify(newStds));
                        localStorage.setItem('app_templates', JSON.stringify(newTpls));
                        setShowSettings(false);
                    }}
                />
            )}

            {/* 歷史紀錄 Modal */}
            {showHistory && (
                <HistoryModal onClose={() => setShowHistory(false)} />
            )}

            {/* 聚光燈引導式教學彈窗 */}
            {showTour && (
                <SpotlightTourModal onClose={handleCloseTour} steps={page === "progress" ? PROGRESS_TOUR_STEPS : page === "roster" ? ROSTER_TOUR_STEPS : undefined} />
            )}

            {/* 🚨 操作說明 & 常見問題 Q&A Modal */}
            {showHelpModal && (
                <HelpModal onClose={() => setShowHelpModal(false)} />
            )}
        </div>
    );
}

// --- 操作說明 & 常見問題 Q&A 彈窗元件 ---
function HelpModal({ onClose }) {
    const [searchQuery, setSearchQuery] = useState("");
    const [openIndex, setOpenIndex] = useState(0); // 預設展開第 1 題

    const faqList = [
        {
            cat: "訊息發送",
            q: "Q1：為什麼切換「對應讀本月份」或重新載入後，小說分數顯示為 0 或空白？",
            a: "請確認 Excel 標題列包含 BookScore(月份)（例如 BookScore(11)），且訊息模板內使用 {BookScore} 變數。畫面上方的月份也要選對。若舊模板還寫著 {BookCount}，請改成 {BookScore} 或 {小說分數}。"
        },
        {
            cat: "訊息發送",
            q: "Q2：為什麼學生明明有成績，卻被誤判為「未達標」？",
            a: "常見原因有兩個：1. Excel 中的 test_score 或讀本分數欄位留白、輸入全形數字或填入文字（如「缺考」），系統會防呆視為 0 分；2. Excel 的 class 班級名稱裡沒有等級（100～450），也沒有另外新增同名群組，系統會改套用「預設小考/小說分數」進行篩選。班級名稱含等級（如 350TU）會自動套用該等級標準。"
        },
        {
            cat: "訊息發送",
            q: "Q3：點擊「複製訊息」按鈕後，貼上時卻沒有內容？",
            a: "部分瀏覽器安全性設定或內嵌預覽視窗會限制網頁自動寫入剪貼簿。請確認網址列左側的網站權限是否允許「剪貼簿」存取；若仍受限，可直接從右側表格預覽框手動選取文字複製。"
        },
        {
            cat: "訊息發送",
            q: "Q4：擔心 Excel 欄位名稱打錯或格式不符怎麼辦？",
            a: "直接點擊網頁中的「輸出Excel 範本」按鈕，系統會自動下載標準 .xlsx 範例檔（包含 studentMec、class、studentName、englishName、test_score、BookScore(月份) 等標準表頭），並同步複製格式供直接貼上。"
        },
        {
            cat: "訊息發送",
            q: "Q5：怎麼在訊息裡帶入學生資料？可以改訊息文字嗎？",
            a: "可以直接在左邊的文字框修改。把游標放在要插入的位置，按「＋ 姓名」「＋ 小說分數」等按鈕就會插入標籤。想保留改好的版本，按「存成我的訊息」。"
        },
        {
            cat: "訊息發送",
            q: "Q6：訊息最後的「by 名字」怎麼設定？",
            a: "在左邊「署名」欄填你的名字，每則訊息最後就會加上「by 名字」；留空就不加。署名只存在這台電腦。"
        },
        {
            cat: "訊息發送",
            q: "Q18：請假補課通知要怎麼用？",
            a: "在訊息清單選「請假補課通知」。日期預設今天（可改），點今日帶班班級，貼上補課長網址按「縮短並套入」，再按「複製請假通知」，不需要上傳 Excel。"
        },
        {
            cat: "訊息發送",
            q: "Q7：缺席關懷訊息要怎麼使用？",
            a: "先打電話給家長，沒接通才傳「缺席關懷（先打電話）」。家長回覆之後，再用「缺席關懷（家長回覆後）」。"
        },
        {
            cat: "訊息發送",
            q: "Q8：Excel 的學號開頭 0 不見了怎麼辦？",
            a: "不用手動補。純數字且不到 5 碼的學號，系統會自動在前面補 0 成 5 碼。"
        },
        {
            cat: "班級進度",
            q: "Q9：班級進度要怎麼讓另一台電腦也看到？",
            a: "在「班級進度」按「同步設定」，兩台電腦貼上同一組 Apps Script 網址與密碼。第一台請用資料最正確的電腦連線。不設定的話，資料只存在各自的電腦。"
        },
        {
            cat: "班級進度",
            q: "Q10：班級排程改錯或刪錯了，可以救回來嗎？",
            a: "可以。按「活動排程」旁的時鐘圖示，選排程，找到要的版本按「還原」再確認，只會改回那一個排程。資料發放另有「發放紀錄」。最多保留 30 筆，只存在這台電腦。"
        },
        {
            cat: "班級進度",
            q: "Q11：有另一個活動，可以分開排嗎？",
            a: "可以。按「活動排程」旁的加號，每個排程有自己的班級、分組和每週內容。點標題可收合；結束的按排程右邊的封存盒圖示；資料會保留，按「活動排程」旁的封存盒圖示可查看或取消封存。"
        },
        {
            cat: "班級進度",
            q: "Q12：要怎麼一次加很多班？",
            a: "在排程下方的「新增班級」把要加的班打勾（或按「全選」），按「加入排程」就好。第一週日期預設今天；清單裡沒有的班級，用「手動輸入班級」。"
        },
        {
            cat: "名單對照",
            q: "Q13：名單對照要怎麼放資料？",
            a: "① 實際學生名單：從試算表複製後直接貼上，或選檔案，沒有學號也可以。② 資料庫名單：上傳下載的 CSV 或 Excel。兩份都有同一個月份的 BookScore(月份) 欄，才會比對小說分數。"
        },
        {
            cat: "名單對照",
            q: "Q14：實際名單的姓名是「王O明」，可以比對嗎？",
            a: "可以。O、○ 會當成任意一個字，沒有學號時用姓名加英文名配對。同班有相似姓名時，請確認英文名是否正確。"
        },
        {
            cat: "名單對照",
            q: "Q15：「資料庫沒有」的學生要怎麼處理？",
            a: "用旁邊的「複製姓」或「複製英文名」到「學員明細」查學號，查到後填進「修正後」欄。名單上完全沒有的學生，可以用上方的「新增學生」加入。"
        },
        {
            cat: "名單對照",
            q: "Q16：名單對照怎麼快速修改資料？",
            a: "在「修正後」欄：按 Enter 往下一列，Shift＋Enter 往上一列，Tab 往右一格。不需要輸出的資料按「結果」欄的「刪除」（整筆移除），按錯可按上方的「復原」。分數旁的「複製」可複製單一分數；表頭的「複製整欄」會依畫面順序複製整欄分數（空白保留），可直接貼到試算表。"
        },
        {
            cat: "名單對照",
            q: "Q17：重新整理網頁後，名單對照的資料不見了？",
            a: "目前比對中的名單不會自動保留。離開前請按「儲存紀錄」（匯出時也會自動留一筆），之後在下方歷史紀錄按「載回修改」。"
        },
        {
            cat: "名單對照",
            q: "Q18：名單對照匯出的 Excel 為什麼姓名是「王O明」？",
            a: "為了保護學生個資，匯出檔和歷史紀錄中的姓名都會去識別化；學號保留完整，可以用學號對回資料庫。"
        },
        {
            cat: "共用問題",
            q: "Q19：換一台電腦或改用其他瀏覽器開啟，自訂模板與歷史紀錄不見了？",
            a: "網頁版的自訂模板、班級門檻、署名與歷史紀錄都存在「目前這個瀏覽器的本機空間（LocalStorage）」中。只有「班級進度」在開啟跨電腦同步後會上傳（排程與資料發放狀態，不含學生個資），其他資料不會同步。請固定使用同一台電腦與瀏覽器操作，並避免在無痕模式使用或手動清除瀏覽器網站資料。"
        },
        {
            cat: "共用問題",
            q: "Q20：上傳 Excel 時跳出「Excel 處理模組載入失敗」或縮網址功能無反應？",
            a: "網頁版需透過網路載入 Excel 解析套件（SheetJS）與連線至縮網址服務。請確認網路連線正常，並按 Ctrl + F5（Mac 為 Cmd + Shift + R）強制重新整理網頁；若學校或公司防火牆阻擋外部 CDN，建議切換至手機熱點測試。"
        }
    ];

    // 依關鍵字即時過濾 Q&A
    const filteredFaqs = faqList.filter(
        item =>
            item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.a.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.cat.includes(searchQuery)
    );

    const toggleAccordion = (idx) => {
        setOpenIndex(openIndex === idx ? null : idx);
    };

    return (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
                
                {/* 標題列 (含版本號標示) */}
                <div className="p-5 border-b border-slate-700 flex justify-between items-center bg-slate-800/90 shrink-0">
                    <div className="flex items-center gap-2.5">
                        <BookOpenIcon size={20} className="text-amber-400" />
                        <h2 className="text-lg font-bold text-white">操作說明與常見問題 Q&A</h2>
                        <span className="text-xs font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40 px-2 py-0.5 rounded-full">
                            {APP_VERSION}
                        </span>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <XIcon size={24} />
                    </button>
                </div>

                {/* 捲動內容區 */}
                <div className="p-6 flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-5">
                    
                    {/* 影片教學 */}
                    <video src="tutorial.mp4" poster="tutorial.jpg" controls playsInline preload="none" className="w-full shrink-0 rounded-xl border border-slate-700" />

                    {/* 區塊一：新手 3 條核心懶人包 */}
                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
                        <h3 className="font-bold text-amber-400 text-sm mb-2 flex items-center gap-1.5">
                            <ZapIcon size={14} />老師必看：3 個最關鍵的使用提醒
                        </h3>
                        <ul className="text-xs text-slate-200 space-y-1.5 list-disc pl-4 leading-relaxed">
                            <li>
                                <strong>欄位對齊：</strong>Excel 讀本欄位請命名為 <code className="text-amber-300 bg-slate-900 px-1 rounded">BookScore(月份)</code>，模板變數請統一使用 <code className="text-amber-300 bg-slate-900 px-1 rounded">{"{BookScore}"}</code>（不確定可直接點「輸出Excel 範本」）。
                            </li>
                            <li>
                                <strong>純數字填寫：</strong>成績欄請勿留白或填「缺考」等文字，否則系統將一律防呆視為 <code className="text-amber-300 bg-slate-900 px-1 rounded">0</code> 分並列入未達標名單。
                            </li>
                            <li>
                                <strong>固定設備操作：</strong>自訂模板與歷史紀錄皆保存在<strong>當前瀏覽器本機</strong>，請固定使用同一台電腦與瀏覽器，切勿使用無痕模式或清除網站快取。
                            </li>
                        </ul>
                    </div>

                    {/* 三個分頁的操作步驟 */}
                    <div className="bg-slate-900/60 border border-slate-700 rounded-xl p-4 flex flex-col gap-3 text-xs text-slate-300 leading-relaxed">
                        <h3 className="font-bold text-amber-400 text-sm flex items-center gap-1.5"><CompassIcon size={14} />操作說明：三個分頁怎麼用</h3>
                        {[
                            ["訊息發送", ["按「輸出Excel 範本」，照欄位填好成績後上傳。", "選月份、訊息內容和篩選條件，必要時填署名。", "在右邊按「複製訊息」逐一傳給家長，傳過的會標記「已傳送」。"]],
                            ["班級進度", ["每完成一週就點色塊打勾；打勾就能一次新增多班，也可修改排程內容。", "「活動排程」旁的加號可另開一套；點排程標題可收合，結束的按右邊封存盒圖示。", "「資料發放與回收」記錄各班回條、傳單的狀態。", "要跨電腦看同一份進度時，再開啟同步。"]],
                            ["名單對照", ["放入實際名單和資料庫名單。", "先看「有問題」的學生，查學號、在「修正後」欄修改或新增學生。", "按「匯出 Excel」，要回頭修改就用下方歷史紀錄的「載回修改」。"]]
                        ].map(([tab, steps]) => (
                            <div key={tab}>
                                <b className="text-slate-100">{tab}</b>
                                <ol className="list-decimal pl-5">{steps.map(t => <li key={t}>{t}</li>)}</ol>
                            </div>
                        ))}
                    </div>

                    {/* 區塊二：可搜尋＋摺疊展開 (Accordion) 常見問題 */}
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <h3 className="font-bold text-slate-200 text-sm flex items-center gap-1.5"><HelpIcon size={14} />常見問題排查（點擊展開解答）</h3>
                            <input
                                type="text"
                                placeholder="輸入關鍵字搜尋問題（如：分數、換電腦、複製）..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-slate-900 border border-slate-600 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-amber-500 w-full sm:w-64"
                            />
                        </div>

                        <div className="space-y-2">
                            {filteredFaqs.length === 0 ? (
                                <div className="text-center text-xs text-slate-500 py-6 bg-slate-900/40 rounded-xl border border-slate-700/50">
                                    找不到符合「{searchQuery}」的相關問題，請嘗試其他關鍵字。
                                </div>
                            ) : (
                                filteredFaqs.map((item, idx) => {
                                    const isOpen = openIndex === idx;
                                    return (
                                        <React.Fragment key={item.q}>
                                        {(idx === 0 || filteredFaqs[idx - 1].cat !== item.cat) && (
                                            <h4 className="text-xs font-bold text-amber-400 pt-2">【{item.cat}】</h4>
                                        )}
                                        <div
                                            className={`border rounded-xl transition-colors overflow-hidden ${
                                                isOpen
                                                    ? "bg-slate-900/90 border-amber-500/50"
                                                    : "bg-slate-900/40 border-slate-700 hover:border-slate-600"
                                            }`}
                                        >
                                            <button
                                                onClick={() => toggleAccordion(idx)}
                                                className="w-full text-left p-3.5 flex items-center justify-between gap-3 text-xs font-bold text-slate-100"
                                            >
                                                <span>{item.q}</span>
                                                <span className={`text-amber-400 transition-transform duration-200 shrink-0 ${isOpen ? "rotate-180" : ""}`}><ChevronDownIcon size={14} /></span>
                                            </button>
                                            {isOpen && (
                                                <div className="px-3.5 pb-3.5 pt-1 text-xs text-slate-300 leading-relaxed border-t border-slate-800/80">
                                                    {item.a}
                                                </div>
                                            )}
                                        </div>
                                        </React.Fragment>
                                    );
                                })
                            )}
                        </div>
                    </div>

                    {/* 區塊三：Excel 欄位對照表與版本亮點 */}
                    <div className="bg-slate-900/60 border border-slate-700 rounded-xl p-4 flex flex-col gap-2 text-xs text-slate-300">
                        <h3 className="font-bold text-amber-400 text-sm flex items-center gap-1.5"><ChartIcon size={14} />Excel 欄位對照與功能說明</h3>
                        <p>• <b>學號/項次</b>：請命名為 <code className="text-amber-300">studentMec</code></p>
                        <p>• <b>姓名欄位</b>：請命名為 <code className="text-amber-300">studentName</code>（英文名可選填 <code className="text-amber-300">englishName</code>）</p>
                        <p>• <b>班級欄位</b>：請命名為 <code className="text-amber-300">class</code>（需與「群組與模板管理」設定的班級群組名稱一致）</p>
                        <p>• <b>小考成績</b>：請命名為 <code className="text-amber-300">test_score</code>（模板變數 <code className="text-amber-300">{"{test_score}"}</code>）</p>
                        <p>• <b>讀本分數</b>：請命名為對應月份格式，例如 <code className="text-amber-300">BookScore(11)</code>（模板內請寫 <code className="text-amber-300">{"{BookScore}"}</code>）</p>
                    </div>

                    <img src="meme.jpg" alt="在家窮的好好的，非要出來打工，這下好了，又窮又苦又累" loading="lazy" className="w-full max-w-xs self-center shrink-0 rounded-xl" />

                </div>

                {/* 底部關閉按鈕 */}
                <div className="p-4 border-t border-slate-700 bg-slate-900 flex justify-between items-center shrink-0">
                    <span className="text-xs text-slate-500">輔導小工具 • Web Edition {APP_VERSION}</span>
                    <button
                        onClick={onClose}
                        className="px-6 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-900 text-sm font-bold transition-colors"
                    >
                        我瞭解了
                    </button>
                </div>
            </div>
        </div>
    );
}

// --- 聚光燈引導式教學彈窗組件 ---
const PROGRESS_TOUR_STEPS = [
    {
        targetId: "tour-step-sync", icon: <RotateCwIcon size={22} className="text-amber-400" />, title: "第一步：跨電腦同步（選用）",
        desc: "不設定時，紀錄只存在這台電腦。按「同步設定」貼上 Apps Script 網址與密碼，換電腦就能看到同一份進度。",
        tip: "只同步班級排程、完成打勾與資料發放狀態，不含學生個資。第一台請用資料最正確的電腦連線。"
    },
    {
        targetId: "tour-step-schedule-row", icon: <CalendarIcon size={22} className="text-amber-400" />, title: "第二步：勾選每週進度",
        desc: "每班一列，每個色塊代表一週。完成就點一下打勾，再點一次取消；左邊可以改第一週日期，按叉叉再確認可刪除班級。",
        tip: "滑鼠停在色塊上可看該週工作。白線是今天，紅線是試用期限。"
    },
    {
        targetId: "tour-step-add-class", icon: <PlusIcon size={22} className="text-amber-400" />, title: "第三步：新增班級",
        desc: "勾選班級（可一次多個），或手動輸入新班級；再按「加入排程」。第一週日期預設今天，需要時才改。",
        tip: "新班級也會自動出現在下面的資料發放表。"
    },
    {
        targetId: "tour-step-plan", icon: <EditIcon size={22} className="text-amber-400" />, title: "第四步：自訂排程內容",
        desc: "按排程名稱右邊的鉛筆圖示，可以改排程名稱、期限和每週工作，也能加減週數、新增或刪除分組、把班級移到別組。班級名稱直接在排程左邊點了改。",
        tip: "輸入完點其他地方就會儲存。"
    },
    {
        targetId: "tour-step-progress-history", icon: <HistoryIcon size={22} className="text-amber-400" />, title: "第五步：排程紀錄",
        desc: "按「活動排程」旁的時鐘圖示。修改前的版本會自動保留，也可以加備註手動儲存。按「還原」再確認，就回到那個版本。",
        tip: "紀錄最多 30 筆，只存在這台電腦。"
    },
    {
        targetId: "tour-step-new-schedule", icon: <PlusIcon size={22} className="text-amber-400" />, title: "第六步：新增排程",
        desc: "另一個活動按「活動排程」旁的加號，每個排程有自己的班級、分組和每週內容。",
        tip: "點排程標題可以收合。"
    },
    {
        targetId: "tour-step-archive", icon: <ArchiveIcon size={22} className="text-amber-400" />, title: "第七步：封存排程",
        desc: "活動結束時，按排程右邊的封存盒圖示，再按「確定封存」。資料和紀錄都會保留。",
        tip: "封存不是刪除，隨時可以取回。"
    },
    {
        targetId: "tour-step-archive-list", icon: <ArchiveIcon size={22} className="text-amber-400" />, title: "第八步：看封存紀錄",
        desc: "按「活動排程」旁的封存盒圖示，可以看已封存的排程、按「查看紀錄」，或按「取消封存」放回來。",
        tip: "第一個排程不能永久刪除。"
    },
    {
        targetId: "tour-step-add-material", icon: <FileIcon size={22} className="text-amber-400" />, title: "第九步：新增要發的資料",
        desc: "輸入回條、傳單或說明書的名稱。需要收回的資料，先勾「需要收回」再按新增。",
        tip: "例如：家長試用回條、AI Speak 方案傳單。"
    },
    {
        targetId: "tour-step-materials", icon: <CheckCircleIcon size={22} className="text-amber-400" />, title: "第十步：記錄發放與回收",
        desc: "點各班的按鈕切換狀態：未發 → 已發；回條類再點一次是已收齊。班級名稱下面顯示完成幾項。",
        tip: "班級多的時候，表格可以左右捲動。"
    }
];

function SpotlightTourModal({ onClose, steps }) {
    const [step, setStep] = useState(0);
    const [targetRect, setTargetRect] = useState(null);

    const tourSteps = steps || [
        {
            targetId: "tour-step-export",
            icon: <DownloadIcon size={22} className="text-amber-400" />,
            title: "第一步：一鍵輸出 Excel 範本",
            desc: "第一次使用、還沒有建立成績表嗎？點擊「輸出Excel 範本」，系統會自動下載標準 .xlsx 檔案，並同步複製表頭格式，讓你直接貼上建立學員名單。",
            tip: "提示：範本已內建 studentMec、class、studentName、test_score 與當月 BookScore 欄位。"
        },
        {
            targetId: "tour-step-guide",
            icon: <BookOpenIcon size={22} className="text-amber-400" />,
            title: "第二步：隨時查閱操作說明 & Q&A",
            desc: "對變數語法（如 {studentName}、{BookScore}）或篩選規則有疑問時，隨時點擊這裡查看完整圖文說明、版本資訊與常見問題排解。",
            tip: "提示：若遇到 Excel 格式讀取異常，Q&A 區也有提供快速檢查清單。"
        },
        {
            targetId: "tour-step-shortener",
            icon: <LinkIcon size={22} className="text-amber-400" />,
            title: "第三步：內建縮網址 URL 小工具",
            desc: "需要在通知中附上 Dropbox 或線上測驗連結嗎？直接貼上長網址並點擊「縮短」，即可一鍵轉換為簡潔短網址並自動複製，還能直接插入訊息模板中。",
            tip: "提示：支援雙重備援機制，縮短後的網址可直接貼入家長通知使用。"
        },
        {
            targetId: "tour-step-history",
            icon: <SaveIcon size={22} className="text-amber-400" />,
            title: "第四步：儲存與查閱本機歷史紀錄",
            desc: "批次複製並發送完訊息後，點擊「將結果儲存至歷史紀錄」即可留存當次發送明細；日後需要核對或補發時，點擊「查看本機歷史紀錄」就能隨時調閱。",
            tip: "提示：所有紀錄皆安全儲存在瀏覽器本機空間，不會上傳至外部伺服器。"
        }
    ];

    const current = tourSteps[step];
    const isLastStep = step === tourSteps.length - 1;

    // 計算並追蹤目標元素在畫面上的座標（支援視窗縮放與捲動即時更新）
    useEffect(() => {
        const updatePosition = () => {
            const el = document.getElementById(current.targetId);
            if (el) {
                const rect = el.getBoundingClientRect();
                setTargetRect({
                    top: rect.top - 6,
                    left: rect.left - 6,
                    width: rect.width + 12,
                    height: rect.height + 12
                });
            } else {
                setTargetRect(null);
            }
        };

        const el = document.getElementById(current.targetId);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        updatePosition();
        const timer1 = setTimeout(updatePosition, 120);
        const timer2 = setTimeout(updatePosition, 350);

        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);

        return () => {
            clearTimeout(timer1);
            clearTimeout(timer2);
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
        };
    }, [step, current.targetId]);

    // 計算彈窗的智慧閃避位置（確保在桌面與窄螢幕皆不遮住聚光燈且不超出畫面）
    const getPopoverStyle = () => {
        if (!targetRect) {
            return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 'min(370px, calc(100vw - 32px))' };
        }
        const winW = window.innerWidth;
        const winH = window.innerHeight;
        const cardW = Math.min(370, winW - 32);
        const estCardH = 310;
        const margin = 16;

        // 若目標位於頂部 Header 區域（如輸出Excel 範本、操作說明 & Q&A）
        if (targetRect.top < 85) {
            const topPos = Math.min(targetRect.top + targetRect.height + 14, winH - estCardH - margin);
            const centerLeft = targetRect.left + targetRect.width / 2 - cardW / 2;
            const safeLeft = Math.max(margin, Math.min(centerLeft, winW - cardW - margin));
            return {
                top: `${topPos}px`,
                left: `${safeLeft}px`,
                width: `${cardW}px`
            };
        }

        // 桌面版寬螢幕 (>= 1024px)
        if (winW >= 1024 && targetRect.width < winW * 0.6) {
            if (targetRect.left < winW * 0.45) {
                const safeTop = Math.max(margin, Math.min(targetRect.top - 20, winH - estCardH - margin));
                const safeLeft = Math.min(targetRect.left + targetRect.width + 20, winW - cardW - margin);
                return {
                    top: `${safeTop}px`,
                    left: `${safeLeft}px`,
                    width: `${cardW}px`
                };
            } else {
                const safeLeft = Math.max(margin, targetRect.left - cardW - 24);
                return {
                    top: '50%',
                    left: `${safeLeft}px`,
                    transform: 'translateY(-50%)',
                    width: `${cardW}px`
                };
            }
        }

        // 手機 / 平板窄螢幕 (< 1024px)：自動上下閃避
        const targetBottom = targetRect.top + targetRect.height;
        const spaceBelow = winH - targetBottom;
        const spaceAbove = targetRect.top;

        let topPos;
        if (spaceBelow >= estCardH + margin) {
            topPos = targetBottom + 14;
        } else if (spaceAbove >= estCardH + margin) {
            topPos = targetRect.top - estCardH - 14;
        } else {
            topPos = Math.max(margin, winH - estCardH - margin);
        }

        return {
            top: `${Math.max(margin, Math.min(topPos, winH - estCardH - margin))}px`,
            left: '50%',
            transform: 'translateX(-50%)',
            width: `${cardW}px`
        };
    };

    return (
        <div className="fixed inset-0 z-50 overflow-hidden pointer-events-auto">
            {/* 聚光燈亮框與四周暗幕 */}
            {targetRect ? (
                <div
                    className="fixed rounded-xl border-2 border-amber-400 transition-all duration-300 ease-out pointer-events-none"
                    style={{
                        top: `${targetRect.top}px`,
                        left: `${targetRect.left}px`,
                        width: `${targetRect.width}px`,
                        height: `${targetRect.height}px`,
                        boxShadow: '0 0 0 9999px rgba(2, 6, 23, 0.78), 0 0 24px rgba(251, 191, 36, 0.65)'
                    }}
                />
            ) : (
                <div className="fixed inset-0 bg-slate-950/80" />
            )}

            {/* 導覽說明卡片 */}
            <div
                style={getPopoverStyle()}
                className="fixed z-10 bg-slate-800 border border-slate-600 rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 ease-out"
            >
                {/* 頂部步驟標示 */}
                <div className="px-5 pt-4 pb-2 flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
                        功能導覽 {step + 1} / {tourSteps.length}
                    </span>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors" aria-label="關閉導覽">
                        <XIcon size={18} />
                    </button>
                </div>

                {/* 步驟圖示、文字說明與小提示 */}
                <div className="px-5 py-3 flex flex-col gap-2.5">
                    <div className="flex items-center gap-2.5">
                        <span className="shrink-0">{current.icon}</span>
                        <h3 className="text-base font-bold text-white">{current.title}</h3>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                        {current.desc}
                    </p>
                    {current.tip && (
                        <div className="bg-slate-900/80 border border-amber-500/25 rounded-lg px-3 py-2 text-[11px] text-amber-300/90 leading-relaxed">
                            <BulbIcon size={12} className="inline mr-1 align-[-2px]" />{current.tip}
                        </div>
                    )}
                </div>

                {/* 進度點點（達成以黃色呈現） */}
                <div className="flex items-center justify-center gap-2 py-2.5">
                    {tourSteps.map((_, idx) => (
                        <button
                            key={idx}
                            onClick={() => setStep(idx)}
                            aria-label={`跳至第 ${idx + 1} 步`}
                            className={`h-2 rounded-full transition-all duration-300 ${
                                idx <= step
                                    ? 'w-6 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]'
                                    : 'w-2 bg-slate-600 hover:bg-slate-500'
                            }`}
                        />
                    ))}
                </div>

                {/* 底部操作列：左側略過鍵（淺灰色小字）+ 右側上/下一步 */}
                <div className="px-5 py-3 bg-slate-900/90 border-t border-slate-700 flex items-center justify-between">
                    <button
                        onClick={onClose}
                        className="text-xs text-slate-400 hover:text-slate-200 transition-colors py-1"
                    >
                        略過導覽
                    </button>

                    <div className="flex items-center gap-2">
                        {step > 0 && (
                            <button
                                onClick={() => setStep(step - 1)}
                                className="px-3 py-1.5 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 text-xs font-semibold transition-colors"
                            >
                                上一步
                            </button>
                        )}
                        <button
                            onClick={() => (isLastStep ? onClose() : setStep(step + 1))}
                            className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-900 text-xs font-bold transition-colors shadow"
                        >
                            {isLastStep ? "完成導覽" : "下一步"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- 設定對話框組件 ---
function SettingsModal({ standards, templates, baseClasses, classEdits, onSaveClasses, onClose, onSave, startTemplate }) {
    const [edits, setEdits] = useState(classEdits);
    const [classDraft, setClassDraft] = useState({});
    const membersOf = (key) => isLevelKey(key) ? applyClassEdits([...baseClasses, ...groupList.filter(g => !isLevelKey(g.className)).map(g => g.className)], edits).filter(c => levelIn(c, edits.levels) === Number(key) && classKey(c) !== key) : [];
    const ownGroup = (name) => groupList.find(g => !isLevelKey(g.className) && classKey(g.className) === classKey(name));
    const addClass = (level) => {
        let name = (classDraft[level] || "").trim().toUpperCase();
        if (!name) return;
        if (levelOf(name) !== 999 && levelOf(name) !== Number(level)) { alert(`「${name}」不是 ${level} 等級的班級`); return; }
        setEdits(prev => ({ added: [...prev.added.filter(c => classKey(c) !== classKey(name)), name], removed: prev.removed.filter(k => k !== classKey(name)), levels: { ...prev.levels, [classKey(name)]: String(level) }, branches: withBranch(prev, name) }));
        setClassDraft({ ...classDraft, [level]: "" });
    };
    const removeClass = (name) => {
        setEdits(prev => { const { [classKey(name)]: _, ...branches } = prev.branches || {}; return { ...prev, branches, added: prev.added.filter(c => classKey(c) !== classKey(name)), removed: [...prev.removed, classKey(name)] }; });
        setGroupList(prev => prev.filter(g => isLevelKey(g.className) || classKey(g.className) !== classKey(name)));
    };
    const [groupList, setGroupList] = useState(() => 
        Object.entries(standards).map(([cls, val], idx) => ({
            id: Date.now() + idx,
            className: cls,
            groupNote: val.groupName || `${cls} 班級群組`,
            test: val.test ?? 85,
            book: val.book ?? 6
        }))
    );

    const [newClassName, setNewClassName] = useState("");
    const [newTestScore, setNewTestScore] = useState("85");
    const [newBookScore, setNewBookScore] = useState("6");

    const [localTpls, setLocalTpls] = useState(templates);
    const firstTpl = templates[startTemplate] !== undefined ? startTemplate : Object.keys(templates)[0] || "";
    const [selectedTpl, setSelectedTpl] = useState(firstTpl);
    const [tplNameInput, setTplNameInput] = useState(firstTpl);
    // 從「管理模板」進來的，直接捲到訊息模板管理區
    useEffect(() => { if (startTemplate) document.getElementById("tpl-manager")?.scrollIntoView({ block: "center" }); }, []);
    const [tplContentInput, setTplContentInput] = useState(templates[firstTpl] || "");

    // 最上面那排打的代碼含等級（如 250 SA）時，對應到下面那張等級卡片
    const levelCard = (name) => {
        const level = levelIn(name, edits.levels);
        return groupList.find(g => g.className === String(level));
    };
    // 下拉選單選等級；班級打什麼就顯示什麼，不會自動加數字
    const [pickedLevel, setPickedLevel] = useState("");
    // 分校：有填才記到班級上，可連續新增同一分校
    const [branch, setBranch] = useState("");
    const branchNames = allBranches(edits);
    const [branchDraft, setBranchDraft] = useState("");
    const addBranch = () => {
        const name = branchDraft.trim();
        if (!name) return;
        setEdits(prev => ({ ...prev, branchNames: [...new Set([...(prev.branchNames || []), name])] }));
        setBranch(name);
        setBranchDraft("");
    };
    // 刪掉後那些班級回到自動判斷
    const removeBranch = (name) => {
        setEdits(prev => changeBranch(prev, name, ""));
        setBranch("");
    };
    const renameBranch = () => {
        const name = branchDraft.trim();
        if (!name) { alert("先在欄位打新的分校名稱，再按改名"); return; }
        if (branchNames.includes(name)) { alert(`已經有「${name}」了`); return; }
        setEdits(prev => changeBranch(prev, branch, name));
        setBranch(name);
        setBranchDraft("");
    };
    const withBranch = (prev, name) => branch.trim() ? { ...prev.branches, [classKey(name)]: branch.trim() } : prev.branches;
    const rowName = newClassName.trim();
    const targetFor = (name, level) => /\d{3}/.test(name) ? levelCard(name) : (groupList.find(g => g.className === level) || levelCard(name));
    const target = targetFor(rowName, pickedLevel);
    const fillScores = (name, level) => {
        const card = targetFor(name, level);
        const source = card && (ownGroup(name) || card);
        if (source) { setNewTestScore(String(source.test)); setNewBookScore(String(source.book)); }
    };
    // 選了等級或代碼看得出等級，就自動捲到那張卡片；看不出來就不動
    const targetLevel = target ? target.className : "";
    useEffect(() => {
        if (targetLevel) document.getElementById(`level-card-${targetLevel}`)?.scrollIntoView({ block: "center" });
    }, [targetLevel]);
    const handleRowName = (value) => {
        setNewClassName(value);
        fillScores(value.trim(), pickedLevel);
    };
    const handlePickLevel = (level) => {
        const code = newClassName.replace(/^\s*\d{3}\s*/, "");
        setPickedLevel(level);
        setNewClassName(code);
        fillScores(code.trim(), level);
    };

    const handleAddGroup = () => {
        const cls = rowName.toUpperCase();
        if (target) {
            // 最上面這排只改單一班，沒打班別就不動
            if (!cls || classKey(cls) === target.className) {
                alert("請輸入班級（例如 SU1D）！這裡只會改單一班。");
                return;
            }
            // 打班級代碼：分數跟等級不同時，只記在這一個班
            const name = cls.replace(/^(\d{3})\s*/, "$1 ");
            const test = parseFloat(newTestScore) || 0, book = parseFloat(newBookScore) || 0;
            const differs = test !== Number(target.test) || book !== Number(target.book);
            setEdits(prev => ({ added: [...prev.added.filter(c => classKey(c) !== classKey(name)), name], removed: prev.removed.filter(k => k !== classKey(name)), levels: { ...prev.levels, [classKey(name)]: target.className }, branches: withBranch(prev, name) }));
            setGroupList(prev => [
                ...prev.filter(g => isLevelKey(g.className) || classKey(g.className) !== classKey(name)),
                ...(differs ? [{ id: Date.now(), className: name, groupNote: `${name} 單獨標準`, test, book }] : [])
            ]);
            setNewClassName("");
            setNewTestScore(String(target.test)); setNewBookScore(String(target.book));
            return;
        }
        if (!cls) {
            alert("請輸入班級代碼（例如：300TU）！");
            return;
        }
        if (groupList.some(g => g.className.toUpperCase() === cls)) {
            alert(`班級群組「${cls}」已經存在，請直接於下方列表修改數值！`);
            return;
        }
        setGroupList(prev => [
            ...prev,
            {
                id: Date.now(),
                className: cls,
                groupNote: `${cls} 班級群組`,
                test: parseFloat(newTestScore) || 0,
                book: parseFloat(newBookScore) || 0
            }
        ]);
        setNewClassName("");
    };

    const handleUpdateGroupField = (id, field, value) => {
        setGroupList(prev => prev.map(g => g.id === id ? { ...g, [field]: value } : g));
    };

    const handleRemoveGroup = (id) => {
        if (groupList.length <= 1) {
            alert("至少需要保留一個班級群組設定！");
            return;
        }
        setGroupList(prev => prev.filter(g => g.id !== id));
    };

    const handleSelectTpl = (name) => {
        setSelectedTpl(name);
        setTplNameInput(name);
        setTplContentInput(localTpls[name] || "");
    };

    const handleAddUpdate = () => {
        const name = tplNameInput.trim();
        if (!name) return alert("模板名稱不可為空！");
        setLocalTpls(prev => ({ ...prev, [name]: tplContentInput }));
        setSelectedTpl(name);
        alert(`模板「${name}」已暫存！記得點擊最下方「儲存設定」。`);
    };

    const handleDelete = () => {
        if (!selectedTpl) return;
        if (Object.keys(localTpls).length <= 1) return alert("至少需要保留一個模板！");
        
        const newTpls = { ...localTpls };
        delete newTpls[selectedTpl];
        setLocalTpls(newTpls);
        
        const firstKey = Object.keys(newTpls)[0];
        handleSelectTpl(firstKey);
    };

    const handleSaveAll = () => {
        const formattedStandards = {};
        groupList.forEach(g => {
            const cls = g.className.trim();
            if (cls) {
                formattedStandards[cls] = {
                    test: parseFloat(g.test) || 0,
                    book: parseFloat(g.book) || 0,
                    groupName: g.groupNote.trim() || `${cls} 班級群組`
                };
            }
        });
        onSaveClasses(edits);
        onSave(formattedStandards, localTpls);
    };

    return (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-3xl flex flex-col overflow-hidden shadow-2xl">
                <div className="p-5 border-b border-slate-700 flex justify-between items-center bg-slate-800/80">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <SettingsIcon size={20} className="text-amber-400"/> 系統設定與班級群組管理
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white"><XIcon size={24} /></button>
                </div>
                
                <div className="p-6 flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-6 max-h-[68vh]">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                        <strong className="text-amber-400">分校</strong>
                        <select aria-label="分校" value={branch} onChange={(e) => setBranch(e.target.value)}
                            className="bg-slate-900 border border-amber-500/40 rounded-lg px-2 py-1.5 text-white outline-none focus:border-amber-500">
                            <option value="">全部分校</option>
                            {branchNames.map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                        <input value={branchDraft} placeholder="新分校名稱" aria-label="新分校名稱" onChange={(e) => setBranchDraft(e.target.value)}
                            onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); addBranch(); } }}
                            className="w-28 bg-slate-900 border border-slate-600 rounded-lg px-2 py-1.5 text-white" />
                        <button type="button" onClick={addBranch} className="text-amber-400 font-bold">＋新增分校</button>
                        {branch && <>
                            <button type="button" onClick={renameBranch} className="text-amber-400 font-bold">改名</button>
                            <ConfirmButton key={branch} label="刪除分校" title={`刪除${branch}`} onConfirm={() => removeBranch(branch)} />
                        </>}
                    </div>

                    {/* 📊 班級群組與獨立標準設定區 */}
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                            <label className="font-bold text-slate-200 flex items-center gap-2">
                                <ChartIcon size={15} />班級群組區分與達標標準設定：
                            </label>
                            <span className="text-xs text-slate-400">可為不同班級建立獨立群組門檻</span>
                        </div>

                        {/* 新增群組列 */}
                        <div className="sticky -top-6 z-10 bg-slate-900 border border-amber-500/30 rounded-xl p-3 grid grid-cols-2 sm:flex sm:flex-row sm:flex-wrap gap-2 items-end">
                            <div className="w-full sm:w-auto">
                                <label className="block text-[11px] text-amber-400 font-semibold mb-1">等級</label>
                                <select aria-label="選擇等級" value={target ? target.className : ""} onChange={(e) => handlePickLevel(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-2 py-1.5 text-sm text-white outline-none focus:border-amber-500">
                                    <option value="">選等級</option>
                                    {groupList.filter(g => isLevelKey(g.className)).map(g => <option key={g.id} value={g.className}>{g.className}</option>)}
                                </select>
                            </div>
                            <div className="w-full sm:w-1/4">
                                <label className="block text-[11px] text-amber-400 font-semibold mb-1">班級代碼 (對應 Excel)</label>
                                <input 
                                    type="text" 
                                    placeholder="班級，例如 SU1D" 
                                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-2.5 py-1.5 text-sm text-white outline-none focus:border-amber-500"
                                    value={newClassName}
                                    onChange={(e) => handleRowName(e.target.value)}
                                />
                            </div>
                            <div className="w-full sm:w-1/6">
                                <label className="block text-[11px] text-slate-400 mb-1">小考標準</label>
                                <input 
                                    type="number" 
                                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-2 py-1.5 text-sm text-center text-white outline-none focus:border-amber-500"
                                    value={newTestScore}
                                    onChange={(e) => setNewTestScore(e.target.value)}
                                />
                            </div>
                            <div className="w-full sm:w-1/6">
                                <label className="block text-[11px] text-slate-400 mb-1">小說標準</label>
                                <input 
                                    type="number" 
                                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-2 py-1.5 text-sm text-center text-white outline-none focus:border-amber-500"
                                    value={newBookScore}
                                    onChange={(e) => setNewBookScore(e.target.value)}
                                />
                            </div>
                            <button 
                                type="button"
                                onClick={handleAddGroup}
                                className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold px-3.5 py-1.5 rounded-lg text-sm flex items-center justify-center gap-1 whitespace-nowrap transition-colors"
                            >
                                <PlusIcon size={16} /> {!target ? "新增群組" : !rowName || classKey(rowName) === target.className ? "請輸入班級" : `套用到 ${rowName.toUpperCase()}`}
                            </button>
                        </div>

                        {target && <p className="text-xs text-amber-300">對應到下面的 {target.className} 等級：班級打什麼就顯示什麼，這裡改的分數只影響那一個班。按「儲存設定」才生效。</p>}
                        <p className="text-xs text-slate-400"><span className="inline-block w-3 h-3 rounded-sm bg-fuchsia-600 align-[-1px] mr-1"></span>紫紅底色：標準和等級預設不同的班級（括號是小考／小說）。</p>

                        {/* 已建立的群組卡片清單 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mt-1">
                            {groupList.filter(g => isLevelKey(g.className) || !levelCard(g.className)).map((grp) => (
                                <div key={grp.id} id={`level-card-${grp.className}`} className={`bg-slate-900/60 border rounded-xl p-3 flex flex-col gap-2 transition-colors ${grp.className === targetLevel ? "border-amber-400 ring-2 ring-amber-400" : "border-slate-700 hover:border-slate-500"}`}>
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 flex-1 min-w-0">
                                            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/40 font-bold text-xs shrink-0">
                                                {grp.className}
                                            </span>
                                            <input 
                                                type="text"
                                                className="bg-transparent border-b border-transparent focus:border-slate-500 text-xs text-slate-300 outline-none truncate w-full"
                                                value={grp.groupNote}
                                                onChange={(e) => handleUpdateGroupField(grp.id, 'groupNote', e.target.value)}
                                                placeholder="輸入群組說明..."
                                            />
                                        </div>
                                        <button 
                                            type="button"
                                            onClick={() => handleRemoveGroup(grp.id)}
                                            className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                                            title="刪除此班級群組"
                                        >
                                            <TrashIcon size={15} />
                                        </button>
                                    </div>
                                    {isLevelKey(grp.className) && (
                                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                                            <span className="text-slate-400">班級:</span>
                                            {membersOf(grp.className).filter(c => !branch || branchOf(c, edits) === branch).map(c => (
                                                <React.Fragment key={c}>
                                                <span key={c} className={`border pl-1.5 py-0.5 rounded-md flex items-center ${ownGroup(c) ? "bg-fuchsia-600 border-fuchsia-300 text-white font-bold" : "bg-slate-800 border-slate-600 text-slate-200"}`}>{c}{ownGroup(c) && `（${ownGroup(c).test}/${ownGroup(c).book}）`}
                                                    <button type="button" onClick={() => removeClass(c)} aria-label={`刪除班級 ${c}`} className={`px-1.5 hover:text-rose-200 ${ownGroup(c) ? "text-white" : "text-slate-500"}`}>×</button>
                                                </span>
                                                </React.Fragment>
                                            ))}
                                            <input value={classDraft[grp.className] || ""} placeholder="如 SU1D" aria-label={`新增${grp.className}班級`}
                                                onChange={(e) => setClassDraft({ ...classDraft, [grp.className]: e.target.value })}
                                                onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); addClass(grp.className); } }}
                                                className="w-20 bg-slate-800 border border-slate-600 rounded px-1.5 py-0.5 text-white" />
                                            <button type="button" onClick={() => addClass(grp.className)} className="text-amber-400 font-bold">＋新增</button>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-3 text-xs pt-1 border-t border-slate-800">
                                        <div className="flex items-center gap-1.5 flex-1">
                                            <span className="text-slate-400">小考達標:</span>
                                            <input 
                                                type="number" 
                                                className="w-16 bg-slate-800 border border-slate-600 rounded px-2 py-1 text-center text-white font-semibold outline-none focus:border-amber-500"
                                                value={grp.test}
                                                onChange={(e) => handleUpdateGroupField(grp.id, 'test', e.target.value)}
                                            />
                                            <span className="text-slate-500">分</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 flex-1">
                                            <span className="text-slate-400">小說達標:</span>
                                            <input 
                                                type="number" 
                                                className="w-16 bg-slate-800 border border-slate-600 rounded px-2 py-1 text-center text-white font-semibold outline-none focus:border-amber-500"
                                                value={grp.book}
                                                onChange={(e) => handleUpdateGroupField(grp.id, 'book', e.target.value)}
                                            />
                                            <span className="text-slate-500">分</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <hr className="border-slate-700"/>

                    {/* 📝 訊息模板管理區 */}
                    <div id="tpl-manager" className="flex flex-col gap-3">
                        <label className="flex items-center gap-2 font-bold text-slate-200"><EditIcon size={15} />訊息模板管理區：</label>
                        <div className="flex flex-col md:flex-row gap-4 h-auto md:h-64">
                            <div className="w-full md:w-1/3 h-32 md:h-auto border border-slate-700 rounded-lg overflow-y-auto custom-scrollbar bg-slate-900/50 p-2">
                                {Object.keys(localTpls).map(name => (
                                    <div 
                                        key={name} 
                                        onClick={() => handleSelectTpl(name)}
                                        className={`p-2 rounded cursor-pointer text-sm mb-1 truncate ${selectedTpl === name ? 'bg-amber-500 text-slate-900 font-bold' : 'hover:bg-slate-700 text-slate-300'}`}
                                    >
                                        {name}
                                    </div>
                                ))}
                            </div>
                            <div className="w-full md:w-2/3 flex flex-col gap-2 mt-4 md:mt-0">
                                <input 
                                    type="text" placeholder="新模板名稱" 
                                    className="bg-slate-900 border border-slate-600 rounded-lg p-2 text-slate-200 text-sm outline-none focus:border-amber-500"
                                    value={tplNameInput} onChange={e => setTplNameInput(e.target.value)}
                                />
                                <textarea 
                                    placeholder="在此輸入模板內容..." 
                                    className="flex-1 min-h-[120px] bg-slate-900 border border-slate-600 rounded-lg p-3 text-slate-200 text-sm resize-none outline-none focus:border-amber-500 custom-scrollbar"
                                    value={tplContentInput} onChange={e => setTplContentInput(e.target.value)}
                                />
                                <div className="flex gap-2 mt-1">
                                    <button onClick={handleAddUpdate} className="flex-1 bg-slate-700 hover:bg-slate-600 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-1 transition-colors"><PlusIcon size={16}/> 新增/更新</button>
                                    <button onClick={handleDelete} className="flex-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/30 py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-1 transition-colors"><TrashIcon size={16}/> 刪除</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-5 border-t border-slate-700 flex justify-end gap-3 bg-slate-900">
                    <button onClick={onClose} className="px-6 py-2 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors font-semibold">取消</button>
                    <button onClick={handleSaveAll} className="px-6 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold transition-colors shadow-lg">儲存設定</button>
                </div>
            </div>
        </div>
    );
}

// --- 歷史紀錄檢視對話框組件 ---
function HistoryModal({ onClose }) {
    const [history, setHistory] = useState([]);
    const [selectedIdx, setSelectedIdx] = useState(null);

    useEffect(() => {
        try {
            const data = JSON.parse(localStorage.getItem('app_history') || '[]');
            setHistory(data);
            if (data.length > 0) setSelectedIdx(0);
        } catch (e) {
            console.error(e);
        }
    }, []);

    const selectedRecord = selectedIdx !== null ? history[selectedIdx] : null;

    let detailStr = "";
    if (selectedRecord) {
        detailStr = `【儲存時間】\n${selectedRecord.date}\n\n【儲存的模板內容】\n${selectedRecord.template}\n\n${"=".repeat(40)}\n【學員生成紀錄】\n`;
        selectedRecord.records.forEach(rec => {
            const statusStr = rec.processed ? "[已處理]" : "[未處理]";
            detailStr += `${statusStr} 學號: ${rec.studentMec || 'N/A'} | 班級: ${rec.studentClass || 'N/A'} | 姓名: ${rec.studentName || 'N/A'} | 小考成績: ${rec.testScore || 0} | 小說分數: ${rec.bookScore || 0}\n`;
            detailStr += `內容: ${rec.generatedText}\n${"-".repeat(30)}\n`;
        });
    }

    return (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden shadow-2xl">
                <div className="p-5 border-b border-slate-700 flex justify-between items-center bg-slate-800/80">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2"><HistoryIcon size={20} className="text-blue-400"/> 本機歷史紀錄檢視</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white"><XIcon size={24} /></button>
                </div>
                
                <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                    <div className="w-full md:w-1/3 h-1/3 md:h-full border-b md:border-b-0 md:border-r border-slate-700 overflow-y-auto custom-scrollbar p-3 bg-slate-900/30">
                        <div className="font-bold text-slate-300 mb-3 ml-1 text-sm">已儲存的歷史批次紀錄：</div>
                        {history.length === 0 ? (
                            <div className="text-slate-500 text-sm p-2">尚無歷史紀錄。</div>
                        ) : (
                            history.map((h, i) => (
                                <div 
                                    key={i} 
                                    onClick={() => setSelectedIdx(i)}
                                    className={`p-3 rounded-lg cursor-pointer mb-2 border transition-colors ${selectedIdx === i ? 'bg-blue-500/20 border-blue-500/50 text-blue-100' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                                >
                                    <div className="text-xs font-mono text-slate-500 mb-1">{h.date}</div>
                                    <div className="text-sm truncate">模板: {h.template.substring(0, 20)}...</div>
                                    <div className="text-xs mt-1 text-amber-400/80">共 {h.records.length} 筆紀錄</div>
                                </div>
                            ))
                        )}
                    </div>
                    
                    <div className="w-full md:w-2/3 h-2/3 md:h-full p-4 bg-slate-900">
                        <textarea 
                            readOnly
                            className="w-full h-full bg-slate-800/50 border border-slate-700 rounded-xl p-4 text-slate-300 text-sm font-mono resize-none outline-none custom-scrollbar whitespace-pre-wrap"
                            value={detailStr}
                            placeholder="點擊左側紀錄以檢視詳細內容與模板..."
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
