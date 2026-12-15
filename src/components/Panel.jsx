// The frosted glass card used by every screen (same look as the bomb setup
// sidebar): a small label row on top, then the content.
//   label    the caption at the left of the header
//   tag      an optional caption at the right
//   actions  optional buttons shown at the right of the header
//   panelRef optional ref to the card element
const Panel = ({ label, tag, actions, panelRef, className = "", children }) => (
  <section ref={panelRef} className={`panel ${className}`}>
    <header className="bs-head">
      <span className="bs-label">{label}</span>
      {(tag || actions) && (
        <span className="bs-head-end">
          {tag && <span className="bs-label">{tag}</span>}
          {actions}
        </span>
      )}
    </header>
    {children}
  </section>
);

export default Panel;
