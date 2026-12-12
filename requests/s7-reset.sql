-- =====================================================================
-- s7-reset.sql   Session 7: put the Counter Desk test data back (BED OCT26)
--
-- Open this file in SSMS (or Azure Data Studio) and click Execute.
-- Safe to run as many times as you like. Run it:
--   * before you start the Session 7 checks
--   * again whenever a check says "already rented" or "already exists"
--     and you did not expect it
--
-- Keep this file OUTSIDE your project folder (for example in Downloads).
-- =====================================================================

USE NPBookstore;
GO

-- 1. The two seed copies used for Rent and Return go back to 'D' (available).
UPDATE BookCopy SET Status = 'D'
  WHERE (ISBN = '0099826704' AND CopyNo = 1)
     OR (ISBN = '0099895102' AND CopyNo = 1);

-- 2. Remove every test book (ISBNs that start 00000000) and everything
--    hanging off it. Children first: BookCopy and BookAuthor, then Book.
DELETE FROM BookCopy   WHERE ISBN LIKE '00000000%';
DELETE FROM BookAuthor WHERE ISBN LIKE '00000000%';
DELETE FROM Book       WHERE ISBN LIKE '00000000%';

-- 3. Test book 0000000003 again, with copies 1 and 2 at $3.00, both available.
--    Panel C (Change a Rental Rate) and Panel D (Add a Copy) use it.
INSERT INTO Book (ISBN, Title, YearPublish, PublisherID, BookCat)
  VALUES ('0000000003', 'Copy Test Book', '2026', 1, NULL);
--    DateIn = today at midnight. The default GETDATE() can round into the
--    future and break CHECK (DateIn <= GETDATE()).
INSERT INTO BookCopy (ISBN, CopyNo, RentalRate, Status, DateIn)
  VALUES ('0000000003', 1, 3.00, 'D', CAST(GETDATE() AS date)),
         ('0000000003', 2, 3.00, 'D', CAST(GETDATE() AS date));

-- 4. Look: copy 1 of 0099826704 and copy 1 of 0099895102 show Status D,
--    and test book 0000000003 has copies 1 and 2.
SELECT ISBN, CopyNo, RentalRate, Status
  FROM BookCopy
  WHERE (ISBN IN ('0099826704', '0099895102') AND CopyNo = 1) OR ISBN LIKE '00000000%'
  ORDER BY ISBN, CopyNo;
