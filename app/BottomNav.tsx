const tabs = [
  { id: "home", label: "Home" },
  { id: "portfolio", label: "Portfolio" },
  { id: "earn", label: "Earn" },
  { id: "cash", label: "Cash" },
  { id: "benefits", label: "Benefits" },
] as const;

export function BottomNav() {
  return (
    <nav className="grid grid-cols-5 border-t border-card-border px-1 pt-2 pb-3" aria-label="App">
      {tabs.map((tab) => (
        <div
          key={tab.id}
          className={
            tab.id === "earn"
              ? "flex flex-col items-center gap-1 text-[11px] text-gold"
              : "flex flex-col items-center gap-1 text-[11px] text-muted"
          }
        >
          <TabIcon id={tab.id} />
          {tab.label}
        </div>
      ))}
    </nav>
  );
}

function TabIcon({ id }: { id: (typeof tabs)[number]["id"] }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      {id === "home" ? <path d="M4 11.5 12 4l8 7.5V20H4v-8.5z" /> : null}
      {id === "portfolio" ? (
        <>
          <rect x="3.5" y="7" width="17" height="12.5" rx="2.2" />
          <path d="M3.5 10.5h17" />
          <path d="M15.5 13.2h3.2" />
        </>
      ) : null}
      {id === "earn" ? <path d="M4 16c3-1 5-6 8-6s4 3 8 1" /> : null}
      {id === "cash" ? <path d="M3 8h18v10H3zM3 11h18" /> : null}
      {id === "benefits" ? (
        <path d="M12 20V10m0 0c-3-4-7-4-7-4s1 6 7 4zm0 0c3-4 7-4 7-4s-1 6-7 4z" />
      ) : null}
    </svg>
  );
}
