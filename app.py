import io
from flask import Flask, render_template, request, send_file, jsonify, Response
from pypdf import PdfReader, PdfWriter
from PIL import Image

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")

@app.route("/google64e4465a113395a0.html")
def google_verification():
    return "google-site-verification: google64e4465a113395a0.html", 200, {"Content-Type": "text/html; charset=utf-8"}
# --- GOOGLE SEO ROBOTS.TXT ---

@app.route("/ads.txt")
def ads_txt():
    return "google.com, pub-9174282927257853, DIRECT, f08c47fec0942fa0\n", 200, {"Content-Type": "text/plain; charset=utf-8"}
    

@app.route("/robots.txt")
def robots():
    content = """User-agent: *
Allow: /

Sitemap: https://filetools-8azs.onrender.com/sitemap.xml
"""
    return Response(content, mimetype="text/plain")
    # --- GOOGLE SEO SITEMAP.XML ---

@app.route("/sitemap.xml")
def sitemap():
    content = """<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">

    <url>
        <loc>https://filetools-8azs.onrender.com/</loc>
        <priority>1.0</priority>
    </url>

    <url>
        <loc>https://filetools-8azs.onrender.com/pdf-tools</loc>
        <priority>0.8</priority>
    </url>

    <url>
        <loc>https://filetools-8azs.onrender.com/image-compressor</loc>
        <priority>0.8</priority>
    </url>

    <url>
        <loc>https://filetools-8azs.onrender.com/image-converter</loc>
        <priority>0.8</priority>
    </url>

    <url>
        <loc>https://filetools-8azs.onrender.com/word-counter</loc>
        <priority>0.8</priority>
    </url>

    <url>
        <loc>https://filetools-8azs.onrender.com/password-generator</loc>
        <priority>0.8</priority>
    </url>

    <url>
        <loc>https://filetools-8azs.onrender.com/zip-extractor</loc>
        <priority>0.8</priority>
    </url>

    <url>
        <loc>https://filetools-8azs.onrender.com/about</loc>
        <priority>0.6</priority>
    </url>

    <url>
        <loc>https://filetools-8azs.onrender.com/contact</loc>
        <priority>0.6</priority>
    </url>

    <url>
        <loc>https://filetools-8azs.onrender.com/privacy</loc>
        <priority>0.5</priority>
    </url>

    <url>
        <loc>https://filetools-8azs.onrender.com/terms</loc>
        <priority>0.5</priority>
    </url>

    <url>
        <loc>https://filetools-8azs.onrender.com/disclaimer</loc>
        <priority>0.5</priority>
    </url>

</urlset>
"""
    return Response(content, mimetype="application/xml")
@app.route("/pdf-tools")
def pdf_tools():
    return render_template("pdf-tools.html")


@app.route("/image-compressor")
def image_compressor():
    return render_template("image-compressor.html")


@app.route("/image-converter")
def image_converter():
    return render_template("image-converter.html")


@app.route("/word-counter")
def word_counter():
    return render_template("word-counter.html")


@app.route("/password-generator")
def password_generator():
    return render_template("password-generator.html")


@app.route("/zip-extractor")
def zip_extractor():
    return render_template("zip-extractor.html")

@app.route("/about")
def about():
    return render_template("about.html")


@app.route("/contact", methods=["GET", "POST"])
def contact():
    submitted = False
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip()
        topic = request.form.get("topic", "").strip()
        message = request.form.get("message", "").strip()
        if name and email and message:
            submitted = True
    return render_template("contact.html", submitted=submitted)


@app.route("/privacy")
def privacy():
    return render_template("privacy.html")


@app.route("/terms")
def terms():
    return render_template("terms.html")


@app.route("/disclaimer")
def disclaimer():
    return render_template("disclaimer.html")

def _to_rgb_with_bg(img: Image.Image, bg_color=(255, 255, 255)) -> Image.Image:
    if img.mode in ("RGBA", "LA", "P"):
        if img.mode == "P":
            img = img.convert("RGBA")
        canvas = Image.new("RGB", img.size, bg_color)
        canvas.paste(img, mask=img.split()[-1] if "A" in img.mode else None)
        return canvas
    return img.convert("RGB")


# --- IMAGE COMPRESSOR & CONVERTER BACKEND ENDPOINTS ---

@app.route("/api/image/compress", methods=["POST"])
def api_image_compress():
    file = request.files.get("image")
    if not file:
        return jsonify({"error": "No image uploaded"}), 400

    quality = max(10, min(100, int(request.form.get("quality", 80))))
    fmt = request.form.get("format", "JPEG").upper()
    max_width = request.form.get("max_width", "").strip()

    try:
        img = Image.open(file)
    except Exception:
        return jsonify({"error": "Invalid or unsupported image file"}), 400

    if max_width.isdigit() and int(max_width) > 0:
        mw = int(max_width)
        if img.width > mw:
            new_h = int((img.height * mw) / img.width)
            img = img.resize((mw, new_h), Image.Resampling.LANCZOS)

    out = io.BytesIO()
    if fmt in ("JPG", "JPEG"):
        img = _to_rgb_with_bg(img, (255, 255, 255))
        img.save(out, format="JPEG", quality=quality, optimize=True)
        mimetype, ext = "image/jpeg", "jpg"
    elif fmt == "WEBP":
        img.save(out, format="WEBP", quality=quality, method=4)
        mimetype, ext = "image/webp", "webp"
    else:
        img.save(out, format="PNG", optimize=True)
        mimetype, ext = "image/png", "png"

    out.seek(0)
    return send_file(
        out,
        mimetype=mimetype,
        as_attachment=True,
        download_name=f"compressed.{ext}",
    )


