// AI Speak 排程：甘特圖、排程編輯、歷史紀錄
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
    // 左右拖色塊：整班排程以「週」為單位移動；沒有拖動就是原本的打勾
    const [drag, setDrag] = useState(null); // { name, weeks }
    const dragRef = React.useRef(null);
    const isoDay = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
    const shifted = (row) => drag && drag.name === row.name ? isoDay(dayNo(row.demo) + drag.weeks * 7) : row.demo;
    const startDrag = (e, name) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = { name, x: e.clientX, weeks: 0, moved: false };
    };
    const moveDrag = (e) => {
        const d = dragRef.current;
        if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const dx = e.clientX - d.x;
        if (Math.abs(dx) > 5) d.moved = true;
        if (!d.moved) return;
        d.weeks = Math.round(dx / (7 * DAY));
        setDrag({ name: d.name, weeks: d.weeks });
    };
    const endDrag = () => {
        const d = dragRef.current;
        if (d && d.weeks) patch(d.name, r => ({ demo: isoDay(dayNo(r.demo) + d.weeks * 7) }));
        setDrag(null);
    };
    const cancelDrag = () => { dragRef.current = null; setDrag(null); };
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
                                        <input type="date" value={shifted(row)} onChange={(e) => { const demo = e.target.value; if (demo) patch(row.name, () => ({ demo })); }}
                                            className="bg-slate-900 border border-slate-600 rounded px-1 text-xs" />
                                        <ConfirmButton label={<XIcon size={13} />} title="刪除班級" onConfirm={() => removeRow(row.name)} />
                                    </div>
                                    <div className="relative h-8" style={{ width }}>
                                        {group.steps.map(([label, detail], i) => {
                                            const start = dayNo(shifted(row)) + i * 7;
                                            const done = !!row.done[i];
                                            const current = today >= start && today < start + 7;
                                            return (
                                                <button key={i} onClick={() => { const dragged = dragRef.current && dragRef.current.moved; dragRef.current = null; if (!dragged) patch(row.name, r => ({ done: { ...r.done, [i]: !done } })); }}
                                                    onPointerDown={(e) => startDrag(e, row.name)} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={cancelDrag}
                                                    title={`第 ${i + 1} 週（${shortDate(start)}–${shortDate(start + 6)}）${detail}`}
                                                    className={`absolute top-1 h-6 select-none cursor-grab active:cursor-grabbing rounded border text-[11px] whitespace-nowrap overflow-hidden ${WEEK_COLORS[i % WEEK_COLORS.length]} ${current ? "ring-2 ring-white/70" : ""} ${done ? "font-bold" : "opacity-60"}`}
                                                    style={{ left: x(start) + 1, width: 7 * DAY - 2, touchAction: "pan-y" }}>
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
            <p className="text-xs text-slate-400">打勾的是已完成，點色塊可切換；左右拖色塊可改該班的日期（一次一週）；滑鼠停在色塊上看該週工作。白線是今天，紅線是該組的試用期限。</p>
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
