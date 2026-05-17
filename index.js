/*
 * Console Hangman Game
 * - Reads a random word from `wordBank.txt`
 * - Prompts the user to guess letters until they win or run out of attempts
 * - Saves a brief history entry to `history.txt`
 */
const fs = require("fs/promises");
const readline = require("readline");

const DEFAULT_ATTEMPTS = 6;

const getRandomWord = async () => {
  const words = await fs.readFile("wordBank.txt", "utf8");
  const wordList = words
    .split(/\r?\n/)
    .map((w) => w.trim())
    .filter(Boolean)
    .map((w) => w.toLowerCase());
  if (wordList.length === 0) throw new Error("wordBank.txt is empty");
  return wordList[Math.floor(Math.random() * wordList.length)];
};

const saveHistory = async (entry) => {
  const line = `${new Date().toISOString()} | ${entry.result} | word="${entry.word}" | attemptsLeft=${entry.attemptsLeft}\n`;
  await fs.appendFile("history.txt", line, "utf8");
};

const maskWord = (word, guessedLetters) => {
  return word
    .split("")
    .map((ch) => (ch === " " ? " " : guessedLetters.has(ch) ? ch : "_"))
    .join(" ");
};

const isAlpha = (s) => /^[a-z]$/.test(s);

const colors = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  magenta: "\x1b[35m",
};

const hangmanStages = [
  // 6 attempts left -> empty
  `
   +---+
   |   |
       |
       |
       |
       |
  ========`,
  `
   +---+
   |   |
   O   |
       |
       |
       |
  ========`,
  `
   +---+
   |   |
   O   |
   |   |
       |
       |
  ========`,
  `
   +---+
   |   |
   O   |
  /|   |
       |
       |
  ========`,
  `
   +---+
   |   |
   O   |
  /|\\  |
       |
       |
  ========`,
  `
   +---+
   |   |
   O   |
  /|\\  |
  /    |
       |
  ========`,
  `
   +---+
   |   |
   O   |
  /|\\  |
  / \\  |
       |
  ========`,
];

const drawHangman = (attemptsLeft) => {
  const stageIndex = DEFAULT_ATTEMPTS - attemptsLeft;
  const stage =
    hangmanStages[Math.max(0, Math.min(hangmanStages.length - 1, stageIndex))];
  console.log(colors.yellow + stage + colors.reset);
};

const playGame = async () => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const ask = (q) => new Promise((res) => rl.question(q, (ans) => res(ans)));

  outer: while (true) {
    const word = await getRandomWord();
    const guessedLetters = new Set();
    const wrongLetters = new Set();
    let attemptsLeft = DEFAULT_ATTEMPTS;

    const prompt = () => {
      if (console.clear) console.clear();
      console.log(`${colors.magenta}Hangman — Guess the word${colors.reset}`);
      drawHangman(attemptsLeft);
      console.log(
        "Word: ",
        colors.cyan + maskWord(word, guessedLetters) + colors.reset,
      );
      console.log(
        `${colors.yellow}Attempts left:${colors.reset} ${colors.yellow}${attemptsLeft}${colors.reset} | ${colors.red}Wrong:${colors.reset} ${colors.red}${[...wrongLetters].join(", ")}${colors.reset}`,
      );
    };

    prompt();

    while (attemptsLeft > 0) {
      const answerRaw = (
        await ask("Enter a letter (or type 'exit' to quit): ")
      ).trim();
      const answer = answerRaw.toLowerCase();
      if (!answer) {
        console.log(colors.yellow + "Please enter a letter." + colors.reset);
        continue;
      }
      if (answer === "exit") break outer;
      // reject numbers and operators
      if (
        /[0-9]/.test(answer) ||
        /[+\-*/=<>!@#%^&()_{}\[\]|\\;:'",.<>?`~]/.test(answer)
      ) {
        console.log(
          colors.red +
            "Invalid input — do not enter numbers or operators." +
            colors.reset,
        );
        continue;
      }
      if (answer.length !== 1 || !isAlpha(answer)) {
        console.log(
          colors.yellow +
            "Enter a single alphabetic letter (a-z)." +
            colors.reset,
        );
        continue;
      }
      if (guessedLetters.has(answer) || wrongLetters.has(answer)) {
        console.log(
          colors.yellow + `You've already guessed '${answer}'.` + colors.reset,
        );
        continue;
      }

      if (word.includes(answer)) {
        guessedLetters.add(answer);
        console.log(
          colors.green + `Good — '${answer}' is in the word.` + colors.reset,
        );
      } else {
        wrongLetters.add(answer);
        attemptsLeft -= 1;
        console.log(
          colors.red + `Sorry — '${answer}' is not in the word.` + colors.reset,
        );
      }

      prompt();

      const finished = word
        .split("")
        .every((ch) => ch === " " || guessedLetters.has(ch));
      if (finished) {
        console.log(
          colors.green + `\nYou win! The word was: ${word}` + colors.reset,
        );
        await saveHistory({ result: "WIN", word, attemptsLeft });
        break;
      }
    }

    if (attemptsLeft <= 0) {
      console.log(
        colors.red + `\nGame over. The word was: ${word}` + colors.reset,
      );
      await saveHistory({ result: "LOSS", word, attemptsLeft });
    }

    // ask to play again
    const again = (await ask("Play again? (y/n): ")).trim().toLowerCase();
    if (again === "y" || again === "yes") {
      continue outer;
    } else {
      console.log("Thanks for playing!");
      rl.close();
      break;
    }
  }
};

// If run directly, start the game
if (require.main === module) {
  playGame().catch((err) => {
    console.error("Fatal error:", err.message || err);
    process.exit(1);
  });
}
