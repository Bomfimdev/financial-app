import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://bsjbevwjdjusrjrsgkif.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzamJldndqZGp1c3JqcnNna2lmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQwNTM0ODYsImV4cCI6MjA3OTYyOTQ4Nn0.P1QpWBRDIjdq9IhbL0xe7GKFvZwSy91CCrdU9Gn0OsE'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database setup SQL - Execute this in Supabase SQL Editor
export const setupDatabase = `
-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users DEFAULT auth.uid(),
  name VARCHAR(100) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense')),
  color VARCHAR(7) DEFAULT '#3B82F6',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users DEFAULT auth.uid(),
  type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense')),
  amount DECIMAL(10,2) NOT NULL,
  category_id UUID REFERENCES categories(id),
  description TEXT,
  date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create indexes
CREATE INDEX IF NOT EXISTS transactions_user_date_idx ON transactions(user_id, date DESC);
CREATE INDEX IF NOT EXISTS transactions_category_idx ON transactions(category_id);
CREATE INDEX IF NOT EXISTS categories_user_type_idx ON categories(user_id, type);

-- Enable Row Level Security
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view own categories" ON categories FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own categories" ON categories FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own categories" ON categories FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own categories" ON categories FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own transactions" ON transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own transactions" ON transactions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own transactions" ON transactions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own transactions" ON transactions FOR DELETE USING (auth.uid() = user_id);

-- Insert default categories
INSERT INTO categories (name, type, color) VALUES
  ('Salário', 'income', '#10B981'),
  ('Freelance', 'income', '#059669'),
  ('Investimentos', 'income', '#047857'),
  ('Alimentação', 'expense', '#EF4444'),
  ('Transporte', 'expense', '#F97316'),
  ('Moradia', 'expense', '#8B5CF6'),
  ('Saúde', 'expense', '#EC4899'),
  ('Educação', 'expense', '#3B82F6'),
  ('Lazer', 'expense', '#F59E0B')
ON CONFLICT DO NOTHING;
`;