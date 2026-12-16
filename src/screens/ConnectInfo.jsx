import { useEffect } from "react";
import { rich, useT } from "../lib/i18n";

// Modal explaining how to connect the bomb modules.
const ConnectInfo = ({ onClose }) => {
  const t = useT();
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
        aria-label={t("info.aria")}
        onClick={(e) => e.stopPropagation()}
      >
        <h2>{t("info.title")}</h2>
        <ul className="info-points">
          {["info.s1", "info.s2"].map((key) => (
            <li key={key}>{rich(t(key))}</li>
          ))}
        </ul>
        <button className="btn btn-primary" onClick={onClose}>
          {t("info.ok")}
        </button>
      </div>
    </div>
  );
};

export default ConnectInfo;
