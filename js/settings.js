// 系統設定與班級群組、歷史紀錄彈窗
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
