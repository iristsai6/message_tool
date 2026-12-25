// 訊息模板管理彈窗
function TemplateModal({ templates, startTemplate, onClose, onSave }) {
    const [localTpls, setLocalTpls] = useState(templates);
    const firstTpl = templates[startTemplate] !== undefined ? startTemplate : Object.keys(templates)[0] || "";
    const [selectedTpl, setSelectedTpl] = useState(firstTpl);
    const [tplNameInput, setTplNameInput] = useState(firstTpl);
    const [tplContentInput, setTplContentInput] = useState(templates[firstTpl] || "");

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
        alert(`模板「${name}」已暫存！記得點擊最下方「儲存」。`);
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

    // 按「儲存」時一併收下還沒按「新增/更新」的修改
    const save = () => {
        const name = tplNameInput.trim();
        onSave(name && tplContentInput.trim() ? { ...localTpls, [name]: tplContentInput } : localTpls, name);
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
            <div role="dialog" aria-label="訊息模板管理" className="bg-slate-800 border border-slate-600 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
                <div className="flex items-center justify-between p-5 border-b border-slate-700">
                    <h3 className="flex items-center gap-2 font-bold text-lg text-slate-100"><FileIcon size={18} className="text-amber-400" />訊息模板管理</h3>
                    <button type="button" onClick={onClose} aria-label="關閉" className="text-slate-400 hover:text-white"><XIcon size={22} /></button>
                </div>
                <div className="p-5 overflow-y-auto custom-scrollbar">
                    <div className="flex flex-col gap-3">
                        <div className="flex flex-col md:flex-row gap-4 h-auto md:h-80">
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
                    <button type="button" onClick={onClose} className="px-6 py-2 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 font-semibold">取消</button>
                    <button type="button" onClick={save} className="px-6 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold">儲存</button>
                </div>
            </div>
        </div>
    );
}
