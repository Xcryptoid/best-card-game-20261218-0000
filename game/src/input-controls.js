// Mouse and keyboard input. Clicks are delegated from the stage so the
// table can re-render freely; keys mirror the same actions for keyboard play.
export function bindInput(stage, actions) {
  stage.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (button) {
      actions.onAction(button.dataset.action);
      return;
    }
    const handCard = event.target.closest('[data-hand]');
    if (handCard) {
      actions.onHandCard(Number(handCard.dataset.hand));
      return;
    }
    const slot = event.target.closest('[data-lane]');
    if (slot) actions.onLaneSlot(slot.dataset.side, Number(slot.dataset.lane));
  });

  stage.addEventListener('mousemove', (event) => {
    const handCard = event.target.closest('.hand-card');
    stage.querySelectorAll('.hand-card').forEach((el) => {
      el.classList.toggle('hand-hover', el === handCard);
    });
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '8') actions.onHandCard(Number(key) - 1);
    else if (key === 'z') actions.onLaneSlot('player', 0);
    else if (key === 'x') actions.onLaneSlot('player', 1);
    else if (key === 'c') actions.onLaneSlot('player', 2);
    else if (key === ' ') { event.preventDefault(); actions.onAction('end-turn'); }
    else if (key === 'enter') actions.onAction('confirm');
    else if (key === 'm') actions.onAction('mute');
    else if (key === 'h') actions.onAction('help');
    else if (key === 'escape') actions.onAction('cancel');
  });
}
