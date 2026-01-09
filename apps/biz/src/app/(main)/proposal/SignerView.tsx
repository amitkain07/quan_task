"use client";

import { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { PDFDocument, rgb } from "pdf-lib";

pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.mjs";

type Field = {
  id: string;
  type: "signature" | "name" | "email" | "date";
  label: string;
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

type FieldValue = {
  value: string;
};

export default function SignerView({
  preparedPdfUrl,
  originalPdfUrl,
  fields,
}: {
  preparedPdfUrl: string;
  originalPdfUrl: string;
  fields: Field[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const [pages, setPages] = useState<any[]>([]);
  const [values, setValues] = useState<Record<string, FieldValue>>({});
  const [activeField, setActiveField] = useState<Field | null>(null);
  const [inputValue, setInputValue] = useState("");

  const scale = 1.1;

  /* ---------------- LOAD PDF ---------------- */
  useEffect(() => {
    (async () => {
      const pdf = await pdfjsLib.getDocument(preparedPdfUrl).promise;
      const loadedPages = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        loadedPages.push(await pdf.getPage(i));
      }

      setPages(loadedPages);
    })();
  }, [preparedPdfUrl]);

  /* ---------------- RENDER PDF ---------------- */
  useEffect(() => {
    pages.forEach((page, idx) => {
      const canvas = canvasRefs.current[idx];
      if (!canvas) return;

      const viewport = page.getViewport({ scale });
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      const ctx = canvas.getContext("2d")!;
      page.render({ canvasContext: ctx, viewport });
    });
  }, [pages]);

  /* ---------------- FINAL SUBMIT ---------------- */
  const generateFinalPdf = async () => {
    const bytes = await fetch(originalPdfUrl).then(r => r.arrayBuffer());
    const pdfDoc = await PDFDocument.load(bytes);

    const fontBytes = await fetch("/fonts/GreatVibes-Regular.ttf").then(r =>
      r.arrayBuffer()
    );
    const cursiveFont = await pdfDoc.embedFont(fontBytes);

    const helvetica = await pdfDoc.embedFont("Helvetica");

    fields.forEach(field => {
      const page = pdfDoc.getPage(field.pageIndex);
      const value = values[field.id]?.value;
      if (!value) return;

      const y = page.getHeight() - field.y - field.height;

      if (field.type === "signature") {
        page.drawText(value, {
          x: field.x,
          y: y + field.height / 3,
          size: 28,
          font: cursiveFont,
          color: rgb(0, 0, 0),
        });
      } else {
        page.drawText(value, {
          x: field.x + 4,
          y: y + field.height / 2,
          size: 12,
          font: helvetica,
        });
      }
    });

    const finalBytes = await pdfDoc.save();
    const blob = new Blob([new Uint8Array(finalBytes.buffer as ArrayBuffer)], { type: "application/pdf" });
    window.open(URL.createObjectURL(blob));
  };

  /* ---------------- UI ---------------- */
  return (
    <div className="flex justify-center bg-gray-100 min-h-screen p-6">
      <div ref={containerRef} className="bg-white p-6 rounded-xl shadow-lg">
        {pages.map((_, pageIndex) => (
          <div key={pageIndex} className="relative mb-10">
            <canvas ref={el => {(canvasRefs.current[pageIndex] = el)}} />

            {fields
              .filter(f => f.pageIndex === pageIndex)
              .map(field => (
                <div
                  key={field.id}
                  onClick={() => {
                    setActiveField(field);
                    setInputValue(values[field.id]?.value || "");
                  }}
                  className="absolute border-2 border-blue-500 bg-blue-100/40 cursor-pointer flex items-center justify-center"
                  style={{
                    top: field.y,
                    left: field.x,
                    width: field.width,
                    height: field.height,
                  }}
                >
                  {values[field.id]?.value ? (
                    <span
                        className={
                            field.type === "signature"
                            ? "proposal-signature-input"
                            : "text-sm"
                        }
                        >
                        {values[field.id].value}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-500">
                      {field.label}
                    </span>
                  )}
                </div>
              ))}
          </div>
        ))}

        <button
          onClick={generateFinalPdf}
          className="mt-6 px-6 py-2 bg-green-600 text-white rounded"
        >
          Finish Signing
        </button>
      </div>

      {/* MODAL */}
      {activeField && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 w-[320px]">
            <h3 className="font-semibold mb-2">
              {activeField.label}
            </h3>

            <input
              autoFocus
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              className={`w-full border px-3 py-2 rounded ${
                activeField.type === "signature"
                  ? "font-[cursive] text-xl"
                  : ""
              }`}
            />

            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setActiveField(null)}
                className="px-4 py-2"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setValues(prev => ({
                    ...prev,
                    [activeField.id]: { value: inputValue },
                  }));
                  setActiveField(null);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