@app.route("/api/image/convert", methods=["POST"])
def api_image_convert():
    file = request.files.get("image")
    if not file:
        return jsonify({"error": "No image uploaded"}), 400

    fmt = request.form.get("format", "PNG").upper()
    quality = max(10, min(100, int(request.form.get("quality", 92))))
    bg_hex = request.form.get("bg_color", "#ffffff").lstrip("#")

    try:
        img = Image.open(file)
    except Exception:
        return jsonify({"error": "Invalid or unsupported image file"}), 400

    out = io.BytesIO()
    if fmt in ("JPG", "JPEG"):
        try:
            rgb_bg = tuple(int(bg_hex[i:i + 2], 16) for i in (0, 2, 4))
            if len(rgb_bg) != 3:
                rgb_bg = (255, 255, 255)
        except Exception:
            rgb_bg = (255, 255, 255)

        img = _to_rgb_with_bg(img, rgb_bg)
        img.save(out, format="JPEG", quality=quality, optimize=True)
        mimetype, ext = "image/jpeg", "jpg"
    elif fmt == "WEBP":
        img.save(out, format="WEBP", quality=quality, method=4)
        mimetype, ext = "image/webp", "webp"
    else:
        img.save(out, format="PNG", optimize=True)
        mimetype, ext = "image/png", "png"

    out.seek(0)
    return send_file(
        out,
        mimetype=mimetype,
        as_attachment=True,
        download_name=f"converted.{ext}",
    )


# --- PDF TOOLS BACKEND ENDPOINTS ---

@app.route("/api/pdf/inspect", methods=["POST"])
def api_pdf_inspect():
    file = request.files.get("file")
    if not file:
        return jsonify({"error": "No PDF uploaded"}), 400

    try:
        reader = PdfReader(file)
    except Exception:
        return jsonify({"error": "Unable to read PDF file"}), 400

    extracted = []
    for page in reader.pages:
        extracted.append(page.extract_text() or "")

    meta = reader.metadata or {}
    return jsonify({
        "pages": len(reader.pages),
        "encrypted": reader.is_encrypted,
        "title": str(meta.get("/Title", "-")),
        "author": str(meta.get("/Author", "-")),
        "text": "\n\n".join(extracted).strip(),
    })


@app.route("/api/pdf/merge", methods=["POST"])
def api_pdf_merge():
    files = request.files.getlist("files")
    if len(files) < 2:
        return jsonify({"error": "Select at least 2 PDF files"}), 400

    writer = PdfWriter()
    for f in files:
        reader = PdfReader(f)
        for page in reader.pages:
            writer.add_page(page)

    out = io.BytesIO()
    writer.write(out)
    out.seek(0)
    return send_file(
        out,
        mimetype="application/pdf",
        as_attachment=True,
        download_name="merged.pdf",
    )


@app.route("/api/pdf/split", methods=["POST"])
def api_pdf_split():
    file = request.files.get("file")
    start_page = int(request.form.get("start", 1))
    end_page = int(request.form.get("end", 1))
    if not file:
        return jsonify({"error": "No PDF uploaded"}), 400

    reader = PdfReader(file)
    total = len(reader.pages)
    if total == 0:
        return jsonify({"error": "PDF has no pages"}), 400

    start_idx = max(0, min(start_page - 1, total - 1))
    end_idx = max(start_idx, min(end_page - 1, total - 1))

    writer = PdfWriter()
    for i in range(start_idx, end_idx + 1):
        writer.add_page(reader.pages[i])

    out = io.BytesIO()
    writer.write(out)
    out.seek(0)
    return send_file(
        out,
        mimetype="application/pdf",
        as_attachment=True,
        download_name=f"pages_{start_idx + 1}_to_{end_idx + 1}.pdf",
    )


@app.route("/api/pdf/rotate", methods=["POST"])
def api_pdf_rotate():
    file = request.files.get("file")
    angle = int(request.form.get("angle", 90))
    if not file:
        return jsonify({"error": "No PDF uploaded"}), 400

    reader = PdfReader(file)
    writer = PdfWriter()
    for page in reader.pages:
        page.rotate(angle)
        writer.add_page(page)

    out = io.BytesIO()
    writer.write(out)
    out.seek(0)
    return send_file(
        out,
        mimetype="application/pdf",
        as_attachment=True,
        download_name="rotated.pdf",
    )


@app.route("/api/pdf/protect", methods=["POST"])
def api_pdf_protect():
    file = request.files.get("file")
    password = request.form.get("password", "")
    if not file or not password:
        return jsonify({"error": "PDF file and password are required"}), 400

    reader = PdfReader(file)
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    writer.encrypt(password)

    out = io.BytesIO()
    writer.write(out)
    out.seek(0)
    return send_file(
        out,
        mimetype="application/pdf",
        as_attachment=True,
        download_name="protected.pdf",
    )


@app.route("/api/pdf/images-to-pdf", methods=["POST"])
def api_images_to_pdf():
    files = request.files.getlist("images")
    if not files:
        return jsonify({"error": "Select at least one image"}), 400

    imgs = []
    for f in files:
        try:
            img = _to_rgb_with_bg(Image.open(f), (255, 255, 255))
            imgs.append(img)
        except Exception:
            return jsonify({"error": f"Invalid image file: {f.filename}"}), 400

    out = io.BytesIO()
    imgs[0].save(out, format="PDF", save_all=True, append_images=imgs[1:])
    out.seek(0)
    return send_file(
        out,
        mimetype="application/pdf",
        as_attachment=True,
        download_name="images-combined.pdf",
    )


if __name__ == "__main__":
    app.run(debug=True)
