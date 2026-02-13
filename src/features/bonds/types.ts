
export type BondType = 'receipt' | 'payment';

export interface BondFormData {
  type: BondType;
  amount: number;
  currency_code: string;
  exchange_rate: number;
  date: string;

  // الطرف الذي يدخل أو يخرج منه المبلغ (الصندوق أو البنك)
  cash_account_id: string;

  // الطرف المقابل في القيد المحاسبي
  counterparty_type: 'party' | 'account';
  counterparty_id: string;

  description: string;
  reference_number?: string;
}

export interface Bond {
  id: string;
  bond_number: string;
  bond_date: string;
  description: string;
  amount: number;
  currency_code: string;
  bond_type: BondType;
  party_name?: string;
  status: 'draft' | 'posted' | 'cancelled';
}
