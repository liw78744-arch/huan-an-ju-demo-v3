import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { statusConfig } from "../data/items.js";

export default function StatusItemListPage({ items }) {
  const navigate = useNavigate();
  const { status = "danger" } = useParams();
  const config = statusConfig[status] || statusConfig.danger;
  const filteredItems = items.filter((item) => item.status === status);

  return (
    <div className="page status-detail-page">
      <button className="back-button" onClick={() => navigate(-1)} aria-label="返回"><ArrowLeft size={20} /></button>
      <header className="page-title">
        <h1>{config.title}</h1>
        <p>點選物品可以查看所在位置、檢查日期與詳細資料。</p>
      </header>
      <div className="status-detail-summary">
        <span className={`detail-status ${config.className}`}>{config.label}</span>
        <strong>{filteredItems.length}</strong>
        <p>個物品</p>
      </div>
      <div className="check-list">
        {filteredItems.map((item) => (
          <article className={`check-item ${config.className}`} key={item.id}>
            <div className="check-copy">
              <strong>{item.name}</strong>
              <p>{item.location}</p>
              <small>風險提醒：{item.riskReason}</small>
              <small>下次檢查：{item.nextCheckDate}</small>
            </div>
            <div className="check-actions">
              <button onClick={() => navigate(`/check/${item.id}`)}>檢查</button>
              <button onClick={() => navigate(`/items/${item.id}`)}>查看詳情</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
