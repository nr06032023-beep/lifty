export type Organization = {
  id: string;
  name: string;
  slug: string;
  status: string;
  timezone: string;
  currency: string;
  language: string;
  logoUrl?: string | null;
  fiscalName?: string | null;
  fiscalId?: string | null;
  fiscalAddress?: string | null;
};
