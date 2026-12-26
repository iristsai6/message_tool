// 班級進度的儲存與跨電腦同步
// --- 班級進度的儲存與跨電腦同步（Google Apps Script，程式在 gas/Code.gs） ---
const MATERIALS_KEY = 'app_materials';
const PLAN_KEY = 'app_schedule_plan';
const EXTRA_KEY = 'app_extra_activities'; // 第二個以後的活動：[{ id, plan, schedule }]
const COLLAPSED_KEY = 'app_schedule_collapsed'; // 收合中的活動，只存在這台電腦
const SYNC_KEY = 'app_sync_config'; // { url, password }，只存在各台電腦的瀏覽器
const SYNC_INTERVAL = 30000;
const TESTS_KEY = 'app_class_tests'; // 高中班導師填的小考標準：{ 班級: 分數 }

const readJson = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
};
const loadLocalProgress = () => ({
    schedule: readJson(SCHEDULE_KEY, DEFAULT_SCHEDULE),
    materials: readJson(MATERIALS_KEY, []),
    plan: readJson(PLAN_KEY, DEFAULT_PLAN),
    extra: readJson(EXTRA_KEY, []),
    tests: readJson(TESTS_KEY, {})
});
const saveLocalProgress = (data) => {
    localStorage.setItem(SCHEDULE_KEY, JSON.stringify(data.schedule));
    localStorage.setItem(MATERIALS_KEY, JSON.stringify(data.materials));
    localStorage.setItem(PLAN_KEY, JSON.stringify(data.plan || DEFAULT_PLAN));
    localStorage.setItem(EXTRA_KEY, JSON.stringify(data.extra || []));
    if (data.tests) localStorage.setItem(TESTS_KEY, JSON.stringify(data.tests));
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

    const change = (fn, keepHistory = true) => {
        const s = sync.current;
        if (keepHistory) addHistory(s.config ? s.queue.reduce((d, f) => f(d), s.base) : loadLocalProgress());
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

// 內容同 gas/README.md，改一邊要記得改另一邊
function SyncSteps({ onClose }) {
    const code = "text-amber-300";
    return (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
            <div role="dialog" aria-label="同步設定步驟" onClick={(e) => e.stopPropagation()} className="bg-slate-800 border border-slate-600 rounded-2xl w-full max-w-lg max-h-[85vh] flex flex-col">
                <div className="flex items-center justify-between p-4 border-b border-slate-700">
                    <h3 className="font-bold text-slate-100">班級進度跨電腦同步：設定步驟</h3>
                    <button type="button" onClick={onClose} aria-label="關閉" className="text-slate-400 hover:text-white"><XIcon size={20} /></button>
                </div>
                <div className="p-4 overflow-y-auto custom-scrollbar flex flex-col gap-3 text-sm text-slate-300 leading-relaxed">
                    <p>只同步班級排程、完成打勾、資料發放狀態與高中班小考標準。學生姓名、成績、帳號都不會上傳。</p>
                    <ol className="list-decimal pl-5 flex flex-col gap-2">
                        <li>用你的 Google 帳號開一份新的試算表。</li>
                        <li>點「擴充功能」→「Apps Script」，把編輯器裡原本的內容清掉，貼上 <a href="https://github.com/iristsai6/message_tool/blob/main/gas/Code.gs" target="_blank" rel="noreferrer" className="text-sky-300 underline">Code.gs</a> 全部內容，按儲存。</li>
                        <li>左側齒輪「專案設定」→「指令碼屬性」→ 新增屬性：名稱 <code className={code}>SYNC_PASSWORD</code>，值是你自訂的密碼（至少 8 碼，不要用其他網站的密碼）。</li>
                        <li>右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」。
                            <ul className="list-disc pl-5"><li>執行身分：我</li><li>誰可以存取：所有人</li></ul>
                        </li>
                        <li>按「部署」並完成授權，複製「網頁應用程式網址」（結尾是 <code className={code}>/exec</code>）。</li>
                        <li>打開小工具 →「班級進度」→「同步設定」，貼上網址、輸入密碼，按「連線」。</li>
                    </ol>
                    <p><b className="text-slate-100">第一台請用資料最正確的那台電腦。</b>第一台會把它的資料上傳；之後連線的電腦會改用雲端資料。</p>
                    <ul className="list-disc pl-5">
                        <li>網址和密碼不要外傳，拿到的人可以看和改進度。</li>
                        <li>之後修改 <code className={code}>Code.gs</code>，要到「部署」→「管理部署作業」→ 編輯 → 版本選「新版本」，網址才會套用新程式。</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}

function SyncPanel({ config, status, onConnect, onRefresh }) {
    const [open, setOpen] = useState(false);
    const [url, setUrl] = useState(config ? config.url : "");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [showSteps, setShowSteps] = useState(false);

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
                    <p className="w-full text-xs text-slate-400">雲端已有資料時，連線後這台電腦會改用雲端資料。
                        <button type="button" onClick={() => setShowSteps(true)} className="ml-2 inline-flex items-center gap-1 text-xs font-bold text-amber-300 border border-amber-500/40 rounded px-2 py-1 hover:bg-amber-500/10"><HelpIcon size={12} />設定步驟</button>
                    </p>
                </form>
            )}
            {showSteps && <SyncSteps onClose={() => setShowSteps(false)} />}
        </div>
    );
}
