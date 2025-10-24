import { navigateTo, socket } from "../app.js";

export default function renderScreen1() {
  const app = document.getElementById("app");
  app.innerHTML = `
      <div id="screen1">
        <h2>🏆 Marcador en Tiempo Real</h2>
        <div id="leaderboard-container">
          <p>Esperando jugadores...</p>
        </div>
      </div>
  `;

  const leaderboardContainer = document.getElementById("leaderboard-container");

  // Listen for leaderboard updates
  socket.on("updateLeaderboard", (data) => {
    const players = data.players || [];
    
    if (players.length === 0) {
      leaderboardContainer.innerHTML = "<p>Esperando jugadores...</p>";
      return;
    }

    // Sort players by score (descending)
    const sortedPlayers = [...players].sort((a, b) => (b.score || 0) - (a.score || 0));

    let html = '<div class="leaderboard-list">';
    sortedPlayers.forEach((player, index) => {
      const score = player.score || 0;
      const scoreClass = score < 0 ? 'negative-score' : '';
      const position = index + 1;
      const medal = position === 1 ? '🥇' : position === 2 ? '🥈' : position === 3 ? '🥉' : '';
      
      html += `
        <div class="player-score-item">
          <span class="position">${medal} ${position}.</span>
          <span class="player-name">${player.nickname}</span>
          <span class="player-score ${scoreClass}">${score} pts</span>
        </div>
      `;
    });
    html += '</div>';

    leaderboardContainer.innerHTML = html;
  });

  // Listen for final screen trigger
  socket.on("showFinalScreen", (data) => {
    navigateTo("/screen2", data);
  });
}