import { useState } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import Layout from "@/components/Layout";
import ConsultationPicker from "@/components/ConsultationPicker";
import InPersonPreference from "@/components/InPersonPreference";
import { timeZoneOptions } from "@/lib/inquiryFields";
import { signatureHost } from "../../shared/meetingRequest.js";

const inputClass =
  "w-full px-4 py-3 border border-input rounded-md focus:ring-2 focus:ring-accent focus:border-accent";

const SignatureBook = () => {
  const { host: hostParam } = useParams();
  const host = signatureHost(hostParam);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [timeZone, setTimeZone] = useState("");
  const [topic, setTopic] = useState("");
  const [slotStart, setSlotStart] = useState("");
  const [inPersonPreference, setInPersonPreference] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const topicWords = topic.trim() ? topic.trim().split(/\s+/).filter(Boolean).length : 0;
  const [done, setDone] = useState(false);
  const [zoomJoinUrl, setZoomJoinUrl] = useState("");

  if (!host) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16">
          <p className="text-primary">This scheduling link is not valid.</p>
        </div>
      </Layout>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const words = topic.trim().split(/\s+/).filter(Boolean);
    if (words.length < 1 || words.length > 5) {
      setError("Please enter a meeting topic of 1 to 5 words.");
      return;
    }
    if (!slotStart) {
      setError("Please pick a date and time.");
      return;
    }
    if (!inPersonPreference) {
      setError("Please say whether you would prefer an in-person meeting if possible.");
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/signature-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          host: host.id,
          name,
          email,
          location,
          timeZone,
          topic,
          slotStart,
          inPersonPreference,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "Could not reserve that time");
      }
      setZoomJoinUrl(typeof data.zoomJoinUrl === "string" ? data.zoomJoinUrl : "");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reserve that time");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="bg-primary pt-6 pb-10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="fs-h1 font-serif font-bold text-white mb-2">Schedule a meeting with {host.displayName}</h1>
            <hr className="hairline-gold" />
            <p className="fs-body-lg font-serif-italic text-white mt-6">
              Pick a date and time, and enter a short topic for the meeting.
            </p>
          </div>
        </div>
      </div>

      <div className="pt-10 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto cta-panel shadow-lg p-8">
            {done ? (
              <div className="text-center">
                <CheckCircle size={48} className="text-teal mx-auto mb-4" />
                <h2 className="font-serif text-2xl font-bold text-primary mb-2">Meeting reserved</h2>
                <p className="text-primary/80 mb-4">Your meeting time is reserved. A Zoom link is included with the meeting details.</p>
                {zoomJoinUrl && (
                  <p className="text-sm text-primary">
                    Zoom:{" "}
                    <a href={zoomJoinUrl} className="underline underline-offset-2">
                      {zoomJoinUrl}
                    </a>
                  </p>
                )}
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="signature-name" className="block text-sm font-medium text-black mb-2">
                      Full Name *
                    </label>
                    <input
                      id="signature-name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="signature-email" className="block text-sm font-medium text-black mb-2">
                      Email Address *
                    </label>
                    <input
                      id="signature-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="signature-location" className="block text-sm font-medium text-black mb-2">
                      Current location *
                    </label>
                    <input
                      id="signature-location"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="City, country"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="signature-timezone" className="block text-sm font-medium text-black mb-2">
                      Time zone for the meeting *
                    </label>
                    <select
                      id="signature-timezone"
                      required
                      value={timeZone}
                      onChange={(e) => {
                        setTimeZone(e.target.value);
                        setSlotStart("");
                      }}
                      className={`${inputClass} bg-white`}
                    >
                      <option value="">Select a time zone...</option>
                      {timeZoneOptions().map((zone) => (
                        <option key={zone} value={zone}>
                          {zone}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="signature-topic" className="block text-sm font-medium text-black mb-2">
                    Meeting topic (1 to 5 words) *
                  </label>
                  <input
                    id="signature-topic"
                    required
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className={inputClass}
                  />
                  {topicWords > 5 && (
                    <p className="text-sm text-red-700 mt-2">Please enter a meeting topic of 1 to 5 words.</p>
                  )}
                </div>
                <ConsultationPicker timeZone={timeZone} selectedSlot={slotStart} onSelectSlot={setSlotStart} />
                <InPersonPreference
                  idPrefix="signature"
                  value={inPersonPreference}
                  onChange={setInPersonPreference}
                />
                {error && <p className="text-sm text-red-700">{error}</p>}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full btn-gold px-4 py-3 rounded-md font-semibold disabled:opacity-50"
                >
                  {isSubmitting ? "Reserving..." : "Reserve this time"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SignatureBook;
