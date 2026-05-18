import { useMemo, useRef, useState } from "react";
import { localQuestions } from "./data/localQuestions";

function shuffleItems(items) {
    return [...items].sort(() => Math.random() - 0.5);
}

function App() {
    const [playerName, setPlayerName] = useState("");
    const [difficulty, setDifficulty] = useState("easy");
    const [gameStatus, setGameStatus] = useState("idle");
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answerResults, setAnswerResults] = useState([]);

    const answeredQuestionRef = useRef(-1);

    const cleanPlayerName = playerName.trim();
    const canStartGame = cleanPlayerName.length >= 2;

    const questions = localQuestions;
    const currentQuestion = questions[currentQuestionIndex];
    const totalQuestions = questions.length;

    const currentAnswers = useMemo(() => {
        if (!currentQuestion) return [];

        return shuffleItems([
            currentQuestion.correctAnswer,
            ...currentQuestion.incorrectAnswers,
        ]);
    }, [currentQuestion]);

    const gameStats = useMemo(() => {
        const correctAnswers = answerResults.filter(Boolean).length;
        const score = correctAnswers * 100;

        const percentage =
            totalQuestions > 0
                ? Math.round((correctAnswers / totalQuestions) * 100)
                : 0;

        const victory = percentage >= 60;

        return {
            correctAnswers,
            totalQuestions,
            score,
            percentage,
            victory,
        };
    }, [answerResults, totalQuestions]);

    const startGame = () => {
        if (!canStartGame) return;

        setCurrentQuestionIndex(0);
        setAnswerResults([]);
        answeredQuestionRef.current = -1;

        setGameStatus("playing");
    };

    const resetGame = () => {
        setGameStatus("idle");
    };

    const handleAnswer = (selectedAnswer) => {
        if (answeredQuestionRef.current === currentQuestionIndex) return;

        answeredQuestionRef.current = currentQuestionIndex;

        const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
        const updatedResults = [...answerResults, isCorrect];

        setAnswerResults(updatedResults);

        const isLastQuestion = currentQuestionIndex === questions.length - 1;

        if (isLastQuestion) {
            setGameStatus("finished");
            return;
        }

        setCurrentQuestionIndex((previousIndex) => previousIndex + 1);
    };

    return (
        <main className="app">
            <div className="quiz-shell">
                <h1>Quiz Game</h1>

                {gameStatus === "idle" && (
                    <section className="quiz-card">
                        <h2>Preparar jogo</h2>

                        <label className="form-row">
                            Nome do jogador
                            <input
                                type="text"
                                value={playerName}
                                onChange={(event) =>
                                    setPlayerName(event.target.value)
                                }
                                placeholder="Ex.: Ana"
                            />
                        </label>

                        <label className="form-row">
                            Dificuldade
                            <select
                                value={difficulty}
                                onChange={(event) =>
                                    setDifficulty(event.target.value)
                                }
                            >
                                <option value="easy">Fácil</option>
                                <option value="medium">Média</option>
                                <option value="hard">Difícil</option>
                            </select>
                        </label>

                        {!canStartGame && (
                            <p className="error-text">
                                Escreve pelo menos 2 caracteres no nome.
                            </p>
                        )}

                        <div className="button-row">
                            <button
                                type="button"
                                className="button-primary"
                                onClick={startGame}
                                disabled={!canStartGame}
                            >
                                Começar jogo
                            </button>
                        </div>
                    </section>
                )}

                {gameStatus === "playing" && currentQuestion && (
                    <section className="quiz-card">
                        <p>
                            Pergunta {currentQuestionIndex + 1} de{" "}
                            {totalQuestions}
                        </p>

                        <h2>{currentQuestion.question}</h2>

                        <div className="answer-grid">
                            {currentAnswers.map((answer, index) => (
                                <button
                                    key={`${currentQuestion.id}-${index}-${answer}`}
                                    type="button"
                                    className="answer-button"
                                    onClick={() => handleAnswer(answer)}
                                >
                                    {answer}
                                </button>
                            ))}
                        </div>
                    </section>
                )}

                {gameStatus === "finished" && (
                    <section className="quiz-card">
                        <h2>
                            {gameStats.victory
                                ? "Objetivo atingido!"
                                : "Tenta novamente!"}
                        </h2>

                        <p>Jogador: {cleanPlayerName}</p>
                        <p>Pontuação: {gameStats.score}</p>

                        <p>
                            Certas: {gameStats.correctAnswers} de{" "}
                            {gameStats.totalQuestions}
                        </p>

                        <p>Percentagem: {gameStats.percentage}%</p>

                        <button
                            type="button"
                            className="button-primary"
                            onClick={resetGame}
                        >
                            Voltar ao início
                        </button>
                    </section>
                )}
            </div>
        </main>
    );
}

export default App;