import { useState } from "react";
import type { WaiverFormData } from "../types/waiver";
import { calculateAge } from "../utils/dateHelpers";

const EMPTY: WaiverFormData = {
  first_name: "",
  last_name: "",
  date_of_birth: "",
  signed_date: new Date().toISOString().split("T")[0],
  signature_data: "",
  signee_email: "",
  guardian_first_name: "",
  guardian_last_name: "",
  guardian_date_of_birth: "",
  guardian_signed_date: new Date().toISOString().split("T")[0],
  guardian_signature_data: "",
  guardian_email: "",
};

export type FieldErrors = Partial<Record<keyof WaiverFormData, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useWaiverForm() {
  const [data, setData] = useState<WaiverFormData>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});

  const age = data.date_of_birth ? calculateAge(data.date_of_birth) : null;
  const isMinor = age !== null && age < 18;

  function update(field: keyof WaiverFormData, value: string) {
    setData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validate(signeeSignatureEmpty: boolean, guardianSignatureEmpty: boolean): boolean {
    const e: FieldErrors = {};

    if (!data.first_name.trim()) e.first_name = "Required";
    if (!data.last_name.trim()) e.last_name = "Required";

    if (!data.date_of_birth) {
      e.date_of_birth = "Required";
    } else if (age === null || age < 0 || age > 119) {
      e.date_of_birth = "Enter a valid date of birth";
    } else if (new Date(data.date_of_birth) > new Date()) {
      e.date_of_birth = "Date of birth cannot be in the future";
    }

    if (!data.signed_date) e.signed_date = "Required";

    if (signeeSignatureEmpty) e.signature_data = "Please sign before submitting";

    if (!data.signee_email) {
      e.signee_email = "Email is required";
    } else if (!EMAIL_RE.test(data.signee_email)) {
      e.signee_email = "Enter a valid email address";
    }

    if (isMinor) {
      if (!data.guardian_first_name.trim()) e.guardian_first_name = "Required";
      if (!data.guardian_last_name.trim()) e.guardian_last_name = "Required";

      if (!data.guardian_date_of_birth) {
        e.guardian_date_of_birth = "Required";
      } else {
        const gAge = calculateAge(data.guardian_date_of_birth);
        if (gAge < 18) e.guardian_date_of_birth = "Guardian must be 18 or older";
        if (new Date(data.guardian_date_of_birth) > new Date())
          e.guardian_date_of_birth = "Date of birth cannot be in the future";
      }

      if (!data.guardian_signed_date) e.guardian_signed_date = "Required";
      if (guardianSignatureEmpty) e.guardian_signature_data = "Guardian must sign";

      if (!data.guardian_email) {
        e.guardian_email = "Guardian email is required";
      } else if (!EMAIL_RE.test(data.guardian_email)) {
        e.guardian_email = "Enter a valid email address";
      }
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  return { data, update, errors, isMinor, age, validate };
}
