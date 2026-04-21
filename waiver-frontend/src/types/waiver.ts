export interface WaiverFormData {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  signed_date: string;
  signature_data: string;
  signee_email: string;

  guardian_first_name: string;
  guardian_last_name: string;
  guardian_date_of_birth: string;
  guardian_signed_date: string;
  guardian_signature_data: string;
  guardian_email: string;
}

export interface WaiverRecord {
  id: number;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  signed_date: string;
  signature_data: string;
  is_minor: boolean;
  guardian_first_name: string | null;
  guardian_last_name: string | null;
  guardian_date_of_birth: string | null;
  guardian_signed_date: string | null;
  guardian_signature_data: string | null;
  created_at: string;
}

export interface AdminWaiverSummary {
  id: number;
  first_name: string;
  last_name: string;
  age: number;
  is_minor: boolean;
  signed_date: string;
  status: string;
  created_at: string;
}
