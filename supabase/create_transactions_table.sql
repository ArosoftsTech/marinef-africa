-- ============================================================
-- Table: transactions
-- Transaction logs for the Grand-Livre des Transactions
-- ============================================================

CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  donor TEXT NOT NULL DEFAULT '',
  sum TEXT NOT NULL DEFAULT '',
  gateway TEXT NOT NULL DEFAULT '',
  date TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Échec',
  target TEXT NOT NULL DEFAULT 'Général'
);

-- Enable RLS
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Policy: only authenticated admins can read/write
CREATE POLICY "admins_full_access_transactions"
  ON transactions
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');
