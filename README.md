# English Collocations Learning App

An interactive web application for learning common English collocations through fill-in-the-blank exercises.

## Features

- **Learn Mode**: Browse and study collocations with meanings and examples
- **Fill-in-the-Blank Practice**: Interactive exercises with immediate feedback
- **Progress Tracking**: Track learned collocations and quiz performance
- **Search & Filter**: Find collocations by category or keyword
- **Responsive Design**: Works on both desktop and mobile devices

## Getting Started

1. Clone or download this repository
2. Open `index.html` in your web browser, or serve it locally:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx http-server
   ```
3. Start learning English collocations!

## How to Use

### Learn Mode
- Browse through different types of collocations
- Use the search bar to find specific phrases
- Filter by category (verb+noun, adjective+noun, etc.)
- Read meanings and example sentences

### Practice Mode
- Start a practice session with randomized questions
- Fill in the blanks with the correct words
- Get immediate feedback with explanations
- Use hints if you're stuck
- Track your progress and scores

### Progress Mode
- View your learning statistics
- See how many collocations you've learned
- Check your quiz accuracy
- Reset progress if needed

## Collocation Categories

- **Verb + Noun**: make a decision, take a break, do homework
- **Adjective + Noun**: heavy rain, strong coffee, bright idea
- **Noun + Noun**: traffic jam, coffee shop, computer screen
- **Verb + Preposition**: depend on, worry about, look for

## Data Structure

Collocations are stored in `data/collocations.json` with comprehensive information including:
- The complete phrase
- Practice sentences with blanks
- Correct answers and alternatives
- Hints and explanations
- Difficulty levels
- Usage examples