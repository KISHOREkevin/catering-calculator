"use client";

import type { CateringReport } from "./calculator";
import { formatCurrency, formatDate } from "./format";
import {
  formatQuantityLocalized,
  formatRateLocalized,
  MESSAGES,
  translateCategory,
  translateItemName,
  type Locale,
} from "./i18n";

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildPdfFilename(locale: Locale, title?: string): string {
  const base = (title ? `${title}-shopping-list` : "shopping-list")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const suffix = locale === "ta" ? "-ta" : "";
  return `${base || "shopping-list"}${suffix}.pdf`;
}

/**
 * Generates a clean, privacy-safe plain-text shopping list (no food/dish names,
 * no guest counts, no recipe ratios) ideal for WhatsApp, SMS, or Messages.
 */
export function buildShoppingListText(
  report: CateringReport,
  locale: Locale,
  title?: string,
  eventDate?: string | null,
): string {
  const rt = MESSAGES[locale];
  const lines: string[] = [];

  lines.push(`*${title || rt.report.printDefaultTitle}*`);
  const metaParts: string[] = [];
  if (eventDate) metaParts.push(formatDate(eventDate));
  metaParts.push(`${report.uniqueIngredientCount} ${rt.report.ingredientsWord}`);
  lines.push(metaParts.join(" · "));
  lines.push("");

  for (const group of report.categories) {
    lines.push(
      `*${translateCategory(group.category, locale)}* (${formatCurrency(group.subtotalCost)})`,
    );
    for (const item of group.items) {
      const qty = formatQuantityLocalized(
        item.finalBaseQty,
        item.unitType,
        locale,
      );
      const name = translateItemName(item.name, locale, item.nameTa);
      lines.push(
        `• ${name} — ${qty.primary} (${formatCurrency(item.estimatedCost)})`,
      );
    }
    lines.push("");
  }

  lines.push(
    `*${rt.report.grandTotalFull}: ${formatCurrency(report.grandTotal)}*`,
  );
  return lines.join("\n");
}

