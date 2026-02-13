-- Trigger: Auto-update Account Balances on Posting
CREATE OR REPLACE FUNCTION update_account_balances()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'posted' AND OLD.status = 'draft' THEN
        -- Increase debits and credits for all affected accounts (simplified logic)
        -- Ideally, a snapshot table or aggregated view is safer, but for direct balance updates:
        UPDATE accounts a
        SET current_balance = current_balance + 
            CASE 
                WHEN a.normal_balance = 'debit' THEN (l.debit_amount - l.credit_amount)
                ELSE (l.credit_amount - l.debit_amount)
            END
        FROM journal_entry_lines l
        WHERE l.journal_entry_id = NEW.id AND l.account_id = a.id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_balances_on_post
AFTER UPDATE ON journal_entries
FOR EACH ROW
WHEN (NEW.status = 'posted' AND OLD.status != 'posted')
EXECUTE FUNCTION update_account_balances();
