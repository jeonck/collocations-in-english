class CollocationApp {
    constructor() {
        this.collocations = [];
        this.collocationsByType = {};
        this.metadata = null;
        this.currentPage = 0;
        this.itemsPerPage = 6;
        this.currentCategory = 'all';
        this.searchTerm = '';
        this.currentQuestionIndex = 0;
        this.quizQuestions = [];
        this.score = 0;
        this.currentQuestion = null;
        this.isAnswered = false;
        
        this.init();
    }

    async init() {
        await this.loadData();
        this.setupEventListeners();
        this.showTabContent('learn');
        this.displayCollocations();
        this.loadProgress();
    }

    async loadData() {
        try {
            // Load metadata first
            const indexResponse = await fetch('data/index.json');
            this.metadata = await indexResponse.json();
            
            // Load all category files
            const loadPromises = this.metadata.categories.map(async (category) => {
                const response = await fetch(`data/${category.file}`);
                const data = await response.json();
                this.collocationsByType[category.id] = data.collocations;
                return data.collocations;
            });
            
            const categoryData = await Promise.all(loadPromises);
            
            // Combine all collocations with type information
            this.collocations = [];
            categoryData.forEach((collocations, index) => {
                const categoryId = this.metadata.categories[index].id;
                collocations.forEach(collocation => {
                    this.collocations.push({
                        ...collocation,
                        type: categoryId
                    });
                });
            });
            
        } catch (error) {
            console.error('Error loading data:', error);
            this.collocations = [];
            this.collocationsByType = {};
        }
    }

    setupEventListeners() {
        // Tab navigation
        document.getElementById('learn-tab').addEventListener('click', () => this.showTabContent('learn'));
        document.getElementById('practice-tab').addEventListener('click', () => this.showTabContent('practice'));
        document.getElementById('progress-tab').addEventListener('click', () => this.showTabContent('progress'));

        // Search and filter
        document.getElementById('search-input').addEventListener('input', (e) => {
            this.searchTerm = e.target.value.toLowerCase();
            this.currentPage = 0;
            this.displayCollocations();
        });

        document.getElementById('category-filter').addEventListener('change', (e) => {
            this.currentCategory = e.target.value;
            this.currentPage = 0;
            this.displayCollocations();
        });

        // Pagination
        document.getElementById('prev-btn').addEventListener('click', () => {
            if (this.currentPage > 0) {
                this.currentPage--;
                this.displayCollocations();
            }
        });

        document.getElementById('next-btn').addEventListener('click', () => {
            const filteredCollocations = this.getFilteredCollocations();
            const maxPages = Math.ceil(filteredCollocations.length / this.itemsPerPage);
            if (this.currentPage < maxPages - 1) {
                this.currentPage++;
                this.displayCollocations();
            }
        });

        // Practice section
        document.getElementById('start-practice-btn').addEventListener('click', () => this.startPractice());
        document.getElementById('check-answer-btn').addEventListener('click', () => this.checkAnswer());
        document.getElementById('show-hint-btn').addEventListener('click', () => this.showHint());
        document.getElementById('next-question-btn').addEventListener('click', () => this.nextQuestion());
        document.getElementById('retry-question-btn').addEventListener('click', () => this.retryQuestion());

        // Answer input Enter key
        document.getElementById('answer-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !this.isAnswered) {
                this.checkAnswer();
            }
        });

        // Progress section
        document.getElementById('reset-progress-btn').addEventListener('click', () => this.resetProgress());
    }

    showTabContent(tabName) {
        // Remove active class from all tabs and content
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

        // Add active class to selected tab and content
        document.getElementById(`${tabName}-tab`).classList.add('active');
        document.getElementById(`${tabName}-section`).classList.add('active');

        if (tabName === 'progress') {
            this.updateProgressDisplay();
        } else if (tabName === 'practice') {
            this.startPractice();
        }
    }

    getFilteredCollocations() {
        return this.collocations.filter(collocation => {
            const matchesCategory = this.currentCategory === 'all' || collocation.type === this.currentCategory;
            const matchesSearch = this.searchTerm === '' || 
                collocation.phrase.toLowerCase().includes(this.searchTerm) ||
                collocation.meaning.toLowerCase().includes(this.searchTerm);
            return matchesCategory && matchesSearch;
        });
    }

    displayCollocations() {
        const filteredCollocations = this.getFilteredCollocations();
        const startIndex = this.currentPage * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const pageCollocations = filteredCollocations.slice(startIndex, endIndex);

        const container = document.getElementById('collocation-cards');
        container.innerHTML = '';

        pageCollocations.forEach(collocation => {
            const card = this.createCollocationCard(collocation);
            container.appendChild(card);
        });

        this.updatePagination(filteredCollocations.length);
    }

    createCollocationCard(collocation) {
        const card = document.createElement('div');
        card.className = 'collocation-card';
        
        card.innerHTML = `
            <div class="collocation-phrase">${collocation.phrase}</div>
            <div class="collocation-type">${collocation.type.replace('-', ' + ')}</div>
            <div class="collocation-meaning">${collocation.meaning}</div>
            <div class="collocation-example">"${collocation.example}"</div>
        `;
        
        return card;
    }

    updatePagination(totalItems) {
        const maxPages = Math.ceil(totalItems / this.itemsPerPage);
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        const pageInfo = document.getElementById('page-info');

        prevBtn.disabled = this.currentPage === 0;
        nextBtn.disabled = this.currentPage >= maxPages - 1 || maxPages === 0;
        pageInfo.textContent = `Page ${this.currentPage + 1} of ${maxPages || 1}`;
    }

    startPractice() {
        this.quizQuestions = [...this.collocations].sort(() => Math.random() - 0.5);
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.showNextQuestion();
        
        document.getElementById('start-practice-btn').style.display = 'none';
        document.getElementById('answer-input').style.display = 'block';
        document.getElementById('check-answer-btn').style.display = 'inline-block';
        document.getElementById('show-hint-btn').style.display = 'inline-block';
    }

    showNextQuestion() {
        if (this.currentQuestionIndex >= this.quizQuestions.length) {
            this.endPractice();
            return;
        }

        this.currentQuestion = this.quizQuestions[this.currentQuestionIndex];
        this.isAnswered = false;

        document.getElementById('sentence-with-blank').innerHTML = 
            this.currentQuestion.sentence.replace('_____', '<span class="blank-space"></span>');
        
        document.getElementById('answer-input').value = '';
        document.getElementById('answer-input').disabled = false;
        document.getElementById('feedback-section').innerHTML = '';
        document.getElementById('next-question-btn').style.display = 'none';
        document.getElementById('retry-question-btn').style.display = 'none';
        document.getElementById('check-answer-btn').style.display = 'inline-block';
        document.getElementById('show-hint-btn').style.display = 'inline-block';

        this.updateScoreDisplay();
    }

    checkAnswer() {
        if (this.isAnswered) return;

        const userAnswer = document.getElementById('answer-input').value.trim().toLowerCase();
        const correctAnswer = this.currentQuestion.answer.toLowerCase();
        
        this.isAnswered = true;
        document.getElementById('answer-input').disabled = true;
        document.getElementById('check-answer-btn').style.display = 'none';
        document.getElementById('show-hint-btn').style.display = 'none';

        const feedbackSection = document.getElementById('feedback-section');
        
        if (userAnswer === correctAnswer) {
            this.score++;
            feedbackSection.innerHTML = `
                <p id="feedback-text" class="correct">Correct! Well done!</p>
                <div id="explanation">${this.currentQuestion.meaning}</div>
            `;
            this.markAsLearned(this.currentQuestion.id);
        } else {
            feedbackSection.innerHTML = `
                <p id="feedback-text" class="incorrect">Incorrect. Try again or see the answer.</p>
                <div id="correct-answer">Correct answer: <strong>${this.currentQuestion.answer}</strong></div>
                <div id="explanation">${this.currentQuestion.meaning}</div>
            `;
            document.getElementById('retry-question-btn').style.display = 'inline-block';
        }

        document.getElementById('next-question-btn').style.display = 'inline-block';
        this.updateScoreDisplay();
        this.saveProgress();
    }

    showHint() {
        alert(`Hint: ${this.currentQuestion.hint}`);
    }

    nextQuestion() {
        this.currentQuestionIndex++;
        this.showNextQuestion();
    }

    retryQuestion() {
        document.getElementById('answer-input').value = '';
        document.getElementById('answer-input').disabled = false;
        document.getElementById('feedback-section').innerHTML = '';
        document.getElementById('next-question-btn').style.display = 'none';
        document.getElementById('retry-question-btn').style.display = 'none';
        document.getElementById('check-answer-btn').style.display = 'inline-block';
        document.getElementById('show-hint-btn').style.display = 'inline-block';
        this.isAnswered = false;
    }

    endPractice() {
        const accuracy = Math.round((this.score / this.quizQuestions.length) * 100);
        
        document.getElementById('sentence-with-blank').innerHTML = `
            <h3>Practice Complete!</h3>
            <p>You scored ${this.score} out of ${this.quizQuestions.length}</p>
            <p>Accuracy: ${accuracy}%</p>
        `;
        
        document.getElementById('answer-input').style.display = 'none';
        document.getElementById('feedback-section').innerHTML = '';
        document.getElementById('start-practice-btn').style.display = 'inline-block';
        document.getElementById('next-question-btn').style.display = 'none';
        document.getElementById('retry-question-btn').style.display = 'none';
        document.getElementById('check-answer-btn').style.display = 'none';
        document.getElementById('show-hint-btn').style.display = 'none';

        this.saveQuizResult(accuracy);
    }

    updateScoreDisplay() {
        const total = this.currentQuestionIndex + (this.isAnswered ? 1 : 0);
        document.getElementById('score-display').textContent = `Score: ${this.score}/${total}`;
    }

    markAsLearned(collocationId) {
        const learned = this.getLearnedCollocations();
        if (!learned.includes(collocationId)) {
            learned.push(collocationId);
            localStorage.setItem('learnedCollocations', JSON.stringify(learned));
        }
    }

    getLearnedCollocations() {
        const learned = localStorage.getItem('learnedCollocations');
        return learned ? JSON.parse(learned) : [];
    }

    saveProgress() {
        const progress = {
            totalPracticed: this.getTotalPracticed() + 1,
            lastUpdated: new Date().toISOString()
        };
        localStorage.setItem('progress', JSON.stringify(progress));
    }

    saveQuizResult(accuracy) {
        const results = this.getQuizResults();
        results.push({
            score: this.score,
            total: this.quizQuestions.length,
            accuracy: accuracy,
            date: new Date().toISOString()
        });
        localStorage.setItem('quizResults', JSON.stringify(results));
    }

    getQuizResults() {
        const results = localStorage.getItem('quizResults');
        return results ? JSON.parse(results) : [];
    }

    getTotalPracticed() {
        const progress = localStorage.getItem('progress');
        return progress ? JSON.parse(progress).totalPracticed || 0 : 0;
    }

    loadProgress() {
        this.updateProgressDisplay();
    }

    updateProgressDisplay() {
        const learnedCount = this.getLearnedCollocations().length;
        const quizResults = this.getQuizResults();
        const totalPracticed = this.getTotalPracticed();
        
        let avgAccuracy = 0;
        if (quizResults.length > 0) {
            const totalAccuracy = quizResults.reduce((sum, result) => sum + result.accuracy, 0);
            avgAccuracy = Math.round(totalAccuracy / quizResults.length);
        }

        document.getElementById('learned-count').textContent = learnedCount;
        document.getElementById('quiz-accuracy').textContent = `${avgAccuracy}%`;
        document.getElementById('total-practiced').textContent = totalPracticed;
    }

    resetProgress() {
        if (confirm('Are you sure you want to reset all progress? This action cannot be undone.')) {
            localStorage.removeItem('learnedCollocations');
            localStorage.removeItem('quizResults');
            localStorage.removeItem('progress');
            this.updateProgressDisplay();
            alert('Progress has been reset.');
        }
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new CollocationApp();
});