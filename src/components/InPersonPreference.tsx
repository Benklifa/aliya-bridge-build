import { IN_PERSON_QUESTION, IN_PERSON_YES_MESSAGE } from "@/lib/inquiryFields";

type InPersonPreferenceProps = {
  idPrefix: string;
  value: string;
  onChange: (value: string) => void;
};

const InPersonPreference = ({ idPrefix, value, onChange }: InPersonPreferenceProps) => (
  <fieldset className="space-y-3">
    <legend className="block text-sm font-medium text-black">{IN_PERSON_QUESTION}</legend>
    <div className="flex gap-4">
      <label className="flex items-center gap-2 text-sm text-primary">
        <input
          id={`${idPrefix}-in-person-yes`}
          type="radio"
          name="inPersonPreference"
          value="yes"
          checked={value === "yes"}
          onChange={() => onChange("yes")}
        />
        Yes
      </label>
      <label className="flex items-center gap-2 text-sm text-primary">
        <input
          id={`${idPrefix}-in-person-no`}
          type="radio"
          name="inPersonPreference"
          value="no"
          checked={value === "no"}
          onChange={() => onChange("no")}
        />
        No
      </label>
    </div>
    {value === "yes" && (
      <p className="text-sm text-primary bg-[hsl(37.5_26.7%_94.1%)] border border-gold-500/40 rounded-md p-3">
        {IN_PERSON_YES_MESSAGE}
      </p>
    )}
  </fieldset>
);

export default InPersonPreference;
