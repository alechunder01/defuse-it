import { useEffect } from "react";

// Modal explaining how to connect the bomb modules.
const ConnectInfo = ({ onClose }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="How to connect the modules"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Connecting the modules</h2>
        <ol>
          <li>
            <strong>Battery module first.</strong> The core has no battery, so
            the bomb will not power on until the battery module is connected.
          </li>
          <li>
            Connect the other modules one by one to the core or to modules that
            are already connected. The bomb must stay one connected piece.
          </li>
          <li>
            Always hold a module with the <strong>front side facing you</strong>{" "}
            (the side you look at when playing). Never connect it upside down or
            turned around.
          </li>
          <li>
            The modules <strong>slide into each other</strong>: the pins on
            one side fit into the sockets of the next. Push until it sits flush.
          </li>
        </ol>
        <h3>A module does not show up?</h3>
        <ul>
          <li>Unplug it and plug it in again.</li>
          <li>Clean the contacts (pins and sockets) with a dry cloth.</li>
          <li>Check that the module is the right way up and fully pushed in.</li>
          <li>Check that the battery module is connected.</li>
        </ul>
        <button className="btn btn-primary" onClick={onClose}>
          Got it
        </button>
      </div>
    </div>
  );
};

export default ConnectInfo;
