// controllers/bookController.js
// Session 6 reference (Checkpoint 2): the Book Controller. Reads req, calls the Model with
// plain values, picks the status code. No SQL in here.
const bookModel = require('../models/bookModel');

// GET /books  and  GET /books?title=...
async function getAllBooks(req, res) {
  const { title } = req.query;
  try {
    const books = await bookModel.getAllBooks(title);
    res.status(200).json(books);                      // [] is still 200
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

// GET /books/:isbn
async function getBookByIsbn(req, res) {
  const { isbn } = req.params;
  try {
    const book = await bookModel.getBookByIsbn(isbn);
    if (book === null) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// POST /books   body { isbn, title, yearPublish, publisherId, bookCat, authorId }
async function createBook(req, res) {
  const { isbn, title, yearPublish, publisherId, bookCat, authorId } = req.body;
  try {
    const book = await bookModel.createBook(
      isbn, title, yearPublish, publisherId, bookCat, authorId);
    res.status(201).json(book);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { getAllBooks, getBookByIsbn, createBook };
