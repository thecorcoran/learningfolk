// Builds a one-sheet, eight-page folding book as a PDF (US Letter, landscape).
// Moved from MiniBook templates.js; needs vendor/pdf-lib.min.js.
// @ts-nocheck
async function downloadPDF(book, bookKey, bookType) {
        try {
            const { PDFDocument, rgb, StandardFonts, degrees } = PDFLib;

            const pdfDoc = await PDFDocument.create();
            // Standard US Letter Landscape: 11" x 8.5" (792pt x 612pt)
            const pageWidth = 11 * 72;
            const pageHeight = 8.5 * 72;
            const page = pdfDoc.addPage([pageWidth, pageHeight]);

            const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
            const helveticaBoldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
            const timesRomanBoldFont = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

            // Imposition layout:
            // Top Row (180° rotation): Page 4, Page 5, Page 6, Page 7
            // Bottom Row (0° rotation): Page 3, Page 2, Page 1 (Front Cover), Back Cover (Page 8)
            const pageLayout = ['Page 4', 'Page 5', 'Page 6', 'Page 7', 'Page 3', 'Page 2', 'Back Cover', 'Page 1'];

            const cellWidth = pageWidth / 4;   // 198 pt
            const cellHeight = pageHeight / 2; // 306 pt
            const margin = 22; // 0.3in margin away from folds/edges
            const maxStoryTextWidth = cellWidth - (margin * 2); // 154 pt

            // Draw fold and cut guidelines
            const guideColor = rgb(0.82, 0.82, 0.82);
            const cutColor = rgb(0.25, 0.25, 0.25);

            // Vertical fold lines
            for (let c = 1; c < 4; c++) {
                page.drawLine({
                    start: { x: c * cellWidth, y: 0 },
                    end: { x: c * cellWidth, y: pageHeight },
                    thickness: 0.5,
                    color: guideColor,
                    dashArray: [2, 3]
                });
            }

            // Outer horizontal fold lines (not cut)
            page.drawLine({
                start: { x: 0, y: cellHeight },
                end: { x: cellWidth, y: cellHeight },
                thickness: 0.5,
                color: guideColor,
                dashArray: [2, 3]
            });
            page.drawLine({
                start: { x: 3 * cellWidth, y: cellHeight },
                end: { x: 4 * cellWidth, y: cellHeight },
                thickness: 0.5,
                color: guideColor,
                dashArray: [2, 3]
            });

            // Center horizontal CUT slit (between columns 1 and 3 along the center fold)
            page.drawLine({
                start: { x: cellWidth, y: cellHeight },
                end: { x: 3 * cellWidth, y: cellHeight },
                thickness: 1.2,
                color: cutColor,
                dashArray: [4, 4]
            });

            // Helper function to draw multiline centered text horizontally and vertically in a cell
            function drawCenteredInCell(text, font, size, cellX, cellY, cellW, cellH, rotateDeg = 0) {
                const words = text.split(' ');
                const maxLineW = cellW - (margin * 2);
                let lines = [];
                let currentLine = '';

                for (const word of words) {
                    const testLine = currentLine ? `${currentLine} ${word}` : word;
                    const testWidth = font.widthOfTextAtSize(testLine, size);
                    if (testWidth <= maxLineW) {
                        currentLine = testLine;
                    } else {
                        if (currentLine) lines.push(currentLine);
                        currentLine = word;
                    }
                }
                if (currentLine) lines.push(currentLine);

                const lineHeight = size * 1.35;
                const totalTextHeight = lines.length * lineHeight;

                if (rotateDeg === 0) {
                    const startY = cellY + (cellH / 2) + (totalTextHeight / 2) - (size * 0.85);

                    lines.forEach((line, idx) => {
                        const lineWidth = font.widthOfTextAtSize(line, size);
                        const lineX = cellX + (cellW - lineWidth) / 2;
                        const lineY = startY - (idx * lineHeight);

                        page.drawText(line, {
                            x: lineX,
                            y: lineY,
                            font: font,
                            size: size,
                            color: rgb(0, 0, 0),
                            rotate: degrees(0)
                        });
                    });
                } else if (rotateDeg === 180) {
                    const startY = cellY + (cellH / 2) - (totalTextHeight / 2) + (size * 0.85);

                    lines.forEach((line, idx) => {
                        const lineWidth = font.widthOfTextAtSize(line, size);
                        const lineX = cellX + cellW - (cellW - lineWidth) / 2;
                        const lineY = startY + (idx * lineHeight);

                        page.drawText(line, {
                            x: lineX,
                            y: lineY,
                            font: font,
                            size: size,
                            color: rgb(0, 0, 0),
                            rotate: degrees(180)
                        });
                    });
                }
            }

            // Draw each page cell
            for (let i = 0; i < pageLayout.length; i++) {
                const pageName = pageLayout[i];
                const col = i % 4;
                const row = Math.floor(i / 4); // 0 = top row, 1 = bottom row

                const x = col * cellWidth;
                const y = (1 - row) * cellHeight; // row 0: y=306, row 1: y=0

                let text = '';
                let isCover = false;
                let isBackCover = false;
                let pageNumberLabel = '';

                if (pageName === 'Page 1') {
                    text = book.Cover || 'Title Page';
                    isCover = true;
                } else if (pageName === 'Back Cover') {
                    text = book.TheEnd || 'The End';
                    isBackCover = true;
                } else if (pageName === 'Page 2') {
                    text = book.Story1 || '';
                    pageNumberLabel = '2';
                } else if (pageName === 'Page 3') {
                    text = book.Story2 || '';
                    pageNumberLabel = '3';
                } else if (pageName === 'Page 4') {
                    text = book.Story3 || '';
                    pageNumberLabel = '4';
                } else if (pageName === 'Page 5') {
                    text = book.Story4 || '';
                    pageNumberLabel = '5';
                } else if (pageName === 'Page 6') {
                    text = book.Story5 || '';
                    pageNumberLabel = '6';
                } else if (pageName === 'Page 7') {
                    text = book.Story6 || '';
                    pageNumberLabel = '7';
                }

                if (isCover) {
                    drawCenteredInCell(text, timesRomanBoldFont, 18, x, y, cellWidth, cellHeight, 0);
                } else if (isBackCover) {
                    drawCenteredInCell(text, timesRomanBoldFont, 20, x, y, cellWidth, cellHeight, 0);
                } else {
                    const font = helveticaFont;
                    const size = 13;
                    const lineHeight = 18;

                    if (row === 0) {
                        // Top Row (Pages 4, 5, 6, 7): Rotated 180° towards bottom of folded page
                        page.drawText(text, {
                            x: x + cellWidth - margin,
                            y: y + cellHeight - margin - 45,
                            font: font,
                            size: size,
                            lineHeight: lineHeight,
                            maxWidth: maxStoryTextWidth,
                            color: rgb(0, 0, 0),
                            rotate: degrees(180)
                        });

                        if (pageNumberLabel) {
                            page.drawText(pageNumberLabel, {
                                x: x + margin + 10,
                                y: y + cellHeight - margin - 15,
                                font: helveticaBoldFont,
                                size: 9,
                                color: rgb(0.4, 0.4, 0.4),
                                rotate: degrees(180)
                            });
                        }
                    } else {
                        // Bottom Row (Pages 2, 3): Rotated 0° towards bottom of folded page
                        page.drawText(text, {
                            x: x + margin,
                            y: y + margin + 45,
                            font: font,
                            size: size,
                            lineHeight: lineHeight,
                            maxWidth: maxStoryTextWidth,
                            color: rgb(0, 0, 0),
                            rotate: degrees(0)
                        });

                        if (pageNumberLabel) {
                            page.drawText(pageNumberLabel, {
                                x: x + cellWidth - margin - 10,
                                y: y + margin,
                                font: helveticaBoldFont,
                                size: 9,
                                color: rgb(0.4, 0.4, 0.4),
                                rotate: degrees(0)
                            });
                        }
                    }
                }
            }

            const pdfBytes = await pdfDoc.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = `${bookKey}.pdf`;
            link.click();
        } catch (error) {
            console.error("Error generating or downloading PDF:", error);
            window.dispatchEvent(new CustomEvent("lf-print-failed"));
        }
    }
