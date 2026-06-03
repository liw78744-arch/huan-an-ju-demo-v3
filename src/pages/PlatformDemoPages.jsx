import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { completenessByItem, futureFeatures, tasks } from "../data/demoFeatures.js";
import { statusConfig } from "../data/items.js";

function completionLevel(percent) {
  if (percent >= 80) return "資料完整";
  if (percent >= 60) return "建議補齊";
  return "待補資料";
}

function getCompleteness(item) {
  return completenessByItem[item?.id] || {
    percent: item?.status === "missing" ? 38 : 75,
    completed: item?.status === "missing" ? ["位置", "物品名稱", "類別"] : ["位置", "上次檢查日期", "下次提醒日期", "照片", "負責人", "備註"],
    missing: item?.status === "missing" ? ["上次檢查日期", "下次提醒日期", "照片", "負責人", "收據", "型號", "備註"] : ["收據", "型號"],
    fields: {}
  };
}

export function SafetySummaryPage({ items }) {
  const navigate = useNavigate();
  const [pdfOpen, setPdfOpen] = useState(false);
  const counts = items.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1;
    return acc;
  }, {});
  const highRisk = items.filter((item) => item.status === "danger");

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
      <header className="page-title">
        <h1>房屋安全摘要</h1>
        <p>整合家庭設備、提醒、紀錄與成員分工，讓交接與檢修更清楚。</p>
      </header>
      <section className="summary-hero">
        <strong>72 分</strong>
        <span>今日安全分數</span>
      </section>
      <section className="detail-card">
        <h2>房屋概況</h2>
        <div className="summary-grid">
          <span>房屋名稱：我家</span>
          <span>房屋類型：住宅</span>
          <span>居住型態：自住</span>
          <span>已建檔設備：14 項</span>
          <span>高風險：{counts.danger || 0} 項</span>
          <span>即將到期：{counts.warning || 0} 項</span>
          <span>正常：{counts.safe || 0} 項</span>
          <span>待補資料：{(counts.missing || 0) + (counts.unknown || 0)} 項</span>
          <span>本月已完成檢查：6 筆</span>
          <span>未辦事件：7 件</span>
        </div>
      </section>
      <section className="detail-card">
        <h2>最近維護紀錄</h2>
        <ul className="plain-list">
          <li>2026-05-18 住宅用火災警報器：電池測試正常</li>
          <li>2026-05-10 急救箱：補齊紗布與消毒用品</li>
          <li>2026-04-15 濾水器濾芯：已更換</li>
        </ul>
      </section>
      <section className="detail-card">
        <h2>各類別狀態統計</h2>
        <div className="summary-grid">
          <span>瓦斯安全：高風險 1、即將到期 1</span>
          <span>消防安全：高風險 1、即將到期 1</span>
          <span>用電安全：高風險 1、需注意 1</span>
          <span>急救健康：正常 2</span>
          <span>生活耗材：待補資料 1、正常 2</span>
          <span>租屋設備：正常 2</span>
        </div>
      </section>
      <section className="detail-card">
        <h2>高風險物品清單</h2>
        <ul className="plain-list">{highRisk.map((item) => <li key={item.id}>{item.name}：{item.location}</li>)}</ul>
      </section>
      <section className="detail-card">
        <h2>照片與收據紀錄摘要</h2>
        <p>照片紀錄 18 張，收據紀錄 5 筆；仍有 2 項設備缺少收據或型號。</p>
      </section>
      <section className="detail-card">
        <h2>家庭成員分工摘要</h2>
        <p>我負責瓦斯安全與消防安全，媽媽負責急救健康，室友 A 負責用電安全與租屋設備。</p>
      </section>
      <div className="drawer-action-grid">
        <button onClick={() => setPdfOpen(true)}>匯出 PDF</button>
        <button onClick={() => window.alert("已建立可分享給家庭成員的摘要連結。")}>分享給家庭成員</button>
        <button onClick={() => window.alert("已複製摘要文字。")}>複製摘要文字</button>
        <button onClick={() => navigate("/status/danger")}>查看高風險項目</button>
      </div>
      {pdfOpen && (
        <div className="modal-backdrop">
          <article className="modal-card">
            <h2>已產生房屋安全摘要</h2>
            <p>可用於家庭交接、租屋確認、社區安全宣導或高齡家庭照護紀錄。</p>
            <button className="primary-action" onClick={() => setPdfOpen(false)}>知道了</button>
          </article>
        </div>
      )}
    </div>
  );
}

