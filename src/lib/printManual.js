// Prints the PDF through a hidden frame; if the browser will not print from
// it, the PDF opens in a new tab, whose own viewer can print.
export const printPdf = (url) => {
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0;visibility:hidden";
  frame.src = url;
  frame.onload = () => {
    try {
      frame.contentWindow.focus();
      frame.contentWindow.print();
    } catch {
      window.open(url, "_blank");
    }
    setTimeout(() => frame.remove(), 60000);
  };
  document.body.appendChild(frame);
};
