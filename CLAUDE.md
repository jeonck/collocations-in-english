# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

English Collocations Learning App - A web-based application for learning common English collocations through interactive fill-in-the-blank exercises.

## Technology Stack

- **Frontend**: Vanilla HTML, CSS, JavaScript
- **Data Storage**: JSON files for collocation data
- **User Progress**: Browser localStorage
- **Architecture**: Simple static web application

## Project Structure

```
collocations-in-english/
├── index.html              # Main application page
├── styles/
│   └── main.css           # Application styles and responsive design
├── scripts/
│   └── app.js             # Main application logic and interactions
├── data/
│   └── collocations.json  # Collocation database with exercises
├── assets/
│   └── images/            # Application images and icons
└── README.md              # Project documentation
```

## Core Features

1. **Learning Mode**: Browse collocations with examples and meanings
2. **Fill-in-the-Blank Practice**: Interactive exercises with immediate feedback
3. **Progress Tracking**: Local storage of learned items and quiz scores
4. **Search & Filter**: Find specific collocations by category or keyword
5. **Responsive Design**: Works on mobile and desktop devices

## Development Commands

Since this is a static web application, serve it locally with:
```bash
# Using Python (if available)
python -m http.server 8000

# Using Node.js (if available)
npx http-server

# Or simply open index.html in a browser for basic testing
```

## Data Structure

Collocations are stored in `data/collocations.json` with the following structure:
- `phrase`: The complete collocation
- `sentence`: Sentence with blank for practice
- `answer`: Correct word to fill in the blank
- `hint`: Helpful hint for learners
- `meaning`: Explanation of the collocation
- `example`: Usage example
- `type`: Category (verb-noun, adjective-noun, etc.)
- `difficulty`: Easy, medium, or hard

## Local Storage Schema

- `learnedCollocations`: Array of collocation IDs marked as learned
- `quizResults`: Array of quiz attempt results with scores and dates
- `progress`: Overall progress statistics