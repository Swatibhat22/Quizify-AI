
import { getPerformanceStats } from "./supabase-data.js";

const totalAttemptsElement = document.getElementById("totalAttempts");
const averageScoreElement = document.getElementById("averageScore");
const bestScoreElement = document.getElementById("bestScore");
const emptyMessage = document.getElementById("emptyMessage");

async function loadPerformance() {
    try {
        const stats = await getPerformanceStats();

        totalAttemptsElement.textContent = stats.totalAttempts;
        averageScoreElement.textContent = `${stats.averageScore}%`;
        bestScoreElement.textContent = `${stats.bestScore}%`;

        if (stats.attempts.length === 0) {
            emptyMessage.style.display = "block";
            return;
        }

        const labels = stats.attempts.map((attempt, index) => {
            return `Attempt ${index + 1}`;
        });

        const scores = stats.attempts.map(attempt => {
            return Number(attempt.percentage);
        });

        new Chart(document.getElementById("performanceChart"), {
            type: "line",
            data: {
                labels: labels,
                datasets: [{
                    label: "Quiz Score (%)",
                    data: scores,
                    borderColor: "#5b4bdb",
                    backgroundColor: "rgba(91, 75, 219, 0.12)",
                    fill: true,
                    tension: 0.3,
                    pointRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: "Score (%)"
                        }
                    }
                }
            }
        });

    } catch (error) {
        console.error("Performance loading error:", error);
        emptyMessage.style.display = "block";
        emptyMessage.textContent =
            "Unable to load performance data. Please log in and try again.";
    }
}

loadPerformance();
