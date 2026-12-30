import styles from "./SnowPanel.module.css";

// Keep the particles independent of the controls so clicks and labels still work.
function scatter(event) {
  if (!event.detail || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = event.currentTarget.firstElementChild;
  const bounds = layer.getBoundingClientRect();
  for (let i = 0; i < 12 && layer.childElementCount < 60; i++) {
    const ball = document.createElement("i");
    ball.style.left = event.clientX - bounds.left + "px";
    ball.style.top = event.clientY - bounds.top + "px";
    layer.append(ball);
    const drift = Math.random() * 190 - 95;
    const lift = 20 + Math.random() * 55;
    const flight = ball.animate([
      { transform: "translate(0,0)", easing: "ease-out" },
      { transform: "translate(" + drift * .3 + "px,-" + lift + "px)", offset: .3, easing: "ease-in" },
      { transform: "translate(" + drift + "px,260px)", opacity: 0 },
    ], { duration: 850 + Math.random() * 550 });
    flight.onfinish = () => ball.remove();
  }
}

export default function SnowPanel({ children }) {
  return (
    <div className={styles.panel} onClick={scatter}>
      <div className={styles.snow} aria-hidden="true">
        {Array.from({ length: 22 }, (_, i) => (
          <span key={i} style={{
            left: (i * 37 % 99) + "%",
            animationDelay: -(i * 2.7 % 13) + "s",
            animationDuration: 9 + i % 6 + "s",
          }} />
        ))}
      </div>
      <div className="relative p-5 md:p-8">{children}</div>
    </div>
  );
}
