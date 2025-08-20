
-- Create enum for user roles
CREATE TYPE public.user_role AS ENUM ('super_admin', 'company_admin', 'employee', 'customer');

-- Create enum for company status
CREATE TYPE public.company_status AS ENUM ('active', 'inactive', 'suspended');

-- Create companies table
CREATE TABLE public.companies (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  status company_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create profiles table that extends auth.users
CREATE TABLE public.profiles (
  id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  role user_role NOT NULL DEFAULT 'customer',
  company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name'
  );
  RETURN NEW;
END;
$$;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable Row Level Security
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create security definer functions for role checking
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS user_role
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM public.profiles WHERE id = user_id;
$$;

CREATE OR REPLACE FUNCTION public.get_user_company_id(user_id UUID)
RETURNS UUID
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT company_id FROM public.profiles WHERE id = user_id;
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin(user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT role = 'super_admin' FROM public.profiles WHERE id = user_id;
$$;

-- RLS Policies for companies table
CREATE POLICY "Super admins can manage all companies"
  ON public.companies
  FOR ALL
  TO authenticated
  USING (public.is_super_admin(auth.uid()));

CREATE POLICY "Company admins and employees can view their company"
  ON public.companies
  FOR SELECT
  TO authenticated
  USING (
    id = public.get_user_company_id(auth.uid()) AND 
    public.get_user_role(auth.uid()) IN ('company_admin', 'employee')
  );

CREATE POLICY "Customers can view their company"
  ON public.companies
  FOR SELECT
  TO authenticated
  USING (
    id = public.get_user_company_id(auth.uid()) AND 
    public.get_user_role(auth.uid()) = 'customer'
  );

-- RLS Policies for profiles table
CREATE POLICY "Super admins can manage all profiles"
  ON public.profiles
  FOR ALL
  TO authenticated
  USING (public.is_super_admin(auth.uid()));

CREATE POLICY "Company admins can manage company users"
  ON public.profiles
  FOR ALL
  TO authenticated
  USING (
    company_id = public.get_user_company_id(auth.uid()) AND 
    public.get_user_role(auth.uid()) = 'company_admin'
  );

CREATE POLICY "Employees can view company users"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    company_id = public.get_user_company_id(auth.uid()) AND 
    public.get_user_role(auth.uid()) = 'employee'
  );

CREATE POLICY "Users can view and update their own profile"
  ON public.profiles
  FOR ALL
  TO authenticated
  USING (id = auth.uid());

-- Create indexes for performance
CREATE INDEX idx_profiles_company_id ON public.profiles(company_id);
CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_companies_status ON public.companies(status);
