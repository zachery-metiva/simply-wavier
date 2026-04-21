import type { WaiverFormData } from "../../types/waiver";
import type { FieldErrors } from "../../hooks/useWaiverForm";
import { calculateAge, maxDobDate } from "../../utils/dateHelpers";

interface Props {
  data: WaiverFormData;
  errors: FieldErrors;
  onChange: (field: keyof WaiverFormData, value: string) => void;
}

export default function SignerFields({ data, errors, onChange }: Props) {
  const age = data.date_of_birth ? calculateAge(data.date_of_birth) : null;

  return (
    <>
      <div className="field-row">
        <div className="field">
          <label>First name</label>
          <input
            type="text"
            value={data.first_name}
            onChange={(e) => onChange("first_name", e.target.value)}
            className={errors.first_name ? "error" : ""}
            autoComplete="given-name"
          />
          {errors.first_name && <div className="field-error">{errors.first_name}</div>}
        </div>
        <div className="field">
          <label>Last name</label>
          <input
            type="text"
            value={data.last_name}
            onChange={(e) => onChange("last_name", e.target.value)}
            className={errors.last_name ? "error" : ""}
            autoComplete="family-name"
          />
          {errors.last_name && <div className="field-error">{errors.last_name}</div>}
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label>Date of birth</label>
          <input
            type="date"
            value={data.date_of_birth}
            max={maxDobDate()}
            onChange={(e) => onChange("date_of_birth", e.target.value)}
            className={errors.date_of_birth ? "error" : ""}
            autoComplete="bday"
          />
          {errors.date_of_birth && <div className="field-error">{errors.date_of_birth}</div>}
          {age !== null && !errors.date_of_birth && (
            <div className="field-hint">Age: {age}</div>
          )}
        </div>
        <div className="field">
          <label>Date signed</label>
          <input
            type="date"
            value={data.signed_date}
            onChange={(e) => onChange("signed_date", e.target.value)}
            className={errors.signed_date ? "error" : ""}
          />
          {errors.signed_date && <div className="field-error">{errors.signed_date}</div>}
        </div>
      </div>

      <div className="field">
        <label>Email address</label>
        <input
          type="email"
          inputMode="email"
          value={data.signee_email}
          onChange={(e) => onChange("signee_email", e.target.value)}
          className={errors.signee_email ? "error" : ""}
          autoComplete="email"
        />
        {errors.signee_email && <div className="field-error">{errors.signee_email}</div>}
      </div>
    </>
  );
}
