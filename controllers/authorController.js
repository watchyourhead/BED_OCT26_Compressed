// controllers/authorController.js
// Session 6 reference (Checkpoint 3): the Author Controller.
// Reads req, checks the id, calls the Model, picks the status code.
const authorModel = require('../models/authorModel');

// GET /authors
async function getAllAuthors(req, res) {
  try {
    const authors = await authorModel.getAllAuthors();
    res.status(200).json(authors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /authors/:id
async function getAuthorById(req, res) {
  const authorId = parseInt(req.params.id);   // req.params.id is always a string
  if (isNaN(authorId)) return res.status(400).json({ error: 'Invalid id' });
  try {
    const author = await authorModel.getAuthorById(authorId);
    if (author === null) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(author);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// POST /authors   body { id, name }
async function createAuthor(req, res) {
  const { id, name } = req.body;
  try {
    const author = await authorModel.createAuthor(id, name);
    res.status(201).json(author);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /authors/:id   body { name }
async function updateAuthor(req, res) {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) return res.status(400).json({ error: 'Invalid id' });
  const { name } = req.body;
  try {
    const updated = await authorModel.updateAuthor(authorId, name);
    if (updated === false) return res.status(404).json({ error: 'Not found' });
    res.status(200).json({ AuthorID: authorId, Name: name });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// DELETE /authors/:id
async function deleteAuthor(req, res) {
  const authorId = parseInt(req.params.id);
  if (isNaN(authorId)) return res.status(400).json({ error: 'Invalid id' });
  try {
    const deleted = await authorModel.deleteAuthor(authorId);
    if (deleted === false) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { getAllAuthors, getAuthorById, createAuthor, updateAuthor, deleteAuthor };
