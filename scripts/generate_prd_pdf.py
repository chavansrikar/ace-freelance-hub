#!/usr/bin/env python3
"""Build a branded PDF from PROJECT_PRD.md using ReportLab.

Usage: python3 scripts/generate_prd_pdf.py
Output: ACE_Freelance_Hub_PRD.pdf
"""
from pathlib import Path
from html import escape
import re

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    BaseDocTemplate, Frame, PageTemplate, Paragraph, Spacer, Table, TableStyle,
    KeepTogether, ListFlowable, ListItem, HRFlowable,
)

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "PROJECT_PRD.md"
OUTPUT = ROOT / "ACE_Freelance_Hub_PRD.pdf"

VIOLET = colors.HexColor("#7965C1")
LAVENDER = colors.HexColor("#A99BEA")
CHARCOAL = colors.HexColor("#25242C")
MUTED = colors.HexColor("#6B6875")
BORDER = colors.HexColor("#ECE9E4")
IVORY = colors.HexColor("#FAF9F6")

styles = getSampleStyleSheet()
s = {
    "title": ParagraphStyle("t", parent=styles["Title"], fontName="Helvetica-Bold", fontSize=24, leading=29, textColor=VIOLET, spaceAfter=8),
    "sub": ParagraphStyle("sub", parent=styles["Normal"], fontName="Helvetica", fontSize=10.5, leading=15, textColor=MUTED, spaceAfter=14),
    "h1": ParagraphStyle("h1", parent=styles["Heading1"], fontName="Helvetica-Bold", fontSize=15, leading=19, textColor=VIOLET, spaceBefore=14, spaceAfter=6),
    "h2": ParagraphStyle("h2", parent=styles["Heading2"], fontName="Helvetica-Bold", fontSize=11.5, leading=15, textColor=CHARCOAL, spaceBefore=9, spaceAfter=4),
    "body": ParagraphStyle("body", parent=styles["BodyText"], fontName="Helvetica", fontSize=9.3, leading=13.5, textColor=CHARCOAL, spaceAfter=5, alignment=TA_LEFT),
    "note": ParagraphStyle("note", parent=styles["BodyText"], fontName="Helvetica-Oblique", fontSize=9, leading=13, textColor=VIOLET, spaceAfter=4),
    "cell": ParagraphStyle("cell", parent=styles["BodyText"], fontName="Helvetica", fontSize=8.2, leading=11, textColor=CHARCOAL, spaceAfter=0),
    "cellhead": ParagraphStyle("cellhead", parent=styles["BodyText"], fontName="Helvetica-Bold", fontSize=8.2, leading=11, textColor=colors.white, spaceAfter=0),
    "bullet": ParagraphStyle("bullet", parent=styles["BodyText"], fontName="Helvetica", fontSize=9.2, leading=13.2, textColor=CHARCOAL, spaceAfter=2),
}


def inline(text: str) -> str:
    text = escape(text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
    text = re.sub(r"`(.+?)`", r'<font color="#7965C1" face="Courier">\1</font>', text)
    text = re.sub(r"\[(.+?)\]\((.+?)\)", r'<link href="\2" color="#7965C1"><u>\1</u></link>', text)
    return text


def table_block(rows):
    parsed = []
    for line in rows:
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if all(re.fullmatch(r":?-{2,}:?", c) for c in cells):
            continue
        parsed.append(cells)
    if not parsed:
        return []
    width = 170 * mm
    n = len(parsed[0])
    data = [[Paragraph(inline(c), s["cellhead"] if i == 0 else s["cell"]) for c in row] for i, row in enumerate(parsed)]
    t = Table(data, colWidths=[width / n] * n, repeatRows=1, hAlign="LEFT")
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), VIOLET),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, IVORY]),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    return [Spacer(1, 4), t, Spacer(1, 8)]


def build_story(lines):
    story = []
    i = 0
    bullets = []
    while i < len(lines):
        line = lines[i].rstrip()
        if line.startswith("|"):
            block = []
            while i < len(lines) and lines[i].lstrip().startswith("|"):
                block.append(lines[i]); i += 1
            story.extend(table_block(block))
            continue
        if line.startswith("### "):
            story.append(Paragraph(inline(line[4:]), s["h2"])); i += 1; continue
        if line.startswith("## "):
            story.append(Paragraph(inline(line[3:]), s["h1"]))
            story.append(HRFlowable(width="100%", thickness=0.6, color=LAVENDER, spaceAfter=4))
            i += 1; continue
        if line.startswith("# "):
            story.append(Paragraph(inline(line[2:]), s["title"])); i += 1; continue
        if line.startswith("> "):
            txt = inline(line[2:].lstrip())
            box = Table([[Paragraph(txt, s["note"])]], colWidths=[170 * mm])
            box.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F2EEFA")),
                ("LINEBEFORE", (0, 0), (0, -1), 3, VIOLET),
                ("LEFTPADDING", (0, 0), (-1, -1), 8), ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("TOPPADDING", (0, 0), (-1, -1), 7), ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ]))
            story.extend([Spacer(1, 4), box, Spacer(1, 8)]); i += 1; continue
        if line.startswith("- ") or re.match(r"^\d+\. ", line):
            item = re.sub(r"^(-\s+|\d+\.\s+)", "", line)
            bullets.append(ListItem(Paragraph(inline(item), s["bullet"]), leftIndent=12)); i += 1
            continue
        if bullets:
            story.append(ListFlowable(bullets, bulletType="bullet", start="•", leftIndent=12, bulletColor=VIOLET))
            bullets = []
        if not line.strip() or line.strip() == "---":
            i += 1; continue
        story.append(Paragraph(inline(line.strip()), s["body"])); i += 1
    if bullets:
        story.append(ListFlowable(bullets, bulletType="bullet", start="•", leftIndent=12, bulletColor=VIOLET))
    return story


def page_decor(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(MUTED)
    canvas.drawString(20 * mm, A4[1] - 12 * mm, "ACE FREELANCE HUB — PRODUCT REQUIREMENTS DOCUMENT")
    canvas.drawRightString(A4[0] - 20 * mm, A4[1] - 12 * mm, "V1.4 · 2026-12-07")
    canvas.setStrokeColor(BORDER)
    canvas.line(20 * mm, A4[1] - 14 * mm, A4[0] - 20 * mm, A4[1] - 14 * mm)
    canvas.line(20 * mm, 15 * mm, A4[0] - 20 * mm, 15 * mm)
    canvas.drawString(20 * mm, 10 * mm, "Chavan Srikar · Arukala Karthik · Muddam Jaswanth")
    canvas.drawRightString(A4[0] - 20 * mm, 10 * mm, f"Page {doc.page}")
    canvas.restoreState()


def main():
    lines = SOURCE.read_text(encoding="utf-8").splitlines()
    doc = BaseDocTemplate(
        str(OUTPUT), pagesize=A4,
        leftMargin=20 * mm, rightMargin=20 * mm, topMargin=20 * mm, bottomMargin=18 * mm,
        title="ACE Freelance Hub — Product Requirements Document",
        author="Chavan Srikar, Arukala Karthik, Muddam Jaswanth",
    )
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="main")
    doc.addPageTemplates([PageTemplate(id="all", frames=[frame], onPage=page_decor)])
    doc.build(build_story(lines))
    print(f"Wrote {OUTPUT.relative_to(ROOT)} ({OUTPUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
