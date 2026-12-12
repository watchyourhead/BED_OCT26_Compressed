// =====================================================================
// public/app.js   NP Bookstore Counter Desk   (Session 7 STARTER)
// This file runs in the BROWSER, not in Node. It calls YOUR API with
// fetch(), the same way FED Lesson 06 called Open Library.
//
// PREPARED parts are done for you. Read them, do not change them.
// You write the parts marked TODO, in order: TODO 1 to TODO 6.
// After each TODO: save, reload the page in the browser, try it.
// Something not working? Press F12 and read the Console first.
//
// WHERE EACH TODO IS (use Ctrl+F / Cmd+F and search "TODO 1" etc.):
//   Checkpoint 1  TODO 1, 2, 3   Panel A, Find a Book      (middle of file)
//   Checkpoint 2  TODO 4, 5      Panels B and C            (below Panel A)
//   Checkpoint 3  TODO 6         errorMessage()            (NEAR THE TOP,
//                                but do it LAST)
//   OAL Lab 12    Lab 12 TODO    Panel D, Add a Copy       (near the end)
// A TODO you have not done yet shows "Not finished yet: TODO n" on the page.
// =====================================================================

// ---------- PREPARED: find the elements on the page (FED Lesson 03) ----------
const searchForm = document.querySelector('#search-form');
const keywordInput = document.querySelector('#keyword');
const searchButton = document.querySelector('#search-button');
const searchStatus = document.querySelector('#search-status');
const bookList = document.querySelector('#book-list');

const rentIsbn = document.querySelector('#rent-isbn');
const rentCopy = document.querySelector('#rent-copy');
const rentButton = document.querySelector('#rent-button');
const returnButton = document.querySelector('#return-button');
const rentStatus = document.querySelector('#rent-status');

const rateForm = document.querySelector('#rate-form');
const rateIsbn = document.querySelector('#rate-isbn');
const rateCopy = document.querySelector('#rate-copy');
const rateValue = document.querySelector('#rate-value');
const rateStatus = document.querySelector('#rate-status');

const addForm = document.querySelector('#add-form');
const addIsbn = document.querySelector('#add-isbn');
const addCopyInput = document.querySelector('#add-copy');
const addRate = document.querySelector('#add-rate');
const addStatus = document.querySelector('#add-status');

// ---------- PREPARED: helpers ----------

// Show one message in one status box, with ONE state class
// (loading, success, empty or error). Same idea as FED Lesson 06,
// but we pass in WHICH box, because this page has four.
function setState(box, state, message) {
  box.className = 'status is-' + state;
  box.textContent = message;
}

// Book category codes from the BookCategory table.
function categoryLabel(code) {
  if (code === 'C') return 'Children';
  if (code === 'F') return 'Fiction';
  if (code === 'NF') return 'Non-Fiction';
  return 'No category';
}

// Build the URL for one copy: /books/0099826704/copies/1
// encodeURIComponent keeps characters like / # & inside their part of the URL.
function copyUrl(isbn, copyNo) {
  return '/books/' + encodeURIComponent(isbn) + '/copies/' + encodeURIComponent(copyNo);
}

// Read the JSON body of a response. Some answers have no JSON body
// (for example an HTML error page), so if reading fails we return {}
// instead of crashing.
async function readBody(response) {
  try {
    return await response.json();
  } catch (err) {
    return {};
  }
}

// Pick the message for the catch block. A TODO you have not written yet
// throws "TODO n is not done yet": say THAT, instead of blaming the server.
function problemText(err, serverMessage) {
  if (err.message.includes('is not done yet')) {
    return 'Not finished yet: ' + err.message + '. Open public/app.js and write it.';
  }
  return serverMessage;
}

// Make one card for one book. textContent, never innerHTML:
// a book title is data from the database, not HTML to run.
function createBookCard(book) {
  const card = document.createElement('article');
  card.classList.add('book-card');

  const title = document.createElement('h3');
  title.textContent = book.title;

  const details = document.createElement('p');
  details.textContent = 'ISBN ' + book.isbn + ' · ' + book.category;

  card.append(title, details);
  return card;
}

