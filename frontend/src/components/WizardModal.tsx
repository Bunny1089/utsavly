import React, { useState, useEffect } from "react";
import { X, Sparkles, Save, AlertCircle } from "lucide-react";
import type { Event, EventType } from "../types";

interface WizardModalProps {
  isOpen: boolean;
  initialEvent?: Event | null;
  onClose: () => void;
  onSubmit: (eventData: Omit<Event, "id">) => Promise<void>;
}

const PRESET_CITIES = [
  "Jaipur",
  "Udaipur",
  "Mumbai",
  "Delhi NCR",
  "Bengaluru",
  "Goa",
  "Ahmedabad",
  "Kolkata",
  "Chennai"
];

export const WizardModal: React.FC<WizardModalProps> = ({
  isOpen,
  initialEvent = null,
  onClose,
  onSubmit
}) => {
  const isEditMode = Boolean(initialEvent);

  const [eventType, setEventType] = useState<EventType>("wedding");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("2026-11-28");
  const [city, setCity] = useState("Jaipur");
  const [guestCount, setGuestCount] = useState(250);
  const [totalBudget, setTotalBudget] = useState(1500000);
  const [theme, setTheme] = useState("Royal Heritage Elegance");
  const [culture, setCulture] = useState("North Indian Hindu");
  const [priorities, setPriorities] = useState<string[]>(["Gourmet Catering", "Photography"]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    if (initialEvent) {
      setEventType(initialEvent.type);
      setTitle(initialEvent.title);
      setDate(initialEvent.date);
      setCity(initialEvent.city);
      setGuestCount(initialEvent.guest_count);
      setTotalBudget(initialEvent.total_budget);
      setTheme(initialEvent.theme || "");
      setCulture(initialEvent.culture || "");
      setPriorities(initialEvent.priorities || []);
    } else {
      setEventType("wedding");
      setTitle("");
      setDate("2026-11-28");
      setCity("Jaipur");
      setGuestCount(250);
      setTotalBudget(1500000);
      setTheme("Royal Heritage Elegance");
      setCulture("North Indian Hindu");
      setPriorities(["Gourmet Catering", "Photography"]);
    }
  }, [isOpen, initialEvent]);

  if (!isOpen) return null;

  const validateForm = (): string | null => {
    if (title.trim().length < 2) return "Event title must be at least 2 characters.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date.trim())) return "Event date must be in YYYY-MM-DD format.";
    if (!city.trim()) return "City is required.";
    if (!Number.isInteger(Number(guestCount)) || Number(guestCount) < 1) {
      return "Guest count must be a positive whole number.";
    }
    if (!Number.isFinite(Number(totalBudget)) || Number(totalBudget) < 0) {
      return "Total budget must be 0 or greater.";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await onSubmit({
        type: eventType,
        title: title.trim(),
        date: date.trim(),
        city: city.trim(),
        guest_count: Number(guestCount),
        total_budget: Number(totalBudget),
        theme: theme.trim() || undefined,
        culture: culture.trim() || undefined,
        priorities
      });
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save celebration.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const priorityOptions = [
    "Gourmet Catering",
    "Photography & Cinematography",
    "Floral & Stage Decor",
    "Live Music & Entertainment",
    "Traditional Rituals",
    "Designer Attire & Styling"
  ];

  const togglePriority = (p: string) => {
    setPriorities((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const cityOptions = PRESET_CITIES.includes(city)
    ? PRESET_CITIES
    : [city, ...PRESET_CITIES];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-xl ui-card p-6 sm:p-8 bg-[var(--surface)] border border-[var(--border)] shadow-2xl my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[12px] bg-[var(--surface-2)] border border-[var(--border)] flex items-center justify-center text-[var(--primary)]">
              <Sparkles className="w-5 h-5 text-[var(--primary)]" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold text-[var(--text)]">
                {isEditMode ? "Edit Celebration" : "Create New Celebration"}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {isEditMode
                  ? "Update celebration details, guest count, or total budget ceiling."
                  : "Set up your celebration details and budget ceiling in seconds."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup wizard"
            className="p-1.5 rounded-[8px] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 p-3 rounded-[10px] bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-xs flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          {/* Event Type selector */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text)] mb-2">
              Event Type
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(["wedding", "birthday", "community"] as EventType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setEventType(type)}
                  className={`h-11 rounded-[12px] text-xs font-semibold capitalize border transition-all flex items-center justify-center gap-2 ${
                    eventType === type
                      ? "bg-[var(--surface-2)] border-[var(--primary)] text-[var(--text)] font-bold shadow-sm"
                      : "bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--primary)] hover:text-[var(--text)]"
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{
                      backgroundColor:
                        type === "wedding"
                          ? "#EAB308"
                          : type === "birthday"
                          ? "#F97316"
                          : "#10B981"
                    }}
                  />
                  <span>{type}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Event Title */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text)] mb-2">
              Event Title
            </label>
            <input
              type="text"
              required
              minLength={2}
              placeholder="e.g. Aarav & Meera's Royal Sangeet & Vivah"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="ui-input"
            />
          </div>

          {/* Date and City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--text)] mb-2">
                Event Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="ui-input tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text)] mb-2">
                City / Destination
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="ui-input"
              >
                {cityOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Guests and Total Budget */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--text)] mb-2">
                Invited Guests Count
              </label>
              <input
                type="number"
                min={1}
                max={10000}
                required
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="ui-input tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text)] mb-2">
                Total Budget (INR)
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                required
                value={totalBudget}
                onChange={(e) => setTotalBudget(Number(e.target.value))}
                className="ui-input tabular-nums"
              />
            </div>
          </div>

          {/* Theme & Cultural Background */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--text)] mb-2">
                Aesthetic & Theme
              </label>
              <input
                type="text"
                placeholder="e.g. Royal Heritage Elegance"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="ui-input"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text)] mb-2">
                Cultural / Community Tradition
              </label>
              <input
                type="text"
                placeholder="e.g. North Indian Hindu, Marwari, Gujarati"
                value={culture}
                onChange={(e) => setCulture(e.target.value)}
                className="ui-input"
              />
            </div>
          </div>

          {/* Priority Focus Areas */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text)] mb-2">
              Top Priorities
            </label>
            <div className="flex flex-wrap gap-2">
              {priorityOptions.map((opt) => {
                const isSelected = priorities.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => togglePriority(opt)}
                    className={`px-3 py-1.5 rounded-[8px] text-xs font-medium border transition-all ${
                      isSelected
                        ? "bg-[var(--surface-2)] border-[var(--primary)] text-[var(--text)] font-semibold"
                        : "bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--primary)] hover:text-[var(--text)]"
                    }`}
                  >
                    {isSelected ? "✓ " : "+ "}
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Modal Footer Controls */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="btn-ghost"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary"
            >
              {isEditMode ? (
                <Save className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <Sparkles className="w-4 h-4" strokeWidth={1.75} />
              )}
              <span>
                {isSubmitting
                  ? isEditMode
                    ? "Saving Changes..."
                    : "Creating Celebration..."
                  : isEditMode
                  ? "Save Changes"
                  : "Create Celebration"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
