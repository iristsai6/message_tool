// 資料發放進度分頁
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
