// 主畫面（訊息發送）與啟動；其他功能在 js/ 資料夾，index.html 依序載入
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
    
    // 班級進度與高中班小考標準共用同一套同步
    const shared = useSharedProgress();
    const tests = { ...readJson(TESTS_KEY, {}), ...shared.data.tests };
    const saveTests = (patch) => shared.change(d => ({ ...d, tests: { ...readJson(TESTS_KEY, {}), ...d.tests, ...patch } }), false);
    const testsKey = JSON.stringify(tests);
    const standardsNow = useMemo(() => Object.fromEntries(Object.entries(standards).map(([k, v]) => {
        if (!isHighClass(k, classEdits)) return [k, v];
        const { test, ...rest } = v;
        return [k, tests[classKey(k)] != null ? { ...rest, test: tests[classKey(k)] } : rest];
    })), [standards, testsKey, classEdits]);

    const [excelData, setExcelData] = useState([]);
    const keyingRef = useRef(false); // 在確認區打字時，不要收合已展開的列
    // 署名：每則訊息最後附上「by 姓名」，只存在這台電腦
    const [signature, setSignature] = useState(() => localStorage.getItem('app_signature') || "");
    const [fileName, setFileName] = useState("");
    const [results, setResults] = useState([]);
    
    const [showSettings, setShowSettings] = useState(false);
    const [showTemplates, setShowTemplates] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [showHelpModal, setShowHelpModal] = useState(false);
    const [showTour, setShowTour] = useState(false);
    const [showParams, setShowParams] = useState(false); // 參數面板預設收合
    const [showLevels, setShowLevels] = useState(false); // 等級清單也預設收合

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
        // v3.1.9：加入高中班；自己建的「高中-光華」改成「高中-中正」
        if (!localStorage.getItem('app_high_school')) {
            const saved = readJson('app_standards', null);
            if (saved) {
                HIGH_CLASSES.forEach(c => { if (!saved[c]) saved[c] = defaultStandards[c]; });
                localStorage.setItem('app_standards', JSON.stringify(saved));
                setStandards(saved);
            }
            const edits = readJson(CLASS_EDITS_KEY, null);
            if (edits) {
                const next = changeBranch(edits, "高中-光華", "高中-中正");
                localStorage.setItem(CLASS_EDITS_KEY, JSON.stringify(next));
                setClassEdits(next);
            }
            localStorage.setItem('app_high_school', 'true');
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
            const clsStd = findStandard(standardsNow, studentClass, classEdits.levels);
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
    }, [excelData, templateText, month, defaultTest, defaultBook, isBroadcast, filterTest, filterBook, standardsNow, signature, leaveDate, shortUrl, classEdits]);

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

    // 下面選了班級，請假補課通知的班級也一起帶入（通知那邊仍可另外改）
    useEffect(() => { if (todayClass) setLeaveClass(todayClass); }, [todayClass]);

    // 選了今天帶的班級，下面的小考／小說標準自動帶入
    useEffect(() => {
        if (!todayClass) return;
        const std = findStandard(standardsNow, todayClass, classEdits.levels);
        if (std.test !== undefined) setDefaultTest(String(std.test));
        else if (isHighClass(todayClass, classEdits)) setDefaultTest("85");
        if (std.book !== undefined) setDefaultBook(String(std.book));
    }, [todayClass, standardsNow, classEdits]);

    // 依班級群組區分顯示的篩選清單
    const availableClassGroups = useMemo(() => {
        const set = new Set([...Object.keys(standards).filter(k => !isLevelKey(k) && !HIGH_CLASSES.includes(k)), ...results.map(r => r.studentClass)]);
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
        ...TABLE_CLASSES,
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
    // 名單裡的高中班若還沒填小考標準，先提醒導師填
    const missingTests = [...new Map(excelData.map(row => String(Object.entries(row).find(([k]) => k.toLowerCase().trim() === "class")?.[1] || "").trim())
        .filter(c => c && isHighClass(c, classEdits) && findStandard(standardsNow, c, classEdits.levels).test === undefined)
        .map(c => [classKey(c), c])).values()];
    const leaveReady = leaveClass.trim() && leaveDate && shortUrl;
    const leaveMessage = templateText
        .split("{日期}").join(formatLeaveDate(leaveDate) || "{日期}")
        .split("{班級}").join(leaveClass.trim() || "{班級}")
        .split("{補課連結}").join(shortUrl || "{補課連結}")
        + (signature.trim() ? `\n\nby ${signature.trim()}` : "");

    // 其他模板直接複製：模板裡用到的標籤各給一格（日期自動帶今天、名字由姓名取得），署名附在最後
    const [fill, setFill] = useState({});
    const [directCopied, setDirectCopied] = useState("");
    const tagOf = (t) => (t === "名字" ? "姓名" : t);
    const directSource = toChineseTags(templateText);
    const fillTags = [...new Set((directSource.match(/\{[^{}\n]+\}/g) || []).map(t => tagOf(t.slice(1, -1).trim())))].filter(t => t !== "日期");
    const fillValue = (tag) => String((tag === "班級" ? leaveClass : fill[tag]) || "").trim();
    const OPTIONAL_TAGS = ["單字錯", "句子錯", "老師留言", "加強項目"]; // 可以留白
    const missingFill = fillTags.filter(t => !OPTIONAL_TAGS.includes(t) && !fillValue(t));
    const directMessage = directSource.replace(/\{([^{}\n]+)\}/g, (match, name) => {
        const tag = name.trim();
        if (tag === "日期") return formatLeaveDate(todayInput());
        if (tag === "名字") return givenName(fillValue("姓名"));
        return fillValue(tagOf(tag)) || (["單字錯", "句子錯"].includes(tag) ? "＿" : "");
    }) + (signature.trim() ? `\n\nby ${signature.trim()}` : "");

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
                        onChange={(e) => { if (e.target.value === "__manage") { setShowSettings(true); return; } setBranchFilter(e.target.value); setSelectedClassFilter("ALL"); setLeaveClass(""); setTodayClass(""); }}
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

            <div className={page === "progress" ? "w-full" : "hidden"}><ProgressTab touring={showTour && page === "progress"} shared={shared} /></div>
            <div className={page === "roster" ? "w-full" : "hidden"}><RosterTab /></div>

            {/* Main Content Splitter */}
            <div className={page === "messages" ? "flex flex-col lg:flex-row gap-6 flex-1 w-full" : "hidden"}>
                
                {/* 左側面板 */}
                <div className="w-full lg:w-96 flex flex-col gap-4 shrink-0 pr-0 lg:pr-2">
                    
                    {/* 模板選擇與編輯 */}
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                            <label className="font-bold text-slate-300">選一則訊息，可直接修改文字</label>
                            <button type="button" onClick={() => setShowTemplates(true)}
                                className="shrink-0 text-xs flex items-center gap-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/40 px-2.5 py-1 rounded-lg font-semibold transition-colors">
                                <FileIcon size={14} /> 管理模板
                            </button>
                        </div>
                        {/* 署名 */}
                        <label className="bg-slate-800 border border-slate-700 rounded-xl p-3 flex items-center gap-2 text-sm">
                            <span className="shrink-0 text-slate-300">署名　by</span>
                            <input value={signature} placeholder="你的名字（留空就不加）"
                                onChange={(e) => { setSignature(e.target.value); localStorage.setItem('app_signature', e.target.value); }}
                                className="flex-1 min-w-0 bg-slate-900 border border-slate-600 rounded px-2 py-1" />
                        </label>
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
                                <div className="flex gap-1.5">
                                    <select aria-label="今日帶班班級" value={leaveClasses.includes(leaveClass) ? leaveClass : ""} onChange={(e) => setLeaveClass(e.target.value)}
                                        className="flex-1 min-w-0 bg-slate-700 border border-slate-600 rounded-lg p-1.5 px-3 outline-none text-sm font-semibold text-amber-400">
                                        <option value="">請選擇</option>
                                        {leaveClasses.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                    <input aria-label="其他班級" placeholder="其他班級" value={leaveClasses.includes(leaveClass) ? "" : leaveClass} onChange={(e) => setLeaveClass(e.target.value)} className="w-24 bg-slate-900 border border-slate-600 rounded-lg px-2.5 py-1 text-xs" />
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
                        {!isLeaveTemplate && (
                            <div className="flex flex-col gap-2">
                                {fillTags.length > 0 && (
                                    <div className="grid grid-cols-2 gap-1.5">
                                        {fillTags.map(tag => (
                                            <input key={tag} aria-label={`填入${tag}`} placeholder={tag} list={tag === "班級" ? "direct-classes" : undefined}
                                                value={tag === "班級" ? leaveClass : fill[tag] || ""}
                                                onChange={(e) => tag === "班級" ? setLeaveClass(e.target.value) : setFill({ ...fill, [tag]: e.target.value })}
                                                className="min-w-0 bg-slate-900 border border-slate-600 rounded-lg px-2.5 py-1.5 text-sm text-slate-200 outline-none focus:border-amber-500" />
                                        ))}
                                        <datalist id="direct-classes">{allClasses.filter(inBranch).map(c => <option key={c} value={c} />)}</datalist>
                                    </div>
                                )}
                                <button type="button" disabled={missingFill.length > 0 || !templateText.trim()}
                                    onClick={async () => { await executeCopy(directMessage); setDirectCopied(directMessage); }}
                                    className="bg-emerald-600 text-white font-bold rounded-lg py-2 text-sm disabled:opacity-40">
                                    {directCopied === directMessage ? "已複製" : "複製訊息"}
                                </button>
                                {missingFill.length > 0 && <p className="text-xs text-rose-300">還需要：{missingFill.join("、")}</p>}
                            </div>
                        )}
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
                                <FolderPlusIcon size={14} /> 班級群組管理
                            </button>
                        </div>

                        {missingTests.map(c => (
                            <label key={c} className="flex flex-wrap items-center gap-2 text-xs text-rose-400">
                                <span><AlertIcon size={13} className="inline mr-1 align-[-2px]" />{c} 還沒填小考標準（暫用 {parseFloat(defaultTest) || 85}）</span>
                                <input type="number" aria-label={`${c} 小考標準`} placeholder="分數"
                                    onKeyDown={(e) => e.key === "Enter" && e.target.blur()}
                                    onBlur={(e) => e.target.value !== "" && saveTests({ [classKey(c)]: Number(e.target.value) })}
                                    className="w-16 bg-slate-900 border border-rose-400/60 rounded px-2 py-1 text-center text-white" />
                            </label>
                        ))}
                        {bookColumnWarning && <p className="text-xs text-rose-400 leading-relaxed"><AlertIcon size={13} className="inline mr-1 align-[-2px]" />{bookColumnWarning}</p>}
                        <div className={showParams || showTour ? "flex flex-col gap-3.5" : "hidden"}>
                        <button type="button" onClick={() => setShowLevels(!showLevels)} aria-expanded={showLevels || showTour}
                            className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-amber-300 text-left">
                            <span aria-hidden="true">{showLevels || showTour ? "▾" : "▸"}</span>各等級小考／小說標準
                        </button>
                        <div className={showLevels || showTour ? "flex flex-col gap-2" : "hidden"}>
                        <p className="text-xs text-slate-400">只供查看；要帶入分數請用下面的「選擇班級」。</p>
                        {/* 每一列是一個等級：小考、小說標準和時事備註 */}
                        <div className="flex flex-col gap-1 bg-slate-900/60 p-2 rounded-lg border border-slate-700/80">
                            {groupKeys.map(key => {
                                const val = standardsNow[key];
                                const extra = ((val.groupName || "").match(/（(.+)）/) || [])[1];
                                return (
                                    <div key={key} className="flex items-center gap-2 text-xs px-1.5 py-1">
                                        <strong className="text-amber-400 w-14 shrink-0">{key}</strong>
                                        <span className="text-slate-200 w-16 shrink-0">小考 {val.test ?? "未填"}</span>
                                        <span className="text-slate-200 w-16 shrink-0">小說 {val.book}</span>
                                        <span className="text-slate-400">{extra}</span>
                                    </div>
                                );
                            })}
                        </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col gap-1 min-w-0">
                            <label htmlFor="today-class" className="text-sm text-slate-300">選擇班級:</label>
                            <select id="today-class" value={todayClass}
                                onChange={(e) => {
                                    setTodayClass(e.target.value);
                                    if (!e.target.value) { setDefaultTest("85"); setDefaultBook("6"); }
                                }}
                                className="bg-slate-700 border border-slate-600 rounded-lg p-1.5 px-3 outline-none text-sm font-semibold text-amber-400">
                                <option value="">請選擇</option>
                                {allClasses.filter(inBranch).map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div className="flex flex-col gap-1 min-w-0">
                            <label htmlFor="book-month" className="text-sm text-slate-300">對應讀本月份:</label>
                            <select id="book-month"
                                className="bg-slate-700 border border-slate-600 rounded-lg p-1.5 px-3 outline-none text-sm font-semibold text-amber-400"
                                value={month} onChange={e => setMonth(e.target.value)}
                            >
                                {["12","11","10","9","8","7","6","5","4","3","2","1"].map(m => (
                                    <option key={m} value={m}>{m} 月</option>
                                ))}
                            </select>
                        </div>
                        </div>
                        {todayClass && (() => {
                            const note = ((findStandard(standards, todayClass, classEdits.levels)?.groupName || "").match(/（(.+)）/) || [])[1];
                            return note ? <p className="text-xs text-slate-400 -mt-2">{note}</p> : null;
                        })()}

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
            {showTemplates && (
                <TemplateModal
                    templates={templates}
                    startTemplate={currentTemplateName}
                    onClose={() => setShowTemplates(false)}
                    onSave={(newTpls, picked) => {
                        setTemplates(newTpls);
                        localStorage.setItem('app_templates', JSON.stringify(newTpls));
                        // 剛改好的那一則直接套用到訊息框
                        const name = newTpls[picked] !== undefined ? picked : Object.keys(newTpls)[0];
                        if (name !== currentTemplateName || newTpls[name] !== templates[name]) {
                            setCurrentTemplateName(name);
                            setTemplateText(newTpls[name]);
                        }
                        setShowTemplates(false);
                    }}
                />
            )}
            {showSettings && (
                <SettingsModal 
                    baseClasses={baseClasses}
                    classEdits={classEdits}
                    onSaveClasses={(next) => { setClassEdits(next); localStorage.setItem(CLASS_EDITS_KEY, JSON.stringify(next)); }}
                    standards={standardsNow} 
                    onClose={() => setShowSettings(false)} 
                    onSave={(newStds, testPatch) => {
                        if (Object.keys(testPatch).length) saveTests(testPatch);
                        setStandards(newStds);
                        localStorage.setItem('app_standards', JSON.stringify(newStds));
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

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
