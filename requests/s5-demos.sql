-- =====================================================================
-- Session 5 demos: test data and resets. Run in SSMS on NPBookstore.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. BEFORE CLASS: clean slate.
--    0099826704 copy 1 goes back to 'D' (the copy Live Demos 1 and 2 rent).
--    Test book 0000000003 gets copies 1 and 2 again.
--    DateIn is set on purpose: the column default (GETDATE() into a
--    smalldatetime) rounds up to the next minute about half the time and
--    then fails CHECK (DateIn <= GETDATE()) with Msg 547.
-- ---------------------------------------------------------------------
UPDATE BookCopy SET Status = 'D' WHERE ISBN = '0099826704' AND CopyNo = 1;

DELETE FROM BookCopy   WHERE ISBN LIKE '00000000%';
DELETE FROM BookAuthor WHERE ISBN LIKE '00000000%';
DELETE FROM Book       WHERE ISBN LIKE '00000000%';

INSERT INTO Book (ISBN, Title, YearPublish, PublisherID, BookCat)
  VALUES ('0000000003', 'Copy Test Book', '2026', 1, NULL);
INSERT INTO BookCopy (ISBN, CopyNo, RentalRate, Status, DateIn)
  VALUES ('0000000003', 1, 3.00, 'D', CAST(GETDATE() AS date)),
         ('0000000003', 2, 3.00, 'D', CAST(GETDATE() AS date));

-- ---------------------------------------------------------------------
-- 2. RESET AFTER RENT: between Live Demo 1 and Live Demo 2, or any
--    time 0099826704 copy 1 is left rented (or send the return request).
-- ---------------------------------------------------------------------
UPDATE BookCopy SET Status = 'D' WHERE ISBN = '0099826704' AND CopyNo = 1;

-- ---------------------------------------------------------------------
-- 3. LOOK at the copy you are renting
-- ---------------------------------------------------------------------
SELECT ISBN, CopyNo, RentalRate, Status FROM BookCopy WHERE ISBN = '0099826704';
