// Small buttons floating in the bottom right corner that stand in for the
// bomb's messages until it is connected. items: [{ label, onClick }]
const DebugButtons = ({ items }) => (
  <nav className="debug-buttons" aria-label="Debug">
    {items.map(({ label, onClick }) => (
      <button key={label} className="debug-btn" onClick={onClick}>
        {label}
      </button>
    ))}
  </nav>
);

export default DebugButtons;
