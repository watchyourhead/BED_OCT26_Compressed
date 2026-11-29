// models/bookCopyModel.js
// Session 6 reference (Checkpoint 1): the BookCopy Model. Talks to the database only:
// no req, no res, no status codes. It reports a fact (a row, null,
// true, false) or throws, and the Controller picks the answer.
const sql = require('mssql');
const dbConfig = require('../dbConfig');

// Looks. null = no such copy, true = free (Status 'D'), false = taken.
async function checkAvailable(isbn, copyNo) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('isbn', sql.Char(10), isbn)
      .input('copyNo', sql.TinyInt, copyNo)
      .query(`SELECT Status FROM BookCopy
              WHERE ISBN = @isbn
              AND CopyNo = @copyNo`);
    if (result.recordset.length === 0) return null;
    return result.recordset[0].Status === 'D';
  } finally {
    if (connection) await connection.close();
  }
}

// Writes: rented.
async function markRented(isbn, copyNo) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    await connection.request()
      .input('isbn', sql.Char(10), isbn)
      .input('copyNo', sql.TinyInt, copyNo)
      .query("UPDATE BookCopy SET Status = 'M' WHERE ISBN = @isbn AND CopyNo = @copyNo");
  } finally {
    if (connection) await connection.close();
  }
}

// Writes: back on the shelf.
async function markReturned(isbn, copyNo) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    await connection.request()
      .input('isbn', sql.Char(10), isbn)
      .input('copyNo', sql.TinyInt, copyNo)
      .query("UPDATE BookCopy SET Status = 'D' WHERE ISBN = @isbn AND CopyNo = @copyNo");
  } finally {
    if (connection) await connection.close();
  }
}

// One copy. Returns the row, or null if there is no such copy.
async function getCopy(isbn, copyNo) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('isbn', sql.Char(10), isbn)
      .input('copyNo', sql.TinyInt, copyNo)
      .query(`SELECT ISBN, CopyNo, RentalRate, Status
              FROM BookCopy
              WHERE ISBN = @isbn AND CopyNo = @copyNo`);
    return result.recordset[0] || null;
  } finally {
    if (connection) await connection.close();
  }
}

// Writes: a new rental rate. Returns the updated row, or null if no such copy.
async function updateRate(isbn, copyNo, rentalRate) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('isbn', sql.Char(10), isbn)
      .input('copyNo', sql.TinyInt, copyNo)
      .input('rentalRate', sql.SmallMoney, rentalRate)
      .query(`UPDATE BookCopy SET RentalRate = @rentalRate
              OUTPUT INSERTED.*
              WHERE ISBN = @isbn AND CopyNo = @copyNo`);
    return result.recordset[0] || null;
  } finally {
    if (connection) await connection.close();
  }
}

// Deletes one copy. Returns true if a row went, false if there was none.
async function deleteCopy(isbn, copyNo) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('isbn', sql.Char(10), isbn)
      .input('copyNo', sql.TinyInt, copyNo)
      .query('DELETE FROM BookCopy WHERE ISBN = @isbn AND CopyNo = @copyNo');
    return result.rowsAffected[0] > 0;
  } finally {
    if (connection) await connection.close();
  }
}

// Adds a copy (OAL Lab 11). Returns the new row.
// Status 'D' = available. DateIn is set here, not left to the column
// default: DEFAULT GETDATE() into a smalldatetime rounds to the nearest
// minute, so about half the time it lands in the future and
// CHECK (DateIn <= GETDATE()) refuses it (error 547, a 500).
async function addCopy(isbn, copyNo, rentalRate) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('isbn', sql.Char(10), isbn)
      .input('copyNo', sql.TinyInt, copyNo)
      .input('rentalRate', sql.SmallMoney, rentalRate)
      .query(`INSERT INTO BookCopy
                (ISBN, CopyNo, RentalRate, Status, DateIn)
              OUTPUT INSERTED.*
              VALUES (@isbn, @copyNo, @rentalRate, 'D',
                      CAST(GETDATE() AS date))`);
    return result.recordset[0];
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = {
  getCopy, checkAvailable, markRented, markReturned, updateRate, deleteCopy, addCopy };