// =====================================================================
// Checkpoint 3: turn the server's answer into a message for the librarian
// =====================================================================
// TODO 6: pick the message from the status code. Our API always sends
// { error: "..." } when it says no, so we can show WHY.
function errorMessage(status, body) {
  // body.error is missing when the server sent an HTML error page instead of JSON
  const reason = body.error || 'no reason given';

  // TODO 6 (Checkpoint 3): return a different message for 400, 404 and 409.
  //   400 -> 'Please check what you typed. The server says: ' + reason
  //   404 -> 'Not found. Check the ISBN and the copy number.'
  //   409 -> 'Not allowed right now. The server says: ' + reason
  // Use one if per status code. Keep the line below as the last line:
  // it covers 500 and anything else.
  if (status === 400) return 'Please check what you typed. The server says: ' + reason;
  if (status === 404) return 'Not found. Check the ISBN and the copy number.';
  if (status === 409) return 'Not allowed right now. The server says: ' + reason;

  return 'Something went wrong on the server. Please try again.';
}

// =====================================================================
// Checkpoint 1: Panel A, Find a Book   GET /books?title=...
// =====================================================================

// TODO 2: turn one row from our API into the small object the card needs.
// Our API sends: { ISBN, Title, YearPublish, PublisherID, BookCat }
function toBook(row) {
  // TODO 2 (Checkpoint 1): return an object with three properties:
  //   isbn     <- row.ISBN
  //   title    <- row.Title, or 'Untitled book' if it is missing
  //   category <- categoryLabel(row.BookCat)
  // Watch the capital letters: row.Title, not row.title.
  return {
    isbn: row.ISBN,
    title: row.Title || 'Untitled book',
    category: categoryLabel(row.BookCat),
  };
}

// TODO 3: clear the old cards, then add one card per book.
function displayBooks(books) {
  // TODO 3 (Checkpoint 1):
  //   1. clear the old cards:   bookList.replaceChildren();
  //   2. for each book, add one card:
  //        books.forEach((book) => { bookList.append(createBookCard(book)); });
  bookList.replaceChildren();
  books.forEach((book) => {
    bookList.append(createBookCard(book));
  });
}

async function loadBooks(keyword) {
  setState(searchStatus, 'loading', 'Loading books...');
  bookList.replaceChildren();
  searchButton.disabled = true;

  // PREPARED: build the URL. No keyword = all books.
  let url = '/books';
  if (keyword !== '') {
    url = '/books?title=' + encodeURIComponent(keyword);
  }

  try {
    // TODO 1 (Checkpoint 1): request, check, read. Same three steps as FED Lesson 06.
    //   1. const response = await fetch(url);
    //   2. if the response is not ok, throw new Error('HTTP ' + response.status)
    //   3. const data = await response.json();
    // Our API sends the array of books itself. There is no data.docs.
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('HTTP ' + response.status);
    }
    const data = await response.json();

    // PREPARED: transform, then display (needs TODO 2 and TODO 3).
    const books = data.map(toBook);
    displayBooks(books);

    // PREPARED: empty is not an error.
    if (books.length === 0) {
      setState(searchStatus, 'empty', 'No books found. Try another keyword.');
    } else {
      setState(searchStatus, 'success', books.length + ' book(s) found.');
    }
  } catch (err) {
    console.error(err);
    setState(searchStatus, 'error', problemText(err, 'Could not load books. Is your server running? (Press F12 and read the Console.)'));
  } finally {
    searchButton.disabled = false;
  }
}

// =====================================================================
// Checkpoint 2: Panel B, Rent or Return   PUT .../rent and PUT .../return
// =====================================================================
async function changeCopyStatus(action) {
  const isbn = rentIsbn.value.trim();
  const copyNo = rentCopy.value.trim();
  if (isbn === '' || copyNo === '') {
    setState(rentStatus, 'error', 'Type an ISBN and a copy number first.');
    return;
  }

  setState(rentStatus, 'loading', 'Sending...');
  try {
    // TODO 4 (Checkpoint 2): send a PUT to  copyUrl(isbn, copyNo) + '/' + action
    //   const response = await fetch( THE URL , { method: 'PUT' });
    // action is 'rent' or 'return', so this one line works for both buttons.
    // Without { method: 'PUT' }, fetch sends a GET.
    const response = await fetch(copyUrl(isbn, copyNo) + '/' + action, {
      method: 'PUT',
    });

    const body = await readBody(response);

    if (response.ok) {
      const word = action === 'rent' ? 'rented' : 'returned';
      setState(rentStatus, 'success', 'Copy ' + copyNo + ' of ' + isbn + ' is now ' + word + '.');
    } else {
      setState(rentStatus, 'error', errorMessage(response.status, body));
    }
  } catch (err) {
    console.error(err);
    setState(rentStatus, 'error', problemText(err, 'Could not reach the server. Is it running? (Press F12 and read the Console.)'));
  }
}

