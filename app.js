// =====================================================================
// SESSION 6 REFERENCE SPLIT  (branch solutions/s06-reference)
// The Lab 10 fallback starter, split one table at a time, one commit
// per checkpoint. app.js now holds only requires, express.json(), one
// line per route and listen. No SQL, no status codes. Messages are
// kept as the starter wrote them: only the status codes are compared.
// =====================================================================

const express = require('express');
const authorController = require('./controllers/authorController');
const bookController = require('./controllers/bookController');
const bookCopyController = require('./controllers/bookCopyController');

const app = express();
const port = 3000;

// Lets routes read JSON sent in the request body as req.body.
// This line must come before the routes.
app.use(express.json());

// Session 1 OAL: the first two routes (no database, so they may stay here).
app.get('/', (req, res) => {
  res.send('Hello from bookcat-api!');
});

const categories = [
  { id: 1, name: 'Fiction' },
  { id: 2, name: 'Science' },
  { id: 3, name: 'History' },
];

app.get('/categories', (req, res) => {
  res.json(categories);
});

// Session 2: Authors (S6 Checkpoint 3)
app.get('/authors', authorController.getAllAuthors);
app.get('/authors/:id', authorController.getAuthorById);
app.post('/authors', authorController.createAuthor);
app.put('/authors/:id', authorController.updateAuthor);
app.delete('/authors/:id', authorController.deleteAuthor);

// Lab 6 and Lab 10: Book (S6 Checkpoint 2)
app.get('/books', bookController.getAllBooks);
app.get('/books/:isbn', bookController.getBookByIsbn);
app.post('/books', bookController.createBook);

// Labs 7 to 9: BookCopy (S6 Checkpoint 1)
app.get('/books/:isbn/copies/:copyNo', bookCopyController.getCopy);
app.put('/books/:isbn/copies/:copyNo', bookCopyController.updateRate);
app.delete('/books/:isbn/copies/:copyNo', bookCopyController.deleteCopy);
app.put('/books/:isbn/copies/:copyNo/rent', bookCopyController.rentCopy);
app.put('/books/:isbn/copies/:copyNo/return', bookCopyController.returnCopy);

// OAL Lab 11: Add a Copy
app.post('/books/:isbn/copies', bookCopyController.createCopy);

app.listen(port, () => {
  console.log(`bookcat-api listening on http://localhost:${port}`);
});
