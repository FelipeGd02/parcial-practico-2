import { makeRequest, navigateTo, socket } from "../app.js";

export default function renderGameOverScreen(data) {
  const app = document.getElementById("app");
  app.innerHTML = `
    <div id="game-over">
      <h1>Game Over</h1>
      <h2 id="game-result">${data.message}</h2>
      <div class="button-group">
        <button id="restart-button">Restart game</button>
        <button id="reset-scores-button">Reset All Scores</button>
      </div>
    </div>
  `;

  console.log("data", data);

  const restartButton = document.getElementById("restart-button");
  const resetScoresButton = document.getElementById("reset-scores-button");

  restartButton.addEventListener("click", async () => {
    await makeRequest("/api/game/start", "POST");
  });

  resetScoresButton.addEventListener("click", async () => {
    if (confirm("¿Estás seguro de que quieres reiniciar todas las puntuaciones?")) {
      await makeRequest("/api/game/reset-scores", "POST");
      alert("Puntuaciones reiniciadas correctamente");
    }
  });

  // Keep the socket.on listener for game start event
  socket.on("startGame", (role) => {
    navigateTo("/game", { nickname: data.nickname, role });
  });

  // Listen for scores reset
  socket.on("scoresReset", () => {
    alert("Las puntuaciones han sido reiniciadas");
  });
}