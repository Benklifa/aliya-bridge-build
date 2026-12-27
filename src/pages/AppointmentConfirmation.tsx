import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import Layout from "@/components/Layout";
import ConsultationPicker from "@/components/ConsultationPicker";

type AppointmentView = {
  slotStart: string;
  timeZone: string;
  visitorLabel: string;
  topic: string;
  summary: string;
  zoomJoinUrl: string;
  cancelled: boolean;
};

const AppointmentConfirmation = () => {
  const { token = "" } = useParams();
  const navigate = useNavigate();
  const [appointment, setAppointment] = useState<AppointmentView | null>(null);
  const [calendarReady, setCalendarReady] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"view" | "change" | "cancel">("view");
  const [slotStart, setSlotStart] = useState("");
  const [busy, setBusy] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => {
    let cancelledRequest = false;
    fetch(`/api/appointment?token=${encodeURIComponent(token)}`)
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (cancelledRequest) return;
        if (!response.ok) {
          setError(typeof data.error === "string" ? data.error : "This appointment link is not valid");
          return;
        }
        setCalendarReady(Boolean(data.calendarReady));
        setAppointment(data.appointment);
        setCancelled(Boolean(data.appointment?.cancelled));
      })
      .catch(() => {
        if (!cancelledRequest) setError("This appointment could not be loaded.");
      });
    return () => {
      cancelledRequest = true;
    };
  }, [token]);

  const changeAppointment = async () => {
    if (!slotStart) {
      setError("Please pick a new date and time.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ action: "change", token, slotStart }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "Could not change that appointment");
      }
      if (typeof data.manageToken === "string" && data.manageToken) {
        navigate(`/appointment/${encodeURIComponent(data.manageToken)}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change that appointment");
    } finally {
      setBusy(false);
    }
  };

  const cancelAppointment = async () => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ action: "cancel", token }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "Could not cancel that appointment");
      }
      setCancelled(true);
      setMode("view");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel that appointment");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout>
      <div className="pt-16 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto cta-panel shadow-lg p-8">
            {error && !appointment && <p className="text-primary">{error}</p>}
            {appointment && (
              <div className="space-y-6">
                <div className="text-center">
                  <CheckCircle size={48} className="text-teal mx-auto mb-4" />
                  <h1 className="font-serif text-2xl font-bold text-primary mb-2">
                    {cancelled ? "Appointment cancelled" : "Appointment confirmed"}
                  </h1>
                  <p className="text-primary/80">
                    {appointment.visitorLabel} ({appointment.timeZone})
                  </p>
                  {appointment.zoomJoinUrl && (
                    <p className="text-sm text-primary mt-3">
                      Zoom:{" "}
                      <a href={appointment.zoomJoinUrl} className="underline underline-offset-2">
                        {appointment.zoomJoinUrl}
                      </a>
                    </p>
                  )}
                </div>

                {!cancelled && (
                  <>
                    <p className="text-center">
                      <a
                        href={`/api/appointment-ics?token=${encodeURIComponent(token)}`}
                        className="underline underline-offset-2 text-primary font-medium"
                      >
                        add this appointment to my personal calendar
                      </a>
                    </p>

                    {!calendarReady && (
                      <p className="text-sm text-primary bg-[hsl(37.5_26.7%_94.1%)] border border-gold-500/40 rounded-md p-3">
                        Live calendar change or cancel cannot complete until calendar credentials are connected.
                      </p>
                    )}

                    {mode === "view" && (
                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <button type="button" className="btn-primary px-4 py-3 rounded-md" onClick={() => setMode("change")}>
                          Change appointment
                        </button>
                        <button type="button" className="btn-gold px-4 py-3 rounded-md font-semibold" onClick={() => setMode("cancel")}>
                          Cancel appointment
                        </button>
                      </div>
                    )}

                    {mode === "change" && (
                      <div className="space-y-4">
                        <h2 className="font-serif text-xl font-bold text-primary">Choose a new date and time</h2>
                        <ConsultationPicker
                          timeZone={appointment.timeZone}
                          selectedSlot={slotStart}
                          onSelectSlot={setSlotStart}
                        />
                        {error && <p className="text-sm text-red-700">{error}</p>}
                        <div className="flex flex-col sm:flex-row gap-3">
                          <button type="button" className="btn-primary px-4 py-3 rounded-md" onClick={() => setMode("view")}>
                            Back
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            className="btn-gold px-4 py-3 rounded-md font-semibold disabled:opacity-50"
                            onClick={changeAppointment}
                          >
                            {busy ? "Saving..." : "Save new time"}
                          </button>
                        </div>
                      </div>
                    )}

                    {mode === "cancel" && (
                      <div className="space-y-4">
                        <p className="text-primary">Cancel this appointment?</p>
                        {error && <p className="text-sm text-red-700">{error}</p>}
                        <div className="flex flex-col sm:flex-row gap-3">
                          <button type="button" className="btn-primary px-4 py-3 rounded-md" onClick={() => setMode("view")}>
                            Keep appointment
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            className="btn-gold px-4 py-3 rounded-md font-semibold disabled:opacity-50"
                            onClick={cancelAppointment}
                          >
                            {busy ? "Cancelling..." : "Cancel appointment"}
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AppointmentConfirmation;
