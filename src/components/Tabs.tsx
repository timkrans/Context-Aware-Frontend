import { useState, type KeyboardEvent } from "react";
import api from "../api/api";
import type { Tab } from "../types/tab";

export default function Tabs({
  tabs,
  onSelect,
  reloadTabs,
  currentTabID,
}: {
  tabs: Tab[];
  onSelect: (id: string | null) => void;
  reloadTabs: () => void;
  currentTabID: string | null;
}) {
  const [newTab, setNewTab] = useState("");

  const createTab = async () => {
    if (!newTab.trim()) return;
    const res = await api.post<Tab>("/tabs", { tab_name: newTab });
    setNewTab("");
    await reloadTabs();
    if (res.data?.id) onSelect(res.data.id);
  };

  const deleteTab = async (id: string) => {
    await api.delete(`/tabs/${id}`);
    reloadTabs();
    if (currentTabID === id) onSelect(null);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      createTab();
    }
  };

  return (
    <>
      <div className="tab-list">
        {tabs.map((t) => {
          const isActive = currentTabID === t.id;
          return (
            <div
              key={t.id}
              className={`tab-item${isActive ? " active" : ""}`}
              onClick={() => onSelect(t.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(t.id);
                }
              }}
            >
              <span>{t.name}</span>

              <span
                className="tab-delete"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteTab(t.id);
                }}
                role="button"
                aria-label={`Delete ${t.name}`}
              >
                ✕
              </span>
            </div>
          );
        })}
      </div>

      <div className="tab-create">
        <input
          className="tab-input"
          placeholder="New tab name"
          value={newTab}
          onChange={(e) => setNewTab(e.target.value)}
          onKeyDown={onKeyDown}
        />

        <button className="tab-add-btn" type="button" onClick={createTab}>
          Add Tab
        </button>
      </div>
    </>
  );
}
