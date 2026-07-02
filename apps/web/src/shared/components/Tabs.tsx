type Tab = {
  label: string;
  active?: boolean;
  onSelect: () => void;
};

export function Tabs({ tabs }: { tabs: Tab[] }): React.ReactElement {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((tab) => (
        <button
          aria-selected={tab.active ? "true" : "false"}
          className={tab.active ? "active" : undefined}
          key={tab.label}
          onClick={tab.onSelect}
          role="tab"
          type="button"
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
