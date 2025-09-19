export interface IGiftCardInitialState {}

export interface IGiftCardItem {
  id: number;
  code: string;
  amount: string;
  used_amount: string;
  state: number;
  recipient_id: number;
  recipient_name: string;
  recipient_contact: string;
  recipient_contact_type: number;
  note: string;
  sender_name: string;
  sender_contact: string;
  sender_contact_type: number;
  activated_at: string;
  created_at: string;
  updated_at: string;
}
