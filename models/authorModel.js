// models/authorModel.js
// Session 6 reference (Checkpoint 3): the Author Model.
// The Session 2 queries, moved here unchanged. Database only: no req, no res.
const sql = require('mssql');
const dbConfig = require('../dbConfig');

// All authors. Returns an array.
async function getAllAuthors() {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .query('SELECT AuthorID, Name FROM Author');
    return result.recordset;
  } finally {
    if (connection) await connection.close();
  }
}

// One author. Returns the row, or null if there is no such author.
async function getAuthorById(id) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', id)
      .query('SELECT AuthorID, Name FROM Author WHERE AuthorID = @id');
    return result.recordset[0] || null;
  } finally {
    if (connection) await connection.close();
  }
}

// Adds an author. Returns the new row. A duplicate id throws (primary key).
async function createAuthor(id, name) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', id)
      .input('name', name)
      .query('INSERT INTO Author (AuthorID, Name) OUTPUT INSERTED.* VALUES (@id, @name)');
    return result.recordset[0];
  } finally {
    if (connection) await connection.close();
  }
}

// Changes a name. Returns true if a row changed, false if there was none.
async function updateAuthor(id, name) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', id)
      .input('name', name)
      .query('UPDATE Author SET Name = @name WHERE AuthorID = @id');
    return result.rowsAffected[0] > 0;
  } finally {
    if (connection) await connection.close();
  }
}

// Removes an author. Returns true if a row went, false if there was none.
// An author still in BookAuthor is refused by the foreign key: that throws.
async function deleteAuthor(id) {
  let connection;
  try {
    connection = await sql.connect(dbConfig);
    const result = await connection.request()
      .input('id', id)
      .query('DELETE FROM Author WHERE AuthorID = @id');
    return result.rowsAffected[0] > 0;
  } finally {
    if (connection) await connection.close();
  }
}

module.exports = { getAllAuthors, getAuthorById, createAuthor, updateAuthor, deleteAuthor };
