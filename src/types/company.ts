
import { Database } from '@/integrations/supabase/types';

type CompanyInsert = Database['public']['Tables']['companies']['Insert'];

export interface CompanyFormData extends Omit<CompanyInsert, 'id' | 'created_at' | 'updated_at'> {
  admin_creation_method: 'immediate' | 'invite' | 'skip';
  admin_email: string;
  admin_first_name?: string;
  admin_last_name?: string;
  admin_password?: string;
  // New subscription fields
  subscription_plan_id: string;
  billing_period: 'monthly' | 'annual';
}
