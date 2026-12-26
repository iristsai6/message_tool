// 操作說明、Q&A、引導教學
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
            a: "常見原因有兩個：1. Excel 中的 test_score 或讀本分數欄位留白、輸入全形數字或填入文字（如「缺考」），系統會防呆視為 0 分；2. Excel 的 class 班級名稱不是內建班級、名稱裡沒有等級（100～450），也沒有另外新增同名群組，系統會改套用「預設小考/小說分數」進行篩選。內建班級（如 SA2F、ASU1I）與名稱含等級的班級（如 350TU）會自動套用該等級標準。"
        },
        {
            cat: "訊息發送",
            q: "Q3：點擊「複製訊息」按鈕後，貼上時卻沒有內容？",
            a: "部分瀏覽器安全性設定或內嵌預覽視窗會限制網頁自動寫入剪貼簿。請確認網址列左側的網站權限是否允許「剪貼簿」存取；若仍受限，可直接從右側表格預覽框手動選取文字複製。"
        },
        {
            cat: "訊息發送",
            q: "Q4：擔心 Excel 欄位名稱打錯或格式不符怎麼辦？",
            a: "直接點擊網頁中的「輸出Excel 範本」按鈕，系統會自動下載 .xlsx 範例檔（固定有 studentMec、class、studentName、test_score、BookScore(月份)，其他欄位依目前模板的標籤增減），並同步複製格式供直接貼上。"
        },
        {
            cat: "訊息發送",
            q: "Q5：怎麼在訊息裡帶入學生資料？可以改訊息文字嗎？",
            a: "可以直接在左邊的文字框修改。把游標放在要插入的位置，按「＋ 姓名」「＋ 小說分數」等按鈕就會插入標籤。想保留改好的版本，按「存成我的訊息」；要改名或刪除，按右上的「管理模板」。"
        },
        {
            cat: "訊息發送",
            q: "Q6：訊息最後的「by 名字」怎麼設定？",
            a: "在訊息下拉選單上方的「署名」欄填你的名字，每則訊息最後就會加上「by 名字」；留空就不加。署名只存在這台電腦。"
        },
        {
            cat: "訊息發送",
            q: "Q18：請假補課通知要怎麼用？",
            a: "在訊息清單選「請假補課通知」。日期預設今天（可改），從下拉選單選今日帶班班級（下面「選擇班級」選過會自動帶入），貼上補課長網址按「縮短並套入」，再按「複製請假通知」，不需要上傳 Excel。"
        },
        {
            q: "要給 GPT 寫訊息，怎麼複製資料？",
            a: "模板選「給 GPT 的資料」（開啟時預設）。上傳 Excel 後，在確認區補上小考、小說、單字錯、句子錯和備註，按「複製訊息」就只會複製資料，中文名不含姓。"
        },
        {
            q: "不上傳 Excel，可以直接複製訊息嗎？",
            a: "可以。選模板後，在訊息框下面填姓名、班級等欄位，按「複製訊息」，署名會自動附在最後。請假補課通知用它自己的「複製請假通知」按鈕。"
        },
        {
            cat: "訊息發送",
            q: "分校和班級怎麼管理？",
            a: "上方下拉選單切換分校。在「參數設定與班級群組」按「班級群組管理」，可新增班級，以及新增、改名、刪除分校。內建光華、自由、巨蛋、高中-中正的班級。"
        },
        {
            cat: "訊息發送",
            q: "高中班的小考標準要填在哪裡？",
            a: "名單裡有還沒填的高中班時，左邊會出現輸入格，填完按 Enter。之後要修改，到「班級群組管理」的該班卡片改，再按「儲存設定」。有在「班級進度」開啟同步的話，各台電腦會看到同一個分數；沒填之前暫用「預設小考」分數。"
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
            cat: "班級進度",
            q: "Q12-1：臨時調課，怎麼改某一班的排程日期？",
            a: "在甘特圖上左右拖那一班的任一色塊，整班排程會一次移一週，打勾紀錄會保留；拖回去就復原。要改到特定某一天，用班級左邊的日期欄。"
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
                            ["班級進度", ["每完成一週就點色塊打勾；臨時調課時左右拖色塊，整班排程一次移一週；打勾就能一次新增多班，也可修改排程內容。", "「活動排程」旁的加號可另開一套；點排程標題可收合，結束的按右邊封存盒圖示。", "「資料發放與回收」記錄各班回條、傳單的狀態。", "要跨電腦看同一份進度時，再開啟同步。"]],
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
                        <p>• <b>班級欄位</b>：請命名為 <code className="text-amber-300">class</code>（需與「班級群組管理」設定的班級群組名稱一致）</p>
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
        tip: "只同步班級排程、完成打勾、資料發放狀態與高中班小考標準，不含學生個資。第一台請用資料最正確的電腦連線。"
    },
    {
        targetId: "tour-step-schedule-row", icon: <CalendarIcon size={22} className="text-amber-400" />, title: "第二步：勾選每週進度",
        desc: "每班一列，每個色塊代表一週。完成就點一下打勾，再點一次取消；左右拖色塊可改該班排程日期（一次一週）；左邊可以改第一週日期，按叉叉再確認可刪除班級。",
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
