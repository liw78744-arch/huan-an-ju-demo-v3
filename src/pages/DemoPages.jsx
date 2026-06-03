import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { guideCatalog, maintenancePendingSummary, statusConfig } from "../data/items.js";

const categoryNames = ["瓦斯安全", "消防安全", "用電安全", "急救健康", "生活耗材", "租屋設備"];

const maintenanceFallback = {
  "瓦斯安全": [
    ["瓦斯軟管", "高風險", "廚房／瓦斯爐下方", "2025-06-05 檢查正常", "2026-06-05"],
    ["瓦斯爐", "正常", "廚房／流理台旁", "2026-03-12 清潔與檢查", "2026-09-12"],
    ["熱水器管線", "需注意", "陽台／熱水器旁", "2026-02-20 外觀檢查", "2026-08-20"]
  ],
  "消防安全": [
    ["滅火器", "高風險", "陽台／門邊", "2025-12-08 外觀檢查", "2026-06-08"],
    ["住宅用火災警報器", "即將到期", "客廳／天花板", "2026-05-18 測試正常", "2026-06-18"],
    ["緊急照明燈", "正常", "門口／鞋櫃上方", "2026-03-01 充電測試", "2026-09-01"]
  ],
  "用電安全": [
    ["延長線", "高風險", "陽台／洗衣機旁插座", "2025-12-04 發現靠近洗衣機", "2026-06-04"],
    ["插座", "正常", "客廳／電視櫃後方", "2025-12-01 檢查正常", "2026-12-01"],
    ["大型電器插頭", "需注意", "廚房／冰箱後方", "2026-01-15 外觀檢查", "2026-07-15"]
  ]
};

const checkTemplates = {
  "瓦斯軟管": ["表面是否龜裂", "是否變硬或變色", "接頭是否鬆脫", "是否靠近高溫物品", "是否有瓦斯異味"],
  "延長線": ["外皮是否破損", "是否有焦黑痕跡", "是否過度彎折", "是否長期過載", "是否位於潮濕區域附近"],
  "滅火器": ["壓力錶是否正常", "外觀是否鏽蝕", "是否超過有效期限", "放置位置是否明顯", "是否容易拿取"],
  "住宅用火災警報器": ["是否可正常測試", "是否有灰塵遮蔽", "電池是否需要更換", "是否固定牢靠", "安裝位置是否正確"]
};

