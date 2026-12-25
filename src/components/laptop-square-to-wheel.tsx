export function LaptopSquareToWheel() {
  return (
    <div className="laptop-screen-layer">
      <div
        className="laptop-screen s2w-laptop-screen"
        role="img"
        aria-label="Square-to-Wheel minimalist monochrome animation"
      >
        <iframe
          src="/square-to-wheel.html?mode=laptop"
          className="s2w-screen-iframe"
          title="Square-to-Wheel animation"
          tabIndex={-1}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
