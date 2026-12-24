'use strict';

// Both fits take full-batch steps on 1/(2n) times the sum of squared errors.
(() => {
  const panel = document.querySelector('.clock-panel');
  if (!panel) return;
  const input = panel.querySelector('#steps');
  const steps = panel.querySelector('output');
  const buttons = panel.querySelectorAll('[data-step]');
  const positions = [20, 24, 28, 32, 36, 40, 44, 48];
  function fit(origin) {
    let a = 0, b = 0;
    const history = [];
    for (let step = 0; step <= Number(input.max); step++) {
      let da = 0, db = 0, squared = 0;
      positions.forEach((x, t) => {
        const err = a + b * (t - origin) - x;
        da += err;
        db += err * (t - origin);
        squared += err * err;
      });
      history.push({
        start: a - origin * b,
        next: a + (8 - origin) * b,
        rmse: Math.sqrt(squared / positions.length)
      });
      a -= 0.05 * da / positions.length;
      b -= 0.05 * db / positions.length;
    }
    return history;
  }
  const series = [0, 3.5].map((origin, i) => ({
    values: fit(origin),
    line: panel.querySelector('[data-fit="' + i + '"]'),
    error: panel.querySelector('[data-rmse="' + i + '"]'),
    prediction: panel.querySelector('[data-next="' + i + '"]')
  }));
  function draw() {
    const n = Number(input.value);
    steps.value = String(n);
    series.forEach(({values, line, error, prediction}) => {
      const value = values[n];
      line.setAttribute('d', 'M42 ' + (234 - 3 * value.start) + 'L602 ' + (234 - 3 * value.next));
      error.textContent = value.rmse < 0.0001 ? '< 0.0001' : value.rmse.toFixed(4);
      prediction.textContent = value.next.toFixed(2);
    });
    buttons.forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.step) === n));
    });
  }
  input.addEventListener('input', draw);
  buttons.forEach(button => button.addEventListener('click', () => {
    input.value = button.dataset.step;
    draw();
  }));
  draw();
  panel.hidden = false;
})();