export function RiskListPage({ items, onViewLocation, onOpenItem, onStartCheck }) {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState("全部");
  const filters = ["全部", "逾期", "即將到期", "待檢查", "已安排"];
  const getTaskState = (item) => {
    if (item.status === "danger") return "逾期";
    if (item.status === "warning") return "即將到期";
    if (["missing", "unknown"].includes(item.status)) return "待檢查";
    return "已安排";
  };
  const riskItems = items.filter((item) => ["danger", "warning", "missing", "unknown"].includes(item.status));
  const filteredItems = riskItems.filter((item) => activeFilter === "全部" || getTaskState(item) === activeFilter);

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
      <header className="page-title">
        <h1>待處理任務</h1>
        <p>依風險程度排序，優先處理高風險項目。</p>
      </header>
      <div className="status-filter-row">
        {filters.map((filter) => (
          <button
            className={activeFilter === filter ? "active" : ""}
            key={filter}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>
      <div className="risk-list">
        {filteredItems.map((item) => (
          <article className={`risk-card ${statusConfig[item.status]?.className || "unknown"}`} key={item.id}>
            <div>
              <strong>{item.name}</strong>
              <p>位置：{item.location}</p>
              <span>風險原因：{item.riskReason}</span>
              <small>下次檢查：{item.nextCheckDate}</small>
              <i className={`task-status-label ${statusConfig[item.status]?.className || "unknown"}`}>
                {getTaskState(item)}
              </i>
            </div>
            <div className="risk-actions">
              <button onClick={() => onStartCheck(item.id)}>檢查</button>
              <button onClick={() => onOpenItem(item.id)}>查看詳情</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function CheckReportPage({ items }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const item = items.find((entry) => entry.id === id) || items[0];
  const [done, setDone] = useState(false);
  const checks = checkTemplates[item.name] || item.suggestions || ["外觀是否正常", "位置是否容易檢查", "是否需要更換", "是否已拍照留存"];

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
      <header className="page-title">
        <h1>檢查</h1>
        <p>{item.name} ・ {item.location}</p>
      </header>
      <section className="detail-card">
        <h2>目前位置確認</h2>
        <p>目前位置：{item.location}</p>
        <div className="two-action-row">
          <button className="outline-action" onClick={() => navigate(`/space?focus=${item.id}`)}>移動位置</button>
        </div>
      </section>
      <section className="detail-card">
        <h2>檢查狀態選擇</h2>
        <div className="segmented-options">
          {["正常", "需注意", "已損壞", "已更換", "無法確認"].map((label) => <button key={label}>{label}</button>)}
        </div>
      </section>
      <section className="detail-card">
        <h2>檢查項目</h2>
        <div className="check-fields">
          {checks.map((label) => <label key={label}><input type="checkbox" /> {label}</label>)}
        </div>
      </section>
      <section className="detail-card">
        <h2>編輯／補齊資料</h2>
        <label className="field-label compact-label">上次檢查日期</label>
        <input className="text-field app-field" type="date" defaultValue={item.lastCheckDate?.match(/^\d{4}-\d{2}-\d{2}$/) ? item.lastCheckDate : "2026-06-03"} />
        <label className="field-label compact-label">下次提醒日期</label>
        <input className="text-field app-field" type="date" defaultValue={item.nextCheckDate?.match(/^\d{4}-\d{2}-\d{2}$/) ? item.nextCheckDate : "2026-07-01"} />
        <label className="field-label compact-label">負責人</label>
        <select className="text-field app-field" defaultValue={item.owner || "我"}>
          <option>我</option>
          <option>媽媽</option>
          <option>室友 A</option>
          <option>房東</option>
        </select>
        <label className="field-label compact-label">型號</label>
        <input className="text-field app-field" placeholder="例如 GH-365" />
        <label className="field-label compact-label">收據</label>
        <button className="upload-box">＋ 上傳收據</button>
        <label className="field-label compact-label">照片</label>
        <button className="upload-box">＋ 選擇或拍攝照片</button>
        <label className="field-label compact-label">備註</label>
        <textarea className="note-field" placeholder="輸入檢查備註" />
      </section>
      <button className="primary-action save-item-action" onClick={() => setDone(true)}>完成檢查並建立紀錄</button>
      {done && (
        <div className="modal-backdrop">
          <article className="modal-card">
            <h2>已完成檢查</h2>
            <p>已完成檢查，並新增一筆維護紀錄。</p>
            <div className="modal-actions">
              <button className="outline-action" onClick={() => navigate(`/items/${item.id}/records`)}>查看紀錄</button>
              <button className="primary-action" onClick={() => navigate("/pending-tasks")}>回到待處理任務</button>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}

export function MaintenanceCategoryPage({ items, onOpenItem, onViewLocation, recordsOnly = false }) {
  const navigate = useNavigate();
  const { category } = useParams();
  const name = decodeURIComponent(category || "");
  const pending = maintenancePendingSummary[name] || { total: 0, danger: 0, warning: 0, missing: 0 };
  const statusPriority = { "高風險": 0, "即將到期": 1, "需注意": 1, "待補資料": 2, "正常": 3 };
  const statusClassByLabel = { "高風險": "danger", "即將到期": "warning", "需注意": "warning", "待補資料": "unknown", "正常": "normal" };
  const rows = (maintenanceFallback[name] || items.filter((item) => item.category === name).map((item) => [
    item.name,
    statusConfig[item.status]?.label || "待補資料",
    item.location,
    item.history?.[0] || "尚未建立紀錄",
    item.nextCheckDate
  ])).filter((row) => row[1] !== "正常").sort((a, b) => (statusPriority[a[1]] ?? 4) - (statusPriority[b[1]] ?? 4));
  const historyRows = items
    .filter((item) => item.category === name)
    .flatMap((item) => (item.history || [])
      .filter((entry) => !entry.includes("尚未建立"))
      .map((entry, index) => {
        const date = entry.match(/\d{4}-\d{2}-\d{2}/)?.[0] || item.lastCheckDate || "";
        return {
          id: `${item.id}-${date}-${index}`,
          item,
          date,
          title: entry.replace(/^\d{4}-\d{2}-\d{2}\s*/, ""),
          owner: item.owner || "我"
        };
      }))
    .sort((a, b) => b.date.localeCompare(a.date));

  if (recordsOnly) {
    return (
      <div className="page">
        <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
        <header className="page-title">
          <h1>{name}</h1>
          <p>查看此分類過往的檢查/維修紀錄。</p>
        </header>
        <div className="check-list">
          {historyRows.map((record) => (
            <article className="detail-card history-record-card" key={record.id}>
              <strong>{record.date}：{record.title}</strong>
              <dl className="location-data stacked-data">
                <div><dt>物品</dt><dd>{record.item.name}</dd></div>
                <div><dt>位置</dt><dd>{record.item.location}</dd></div>
                <div><dt>負責人</dt><dd>{record.owner}</dd></div>
                <div><dt>備註</dt><dd>{record.item.riskReason || "例行檢查紀錄"}</dd></div>
              </dl>
              <button className="outline-action" onClick={() => onOpenItem(record.item.id)}>查看物品</button>
            </article>
          ))}
          {historyRows.length === 0 && (
            <article className="detail-card">
              <h2>尚無紀錄</h2>
              <p>此分類目前還沒有過往檢查/維修紀錄。</p>
            </article>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
      <header className="page-title">
        <h1>{name}</h1>
        <p>查看此分類的物品狀態、最近紀錄與下次檢查。</p>
      </header>
      <section className="maintenance-summary">
        <div>
          <span>未辦事件</span>
          <strong>{pending.total} 件</strong>
        </div>
        <div>
          <span>高風險</span>
          <strong>{pending.danger} 件</strong>
        </div>
        <div>
          <span>即將到期</span>
          <strong>{pending.warning} 件</strong>
        </div>
      </section>
      <div className="check-list">
        {rows.map(([title, status, location, record, next]) => {
          const item = items.find((entry) => entry.name === title);
          return (
            <article className={`check-item ${statusClassByLabel[status] || "normal"}`} key={title}>
              <div className="check-copy">
                <strong>{title}</strong>
                <p><span className={`record-status-pill ${statusClassByLabel[status] || "normal"}`}>{status}</span> {location}</p>
                <small>最近紀錄：{record}；下次檢查：{next}</small>
              </div>
              <div className="check-actions">
                <button onClick={() => item && onOpenItem(item.id)}>查看詳情</button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function GuideDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const item = guideCatalog.find((entry) => entry.id === decodeURIComponent(id || "")) || guideCatalog[0];

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
      <header className="page-title">
        <h1>{item.name}</h1>
        <p>{item.category} ・ 建議每 {item.days} 天檢查</p>
      </header>
      <section className="detail-card">
        <h2>風險說明</h2>
        <p>{item.desc}</p>
      </section>
      <section className="detail-card">
        <h2>檢查重點</h2>
        <ul className="plain-list">{item.focus.map((entry) => <li key={entry}>{entry}</li>)}</ul>
      </section>
      <section className="detail-card">
        <h2>建議紀錄項目</h2>
        <ul className="plain-list">{item.recordFields.map((entry) => <li key={entry}>{entry}</li>)}</ul>
      </section>
      <button className="primary-action save-item-action" onClick={() => navigate("/add-item")}>加入我的物品</button>
      <button className="outline-action" onClick={() => navigate(`/records/${encodeURIComponent(item.category)}`)}>查看相關紀錄</button>
    </div>
  );
}

export function SettingsDetailPage() {
  const navigate = useNavigate();
  const { section } = useParams();

  const content = {
    account: ["帳號設定", ["使用者名稱：我", "頭像顯示：我", "登入方式：Email", "電子信箱：user@example.com", "手機號碼：0912-345-678"]],
    notifications: ["通知設定", ["高風險提醒：開啟", "即將到期提醒：開啟", "群組任務提醒：開啟", "提醒時間：上午 9:00", "安靜時段：22:00 - 08:00"]],
    group: ["群組設定", ["目前群組：我家", "成員新增物品權限：需管理者允許", "邀請連結有效期限：7 天", "可查看所有紀錄：管理者與成員", "刪除紀錄權限：僅管理者"]],
    "safety-cycle": ["安全週期設定", ["瓦斯安全：每 180 天", "消防安全：每 180 天", "用電安全：每 90 天", "急救健康：每 90 天", "生活耗材：每 180 天", "租屋設備：每 180 天"]],
    display: ["顯示設定", ["語言：繁體中文", "主題：系統預設", "字體大小：標準", "清單密度：標準"]],
    data: ["資料設定", ["匯出紀錄：CSV / PDF", "清除快取：保留雲端資料", "刪除資料：需二次確認", "備份狀態：每日自動同步"]],
    privacy: ["隱私與權限", ["照片權限：允許用於物品紀錄", "通知權限：允許高風險提醒", "資料使用：僅用於安全管理", "位置資訊：僅使用手動填寫的場域位置"]]
  }[section || "account"] || ["設定", ["Demo 頁面"]];

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
      <header className="page-title">
        <h1>{content[0]}</h1>
        <p>此頁放置會影響 App 行為的偏好與規則。</p>
      </header>
      <section className="settings-card demo-detail-card">
        {content[1].map((line) => <p key={line}>{line}</p>)}
      </section>
    </div>
  );
}

export { categoryNames };
