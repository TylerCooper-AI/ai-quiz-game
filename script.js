class AIMillionaireGame {
    constructor() {
        this.currentQuestion = 0;
        this.score = 0;
        this.gameActive = true;
        this.selectedAnswer = null;
        this.playerName = '';
        this.leaderboard = this.loadLeaderboard();
        this.lifelines = {
            fiftyFifty: true,
            phoneFriend: true,
            askAudience: true
        };
        
        this.questions = this.createQuestions();
        this.moneyLadder = [
            100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 
            64000, 125000, 250000, 500000, 1000000
        ];
        
        this.init();
    }
    
    createQuestions() {
        return [
            {
                question: "What does AI stand for?",
                answers: ["Artificial Intelligence", "Automated Information", "Advanced Integration", "Algorithmic Intelligence"],
                correct: 0,
                explanation: "AI stands for Artificial Intelligence - the simulation of human intelligence in machines."
            },
            {
                question: "Which of these is NOT a type of machine learning?",
                answers: ["Supervised Learning", "Unsupervised Learning", "Reinforcement Learning", "Manual Learning"],
                correct: 3,
                explanation: "Manual Learning is not a type of machine learning. The three main types are supervised, unsupervised, and reinforcement learning."
            },
            {
                question: "What is the primary purpose of a neural network?",
                answers: ["Data storage", "Pattern recognition", "File compression", "Network security"],
                correct: 1,
                explanation: "Neural networks are designed for pattern recognition, inspired by how the human brain processes information."
            },
            {
                question: "Which company created ChatGPT?",
                answers: ["Google", "Microsoft", "OpenAI", "Facebook"],
                correct: 2,
                explanation: "ChatGPT was created by OpenAI, a research company focused on developing safe artificial general intelligence."
            },
            {
                question: "What does 'GPT' stand for in ChatGPT?",
                answers: ["General Purpose Technology", "Generative Pre-trained Transformer", "Global Processing Tool", "Guided Programming Technique"],
                correct: 1,
                explanation: "GPT stands for Generative Pre-trained Transformer, describing its architecture and training approach."
            },
            {
                question: "What is the difference between AI and Machine Learning?",
                answers: ["They are the same thing", "ML is a subset of AI", "AI is a subset of ML", "They are completely unrelated"],
                correct: 1,
                explanation: "Machine Learning is a subset of Artificial Intelligence. AI is the broader concept, while ML is a specific approach to achieving AI."
            },
            {
                question: "What is overfitting in machine learning?",
                answers: ["When a model performs too well on training data", "When a model is too simple", "When training takes too long", "When data is missing"],
                correct: 0,
                explanation: "Overfitting occurs when a model learns the training data too well, including noise, making it perform poorly on new data."
            },
            {
                question: "Which algorithm is commonly used for image recognition?",
                answers: ["Linear Regression", "Decision Trees", "Convolutional Neural Networks", "K-Means Clustering"],
                correct: 2,
                explanation: "Convolutional Neural Networks (CNNs) are specifically designed for image recognition and computer vision tasks."
            },
            {
                question: "What is the 'curse of dimensionality'?",
                answers: ["When data has too many features", "When models are too complex", "When training data is insufficient", "When algorithms are too slow"],
                correct: 0,
                explanation: "The curse of dimensionality refers to problems that arise when working with high-dimensional data, making analysis more difficult."
            },
            {
                question: "What does 'deep learning' refer to?",
                answers: ["Learning complex concepts", "Neural networks with many layers", "Learning from large datasets", "Advanced algorithms"],
                correct: 1,
                explanation: "Deep learning refers to neural networks with multiple hidden layers, allowing them to learn complex patterns."
            },
            {
                question: "What is the main challenge in developing Artificial General Intelligence (AGI)?",
                answers: ["Computing power", "Data availability", "Transfer learning across domains", "All of the above"],
                correct: 3,
                explanation: "AGI development faces multiple challenges including computing power, data, and the ability to transfer knowledge across different domains."
            },
            {
                question: "What is the 'alignment problem' in AI safety?",
                answers: ["Making AI systems follow human values", "Aligning data properly", "Synchronizing multiple AI systems", "Calibrating model parameters"],
                correct: 0,
                explanation: "The alignment problem refers to ensuring AI systems' goals and behaviors align with human values and intentions."
            },
            {
                question: "Which technique helps prevent overfitting in neural networks?",
                answers: ["Increasing learning rate", "Adding more layers", "Dropout regularization", "Using more training data only"],
                correct: 2,
                explanation: "Dropout regularization randomly sets some neurons to zero during training, helping prevent overfitting."
            },
            {
                question: "What is 'transfer learning' in machine learning?",
                answers: ["Moving data between systems", "Using pre-trained models for new tasks", "Transferring models between computers", "Converting data formats"],
                correct: 1,
                explanation: "Transfer learning involves using knowledge gained from one task to improve performance on a related task."
            },
            {
                question: "What is the primary advantage of transformer architecture in NLP?",
                answers: ["Faster training", "Better parallelization", "Lower memory usage", "Simpler implementation"],
                correct: 1,
                explanation: "Transformers can process all positions in a sequence in parallel, making them much more efficient than sequential models like RNNs."
            }
        ];
    }
    
    init() {
        this.bindEvents();
        this.showNameInput();
    }
    
    loadLeaderboard() {
        const saved = localStorage.getItem('millionaire-leaderboard');
        return saved ? JSON.parse(saved) : [];
    }
    
    saveLeaderboard() {
        localStorage.setItem('millionaire-leaderboard', JSON.stringify(this.leaderboard));
    }
    
    addToLeaderboard(name, score) {
        this.leaderboard.push({ name, score, date: new Date().toISOString() });
        this.leaderboard.sort((a, b) => b.score - a.score);
        this.leaderboard = this.leaderboard.slice(0, 10); // Keep top 10
        this.saveLeaderboard();
    }
    
    showNameInput() {
        document.getElementById('name-input-modal').classList.add('show');
    }
    
    hideNameInput() {
        document.getElementById('name-input-modal').classList.remove('show');
    }
    
    bindEvents() {
        document.querySelectorAll('.answer-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Find the button element (in case user clicked on child elements)
                const button = e.target.closest('.answer-btn');
                this.selectAnswer(button);
            });
        });
        
        document.getElementById('fifty-fifty').addEventListener('click', () => this.useFiftyFifty());
        document.getElementById('phone-friend').addEventListener('click', () => this.usePhoneFriend());
        document.getElementById('ask-audience').addEventListener('click', () => this.useAskAudience());
        
        document.getElementById('final-answer').addEventListener('click', () => this.submitAnswer());
        
        document.getElementById('close-modal').addEventListener('click', () => this.closeModal());
        document.getElementById('play-again').addEventListener('click', () => this.restartGame());
        document.getElementById('start-game').addEventListener('click', () => this.startGame());
        
        // Allow Enter key to start game
        document.getElementById('player-name').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.startGame();
            }
        });
    }
    
    startGame() {
        const nameInput = document.getElementById('player-name');
        const name = nameInput.value.trim();
        
        if (!name) {
            alert('Please enter your name to start playing!');
            return;
        }
        
        this.playerName = name;
        this.hideNameInput();
        this.loadQuestion();
        this.updateUI();
    }
    
    loadQuestion() {
        if (this.currentQuestion >= this.questions.length) {
            this.gameWon();
            return;
        }
        
        const question = this.questions[this.currentQuestion];
        
        document.getElementById('question-num').textContent = this.currentQuestion + 1;
        document.getElementById('question-text').textContent = question.question;
        
        // Reset all answer buttons to visible and enabled
        document.querySelectorAll('.answer-btn').forEach(btn => {
            btn.classList.remove('selected', 'correct', 'incorrect');
            btn.disabled = false;
            btn.style.display = 'flex'; // Make sure all buttons are visible
        });
        
        const answers = ['a', 'b', 'c', 'd'];
        answers.forEach((letter, index) => {
            document.getElementById(`answer-text-${letter}`).textContent = question.answers[index];
        });
        
        this.selectedAnswer = null;
        document.getElementById('final-answer').disabled = true;
        
        this.updateMoneyLadder();
    }
    
    selectAnswer(button) {
        if (!this.gameActive) return;
        
        document.querySelectorAll('.answer-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        
        button.classList.add('selected');
        this.selectedAnswer = button.dataset.answer;
        document.getElementById('final-answer').disabled = false;
    }
    
    submitAnswer() {
        if (!this.selectedAnswer || !this.gameActive) return;
        
        const question = this.questions[this.currentQuestion];
        const selectedIndex = this.selectedAnswer.charCodeAt(0) - 65;
        const isCorrect = selectedIndex === question.correct;
        
        document.querySelectorAll('.answer-btn').forEach(btn => {
            btn.disabled = true;
        });
        
        const correctButton = document.querySelector(`[data-answer="${String.fromCharCode(65 + question.correct)}"]`);
        correctButton.classList.add('correct');
        
        if (!isCorrect) {
            const selectedButton = document.querySelector(`[data-answer="${this.selectedAnswer}"]`);
            selectedButton.classList.add('incorrect');
        }
        
        if (isCorrect) {
            this.score = this.moneyLadder[this.currentQuestion];
            this.showCorrectAnswerFeedback();
        } else {
            this.gameOver();
        }
    }
    
    walkAway() {
        this.gameActive = false;
        this.addToLeaderboard(this.playerName, this.score);
        this.showGameOver(`Congratulations! You walked away with $${this.score.toLocaleString()}!`);
    }
    
    gameWon() {
        this.gameActive = false;
        this.addToLeaderboard(this.playerName, this.score);
        this.showGameOver(`🎉 AMAZING! You've won the full $1,000,000! You're an AI expert! 🎉`);
    }
    
    gameOver() {
        this.gameActive = false;
        
        // Check if player is at a safety net level
        const safetyNetAmount = this.getSafetyNetAmount();
        
        if (safetyNetAmount > 0) {
            this.score = safetyNetAmount;
            this.addToLeaderboard(this.playerName, this.score);
            this.showGameOver(`Game Over! The correct answer was: ${this.questions[this.currentQuestion].answers[this.questions[this.currentQuestion].correct]}\n\nBut you're safe! You still win $${safetyNetAmount.toLocaleString()}!`);
        } else {
            this.score = 0;
            this.addToLeaderboard(this.playerName, this.score);
            this.showGameOver(`Game Over! The correct answer was: ${this.questions[this.currentQuestion].answers[this.questions[this.currentQuestion].correct]}\n\nYou lose everything! Better luck next time!`);
        }
    }
    
    getSafetyNetAmount() {
        // Safety nets are at $1,000 (question 5) and $32,000 (question 10)
        if (this.currentQuestion >= 5) {
            return 1000; // $1,000 safety net
        } else if (this.currentQuestion >= 10) {
            return 32000; // $32,000 safety net
        }
        return 0; // No safety net - lose everything
    }
    
    getSafetyNetInfo() {
        const nextQuestion = this.currentQuestion + 1;
        
        if (nextQuestion === 5) {
            return '<div class="safety-net-info safety-net-available">🛡️ <strong>Safety Net:</strong> If you get the next question wrong, you\'ll still win $1,000!</div>';
        } else if (nextQuestion === 10) {
            return '<div class="safety-net-info safety-net-available">🛡️ <strong>Safety Net:</strong> If you get the next question wrong, you\'ll still win $32,000!</div>';
        } else if (nextQuestion < 5) {
            return '<div class="safety-net-info safety-net-none">⚠️ <strong>Warning:</strong> No safety net! Get the next question wrong and you lose everything!</div>';
        } else {
            return '<div class="safety-net-info safety-net-none">⚠️ <strong>Warning:</strong> No safety net! Get the next question wrong and you lose everything!</div>';
        }
    }
    
    showCorrectAnswerFeedback() {
        // Create celebration overlay with walk away option
        const celebration = document.createElement('div');
        celebration.className = 'celebration-overlay';
        
        // Get next question info
        const nextQuestion = this.currentQuestion + 1;
        const nextAmount = this.moneyLadder[nextQuestion] || 0;
        const safetyNetInfo = this.getSafetyNetInfo();
        
        celebration.innerHTML = `
            <div class="celebration-content">
                <div class="celebration-text">🎉 CORRECT! 🎉</div>
                <div class="celebration-amount">$${this.score.toLocaleString()}</div>
                <div class="celebration-message">You've earned this money! What would you like to do?</div>
                <div class="celebration-info">
                    <div class="next-question-info">
                        <strong>Next Question:</strong> Question ${nextQuestion + 1} for $${nextAmount.toLocaleString()}
                    </div>
                    ${safetyNetInfo}
                </div>
                <div class="celebration-actions">
                    <button class="celebration-btn continue-btn" id="continue-game">Continue to Next Question</button>
                    <button class="celebration-btn walk-away-btn" id="walk-away-now">Walk Away with $${this.score.toLocaleString()}</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(celebration);
        
        // Play celebration sound (using Web Audio API)
        this.playCelebrationSound();
        
        // Add event listeners for the buttons
        document.getElementById('continue-game').addEventListener('click', () => {
            celebration.remove();
            this.continueToNextQuestion();
        });
        
        document.getElementById('walk-away-now').addEventListener('click', () => {
            celebration.remove();
            this.walkAway();
        });
    }
    
    continueToNextQuestion() {
        this.currentQuestion++;
        
        if (this.currentQuestion < this.questions.length) {
            this.loadQuestion();
        } else {
            this.gameWon();
        }
    }
    
    playCelebrationSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            // Create a pleasant ascending tone
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
            oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
            oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2); // G5
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (e) {
            // Fallback if audio context fails
            console.log('Audio not available');
        }
    }
    
    showGameOver(message) {
        document.getElementById('game-over-text').textContent = message;
        document.getElementById('final-score').textContent = `Final Score: $${this.score.toLocaleString()}`;
        this.updateLeaderboard();
        document.getElementById('game-over-modal').classList.add('show');
    }
    
    updateLeaderboard() {
        const leaderboardList = document.getElementById('leaderboard-list');
        leaderboardList.innerHTML = '';
        
        this.leaderboard.forEach((entry, index) => {
            const item = document.createElement('div');
            item.className = 'leaderboard-item';
            if (entry.name === this.playerName && entry.score === this.score) {
                item.classList.add('current-player');
            }
            
            item.innerHTML = `
                <div class="leaderboard-rank">${index + 1}</div>
                <div class="leaderboard-name">${entry.name}</div>
                <div class="leaderboard-score">$${entry.score.toLocaleString()}</div>
            `;
            
            leaderboardList.appendChild(item);
        });
    }
    
    useFiftyFifty() {
        if (!this.lifelines.fiftyFifty || !this.gameActive) return;
        
        this.lifelines.fiftyFifty = false;
        document.getElementById('fifty-fifty').disabled = true;
        
        const question = this.questions[this.currentQuestion];
        const correctIndex = question.correct;
        const wrongAnswers = [0, 1, 2, 3].filter(i => i !== correctIndex);
        
        const toRemove = wrongAnswers.sort(() => 0.5 - Math.random()).slice(0, 2);
        toRemove.forEach(index => {
            const letter = String.fromCharCode(65 + index);
            const button = document.querySelector(`[data-answer="${letter}"]`);
            button.style.display = 'none';
        });
        
        this.showLifelineModal('50:50', 'Two wrong answers have been removed. Choose from the remaining options!');
    }
    
    usePhoneFriend() {
        if (!this.lifelines.phoneFriend || !this.gameActive) return;
        
        this.lifelines.phoneFriend = false;
        document.getElementById('phone-friend').disabled = true;
        
        const question = this.questions[this.currentQuestion];
        const correctAnswer = question.answers[question.correct];
        
        const responses = [
            `I'm pretty sure it's ${correctAnswer}`,
            `I think it's ${correctAnswer}, but I'm not 100% sure`,
            `I believe the answer is ${correctAnswer}`,
            `Based on my knowledge, it should be ${correctAnswer}`
        ];
        
        const response = responses[Math.floor(Math.random() * responses.length)];
        this.showLifelineModal('Phone a Friend', `Your friend says: "${response}"`);
    }
    
    useAskAudience() {
        if (!this.lifelines.askAudience || !this.gameActive) return;
        
        this.lifelines.askAudience = false;
        document.getElementById('ask-audience').disabled = true;
        
        const question = this.questions[this.currentQuestion];
        const correctIndex = question.correct;
        
        const results = [0, 0, 0, 0];
        results[correctIndex] = 35 + Math.random() * 20;
        
        const remaining = 100 - results[correctIndex];
        const wrongAnswers = [0, 1, 2, 3].filter(i => i !== correctIndex);
        wrongAnswers.forEach((index, i) => {
            results[index] = remaining / wrongAnswers.length + (Math.random() - 0.5) * 10;
        });
        
        const total = results.reduce((sum, val) => sum + val, 0);
        results.forEach((val, i) => {
            results[i] = Math.round((val / total) * 100);
        });
        
        const pollText = results.map((percent, i) => 
            `${String.fromCharCode(65 + i)}: ${percent}%`
        ).join('\n');
        
        this.showLifelineModal('Ask the Audience', `Audience Poll Results:\n\n${pollText}`);
    }
    
    showLifelineModal(title, text) {
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-text').textContent = text;
        document.getElementById('lifeline-modal').classList.add('show');
    }
    
    closeModal() {
        document.getElementById('lifeline-modal').classList.remove('show');
    }
    
    updateMoneyLadder() {
        document.querySelectorAll('.ladder-item').forEach((item, index) => {
            item.classList.remove('current', 'passed', 'guaranteed');
            
            // The ladder is displayed in reverse order (15-1), so we need to adjust the index
            const ladderIndex = 14 - index; // Convert to 0-14 range
            
            if (ladderIndex === this.currentQuestion) {
                item.classList.add('current');
            } else if (ladderIndex < this.currentQuestion) {
                item.classList.add('passed');
            } else if (ladderIndex === 4 || ladderIndex === 9) {
                item.classList.add('guaranteed');
            }
        });
    }
    
    updateUI() {
        // Update any UI elements that need refreshing
    }
    
    restartGame() {
        this.currentQuestion = 0;
        this.score = 0;
        this.gameActive = true;
        this.selectedAnswer = null;
        this.lifelines = {
            fiftyFifty: true,
            phoneFriend: true,
            askAudience: true
        };
        
        document.querySelectorAll('.lifeline-btn').forEach(btn => {
            btn.disabled = false;
        });
        
        document.querySelectorAll('.answer-btn').forEach(btn => {
            btn.style.display = 'flex';
            btn.classList.remove('selected', 'correct', 'incorrect');
            btn.disabled = false;
        });
        
        document.getElementById('game-over-modal').classList.remove('show');
        document.getElementById('lifeline-modal').classList.remove('show');
        
        // Show name input again
        this.showNameInput();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new AIMillionaireGame();
});
