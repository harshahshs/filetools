document.addEventListener("DOMContentLoaded", () => {
    // ==========================================
    // 1. WORD COUNTER
    // ==========================================
    const textInput = document.getElementById("textInput");
    const wordCountEl = document.getElementById("wordCount");
    const charCountEl = document.getElementById("charCount");
    const sentenceCountEl = document.getElementById("sentenceCount");
    const paragraphCountEl = document.getElementById("paragraphCount");
    const readingTimeEl = document.getElementById("readingTime");
    const copyTextBtn = document.getElementById("copyTextBtn");
    const clearButton = document.getElementById("clearButton");

    if (textInput && wordCountEl && charCountEl && sentenceCountEl) {
        const updateCounts = () => {
            const text = textInput.value;
            const trimmed = text.trim();
            const words = trimmed === "" ? 0 : trimmed.split(/\s+/).length;

            wordCountEl.textContent = words;
            charCountEl.textContent = text.length;

            const matches = text.match(/[.!?]+/g);
            sentenceCountEl.textContent = matches ? matches.length : 0;

            if (paragraphCountEl) {
                const paras =
                    trimmed === "" ? 0 : trimmed.split(/\n\s*\n/).filter(Boolean).length;
                paragraphCountEl.textContent = paras;
            }

            if (readingTimeEl) {
                if (words === 0) {
                    readingTimeEl.textContent = "0 min";
                } else {
                    const mins = Math.max(1, Math.ceil(words / 200));
                    readingTimeEl.textContent = `${mins} min`;
                }
            }
        };

        textInput.addEventListener("input", updateCounts);

        if (copyTextBtn) {
            copyTextBtn.addEventListener("click", () => {
                if (!textInput.value) return;
                navigator.clipboard.writeText(textInput.value);
                copyTextBtn.textContent = "Copied!";
                setTimeout(() => {
                    copyTextBtn.textContent = "Copy Text";
                }, 1500);
            });
        }

        if (clearButton) {
            clearButton.addEventListener("click", () => {
                textInput.value = "";
                updateCounts();
                textInput.focus();
            });
        }

        updateCounts();
    }

    // ==========================================
    // 2. IMAGE COMPRESSOR
    // ==========================================
    const imageInput = document.getElementById("imageInput");
    const qualityRange = document.getElementById("qualityRange");
    const qualityValue = document.getElementById("qualityValue");
    const compressFormat = document.getElementById("compressFormat");
    const presetSelect = document.getElementById("presetSelect");
    const maxWidthInput = document.getElementById("maxWidthInput");
    const imageDimensions = document.getElementById("imageDimensions");
    const originalSizeEl = document.getElementById("originalSize");
    const compressedSizeEl = document.getElementById("compressedSize");
    const savedPercentEl = document.getElementById("savedPercent");
    const previewBox = document.getElementById("previewBox");
    const originalPreview = document.getElementById("originalPreview");
    const compressedPreview = document.getElementById("compressedPreview");
    const compressButton = document.getElementById("compressButton");
    const downloadLink = document.getElementById("downloadLink");
    const compressStatus = document.getElementById("compressStatus");

    if (imageInput && qualityRange && compressButton) {
        let loadedDataUrl = "";
        let naturalW = 0;
        let naturalH = 0;

        const formatBytes = (bytes) => {
            if (bytes < 1024) return bytes + " B";
            if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
            return (bytes / (1024 * 1024)).toFixed(2) + " MB";
        };

        const setCompressStatus = (msg, isError = false) => {
            if (!compressStatus) return;
            compressStatus.style.color = isError ? "#dc2626" : "#2563eb";
            compressStatus.textContent = msg;
        };

        qualityRange.addEventListener("input", () => {
            if (qualityValue) qualityValue.textContent = qualityRange.value;
            if (presetSelect) presetSelect.value = "custom";
        });

        if (presetSelect) {
            presetSelect.addEventListener("change", () => {
                if (presetSelect.value === "high") {
                    qualityRange.value = 90;
                    if (maxWidthInput) maxWidthInput.value = "";
                } else if (presetSelect.value === "balanced") {
                    qualityRange.value = 78;
                    if (maxWidthInput) maxWidthInput.value = 1600;
                } else if (presetSelect.value === "small") {
                    qualityRange.value = 60;
                    if (maxWidthInput) maxWidthInput.value = 1080;
                }
                if (qualityValue) qualityValue.textContent = qualityRange.value;
            });
        }

        imageInput.addEventListener("change", () => {
            const file = imageInput.files[0];
            if (!file) return;

            if (originalSizeEl) originalSizeEl.textContent = formatBytes(file.size);
            if (compressedSizeEl) compressedSizeEl.textContent = "-";
            if (savedPercentEl) savedPercentEl.textContent = "0%";
            if (downloadLink) downloadLink.style.display = "none";

            const reader = new FileReader();
            reader.onload = (e) => {
                loadedDataUrl = e.target.result;
                const img = new Image();
                img.onload = () => {
                    naturalW = img.width;
                    naturalH = img.height;
                    if (imageDimensions) {
                        imageDimensions.textContent = `${naturalW} × ${naturalH} px`;
                    }
                    if (originalPreview) {
                        originalPreview.src = loadedDataUrl;
                    }
                    if (previewBox) {
                        previewBox.style.display = "grid";
                    }
                    if (compressedPreview) {
                        compressedPreview.removeAttribute("src");
                    }
                    setCompressStatus("Image loaded. Adjust settings and click Compress Image.");
                };
                img.src = loadedDataUrl;
            };
            reader.readAsDataURL(file);
        });

        compressButton.addEventListener("click", () => {
            const file = imageInput.files[0];
            if (!file || !loadedDataUrl) {
                alert("Please select an image first.");
                return;
            }

            const img = new Image();
            img.onload = () => {
                let targetW = img.width;
                let targetH = img.height;
                const maxW =
                    maxWidthInput && parseInt(maxWidthInput.value, 10) > 0
                        ? parseInt(maxWidthInput.value, 10)
                        : null;

                if (maxW && targetW > maxW) {
                    targetH = Math.round((targetH * maxW) / targetW);
                    targetW = maxW;
                }

                const canvas = document.createElement("canvas");
                canvas.width = targetW;
                canvas.height = targetH;
                const ctx = canvas.getContext("2d");

                const mimeType = compressFormat ? compressFormat.value : "image/jpeg";
                const ext = compressFormat
                    ? compressFormat.selectedOptions[0].dataset.ext
                    : "jpg";

                if (mimeType === "image/jpeg") {
                    ctx.fillStyle = "#ffffff";
                    ctx.fillRect(0, 0, targetW, targetH);
                }

                ctx.drawImage(img, 0, 0, targetW, targetH);

                const quality = parseInt(qualityRange.value, 10) / 100;
                canvas.toBlob(
                    (blob) => {
                        if (!blob) {
                            setCompressStatus("Could not compress image in this format.", true);
                            return;
                        }

                        const url = URL.createObjectURL(blob);
                        if (compressedSizeEl) {
                            compressedSizeEl.textContent = formatBytes(blob.size);
                        }

                        const diff = file.size - blob.size;
                        const pct = ((diff / file.size) * 100).toFixed(1);
                        if (savedPercentEl) {
                            savedPercentEl.textContent =
                                diff >= 0 ? `${pct}%` : `0% (+${Math.abs(pct)}% larger)`;
                        }

                        if (compressedPreview) {
                            compressedPreview.src = url;
                        }
                        if (previewBox) {
                            previewBox.style.display = "grid";
                        }

                        const baseName = file.name.replace(/\.[^.]+$/, "") || "compressed";
                        if (downloadLink) {
                            downloadLink.href = url;
                            downloadLink.download = `compressed-${baseName}.${ext}`;
                            downloadLink.style.display = "inline-block";
                        }

                        setCompressStatus(
                            `Compressed to ${targetW} × ${targetH} px (${ext.toUpperCase()}).`
                        );
                    },
                    mimeType,
                    quality
                );
            };
            img.src = loadedDataUrl;
        });
    }

    // ==========================================
    // 3. IMAGE CONVERTER
    // ==========================================
    const convertImageInput = document.getElementById("convertImageInput");
    const targetFormat = document.getElementById("targetFormat");
    const convertQualityRange = document.getElementById("convertQualityRange");
    const convertQualityVal = document.getElementById("convertQualityVal");
    const bgFillColor = document.getElementById("bgFillColor");
    const convertSourceSize = document.getElementById("convertSourceSize");
    const convertOutputSize = document.getElementById("convertOutputSize");
    const convertDimensions = document.getElementById("convertDimensions");
    const convertImageBtn = document.getElementById("convertImageBtn");
    const convertPreviewBox = document.getElementById("convertPreviewBox");
    const convertPreviewImg = document.getElementById("convertPreviewImg");
    const downloadConvertedLink = document.getElementById("downloadConvertedLink");
    const convertStatus = document.getElementById("convertStatus");

    if (convertImageInput && convertImageBtn) {
        let sourceDataUrl = "";

        const formatFileSize = (bytes) => {
            if (bytes < 1024) return bytes + " B";
            if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
            return (bytes / (1024 * 1024)).toFixed(2) + " MB";
        };

        const setConvertStatus = (msg, isError = false) => {
            if (!convertStatus) return;
            convertStatus.style.color = isError ? "#dc2626" : "#2563eb";
            convertStatus.textContent = msg;
        };

        if (convertQualityRange && convertQualityVal) {
            convertQualityRange.addEventListener("input", () => {
                convertQualityVal.textContent = convertQualityRange.value;
            });
        }

        convertImageInput.addEventListener("change", () => {
            const file = convertImageInput.files[0];
            if (!file) return;

            if (convertSourceSize) convertSourceSize.textContent = formatFileSize(file.size);
            if (convertOutputSize) convertOutputSize.textContent = "-";
            if (downloadConvertedLink) downloadConvertedLink.style.display = "none";

            const reader = new FileReader();
            reader.onload = (e) => {
                sourceDataUrl = e.target.result;
                const img = new Image();
                img.onload = () => {
                    if (convertDimensions) {
                        convertDimensions.textContent = `${img.width} × ${img.height} px`;
                    }
                    setConvertStatus("Image ready. Pick target format and click Convert Image.");
                };
                img.src = sourceDataUrl;
            };
            reader.readAsDataURL(file);
        });

        convertImageBtn.addEventListener("click", () => {
            const file = convertImageInput.files[0];
            if (!file || !sourceDataUrl) {
                alert("Please select an image first.");
                return;
            }

            const mimeType = targetFormat ? targetFormat.value : "image/png";
            const ext = targetFormat
                ? targetFormat.selectedOptions[0].dataset.ext
                : "png";
            const quality = convertQualityRange
                ? parseInt(convertQualityRange.value, 10) / 100
                : 0.92;
            const fillColor = bgFillColor ? bgFillColor.value : "#ffffff";

            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement("canvas");
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext("2d");

                if (mimeType === "image/jpeg") {
                    ctx.fillStyle = fillColor;
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }

                ctx.drawImage(img, 0, 0);

                canvas.toBlob(
                    (blob) => {
                        if (!blob) {
                            setConvertStatus("Conversion failed for this format.", true);
                            return;
                        }

                        const url = URL.createObjectURL(blob);
                        if (convertOutputSize) {
                            convertOutputSize.textContent = formatFileSize(blob.size);
                        }
                        if (convertPreviewImg) {
                            convertPreviewImg.src = url;
                        }
                        if (convertPreviewBox) {
                            convertPreviewBox.style.display = "block";
                        }

                        const baseName = file.name.replace(/\.[^.]+$/, "") || "converted-image";
                        if (downloadConvertedLink) {
                            downloadConvertedLink.href = url;
                            downloadConvertedLink.download = `${baseName}.${ext}`;
                            downloadConvertedLink.style.display = "inline-block";
                        }

                        setConvertStatus(`Converted to ${ext.toUpperCase()} successfully.`);
                    },
                    mimeType,
                    quality
                );
            };
            img.src = sourceDataUrl;
        });
    }

    // ==========================================
    // 4. ALL-IN-ONE PDF TOOLS SUITE
    // ==========================================
    const pdfTabBtns = document.querySelectorAll(".pdf-tab-btn");
    const pdfPanels = document.querySelectorAll(".pdf-panel");
    const pdfSuiteStatus = document.getElementById("pdfSuiteStatus");

    const setPdfStatus = (msg, isError = false) => {
        if (!pdfSuiteStatus) return;
        pdfSuiteStatus.style.color = isError ? "#dc2626" : "#2563eb";
        pdfSuiteStatus.textContent = msg;
    };

    const triggerDownload = (blob, filename) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    };

    if (pdfTabBtns.length > 0) {
        pdfTabBtns.forEach((btn) => {
            btn.addEventListener("click", () => {
                pdfTabBtns.forEach((b) => b.classList.remove("active"));
                pdfPanels.forEach((p) => p.classList.remove("active"));
                btn.classList.add("active");
                const panel = document.getElementById(btn.dataset.tab);
                if (panel) panel.classList.add("active");
                setPdfStatus("");
            });
        });
    }

    // 4A. PDF to Word / TXT & Inspector
    const pdfFileInput = document.getElementById("pdfFileInput");
    const pdfFileName = document.getElementById("pdfFileName");
    const pdfFileSize = document.getElementById("pdfFileSize");
    const pdfPageCount = document.getElementById("pdfPageCount");
    const pdfExtractedText = document.getElementById("pdfExtractedText");
    const extractPdfBtn = document.getElementById("extractPdfBtn");
    const downloadDocBtn = document.getElementById("downloadDocBtn");
    const downloadTxtBtn = document.getElementById("downloadTxtBtn");

    if (pdfFileInput && extractPdfBtn) {
        pdfFileInput.addEventListener("change", () => {
            const file = pdfFileInput.files[0];
            if (!file) return;
            if (pdfFileName) pdfFileName.textContent = file.name;
            if (pdfFileSize) pdfFileSize.textContent = (file.size / 1024).toFixed(1) + " KB";
        });

        extractPdfBtn.addEventListener("click", async () => {
            const file = pdfFileInput.files[0];
            if (!file) {
                alert("Please select a PDF file first.");
                return;
            }

            setPdfStatus("Extracting text from PDF...");
            const formData = new FormData();
            formData.append("file", file);

            try {
                const res = await fetch("/api/pdf/inspect", { method: "POST", body: formData });
                const data = await res.json();
                if (!res.ok) {
                    setPdfStatus(data.error || "Failed to read PDF.", true);
                    return;
                }

                if (pdfPageCount) pdfPageCount.textContent = data.pages;
                if (pdfExtractedText) {
                    pdfExtractedText.value =
                        data.text || "No selectable text found (may be a scanned PDF).";
                }
                const baseName = file.name.replace(/\.[^.]+$/, "") || "document";
                if (downloadDocBtn) {
                    downloadDocBtn.style.display = "inline-block";
                    downloadDocBtn.dataset.base = baseName;
                }
                if (downloadTxtBtn) {
                    downloadTxtBtn.style.display = "inline-block";
                    downloadTxtBtn.dataset.base = baseName;
                }
                setPdfStatus(`Extracted ${data.pages} page(s). Ready to download as .DOC or .TXT.`);
            } catch (err) {
                setPdfStatus("Server error while processing PDF.", true);
            }
        });

        if (downloadDocBtn) {
            downloadDocBtn.addEventListener("click", () => {
                const content = pdfExtractedText ? pdfExtractedText.value : "";
                const esc = content
                    .replace(/&/g, "&amp;")
                    .replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;")
                    .replace(/\n/g, "<br>");
                const html = `<html><head><meta charset="utf-8"></head><body><p>${esc}</p></body></html>`;
                triggerDownload(
                    new Blob([html], { type: "application/msword" }),
                    (downloadDocBtn.dataset.base || "document") + ".d
