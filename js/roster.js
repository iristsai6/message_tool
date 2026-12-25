// 名單對照分頁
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