function buildPrintableHtml(
  report: CateringReport,
  locale: Locale,
  title?: string,
  eventDate?: string | null,
  notes?: string,
): string {
  const rt = MESSAGES[locale];
  const printedDate = new Intl.DateTimeFormat(
    locale === "ta" ? "ta-IN" : "en-IN",
    { day: "numeric", month: "short", year: "numeric" },
  ).format(new Date());

  const subtitleParts: string[] = [];
  if (eventDate) subtitleParts.push(escapeHtml(formatDate(eventDate)));
  subtitleParts.push(
    `${report.uniqueIngredientCount} ${escapeHtml(rt.report.ingredientsWord)}`,
  );

  const rowsHtml = report.categories
    .map((group) => {
      const catHeader = `
        <tr style="background:#f4f4f5;">
          <td colspan="3" style="padding:7px 12px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#3f3f46;border-bottom:1px solid #e4e4e7;">
            ${escapeHtml(translateCategory(group.category, locale))}
          </td>
          <td style="padding:7px 12px;text-align:right;font-size:10.5px;font-weight:700;color:#3f3f46;border-bottom:1px solid #e4e4e7;white-space:nowrap;">
            ${escapeHtml(formatCurrency(group.subtotalCost))}
          </td>
        </tr>
      `;

      const itemRows = group.items
        .map((item) => {
          const qty = formatQuantityLocalized(
            item.finalBaseQty,
            item.unitType,
            locale,
          );
          const rate = formatRateLocalized(
            item.purchasePrice,
            item.purchaseQuantity,
            item.unitType,
            formatCurrency,
            locale,
          );
          return `
            <tr style="background:#ffffff;">
              <td style="padding:9px 12px;font-size:12px;font-weight:500;color:#18181b;border-bottom:1px solid #efede7;">
                ${escapeHtml(translateItemName(item.name, locale, item.nameTa))}
              </td>
              <td style="padding:9px 12px;text-align:right;border-bottom:1px solid #efede7;white-space:nowrap;">
                <div style="font-size:12px;font-weight:600;color:#18181b;">${escapeHtml(qty.primary)}</div>
                ${
                  qty.secondary
                    ? `<div style="font-size:10px;color:#71717a;margin-top:1px;">${escapeHtml(qty.secondary)}</div>`
                    : ""
                }
              </td>
              <td style="padding:9px 12px;text-align:right;font-size:11px;color:#71717a;border-bottom:1px solid #efede7;white-space:nowrap;">
                ${escapeHtml(rate)}
              </td>
              <td style="padding:9px 12px;text-align:right;font-size:12px;font-weight:600;color:#18181b;border-bottom:1px solid #efede7;white-space:nowrap;">
                ${escapeHtml(formatCurrency(item.estimatedCost))}
              </td>
            </tr>
          `;
        })
        .join("");

      return catHeader + itemRows;
    })
    .join("");

  const fontLink =
    locale === "ta"
      ? `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Tamil:wght@400;500;600;700&display=swap" />`
      : "";

  const fontFamily =
    locale === "ta"
      ? `'Noto Sans Tamil', system-ui, -apple-system, sans-serif`
      : `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`;

  // Pure inline hex styles — zero Tailwind v4 oklch()/lab() colors so html2canvas always succeeds cleanly.
  return `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="utf-8" />
  ${fontLink}
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 794px;
      padding: 28px 32px;
      background: #ffffff;
      color: #18181b;
      font-family: ${fontFamily};
      -webkit-font-smoothing: antialiased;
    }
    table { width: 100%; border-collapse: collapse; }
  </style>
</head>
<body>
  <div style="border-bottom:2px solid #0f766e;padding-bottom:12px;margin-bottom:16px;display:flex;align-items:flex-end;justify-content:space-between;">
    <div>
      <div style="font-size:20px;font-weight:700;letter-spacing:-0.02em;color:#18181b;">
        Cater<span style="color:#0f766e;">Calc</span>
      </div>
      <div style="font-size:11px;color:#71717a;margin-top:2px;">
        ${escapeHtml(rt.report.brandSubtitle)}
      </div>
    </div>
    <div style="font-size:11px;color:#71717a;">
      ${escapeHtml(rt.report.printedOn)} ${escapeHtml(printedDate)}
    </div>
  </div>

  <div style="margin-bottom:14px;">
    <div style="font-size:17px;font-weight:700;color:#18181b;">
      ${escapeHtml(title || rt.report.printDefaultTitle)}
    </div>
    <div style="font-size:11px;color:#71717a;margin-top:3px;">
      ${subtitleParts.join(" · ")}
    </div>
    ${
      notes
        ? `<div style="font-size:11px;color:#52525b;font-style:italic;margin-top:4px;">${escapeHtml(notes)}</div>`
        : ""
    }
  </div>

  <div style="display:flex;gap:12px;margin-bottom:16px;">
    <div style="flex:1;border:1px solid #d4d4d8;border-radius:10px;padding:12px 14px;background:#ffffff;">
      <div style="font-size:10.5px;color:#71717a;">${escapeHtml(rt.report.totalItemsLabel)}</div>
      <div style="font-size:20px;font-weight:700;color:#18181b;margin-top:3px;">${report.uniqueIngredientCount}</div>
      <div style="font-size:10px;color:#71717a;margin-top:2px;">${escapeHtml(rt.report.ingredientsWord)}</div>
    </div>
    <div style="flex:1;border:1px solid #0d9488;border-radius:10px;padding:12px 14px;background:#f0fdfa;">
      <div style="font-size:10.5px;color:#115e59;">${escapeHtml(rt.report.totalBudget)}</div>
      <div style="font-size:20px;font-weight:700;color:#134e4a;margin-top:3px;">${escapeHtml(formatCurrency(report.grandTotal))}</div>
      <div style="font-size:10px;color:#115e59;margin-top:2px;">${escapeHtml(rt.report.estimatedSpend)}</div>
    </div>
  </div>

  <div style="border:1px solid #d4d4d8;border-radius:10px;overflow:hidden;">
    <div style="padding:10px 12px;border-bottom:1px solid #e4e4e7;display:flex;justify-content:space-between;align-items:center;background:#ffffff;">
      <div>
        <div style="font-size:13px;font-weight:600;color:#18181b;">${escapeHtml(rt.report.shoppingListTitle)}</div>
        <div style="font-size:10px;color:#71717a;margin-top:2px;">${escapeHtml(rt.report.printHint)}</div>
      </div>
      <div style="background:#f0fdfa;border:1px solid #ccfbf1;color:#115e59;border-radius:999px;padding:3px 10px;font-size:10.5px;font-weight:600;white-space:nowrap;">
        ${report.items.length} ${escapeHtml(rt.common.items)}
      </div>
    </div>

    <table>
      <thead>
        <tr style="background:#fafafa;border-bottom:1px solid #e4e4e7;">
          <th style="padding:8px 12px;text-align:left;font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:0.04em;color:#52525b;">${escapeHtml(rt.report.colIngredient)}</th>
          <th style="padding:8px 12px;text-align:right;font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:0.04em;color:#52525b;">${escapeHtml(rt.report.colTotalNeeded)}</th>
          <th style="padding:8px 12px;text-align:right;font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:0.04em;color:#52525b;">${escapeHtml(rt.report.colMarketRate)}</th>
          <th style="padding:8px 12px;text-align:right;font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:0.04em;color:#52525b;">${escapeHtml(rt.report.colEstCost)}</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div style="background:#f0fdfa;border-top:2px solid #0f766e;padding:12px 14px;display:flex;justify-content:flex-end;align-items:center;gap:20px;">
      <span style="font-size:12.5px;font-weight:700;color:#042f2e;">${escapeHtml(rt.report.grandTotalFull)}</span>
      <span style="font-size:16px;font-weight:700;color:#134e4a;white-space:nowrap;">${escapeHtml(formatCurrency(report.grandTotal))}</span>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Generates a real, multi-page A4 PDF File with native browser Tamil shaping
 * inside an isolated iframe (completely avoids Tailwind v4 oklch() errors).
 */
export async function generateShoppingListPdf(params: {
  report: CateringReport;
  locale: Locale;
  title?: string;
  eventDate?: string | null;
  notes?: string;
}): Promise<{ blob: Blob; file: File; filename: string }> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.left = "-10000px";
  iframe.style.top = "0";
  iframe.style.width = "794px";
  iframe.style.height = "1200px";
  iframe.style.border = "0";
  iframe.style.visibility = "hidden";
  document.body.appendChild(iframe);

  try {
    const iframeDoc = iframe.contentDocument;
    if (!iframeDoc) {
      throw new Error("Could not initialize PDF renderer.");
    }

    iframeDoc.open();
    iframeDoc.write(
      buildPrintableHtml(
        params.report,
        params.locale,
        params.title,
        params.eventDate,
        params.notes,
      ),
    );
    iframeDoc.close();

    // Give fonts/stylesheet a moment to load cleanly (especially Noto Sans Tamil)
    await new Promise<void>((resolve) => {
      if (iframe.contentWindow?.document.readyState === "complete") {
        resolve();
      } else {
        iframe.onload = () => resolve();
        setTimeout(resolve, 600);
      }
    });

    if (iframeDoc.fonts?.ready) {
      await Promise.race([
        iframeDoc.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 2500)),
      ]);
    }

    const bodyEl = iframeDoc.body;
    const captureHeight = bodyEl.scrollHeight;
    iframe.style.height = `${captureHeight + 40}px`;

    const canvas = await html2canvas(bodyEl, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      logging: false,
      windowWidth: 794,
      windowHeight: captureHeight,
    });

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    const pageWidthMm = pdf.internal.pageSize.getWidth(); // 210
    const pageHeightMm = pdf.internal.pageSize.getHeight(); // 297
    const marginMm = 6;
    const usableWidthMm = pageWidthMm - marginMm * 2;
    const usableHeightMm = pageHeightMm - marginMm * 2;

    const pxPerMm = canvas.width / usableWidthMm;
    const pageSliceHeightPx = Math.floor(usableHeightMm * pxPerMm);

    let offsetY = 0;
    let pageIndex = 0;

    while (offsetY < canvas.height) {
      const sliceHeightPx = Math.min(pageSliceHeightPx, canvas.height - offsetY);
      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = canvas.width;
      pageCanvas.height = sliceHeightPx;

      const ctx = pageCanvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        ctx.drawImage(
          canvas,
          0,
          offsetY,
          canvas.width,
          sliceHeightPx,
          0,
          0,
          canvas.width,
          sliceHeightPx,
        );
      }

      const imgData = pageCanvas.toDataURL("image/jpeg", 0.94);
      const sliceHeightMm = sliceHeightPx / pxPerMm;

      if (pageIndex > 0) pdf.addPage();
      pdf.addImage(
        imgData,
        "JPEG",
        marginMm,
        marginMm,
        usableWidthMm,
        sliceHeightMm,
      );

      offsetY += sliceHeightPx;
      pageIndex += 1;
    }

    const blob = pdf.output("blob");
    const filename = buildPdfFilename(params.locale, params.title);
    const file = new File([blob], filename, { type: "application/pdf" });
    return { blob, file, filename };
  } finally {
    document.body.removeChild(iframe);
  }
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
