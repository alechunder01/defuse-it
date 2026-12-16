import { useEffect, useRef, useState } from "react";
import * as pdfjs from "pdfjs-dist";
import Panel from "./Panel";
import { printPdf } from "../lib/printManual";
import { rich, useT } from "../lib/i18n";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const RENDER_WIDTH = 1100; // pixels each page is drawn at, whatever its size on screen

// One sheet of paper. It is drawn when it comes close to the screen.
const Sheet = ({ pdf, number, ratio }) => {
  const holder = useRef();
  const canvas = useRef();

  useEffect(() => {
    let drawn = false;
    const watcher = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting || drawn) return;
        drawn = true;
        const page = await pdf.getPage(number);
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: RENDER_WIDTH / base.width });
        canvas.current.width = viewport.width;
        canvas.current.height = viewport.height;
        try {
          await page.render({ canvas: canvas.current, viewport }).promise;
        } catch {
          // Cancelled because the folder closed while the page was drawing.
        }
      },
      { rootMargin: "600px" },
    );
    watcher.observe(holder.current);
    return () => watcher.disconnect();
  }, [pdf, number]);

  return (
    <div
      ref={holder}
      className="sheet"
      data-page={number}
      style={{ aspectRatio: ratio }}
    >
      <canvas ref={canvas} />
    </div>
  );
};

// A PDF shown in a glass card like the other screens: the player scrolls
// through the pages. `url` is the PDF; if it cannot be read, an empty sheet says so.
const Manual = ({ url }) => {
  const t = useT();
  const [doc, setDoc] = useState({ status: "loading" });
  const [current, setCurrent] = useState(1);
  const scroller = useRef();
  const panel = useRef();
  const [full, setFull] = useState(false);

  // Follow the browser's fullscreen state (Esc also leaves it).
  useEffect(() => {
    const onChange = () =>
      setFull((document.fullscreenElement ?? document.webkitFullscreenElement) === panel.current);
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  const toggleFullscreen = () => {
    const el = panel.current;
    if (full) (document.exitFullscreen ?? document.webkitExitFullscreen).call(document);
    else (el.requestFullscreen ?? el.webkitRequestFullscreen).call(el);
  };

  const print = () => printPdf(url);

  useEffect(() => {
    let cancelled = false;
    const task = pdfjs.getDocument({ url });
    task.promise
      .then(async (pdf) => {
        // Every page's shape, so the scroll length is right before drawing.
        const ratios = await Promise.all(
          Array.from({ length: pdf.numPages }, async (_, i) => {
            const view = (await pdf.getPage(i + 1)).getViewport({ scale: 1 });
            return view.width / view.height;
          }),
        );
        if (!cancelled) setDoc({ status: "ready", pdf, ratios });
      })
      .catch((error) => {
        console.warn("Could not open the manual:", error);
        if (!cancelled) setDoc({ status: "missing" });
      });
    return () => {
      cancelled = true;
      task.destroy();
    };
  }, [url]);

  // The page nearest the middle of the folder is the current one.
  const onScroll = () => {
    const box = scroller.current.getBoundingClientRect();
    const middle = box.top + box.height / 2;
    let best = 1;
    let bestGap = Infinity;
    for (const sheet of scroller.current.querySelectorAll(".sheet")) {
      const r = sheet.getBoundingClientRect();
      const gap = Math.abs(r.top + r.height / 2 - middle);
      if (gap < bestGap) {
        bestGap = gap;
        best = Number(sheet.dataset.page);
      }
    }
    setCurrent(best);
  };

  return (
    <Panel
      label={t("manual.label")}
      tag={doc.status === "ready" ? t("manual.page", { n: current, total: doc.pdf.numPages }) : undefined}
      className="manual"
      panelRef={panel}
      actions={
        <>
          <button className="manual-btn" onClick={print}>
            {t("manual.print")}
          </button>
          <button className="manual-btn" onClick={toggleFullscreen}>
            {full ? t("manual.exitFull") : t("manual.full")}
          </button>
        </>
      }
    >
      <div className="manual-scroll" ref={scroller} onScroll={onScroll}>
        {doc.status === "ready" &&
          doc.ratios.map((ratio, i) => (
            <Sheet key={i} pdf={doc.pdf} number={i + 1} ratio={ratio} />
          ))}
        {doc.status === "missing" && (
          <div className="sheet sheet-empty">
            {t("manual.missing")}
            <br />
            {rich(t("manual.put"))}
          </div>
        )}
        {doc.status === "loading" && (
          <div className="sheet sheet-empty">{t("manual.opening")}</div>
        )}
      </div>
    </Panel>
  );
};

export default Manual;
