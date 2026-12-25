// 班級進度分頁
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
