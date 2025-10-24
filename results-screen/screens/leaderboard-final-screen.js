import { navigateTo, socket } from "../app.js";

export default function renderScreen2(data) {
  const app = document.getElementById("app");
  
  const winner = data?.winner || {};
  const players = data?.players || [];

  let playersHTML = '';
  players.forEach((player, index) => {
    const score = player.score || 0;
    const scoreClass = score < 0 ? 'negative-score' : '';
    const position = index + 1;
    const medal = position === 1 ? '🥇' : position === 2 ? '🥈' : position === 3 ? '🥉' : '';
    
    playersHTML += `
      <div class="final-player-item">
        <span class="final-position">${position}. ${medal}</span>
        <span class="final-player-name">${player.nickname}</span>
        <span class="final-player-score ${scoreClass}">${score} pts</span>
      </div>
    `;
  });

  app.innerHTML = `
    <div id="screen2">
      <h1>🎉 ¡Juego Terminado! 🎉</h1>
      <h2 class="winner-announcement">¡${winner.nickname} ha ganado con ${winner.score} puntos!</h2>
      
      <div class="final-leaderboard">
        <h3>Clasificación Final:</h3>
        ${playersHTML}
      </div>
      
      <div class="button-group">
        <button id="sort-alphabetically">Ordenar alfabéticamente</button>
        <button id="go-screen-back">Volver al marcador</button>
      </div>
    </div>
  `;

  const sortButton = document.getElementById("sort-alphabetically");
  const goBackButton = document.getElementById("go-screen-back");

  let isSortedAlphabetically = false;

  sortButton.addEventListener("click", () => {
    const container = document.querySelector(".final-leaderboard");
    
    if (!isSortedAlphabetically) {
      // Sort alphabetically
      const sortedPlayers = [...players].sort((a, b) => 
        a.nickname.localeCompare(b.nickname)
      );
      
      let html = '<h3>Clasificación Final (Orden Alfabético):</h3>';
      sortedPlayers.forEach((player) => {
        const score = player.score || 0;
        const scoreClass = score < 0 ? 'negative-score' : '';
        
        html += `
          <div class="final-player-item">
            <span class="final-player-name">${player.nickname}</span>
            <span class="final-player-score ${scoreClass}">${score} pts</span>
          </div>
        `;
      });
      
      container.innerHTML = html;
      sortButton.textContent = "Ordenar por puntuación";
      isSortedAlphabetically = true;
    } else {
      // Sort by score
      let html = '<h3>Clasificación Final:</h3>';
      players.forEach((player, index) => {
        const score = player.score || 0;
        const scoreClass = score < 0 ? 'negative-score' : '';
        const position = index + 1;
        const medal = position === 1 ? '🥇' : position === 2 ? '🥈' : position === 3 ? '🥉' : '';
        
        html += `
          <div class="final-player-item">
            <span class="final-position">${position}. ${medal}</span>
            <span class="final-player-name">${player.nickname}</span>
            <span class="final-player-score ${scoreClass}">${score} pts</span>
          </div>
        `;
      });
      
      container.innerHTML = html;
      sortButton.textContent = "Ordenar alfabéticamente";
      isSortedAlphabetically = false;
    }
  });

  goBackButton.addEventListener("click", () => {
    navigateTo("/");
  });
}