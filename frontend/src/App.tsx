import { useState, useEffect, useCallback } from "react";
import { Navbar } from "./components/Navbar";
import { Header } from "./components/Header";
import { WizardModal } from "./components/WizardModal";
import { SkeletonLoader } from "./components/SkeletonLoader";
import { EmptyState } from "./components/EmptyState";
import { DashboardView } from "./components/DashboardView";
import { BudgetView } from "./components/BudgetView";
import { TimelineView } from "./components/TimelineView";
import { VendorsView } from "./components/VendorsView";
import { IdeasView } from "./components/IdeasView";
import { CopilotSlideOver } from "./components/CopilotSlideOver";
import { LandingPage } from "./components/LandingPage";
import type { Event, EventType, BudgetOverview, Task, Vendor, Idea, HealthScore } from "./types";
import { api } from "./services/api";
import { Sparkles, CheckCircle2, AlertCircle, X, Trash2 } from "lucide-react";

export function App() {
  const [events, setEvents] = useState<Event[]>([]);
  const [activeEvent, setActiveEvent] = useState<Event | null>(null);
  const [currentTab, setCurrentTab] = useState<string>("dashboard");
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null);
  const [isDeletingEvent, setIsDeletingEvent] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Pillar data states
  const [budgetOverview, setBudgetOverview] = useState<BudgetOverview | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [health, setHealth] = useState<HealthScore | null>(null);

  // Dark mode as default (Section 5.1: Dark theme default)
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem("utsavly_theme");
    return saved !== null ? saved === "dark" : true;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("utsavly_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("utsavly_theme", "light");
    }
  }, [isDark]);

  const [isWakingServer, setIsWakingServer] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Show "Waking up the server..." state if first request takes longer than 3 seconds
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => {
      setIsWakingServer(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, [loading]);

  const showWakingBanner = loading && isWakingServer;

  // Load events on mount with automatic retry while server boots
  const loadEvents = useCallback(async (retries = 3) => {
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        setLoadError(null);
        const data = await api.getEvents();
        setEvents(data);
        setActiveEvent((prev) => prev || (data.length > 0 ? data[0] : null));
        setLoading(false);
        return;
      } catch (err) {
        console.warn("Error loading events (server may be waking up):", err);
        if (attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, 3000));
        } else {
          setLoadError("Unable to reach the server. It may still be booting.");
          setLoading(false);
        }
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      if (!cancelled) await loadEvents();
    };
    void init();
    return () => {
      cancelled = true;
    };
  }, [loadEvents]);

  // Fetch implemented pillar data (Budget & Tasks) when active event changes
  const loadActiveEventData = useCallback(async () => {
    if (!activeEvent) return;
    try {
      const [bData, tData] = await Promise.all([
        api.getBudget(activeEvent.id),
        api.getTasks(activeEvent.id)
      ]);
      setBudgetOverview(bData);
      setTasks(tData);
      setVendors([]);
      setIdeas([]);
      setHealth(null);
    } catch (e) {
      console.warn("Could not load event details:", e);
    }
  }, [activeEvent]);

  useEffect(() => {
    let cancelled = false;
    const sync = async () => {
      if (!cancelled) await loadActiveEventData();
    };
    void sync();
    return () => {
      cancelled = true;
    };
  }, [loadActiveEventData]);

  const handleCreateEvent = async (eventData: Omit<Event, "id">) => {
    const created = await api.createEvent(eventData);
    setEvents((prev) => [created, ...prev]);
    setActiveEvent(created);
    setCurrentTab("dashboard");
    setStatusBanner({ type: "success", message: `Created "${created.title}".` });
  };

  const handleUpdateEvent = async (eventData: Omit<Event, "id">) => {
    if (!editingEvent) return;
    const updated = await api.updateEvent(editingEvent.id, eventData);
    setEvents((prev) => prev.map((ev) => (ev.id === updated.id ? updated : ev)));
    if (activeEvent?.id === updated.id) {
      setActiveEvent(updated);
    }
    setEditingEvent(null);
    setStatusBanner({ type: "success", message: `Updated "${updated.title}".` });
  };

  const handleConfirmDeleteEvent = async () => {
    if (!eventToDelete) return;
    setIsDeletingEvent(true);
    try {
      await api.deleteEvent(eventToDelete.id);
      const remaining = events.filter((ev) => ev.id !== eventToDelete.id);
      setEvents(remaining);
      if (activeEvent?.id === eventToDelete.id) {
        const nextEvent = remaining[0] || null;
        setActiveEvent(nextEvent);
        if (!nextEvent) {
          setBudgetOverview(null);
          setTasks([]);
          setVendors([]);
          setIdeas([]);
          setHealth(null);
        }
      }
      setStatusBanner({ type: "success", message: `Deleted "${eventToDelete.title}".` });
      setEventToDelete(null);
    } catch (err) {
      setStatusBanner({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to delete celebration."
      });
    } finally {
      setIsDeletingEvent(false);
    }
  };

  const getThemeClass = (type?: EventType) => {
    switch (type) {
      case "wedding":
        return "theme-wedding";
      case "birthday":
        return "theme-birthday";
      case "community":
        return "theme-community";
      default:
        return "theme-wedding";
    }
  };

  return (
    <div className={`flex min-h-screen bg-[var(--bg)] text-[var(--text)] ${getThemeClass(activeEvent?.type)}`}>
      {/* Responsive Sidebar Navigation (264px desktop, 56px mobile) */}
      <Navbar
        currentTab={currentTab}
        onTabChange={(tab) => {
          if (tab === "copilot") {
            setIsCopilotOpen(true);
          } else {
            setCurrentTab(tab);
          }
        }}
        eventType={activeEvent?.type || "wedding"}
        onOpenWizard={() => {
          setEditingEvent(null);
          setIsWizardOpen(true);
        }}
        onOpenLanding={() => setCurrentTab("landing")}
      />

      {/* Main Layout Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-8">
        <Header
          events={events}
          activeEvent={activeEvent}
          onSelectEvent={(ev) => {
            setActiveEvent(ev);
            if (currentTab === "landing") setCurrentTab("dashboard");
          }}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          onOpenWizard={() => {
            setEditingEvent(null);
            setIsWizardOpen(true);
          }}
          onEditEvent={(ev) => {
            setEditingEvent(ev);
            setIsWizardOpen(true);
          }}
          onDeleteEvent={(ev) => setEventToDelete(ev)}
        />

        {/* Accessible Screen Reader Status Announcer */}
        <div aria-live="polite" className="sr-only">
          {activeEvent ? `Active event: ${activeEvent.title}. Showing ${currentTab} view.` : "Loading event details."}
        </div>

        {/* Main Content Area: max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {statusBanner && (
            <div
              role="status"
              className={`mb-6 p-3.5 rounded-[12px] border text-xs sm:text-sm flex items-center justify-between gap-3 ${
                statusBanner.type === "success"
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                  : "bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300"
              }`}
            >
              <div className="flex items-center gap-2">
                {statusBanner.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                )}
                <span>{statusBanner.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setStatusBanner(null)}
                aria-label="Dismiss notification"
                className="p-1 rounded-[6px] hover:bg-black/10 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          )}
          {currentTab === "landing" ? (
            <LandingPage
              events={events}
              onOpenWizard={() => setIsWizardOpen(true)}
              onSelectEvent={(ev) => {
                setActiveEvent(ev);
                setCurrentTab("dashboard");
              }}
              onEnterStudio={() => setCurrentTab("dashboard")}
            />
          ) : loading ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 space-y-4">
              <SkeletonLoader
                label={showWakingBanner ? "Waking up the server... (Free tier instance spinning up)" : "Loading Utsavly Event Studio..."}
              />
              {showWakingBanner && (
                <div
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full text-xs font-semibold tracking-wide bg-[var(--surface-2)] text-[var(--accent)] border border-[var(--border)] shadow-lg animate-pulse"
                >
                  <span className="w-2 h-2 rounded-full bg-[var(--accent)] animate-ping" />
                  <span>Waking up the server... Free hosting instances can take a few moments to spin up.</span>
                </div>
              )}
            </div>
          ) : !activeEvent ? (
            <div className="space-y-4">
              {loadError && (
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-sm flex items-center justify-between">
                  <span>{loadError}</span>
                  <button
                    onClick={() => {
                      setLoading(true);
                      loadEvents();
                    }}
                    className="px-3 py-1 bg-amber-500 text-black font-semibold rounded-lg text-xs hover:bg-amber-400 transition-colors"
                  >
                    Retry Connection
                  </button>
                </div>
              )}
              <EmptyState
                icon={Sparkles}
                title="No Events Found"
                description="Welcome to Utsavly! Let's get started by creating your first celebration plan with our GenAI setup wizard."
                actionLabel="Launch Setup Wizard"
                onAction={() => setIsWizardOpen(true)}
              />
            </div>
          ) : (

            <div>
              {currentTab === "dashboard" && (
                <DashboardView
                  event={activeEvent}
                  budget={budgetOverview}
                  tasks={tasks}
                  vendors={vendors}
                  ideas={ideas}
                  health={health}
                  onNavigateTab={setCurrentTab}
                  onOpenCopilot={() => setIsCopilotOpen(true)}
                />
              )}

              {currentTab === "budget" && (
                <BudgetView
                  event={activeEvent}
                  budget={budgetOverview}
                  onRefresh={loadActiveEventData}
                />
              )}

              {currentTab === "timeline" && (
                <TimelineView
                  event={activeEvent}
                  tasks={tasks}
                  onRefresh={loadActiveEventData}
                />
              )}

              {currentTab === "vendors" && (
                <VendorsView
                  event={activeEvent}
                  vendors={vendors}
                  onRefresh={loadActiveEventData}
                />
              )}

              {currentTab === "ideas" && (
                <IdeasView
                  event={activeEvent}
                  ideas={ideas}
                  onRefresh={loadActiveEventData}
                />
              )}

              {currentTab === "copilot" && (
                <div className="ui-card text-center max-w-xl mx-auto my-12 space-y-4">
                  <div className="w-12 h-12 rounded-[12px] bg-[var(--surface-2)] border border-[var(--border)] text-[var(--primary)] flex items-center justify-center mx-auto">
                    <Sparkles className="w-6 h-6" strokeWidth={1.75} />
                  </div>
                  <h2 className="text-xl font-bold text-[var(--text)]">
                    Planner Copilot
                  </h2>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    Copilot is ready to assist. It can adjust your budget, reschedule milestone tasks, and register vetted vendors.
                  </p>
                  <button
                    onClick={() => setIsCopilotOpen(true)}
                    className="btn-primary"
                  >
                    Open Copilot Slide-Over
                  </button>
                </div>
              )}

              {currentTab === "runsheet" && (
                <div className="ui-card text-center max-w-xl mx-auto my-12 space-y-4">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-[6px] bg-[var(--surface-2)] border border-[var(--border)] text-[var(--accent)] text-xs font-semibold">
                    Coming Soon
                  </span>
                  <h2 className="text-xl font-bold text-[var(--text)]">
                    Day-of Run Sheet
                  </h2>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    Hour-by-hour day-of coordination sheet is coming soon. Use Milestone Timeline to manage your tasks today.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCurrentTab("timeline")}
                    className="btn-secondary"
                  >
                    View Milestone Timeline
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Setup / Edit Wizard Modal */}
      <WizardModal
        key={editingEvent?.id ?? (isWizardOpen ? "new" : "closed")}
        isOpen={isWizardOpen}
        initialEvent={editingEvent}
        onClose={() => {
          setIsWizardOpen(false);
          setEditingEvent(null);
        }}
        onSubmit={editingEvent ? handleUpdateEvent : handleCreateEvent}
      />

      {/* Delete Event Confirmation Modal */}
      {eventToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-event-title"
            className="w-full max-w-md ui-card p-6 bg-[var(--surface)] border border-[var(--border)] shadow-2xl space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[12px] bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 shrink-0">
                <Trash2 className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <h2 id="delete-event-title" className="text-base font-bold text-[var(--text)]">
                  Delete Celebration?
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  This permanently deletes <strong>{eventToDelete.title}</strong> and all its budget items.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => setEventToDelete(null)}
                disabled={isDeletingEvent}
                className="btn-ghost"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteEvent}
                disabled={isDeletingEvent}
                className="h-10 px-4 rounded-[10px] bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors disabled:opacity-60"
              >
                {isDeletingEvent ? "Deleting..." : "Delete Celebration"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Planner Copilot Slide-Over */}
      {activeEvent && (
        <CopilotSlideOver
          isOpen={isCopilotOpen}
          onClose={() => setIsCopilotOpen(false)}
          event={activeEvent}
          onRefresh={loadActiveEventData}
        />
      )}
    </div>
  );
}

export default App;
