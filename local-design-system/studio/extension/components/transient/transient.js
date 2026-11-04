// ポインターかフォーカスがある間はタイマーを止める。読んでいる途中で消さないため。
function pausableTimer(element, duration, onEnd) {
  let remaining = duration;
  let startedAt = 0;
  let timerId = 0;
  let hovering = false;
  let focused = false;
  let finished = false;

  // 要素を取り除くと focusout が発火して run が呼ばれるため、終了後は二度と動かさない。
  const run = () => {
    if (finished || hovering || focused || remaining <= 0) return;
    startedAt = Date.now();
    timerId = setTimeout(() => {
      finished = true;
      onEnd();
    }, remaining);
  };
  const stop = () => {
    if (!timerId) return;
    clearTimeout(timerId);
    timerId = 0;
    remaining -= Date.now() - startedAt;
  };

  element.addEventListener("mouseenter", () => { hovering = true; stop(); });
  element.addEventListener("mouseleave", () => { hovering = false; run(); });
  element.addEventListener("focusin", () => { focused = true; stop(); });
  element.addEventListener("focusout", (event) => {
    if (element.contains(event.relatedTarget)) return;
    focused = false;
    run();
  });
  run();

  return () => {
    finished = true;
    clearTimeout(timerId);
    timerId = 0;
  };
}

// 上部アプリ通知は縦に積むため、取り除くと残りの通知が飛ぶ。rules.md に従い、位置の変化も滑らかにする。
function removeAndCloseGap(region, element, moveMs) {
  const rest = [...region.children].filter((item) => item !== element && !("closing" in item.dataset));
  const before = rest.map((item) => item.getBoundingClientRect().top);
  element.remove();
  if (!moveMs) return;
  rest.forEach((item, index) => {
    const distance = before[index] - item.getBoundingClientRect().top;
    if (distance) {
      item.animate(
        [{ transform: `translateY(${distance}px)` }, { transform: "none" }],
        { duration: moveMs, easing: "ease-out" },
      );
    }
  });
}

// 文言は <template> に書き、JavaScript に言語依存の文字列を持たせない（DADS の開発方針に合わせる）。
function mount(region, template, { duration, opener, onAction }) {
  const element = template.content.firstElementChild.cloneNode(true);
  let cancelTimer = () => {};
  let closed = false;

  const close = () => {
    if (closed) return;
    closed = true;
    cancelTimer();
    // 消える通知の中にフォーカスがあった場合、行き場を失わないよう呼び出し元へ戻す。
    const hadFocus = element.contains(document.activeElement);
    // 消えていく間に押されたり、読み上げられたりしないようにする。
    element.inert = true;
    element.dataset.closing = "";
    if (hadFocus && opener?.isConnected) opener.focus();
    // 視覚効果を減らす設定ではアニメーションが無く、animationend を待つと消えなくなる。
    const animations = element.getAnimations();
    const moveMs = animations[0]?.effect.getComputedTiming().duration ?? 0;
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      removeAndCloseGap(region, element, moveMs);
    });
  };

  element.querySelector("[data-js-close]")?.addEventListener("click", close);
  element.querySelector("[data-js-action]")?.addEventListener("click", () => {
    close();
    onAction?.();
  });
  element.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });

  region.append(element);
  if (duration) cancelTimer = pausableTimer(element, duration, close);
  return { element, close };
}

export class SnackbarRegion extends HTMLElement {
  #current = null;

  // 同時に 1 件だけ出す。新しい通知が来たら前の通知を閉じる。
  show(template, { opener, onAction, duration = 6000 } = {}) {
    this.#current?.close();
    this.#current = mount(this, template, { duration, opener, onAction });
    return this.#current;
  }
}

export class ToastRegion extends HTMLElement {
  static #maxItems = 3;
  #closers = new WeakMap();

  // sticky は SSIP の Persistence A に当たり、時間では消さない。ただし上限を超えたら A も古いものから消す。
  // 見落とせない通知はモーダルで示す前提のため、A を上限の対象外にして積み続けることはしない。
  show(template, { opener, onAction, sticky = false, duration = 4000 } = {}) {
    const item = mount(this, template, { duration: sticky ? 0 : duration, opener, onAction });
    this.#closers.set(item.element, item.close);
    // 消えていく途中の通知はまだ DOM に残るが、件数には数えない。
    const open = this.querySelectorAll(":scope > :not([data-closing])");
    for (let index = 0; index < open.length - ToastRegion.#maxItems; index += 1) {
      this.#closers.get(open[index])();
    }
    return item;
  }
}

customElements.define("sw-snackbar-region", SnackbarRegion);
customElements.define("sw-toast-region", ToastRegion);
