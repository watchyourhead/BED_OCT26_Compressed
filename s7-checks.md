# Session 7 checks: Counter Desk

**Name:**
**Class:**

Run `s7-reset.sql` in SSMS first. Start your server (`npm start`) and open **http://localhost:3000**.
Do each row in order. Type what the page actually showed into **What I saw**, not what you hoped for.

## Before you start (Part 1, in class)

| Row | Do this | You should see | What I saw |
|---|---|---|---|
| 0 | Start the server. Open http://localhost:3000 | The **NP Bookstore Counter Desk** heading and four panels (not "Hello from bookcat-api!") | |

## Panel A: Find a Book (Checkpoint 1)

| Row | Do this | You should see | What I saw |
|---|---|---|---|
| 1 | Search `the` | 6 book(s) found. and 6 cards | |
| 2 | Click Search again (same keyword) | Still 6 cards, not 12 | |
| 3 | Search `zzz` | No books found. Try another keyword. and no cards | |
| 4 | Clear the box, click Search | Every book (14 after `s7-reset.sql`, more if you added your own) | |

## Panel B: Rent or Return (Checkpoint 2, messages in Checkpoint 3)

| Row | Do this | You should see | What I saw |
|---|---|---|---|
| 5 | Rent `0099826704`, copy `1` | Copy 1 of 0099826704 is now rented. | |
| 6 | Rent the same copy again | Not allowed right now. The server says: Copy is already rented | |
| 7 | Rent `0099826704`, copy `9` | Not found. Check the ISBN and the copy number. | |
| 8 | Rent `123`, copy `1` | Please check what you typed. The server says: "isbn" length must be 10 characters long | |
| 9 | Return `0099826704`, copy `1` | Copy 1 of 0099826704 is now returned. | |
| 10 | Return the same copy again | Not allowed right now. The server says: Copy is not rented | |

## Panel C: Change a Rental Rate (Checkpoint 2, messages in Checkpoint 3)

| Row | Do this | You should see | What I saw |
|---|---|---|---|
| 11 | `0000000003`, copy `1`, rate `3.50` | Saved. Copy 1 of 0000000003 now rents for $3.50. | |
| 12 | `0000000003`, copy `1`, rate `1.00` | Please check what you typed. The server says: "rentalRate" must be greater than or equal to 2.5 | |
| 13 | `0000000003`, copy `9`, rate `3.00` | Not found. Check the ISBN and the copy number. | |

## When the server is off

| Row | Do this | You should see | What I saw |
|---|---|---|---|
| 14 | Stop the server (Ctrl+C in the terminal). Search `the`. Then start the server again. | Could not load books. Is your server running? ... and the Search button still works | |

## Panel D: Add a Copy (OAL Lab 12)

Run `s7-reset.sql` again before row D1.

| Row | Do this | You should see | What I saw |
|---|---|---|---|
| D1 | `0000000003`, copy `3`, rate `3.00` | Added copy 3 of 0000000003. | |
| D2 | The same again | Not allowed right now. The server says: Copy already exists | |
| D3 | `0000000003`, copy `4`, rate `1.00` | Please check what you typed. The server says: "rentalRate" must be greater than or equal to 2.5 | |
| D4 | `0000000099`, copy `1`, rate `3.00` | Not found. Check the ISBN and the copy number. | |

## Stuck? Find what you see

| You see | Where to look | What to do |
|---|---|---|
| Terminal: `ReferenceError: path is not defined` | server `app.js`, top | Add `const path = require('path');` under the express require |
| Page: Hello from bookcat-api! | server `app.js`, the terminal, the folders | Restart the server. Then check: the `express.static` line is under `express.json()`, above every route, and `public/` sits next to the server's `app.js` |
| Page: Wrong way to open this page | the address bar | You double-clicked `index.html`. Go to http://localhost:3000 |
| Page: Not finished yet: TODO n is not done yet | `public/app.js` | Search for `TODO n`, write it, delete its `throw` line |
| Console: `data.map is not a function` | TODO 1 | You forgot `await` in `await response.json()` |
| Console: `response is not defined` | TODO 4, 5 or Lab 12 | Start the line with `const response = await fetch(` |
| 6 book(s) found. but no cards | TODO 3 | `displayBooks` is still empty |
| Cards say TODO 2 | TODO 2 | Return the real `row.ISBN`, `row.Title`, `categoryLabel(row.BookCat)` |
| Every error says Something went wrong on the server | TODO 6, or TODO 5 header | Compare with numbers (`status === 404`, not `'404'`). For Panel C, check the `Content-Type` header |
| Not found for a copy that exists | TODO 4 | You forgot `{ method: 'PUT' }`, so fetch sent a GET |
| Changed `public/app.js` but nothing changed | the browser | Save, then reload the page (Ctrl+R / Cmd+R). No server restart needed |
| Changed the server `app.js` but nothing changed | the terminal | Stop the server (Ctrl+C) and run `npm start` again |

## Help and AI acknowledgement

Say what help you used (classmates, tutors, websites, AI tools), what it helped with, and how you checked the result. If none, write "None".
