-- What was asked for, where the visitor came from, and permission to show the ad in the portfolio
ALTER TABLE leads ADD COLUMN plan TEXT;
ALTER TABLE leads ADD COLUMN source TEXT;
ALTER TABLE leads ADD COLUMN portfolio_ok INTEGER NOT NULL DEFAULT 0;