export function CompleteDataPage({ items }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const item = items.find((entry) => entry.id === id) || items[0];

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
      <header className="page-title">
        <h1>一鍵補齊資料</h1>
        <p>{item.name} 的缺漏資料會先存成 Demo 表單，不需要串接後端。</p>
      </header>
      <section className="detail-card">
        <label className="field-label compact-label">型號</label>
        <input className="text-field app-field" placeholder="例如 GH-365" />
        <label className="field-label compact-label">收據上傳</label>
        <button className="upload-box">＋ 上傳收據</button>
        <label className="field-label compact-label">照片上傳</label>
        <button className="upload-box">＋ 上傳照片</button>
        <label className="field-label compact-label">上次檢查日期</label>
        <input className="text-field app-field" type="date" />
        <label className="field-label compact-label">下次提醒日期</label>
        <input className="text-field app-field" type="date" />
        <label className="field-label compact-label">負責人</label>
        <select className="text-field app-field"><option>我</option><option>媽媽</option><option>室友 A</option><option>房東</option></select>
        <label className="field-label compact-label">備註</label>
        <textarea className="note-field" placeholder="補充設備狀況、收納位置或檢查提醒" />
      </section>
      <button className="primary-action save-item-action" onClick={() => navigate(`/items/${item.id}`)}>儲存資料</button>
    </div>
  );
}

