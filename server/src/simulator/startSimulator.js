import { simulateBall } from "../services/simulationService.js";

let timer = null;
let running = false;

export const startSimulator = (onBall = () => {}) => {
  if (timer) return;

  console.log("Live cricket simulator started");

  const tick = async () => {
    if (running) return;

    running = true;

    try {
      const ball = await simulateBall("demo");

      console.log(
        `[Ball ${ball.seq}] ` +
        `Cycle ${ball.cycle} | ` +
        `Innings ${ball.innings} | ` +
        `${ball.battingTeam} ` +
        `${ball.score.runs}/${ball.score.wickets} ` +
        `(${ball.score.overs}) | ` +
        `${ball.event}`
      );

      onBall(ball);

    } catch (error) {
      console.error("Simulator error:", error.message);

    } finally {
      running = false;
    }
  };

  timer = setInterval(tick, 3000);

  void tick();
};

export const stopSimulator = () => {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }

  console.log("Simulator stopped");
};