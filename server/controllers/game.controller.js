const playersDb = require("../db/players.db");
const {
  emitEvent,
  emitToSpecificClient,
} = require("../services/socket.service");

const joinGame = async (req, res) => {
  try {
    const { nickname, socketId } = req.body;
    playersDb.addPlayer(nickname, socketId);

    const gameData = playersDb.getGameData();
    emitEvent("userJoined", gameData);
    // Emit to results screen
    emitEvent("updateLeaderboard", gameData);

    res.status(200).json({ success: true, players: gameData.players });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const startGame = async (req, res) => {
  try {
    const playersWithRoles = playersDb.assignPlayerRoles();

    playersWithRoles.forEach((player) => {
      emitToSpecificClient(player.id, "startGame", player.role);
    });

    // Emit to results screen
    const gameData = playersDb.getGameData();
    emitEvent("updateLeaderboard", gameData);

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const notifyMarco = async (req, res) => {
  try {
    const { socketId } = req.body;

    const rolesToNotify = playersDb.findPlayersByRole([
      "polo",
      "polo-especial",
    ]);

    rolesToNotify.forEach((player) => {
      emitToSpecificClient(player.id, "notification", {
        message: "Marco!!!",
        userId: socketId,
      });
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const notifyPolo = async (req, res) => {
  try {
    const { socketId } = req.body;

    const rolesToNotify = playersDb.findPlayersByRole("marco");

    rolesToNotify.forEach((player) => {
      emitToSpecificClient(player.id, "notification", {
        message: "Polo!!",
        userId: socketId,
      });
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const selectPolo = async (req, res) => {
  try {
    const { socketId, poloId } = req.body;

    const myUser = playersDb.findPlayerById(socketId);
    const poloSelected = playersDb.findPlayerById(poloId);
    const allPlayers = playersDb.getAllPlayers();

    let gameOverMessage = "";
    let winner = null;

    if (poloSelected.role === "polo-especial") {
      // Marco wins: +50 points
      playersDb.updatePlayerScore(socketId, 50);
      // Polo especial caught: -10 points
      playersDb.updatePlayerScore(poloId, -10);
      
      gameOverMessage = `El marco ${myUser.nickname} ha ganado, ${poloSelected.nickname} ha sido capturado`;
      winner = myUser;
    } else {
      // Marco loses: -10 points
      playersDb.updatePlayerScore(socketId, -10);
      // Polo especial not caught: +10 points
      const poloEspecial = playersDb.findPlayersByRole("polo-especial")[0];
      if (poloEspecial) {
        playersDb.updatePlayerScore(poloEspecial.id, 10);
      }
      
      gameOverMessage = `El marco ${myUser.nickname} ha perdido`;
    }

    // Update leaderboard in results screen
    const gameData = playersDb.getGameData();
    emitEvent("updateLeaderboard", gameData);

    // Check if any player reached 100 points
    const playersAbove100 = allPlayers.filter(p => p.score >= 100);
    
    if (playersAbove100.length > 0) {
      // Sort players by score (descending)
      const sortedPlayers = [...allPlayers].sort((a, b) => b.score - a.score);
      const topPlayer = sortedPlayers[0];
      
      // Notify final screen
      emitEvent("showFinalScreen", {
        winner: topPlayer,
        players: sortedPlayers,
      });
    } else {
      // Notify game over for this round
      allPlayers.forEach((player) => {
        emitToSpecificClient(player.id, "notifyGameOver", {
          message: gameOverMessage,
        });
      });
    }

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const resetScores = async (req, res) => {
  try {
    playersDb.resetAllScores();
    
    const gameData = playersDb.getGameData();
    emitEvent("updateLeaderboard", gameData);
    emitEvent("scoresReset", {});

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  joinGame,
  startGame,
  notifyMarco,
  notifyPolo,
  selectPolo,
  resetScores,
};