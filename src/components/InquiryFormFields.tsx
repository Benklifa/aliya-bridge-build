import {
  PREFERRED_CONTACT_METHODS,
  REFERRAL_SOURCES,
  timeZoneOptions,
  type InquiryFormValues,
} from "@/lib/inquiryFields";

const inputClass =
  "w-full px-4 py-3 border border-input rounded-md focus:ring-2 focus:ring-accent focus:border-accent";

type InquiryFormFieldsProps = {
  idPrefix: string;
  values: InquiryFormValues;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  showLocationAndTimeZone?: boolean;
  combinedLocationTimeZone?: boolean;
};

const InquiryFormFields = ({
  idPrefix,
  values,
  onChange,
  showLocationAndTimeZone = true,
  combinedLocationTimeZone = false,
}: InquiryFormFieldsProps) => (
  <>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label htmlFor={`${idPrefix}-name`} className="block text-sm font-medium text-black mb-2">
          Name *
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
          Email *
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
          Phone *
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
        <label htmlFor={`${idPrefix}-whatsapp`} className="block text-sm font-medium text-black mb-2">
          WhatsApp
        </label>
        <input
          id={`${idPrefix}-whatsapp`}
          name="whatsapp"
          type="tel"
          autoComplete="tel"
          value={values.whatsapp}
          onChange={onChange}
          className={inputClass}
        />
      </div>
    </div>

    <div>
      <label htmlFor={`${idPrefix}-preferred`} className="block text-sm font-medium text-black mb-2">
        Preferred contact *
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

    {combinedLocationTimeZone && (
      <div>
        <label htmlFor={`${idPrefix}-location`} className="block text-sm font-medium text-black mb-2">
          location (time zone) *
        </label>
        <input
          id={`${idPrefix}-location`}
          name="location"
          type="text"
          required
          value={values.location}
          onChange={onChange}
          placeholder="New York (America/New_York)"
          className={inputClass}
        />
      </div>
    )}

    {showLocationAndTimeZone && !combinedLocationTimeZone && (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`${idPrefix}-location`} className="block text-sm font-medium text-black mb-2">
            Location *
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
            <option value="">Select a time zone...</option>
            {timeZoneOptions().map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </div>
      </div>
    )}

    <div>
      <label htmlFor={`${idPrefix}-topic`} className="block text-sm font-medium text-black mb-2">
        Topic
      </label>
      <input
        id={`${idPrefix}-topic`}
        name="topic"
        type="text"
        value={values.topic}
        onChange={onChange}
        className={inputClass}
      />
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