export function TaskCenterPage() {
  const navigate = useNavigate();
  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
      <header className="page-title">
        <h1>任務指派與確認</h1>
        <p>追蹤家庭成員、房東與室友的安全檢查任務。</p>
      </header>
      <div className="check-list">
        {tasks.map((task) => (
          <article className={`check-item ${task.status === "逾期" ? "danger" : task.status === "待確認" ? "warning" : "normal"}`} key={task.id}>
            <div className="check-copy">
              <strong>{task.title}</strong>
              <p>{task.owner} · {task.status} · {task.location}</p>
              <small>截止日期：{task.dueDate}</small>
            </div>
            <div className="check-actions">
              <button onClick={() => navigate(`/tasks/${task.id}`)}>任務詳情</button>
              <button onClick={() => navigate(`/check/${task.itemId}`)}>開始檢查</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function TaskDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const task = tasks.find((entry) => entry.id === id) || tasks[0];

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
      <header className="page-title">
        <h1>{task.title}</h1>
        <p>{task.owner} · {task.status}</p>
      </header>
      <section className="detail-card">
        <h2>任務資料</h2>
        <dl className="location-data stacked-data">
          <div><dt>負責人</dt><dd>{task.owner}</dd></div>
          <div><dt>所在位置</dt><dd>{task.location}</dd></div>
          <div><dt>任務狀態</dt><dd>{task.status}</dd></div>
          <div><dt>截止日期</dt><dd>{task.dueDate}</dd></div>
          <div><dt>回報照片</dt><dd>{task.photo}</dd></div>
          <div><dt>回報備註</dt><dd>{task.note}</dd></div>
          <div><dt>完成日期</dt><dd>{task.completedAt}</dd></div>
          <div><dt>管理者確認</dt><dd>{task.managerConfirm}</dd></div>
        </dl>
      </section>
      <section className="detail-card">
        <h2>檢查重點</h2>
        <ul className="plain-list">{task.focus.map((entry) => <li key={entry}>{entry}</li>)}</ul>
      </section>
      <div className="drawer-action-grid">
        <button onClick={() => navigate(`/space?focus=${task.itemId}`)}>查看位置</button>
        <button onClick={() => navigate(`/check/${task.itemId}`)}>開始檢查</button>
        <button onClick={() => window.alert("已開啟重新指派 Demo。")}>重新指派</button>
        <button onClick={() => window.alert("已送出完成回報。")}>完成回報</button>
        <button onClick={() => window.alert("管理者已確認。")}>管理者確認</button>
        <button onClick={() => window.alert("已退回補件。")}>退回補件</button>
      </div>
    </div>
  );
}

export function FutureFeaturesPage() {
  const navigate = useNavigate();
  const [activeFeature, setActiveFeature] = useState(null);
  const [savedFeature, setSavedFeature] = useState(null);

  return (
    <div className="page">
      <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
      <header className="page-title">
        <h1>未來功能</h1>
        <p>以下功能為 Coming Soon，第一版 Demo 仍以安全紀錄、提醒、資料完整度與任務協作為主。</p>
      </header>
      <section className="future-feature-list">
        {futureFeatures.map((feature) => (
          <article className="detail-card future-card" key={feature.id}>
            <span>{feature.status}</span>
            <h2>{feature.title}</h2>
            <p>{feature.desc}</p>
            <div className="future-points">
              <strong>{feature.pointsTitle}</strong>
              <ul className="plain-list">
                {feature.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            </div>
            <div className="future-actions">
              <button className="outline-action" onClick={() => setActiveFeature(feature)}>{feature.primaryButton}</button>
              <button className="outline-action" onClick={() => setSavedFeature(feature)}>加入未來功能清單</button>
            </div>
          </article>
        ))}
      </section>
      {activeFeature && (
        <div className="modal-backdrop">
          <article className="modal-card feature-modal-card">
            <h2>{activeFeature.modalTitle}</h2>
            {activeFeature.table && (
              <div className="feature-table" role="table" aria-label="AI 可輔助判斷項目">
                <div className="feature-table-row header" role="row">
                  <span role="columnheader">物品</span>
                  <span role="columnheader">AI 可輔助判斷</span>
                </div>
                {activeFeature.table.map(([item, capability]) => (
                  <div className="feature-table-row" role="row" key={item}>
                    <span role="cell">{item}</span>
                    <span role="cell">{capability}</span>
                  </div>
                ))}
              </div>
            )}
            <p>{activeFeature.modalText}</p>
            <button className="primary-action" onClick={() => setActiveFeature(null)}>知道了</button>
          </article>
        </div>
      )}
      {savedFeature && (
        <div className="modal-backdrop">
          <article className="modal-card">
            <h2>已加入未來功能清單</h2>
            <p>{savedFeature.title} 已標記為你關注的未來擴充功能。這只是 Demo 回饋，不代表第一版已開放。</p>
            <button className="primary-action" onClick={() => setSavedFeature(null)}>知道了</button>
          </article>
        </div>
      )}
    </div>
  );
}

export function AssignTaskPanel({ onOpenTasks }) {
  return (
    <section className="detail-card">
      <h2>指派任務</h2>
      <div className="summary-grid">
        <span>可指派對象：我、媽媽、室友 A、房東</span>
        <span>任務狀態：待處理、已完成、待確認、已確認、逾期</span>
      </div>
      <button className="outline-action" onClick={onOpenTasks}>查看任務中心</button>
    </section>
  );
}

export function DataCompletenessBlock({ item, onComplete }) {
  const data = getCompleteness(item);
  const config = statusConfig[item.status] || statusConfig.missing;

  return (
    <section className="detail-card">
      <h2>資料完整度</h2>
      <div className="completeness-head">
        <strong>{data.percent}%</strong>
        <span className={`detail-status ${config.className}`}>{completionLevel(data.percent)}</span>
      </div>
      <div className="completeness-meter"><span style={{ width: `${data.percent}%` }} /></div>
      <div className="summary-grid">
        <span>已完成：{data.completed.join("、")}</span>
        <span>缺少：{data.missing.join("、")}</span>
      </div>
      <div className="completeness-fields">
        {["位置", "上次檢查日期", "下次提醒日期", "照片", "負責人", "收據", "型號", "備註"].map((field) => (
          <span key={field}>{field}：{data.fields[field] || (data.completed.includes(field) ? "已填寫" : "未填寫")}</span>
        ))}
      </div>
      <button className="outline-action" onClick={onComplete}>一鍵補齊資料</button>
    </section>
  );
}
