import {
  CONTACT_TOPICS,
  PREFERRED_CONTACT_METHODS,
  REFERRAL_SOURCES,
  timeZoneOptions,
  visitorMatchesOfficeLocation,
  MEETING_PREFERENCES,
  type InquiryFormValues,
} from "@/lib/inquiryFields";

const inputClass =
  "w-full px-4 py-3 border border-input rounded-md focus:ring-2 focus:ring-accent focus:border-accent";

type InquiryFormFieldsProps = {
  idPrefix: string;
  values: InquiryFormValues;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  askMeetingPreference?: boolean;
};

const InquiryFormFields = ({ idPrefix, values, onChange, askMeetingPreference = false }: InquiryFormFieldsProps) => (
  <>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label htmlFor={`${idPrefix}-name`} className="block text-sm font-medium text-black mb-2">
          Full Name *
        </label>
        <input
          id={`${idPrefix}-name`}
          name="name"
          type="text"
          required
          autoComplete="name"
          value={values.name}
          onChange={onChange}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-email`} className="block text-sm font-medium text-black mb-2">
          Email Address *
        </label>
        <input
          id={`${idPrefix}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          value={values.email}
          onChange={onChange}
          className={inputClass}
        />
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label htmlFor={`${idPrefix}-phone`} className="block text-sm font-medium text-black mb-2">
          Phone Number *
        </label>
        <input
          id={`${idPrefix}-phone`}
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          value={values.phone}
          onChange={onChange}
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-preferred`} className="block text-sm font-medium text-black mb-2">
          Preferred contact method *
        </label>
        <select
          id={`${idPrefix}-preferred`}
          name="preferredContactMethod"
          required
          value={values.preferredContactMethod}
          onChange={onChange}
          className={`${inputClass} bg-white`}
        >
          <option value="">Select a method...</option>
          {PREFERRED_CONTACT_METHODS.map((method) => (
            <option key={method} value={method}>
              {method}
            </option>
          ))}
        </select>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label htmlFor={`${idPrefix}-location`} className="block text-sm font-medium text-black mb-2">
          Current location *
        </label>
        <input
          id={`${idPrefix}-location`}
          name="location"
          type="text"
          required
          value={values.location}
          onChange={onChange}
          placeholder="City, country"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-timezone`} className="block text-sm font-medium text-black mb-2">
          Time zone *
        </label>
        <select
          id={`${idPrefix}-timezone`}
          name="timeZone"
          required
          value={values.timeZone}
          onChange={onChange}
          className={`${inputClass} bg-white`}
        >
          {timeZoneOptions(values.timeZone).map((zone) => (
            <option key={zone} value={zone}>
              {zone}
            </option>
          ))}
        </select>
      </div>
    </div>

    {askMeetingPreference && visitorMatchesOfficeLocation(values.location, values.timeZone) && (
      <div>
        <label htmlFor={`${idPrefix}-meeting`} className="block text-sm font-medium text-black mb-2">
          Meeting preference *
        </label>
        <select
          id={`${idPrefix}-meeting`}
          name="meetingPreference"
          required
          value={values.meetingPreference}
          onChange={onChange}
          className={`${inputClass} bg-white`}
        >
          <option value="">Select one...</option>
          {MEETING_PREFERENCES.map((preference) => (
            <option key={preference} value={preference}>
              {preference}
            </option>
          ))}
        </select>
      </div>
    )}

    <div>
      <label htmlFor={`${idPrefix}-country`} className="block text-sm font-medium text-black mb-2">
        Country/State
      </label>
      <input
        id={`${idPrefix}-country`}
        name="countryState"
        type="text"
        value={values.countryState}
        onChange={onChange}
        placeholder="e.g., New York, USA"
        className={inputClass}
      />
    </div>

    <div>
      <label htmlFor={`${idPrefix}-topic`} className="block text-sm font-medium text-black mb-2">
        Topic of Interest
      </label>
      <select
        id={`${idPrefix}-topic`}
        name="topic"
        value={values.topic}
        onChange={onChange}
        className={`${inputClass} bg-white`}
      >
        <option value="">Select a topic...</option>
        {CONTACT_TOPICS.map((topic) => (
          <option key={topic} value={topic}>
            {topic}
          </option>
        ))}
      </select>
    </div>

    <div>
      <label htmlFor={`${idPrefix}-referral`} className="block text-sm font-medium text-black mb-2">
        How did you hear about us?
      </label>
      <select
        id={`${idPrefix}-referral`}
        name="referralSource"
        value={values.referralSource}
        onChange={onChange}
        className={`${inputClass} bg-white`}
      >
        <option value="">Select an option...</option>
        {REFERRAL_SOURCES.map((source) => (
          <option key={source} value={source}>
            {source}
          </option>
        ))}
      </select>
    </div>

    <div>
      <label htmlFor={`${idPrefix}-message`} className="block text-sm font-medium text-black mb-2">
        Message
      </label>
      <textarea
        id={`${idPrefix}-message`}
        name="message"
        rows={5}
        value={values.message}
        onChange={onChange}
        className={inputClass}
        placeholder="Optional: tell us about your timeline, current situation, and questions..."
      />
    </div>
  </>
);

export default InquiryFormFields;
