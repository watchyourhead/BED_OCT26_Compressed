// controllers/bookCopyController.js
// Session 6 reference (Checkpoint 1): the BookCopy Controller. Reads req, checks the shape
// with Joi (400), calls the Model with plain values, and turns what the
// Model reports into a status code. No SQL in here.
const Joi = require('joi');
const bookModel = require('../models/bookModel');
const bookCopyModel = require('../models/bookCopyModel');

// The path: isbn + copyNo together, like the composite key (as Session 4).
const copySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).required(),
});

// The body of a rate change. Mirrors CHECK (RentalRate >= 2.50).
const rateSchema = Joi.object({
  rentalRate: Joi.number().min(2.5).required(),
});

// One schema over the URL and the body together (OAL Lab 11).
// Each rule mirrors a rule BookCopy already enforces.
const addCopySchema = Joi.object({
  isbn: Joi.string().length(10).required(),
  copyNo: Joi.number().integer().min(1).max(255).required(),   // tinyint: 0 to 255
  rentalRate: Joi.number().min(2.5).required(),                 // CHECK (RentalRate >= 2.50)
});

// GET /books/:isbn/copies/:copyNo
async function getCopy(req, res) {
  const { isbn, copyNo } = req.params;
  try {
    const copy = await bookCopyModel.getCopy(isbn, copyNo);
    if (copy === null) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(copy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /books/:isbn/copies/:copyNo   body { rentalRate }
async function updateRate(req, res) {
  const params = copySchema.validate(req.params);
  if (params.error) return res.status(400).json({ error: params.error.details[0].message });
  const { error, value } = rateSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const copy = await bookCopyModel.updateRate(
      params.value.isbn, params.value.copyNo, value.rentalRate);
    if (copy === null) return res.status(404).json({ error: 'Not found' });
    res.status(200).json(copy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

// DELETE /books/:isbn/copies/:copyNo
async function deleteCopy(req, res) {
  const { isbn, copyNo } = req.params;
  try {
    const deleted = await bookCopyModel.deleteCopy(isbn, copyNo);
    if (deleted === false) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /books/:isbn/copies/:copyNo/rent
async function rentCopy(req, res) {
  const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const available = await bookCopyModel.checkAvailable(value.isbn, value.copyNo);
    if (available === null) return res.status(404).json({ error: 'Not found' });
    if (available === false)
      return res.status(409).json({ error: 'Copy is already rented' });
    await bookCopyModel.markRented(value.isbn, value.copyNo);
    res.status(200).json({ ISBN: value.isbn, copyNo: value.copyNo, Status: 'M' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

// PUT /books/:isbn/copies/:copyNo/return
async function returnCopy(req, res) {
  const { error, value } = copySchema.validate(req.params);
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const available = await bookCopyModel.checkAvailable(value.isbn, value.copyNo);
    if (available === null) return res.status(404).json({ error: 'Not found' });
    if (available === true)
      return res.status(409).json({ error: 'Copy is not rented' });
    await bookCopyModel.markReturned(value.isbn, value.copyNo);
    res.status(200).json({ ISBN: value.isbn, copyNo: value.copyNo, Status: 'D' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

// POST /books/:isbn/copies   body { copyNo, rentalRate }   (OAL Lab 11)
// Shape first (400), then the book (404), then the copy (409), then write (201).
async function createCopy(req, res) {
  const body = req.body || {};            // no JSON body? still a 400
  const { error, value } = addCopySchema.validate({
    isbn: req.params.isbn,                // from the URL
    copyNo: body.copyNo,                  // from the body
    rentalRate: body.rentalRate,          // from the body
  });
  if (error) return res.status(400).json({ error: error.details[0].message });
  try {
    const book = await bookModel.getBookByIsbn(value.isbn);
    if (book === null) return res.status(404).json({ error: 'Not found' });

    const existing = await bookCopyModel.getCopy(value.isbn, value.copyNo);
    if (existing !== null) return res.status(409).json({ error: 'Copy already exists' });

    const copy = await bookCopyModel.addCopy(value.isbn, value.copyNo, value.rentalRate);
    res.status(201).json(copy);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
}

module.exports = { getCopy, updateRate, deleteCopy, rentCopy, returnCopy, createCopy };
