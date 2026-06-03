import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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

export function RiskListPage({ items, onViewLocation, onOpenItem }) {
  const navigate = useNavigate();
  const riskItems = items.filter((item) => ["danger", "warning", "missing", "unknown"].includes(item.status));

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)}>← 返回</button>
      <header className="page-title">
        <h1>風險提醒</h1>
        <p>優先處理高風險、即將到期與資料待補的物品。</p>
      </header>
      <div className="risk-list">
        {riskItems.map((item) => (
          <article className={`risk-card ${statusConfig[item.status]?.className || "unknown"}`} key={item.id}>
            <div>
              <strong>{item.name}</strong>
              <p>位置：{item.location}</p>
              <span>{statusConfig[item.status]?.label || "待補資料"}：{item.riskReason}</span>
              <small>下次檢查：{item.nextCheckDate}</small>
            </div>
            <div className="risk-actions">
              <button onClick={() => onViewLocation(item.id)}>查看位置</button>
              <button onClick={() => onOpenItem(item.id)}>查看詳情</button>
              <button onClick={() => navigate("/tasks")}>指派任務</button>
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
  const checks = ["外觀沒有破損", "接頭或插頭穩固", "位置容易檢查", "已拍照留存"];

  if (done) {
    return (
      <div className="page">
        <header className="success-panel">
          <h1>檢查完成</h1>
          <p>已更新物品狀態，並建立一筆維護紀錄。</p>
        </header>
        <button className="primary-action save-item-action" onClick={() => navigate("/")}>回到總覽</button>
        <button className="outline-action" onClick={() => navigate(`/records/${encodeURIComponent(item.category)}`)}>查看紀錄</button>
        <button className="outline-action" onClick={() => navigate("/risks")}>繼續檢查下一項</button>
      </div>
    );
  }

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)}>← 返回</button>
      <header className="page-title">
        <h1>檢查回報</h1>
        <p>{item.name} ・ {item.location}</p>
      </header>
      <section className="detail-card">
        <h2>目前狀態</h2>
        <div className="segmented-options">
          {["正常", "需注意", "已損壞", "已更換", "無法確認"].map((label) => <button key={label}>{label}</button>)}
        </div>
      </section>
      <section className="detail-card">
        <h2>上傳照片</h2>
        <button className="upload-box">＋ 選擇或拍攝照片</button>
      </section>
      <section className="detail-card">
        <h2>檢查項目</h2>
        <div className="check-fields">
          {checks.map((label) => <label key={label}><input type="checkbox" /> {label}</label>)}
        </div>
      </section>
      <section className="detail-card">
        <h2>備註與提醒</h2>
        <textarea className="note-field" placeholder="輸入檢查備註" />
        <input className="text-field app-field" type="date" defaultValue="2026-07-01" />
      </section>
      <section className="detail-card">
        <h2>指派任務</h2>
        <p>可將後續檢查交給我、媽媽、室友 A 或房東，並由管理者確認。</p>
        <button className="outline-action" onClick={() => navigate("/tasks")}>查看任務中心</button>
      </section>
      <button className="primary-action save-item-action" onClick={() => setDone(true)}>完成檢查</button>
    </div>
  );
}

export function MaintenanceCategoryPage({ items, onOpenItem, onViewLocation }) {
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
  ])).sort((a, b) => (statusPriority[a[1]] ?? 4) - (statusPriority[b[1]] ?? 4));

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)}>← 返回</button>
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
                <button onClick={() => item ? navigate(`/check/${item.id}`) : navigate("/records")}>新增紀錄</button>
                <button onClick={() => item && onViewLocation(item.id)}>查看位置</button>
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
      <button className="back-button" onClick={() => navigate(-1)}>← 返回</button>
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
  const [showLeave, setShowLeave] = useState(section === "leave-group");

  const content = {
    profile: ["個人資料", ["使用者名稱：我", "電子信箱：user@example.com", "目前群組：我家", "身分：管理者", "通知語言：繁體中文"]],
    notifications: ["通知設定", ["提醒時間：上午 9:00", "提醒頻率：每週", "是否重複提醒：是", "提醒方式：App 通知與 Email", "安靜時段：22:00 - 08:00"]],
    group: ["群組資料", ["群組名稱：我家", "群組類型：家庭", "成員數量：3 人", "你的身分：管理者", "我：管理者，負責瓦斯安全、消防安全", "媽媽：成員，負責急救箱、藥品", "室友 A：成員，負責延長線、租屋設備"]],
    "new-group": ["新增群組", ["群組名稱", "群組類型：家庭、租屋、合租、照護家庭", "啟用共同提醒：是", "允許成員新增物品：是"]],
    "join-group": ["加入群組", ["輸入邀請碼", "掃描 QR Code", "從邀請連結加入"]],
    "switch-group": ["切換群組", ["我家：目前使用中，高風險 3 項", "宿舍 305：高風險 1 項，待補資料 2 項", "租屋處：高風險 0 項，待檢查 4 項"]],
    "leave-group": ["離開群組", ["你是唯一管理者，請先轉移管理權限後再離開。"]],
    logout: ["登出", ["Demo 模式不會真的登出。"]]
  }[section || "profile"] || ["設定", ["Demo 頁面"]];

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)}>← 返回</button>
      <header className="page-title">
        <h1>{content[0]}</h1>
        <p>此頁為可操作 Demo 的設定內容。</p>
      </header>
      <section className="settings-card demo-detail-card">
        {content[1].map((line) => <p key={line}>{line}</p>)}
      </section>
      {section === "leave-group" && (
        <button className="primary-action save-item-action" onClick={() => setShowLeave(true)}>確認離開群組</button>
      )}
      {showLeave && (
        <div className="modal-backdrop">
          <article className="modal-card">
            <h2>無法離開群組</h2>
            <p>請先轉移管理權限後再離開。</p>
            <button className="primary-action" onClick={() => setShowLeave(false)}>我知道了</button>
          </article>
        </div>
      )}
    </div>
  );
}

export { categoryNames };