// =====================================================================
// Checkpoint 2: Panel C, Change a Rental Rate   PUT .../copies/:copyNo + JSON body
// =====================================================================
async function saveRate() {
  const isbn = rateIsbn.value.trim();
  const copyNo = rateCopy.value.trim();
  if (isbn === '' || copyNo === '' || rateValue.value === '') {
    setState(rateStatus, 'error', 'Fill in all three boxes first.');
    return;
  }

  setState(rateStatus, 'loading', 'Saving...');
  try {
    // TODO 5 (Checkpoint 2): send a PUT to copyUrl(isbn, copyNo) WITH a JSON body.
    // The options object needs three things:
    //   method:  'PUT'
    //   headers: { 'Content-Type': 'application/json' }
    //   body:    JSON.stringify({ rentalRate: Number(rateValue.value) })
    // The key name rentalRate must match the Joi key on the server.
    // Number(...) because input.value is always a string ("3.00").
    const response = await fetch(copyUrl(isbn, copyNo), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rentalRate: Number(rateValue.value) }),
    });

    const body = await readBody(response);

    if (response.ok) {
      setState(rateStatus, 'success',
        'Saved. Copy ' + body.CopyNo + ' of ' + body.ISBN + ' now rents for $' + Number(body.RentalRate).toFixed(2) + '.');
    } else {
      setState(rateStatus, 'error', errorMessage(response.status, body));
    }
  } catch (err) {
    console.error(err);
    setState(rateStatus, 'error', problemText(err, 'Could not reach the server. Is it running? (Press F12 and read the Console.)'));
  }
}

// =====================================================================
// OAL Lab 12: Panel D, Add a Copy   POST /books/:isbn/copies + JSON body
// =====================================================================
async function addCopy() {
  const isbn = addIsbn.value.trim();
  const copyNo = addCopyInput.value.trim();
  if (isbn === '' || copyNo === '' || addRate.value === '') {
    setState(addStatus, 'error', 'Fill in all three boxes first.');
    return;
  }

  setState(addStatus, 'loading', 'Adding...');
  try {
    // LAB 12 TODO (OAL Lab 12): POST to the list of copies of this book.
    // Follow the OAL Lab 12 sheet. You need:
    //   the URL '/books/' + encodeURIComponent(isbn) + '/copies'
    //   method POST, the JSON header, and a body with copyNo and rentalRate
    //   (both turned into numbers).
    const response = await fetch('/books/' + encodeURIComponent(isbn) + '/copies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ copyNo: Number(copyNo), rentalRate: Number(addRate.value) }),
    });

    const body = await readBody(response);

    // PREPARED: 201 Created means the new copy is saved.
    if (response.status === 201) {
      setState(addStatus, 'success', 'Added copy ' + body.CopyNo + ' of ' + body.ISBN + '.');
    } else {
      setState(addStatus, 'error', errorMessage(response.status, body));
    }
  } catch (err) {
    console.error(err);
    setState(addStatus, 'error', problemText(err, 'Could not reach the server. Is it running? (Press F12 and read the Console.)'));
  }
}

// ---------- PREPARED: connect the buttons and forms (FED Lesson 03) ----------
searchForm.addEventListener('submit', (event) => {
  event.preventDefault();               // stop the page from reloading
  loadBooks(keywordInput.value.trim());
});
rentButton.addEventListener('click', () => changeCopyStatus('rent'));
returnButton.addEventListener('click', () => changeCopyStatus('return'));
rateForm.addEventListener('submit', (event) => {
  event.preventDefault();
  saveRate();
});
addForm.addEventListener('submit', (event) => {
  event.preventDefault();
  addCopy();
});

// ---------- PREPARED: opened the wrong way? ----------
// Double-clicking index.html opens file:///.../index.html. Then fetch('/books')
// asks your hard disk, not your server, and every panel fails.
if (window.location.protocol === 'file:') {
  [searchStatus, rentStatus, rateStatus, addStatus].forEach((box) => {
    setState(box, 'error',
      'Wrong way to open this page. Start your server (node app.js) and go to http://localhost:3000');
  });
}
