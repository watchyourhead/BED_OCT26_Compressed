// models/bookModel.js
// Session 6 reference (Checkpoint 2): the Book Model. Database only: no req, no res.
const sql = require('mssql');
const dbConfig = require('../dbConfig');

// All books, or only those whose title contains `title` (Lab 10 search).
// Returns an array; [] when nothing matches.
async function getAllBooks(title) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const request = connection.request();
    let query = 'SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book';
    if (title) {                                      // only when given
      query += " WHERE Title LIKE '%' + @title + '%'";
      request.input('title', sql.VarChar(200), title);
    }
    const result = await request.query(query);
    return result.recordset;
  } finally {
    if (connection) await connection.close();
  }
}

// One book. Returns the row, or null if there is no such book.
async function getBookByIsbn(isbn) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('isbn', sql.Char(10), isbn)
      .query('SELECT ISBN, Title, YearPublish, PublisherID, BookCat FROM Book WHERE ISBN = @isbn');
    return result.recordset[0] || null;
  } finally {
    if (connection) await connection.close();
  }
}

// Two writes, one decision: Book and BookAuthor are both saved, or neither.
// The catch is here ONLY to roll back. Then it rethrows, so the
// Controller's catch still sends the 500.
async function createBook(isbn, title, yearPublish, publisherId, bookCat, authorId) {
  let connection;
  let transaction;
  try {
    connection = await sql.connect(dbConfig);
    transaction = new sql.Transaction(connection);
    await transaction.begin();

    const bookResult = await transaction.request()
      .input('isbn', sql.Char(10), isbn)
      .input('title', sql.VarChar(200), title)
      .input('yearPublish', sql.Char(4), yearPublish)
      .input('publisherId', sql.SmallInt, publisherId)
      .input('bookCat', sql.Char(2), bookCat)
      .query(`INSERT INTO Book (ISBN, Title, YearPublish, PublisherID, BookCat)
              OUTPUT INSERTED.*
              VALUES (@isbn, @title, @yearPublish, @publisherId, @bookCat)`);

    await transaction.request()
      .input('isbn', sql.Char(10), isbn)
      .input('authorId', sql.SmallInt, authorId)
      .query('INSERT INTO BookAuthor (ISBN, AuthorID) VALUES (@isbn, @authorId)');

    await transaction.commit();                       // both rows, together
    return bookResult.recordset[0];
  } catch (err) {
    if (transaction) {
      try {
        await transaction.rollback();                 // undoes BOTH inserts
      } catch (rollbackErr) {
        console.error('Error rolling back:', rollbackErr);
      }
    }
    throw err;                                        // the Controller sends the 500
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = { getAllBooks, getBookByIsbn, createBook };
