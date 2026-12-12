const roll = () => Math.floor(Math.random() * 6) + 1;
const [n1, n2] = [roll(), roll()];

const images = document.querySelectorAll("img");
images[0].src = `img/dice${n1}.png`;
images[1].src = `img/dice${n2}.png`;

document.querySelector("h1").textContent =
  n1 > n2 ? "🚩 Player 1 Wins!" : n2 > n1 ? "Player 2 Wins! 🚩" : "Try again!";
