// 節日彩蛋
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
