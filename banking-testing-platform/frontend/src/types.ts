export type Role = "CUSTOMER" | "ADMIN";

export type User = {
  id: number;
  full_name: string;
  email: string;
  role: Role;
};

export type Account = {
  id: number;
  account_number: string;
  account_type: string;
  balance: string;
  status: string;
  created_at: string;
};

export type Beneficiary = {
  id: number;
  nickname: string;
  beneficiary_name: string;
  beneficiary_bank_name: string;
  beneficiary_account_number: string;
  ifsc_code: string;
  created_at: string;
};

export type Transaction = {
  id: number;
  account_id: number;
  beneficiary_id: number;
  reference_number: string;
  amount: string;
  status: "SUCCESS" | "FAILED";
  remarks?: string | null;
  failure_reason?: string | null;
  created_at: string;
  beneficiary?: Beneficiary | null;
};

export type AuditLog = {
  id: number;
  user_id: number | null;
  action: string;
  entity_type: string;
  entity_id: number | null;
  status: string;
  details?: string | null;
  ip_address?: string | null;
  created_at: string;
};
