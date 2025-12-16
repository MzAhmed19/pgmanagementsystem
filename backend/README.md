# Backend Structure Documentation

## /backend/sql
This directory contains all the SQL scripts to set up the database structure and logic.

- **1_schema.sql**: 
  - Defines the core tables: `management`, `tenants`, `attendance`, `rent_payments`, and `maintenance_issues`.
  - Sets up row-level security (RLS) policies.
  
- **2_functions_and_triggers.sql**: 
  - Contains PL/pgSQL business logic.
  - `calculate_rent()`: The core function for dynamic rent calculation.
  - `validate_attendance_dates()`: A trigger to ensure start/end dates are valid.
  - `register_...()`: Helper functions for easier data insertion.

- **3_setup_notes.sql**: 
  - Helper notes and query examples for testing the setup.

## /backend/functions (Edge Functions)
This directory contains the code for serverless functions (Deno/TypeScript) that run on Supabase Edge Network.

- **analyze-maintenance-issue.ts**: 
  - Connects to OpenAI.
  - Takes a maintenance issue description and returns a structured plan (tasks, tools, safety).

## Usage
1. Run the scripts in `1_schema.sql` and `2_functions_and_triggers.sql` in your Supabase SQL Editor.
2. Deploy the Edge Function using `npx supabase functions deploy`.
