# Hong Kong Report Writing Software

This is a software for Hong Kong-based enterprises to generate annual financial reports, which are statutorily required. It was created as a project assignment for CSC301 at the University of Toronto.

## Installation Instructions

1. Install Node.js using the [instructions](https://nodejs.org/en).
2. Copy `.env.example` to `.env`, and edit with a Mongo server URL, as well as selected secret keys for encryption.
3. Install dependencies with `npm install`.
4. Start next.js with `npm run dev`, and open the app at <http://localhost:3000>.

## Use

Users must first register an account, upon which they are directed to a list of created documents, which they can then edit by clicking on any specific document. Info on collaboration will be added here as it is implemented.

## Git Workflow

The main branch of the project was protected, and each pull request required review from another team member, which limited catastrophic errors and reverts in our code.

## License

The project is licensed MIT. We chose the license as it is relatively simple while still asserting our copyright over the code.
