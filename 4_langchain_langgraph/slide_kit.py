"""Slide template for Voltway Research, our fictional fleet analyst brand."""

from pathlib import Path
import os

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

# Editorial slate + emerald/amber palette
CANVAS_BG = RGBColor(0xF7, 0xF9, 0xFB)
SURFACE = RGBColor(0xFF, 0xFF, 0xFF)
INK = RGBColor(0x14, 0x21, 0x2B)
MUTED = RGBColor(0x5A, 0x6B, 0x7C)
BORDER = RGBColor(0xD8, 0xE2, 0xEB)
EMERALD = RGBColor(0x0F, 0x76, 0x6E)
EMERALD_SOFT = RGBColor(0xE6, 0xF4, 0xF1)
AMBER = RGBColor(0xD9, 0x77, 0x06)

LOGO = Path(__file__).resolve().parent / "sandbox" / "skills" / "fleet-slide" / "logo.png"


def _set_solid_fill(shape, color: RGBColor) -> None:
    shape.fill.solid()
    shape.fill.fore_color.rgb = color


def _textbox(
    slide,
    left,
    top,
    width,
    height,
    text,
    size,
    color,
    bold=False,
    spacing=1.15,
    align=PP_ALIGN.LEFT,
    valign=MSO_ANCHOR.TOP,
    font_name="Calibri",
):
    box = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    frame = box.text_frame
    frame.word_wrap = True
    frame.vertical_anchor = valign
    frame.margin_left = Inches(0.04)
    frame.margin_right = Inches(0.04)
    frame.margin_top = Inches(0.04)
    frame.margin_bottom = Inches(0.04)

    para = frame.paragraphs[0]
    para.alignment = align
    para.line_spacing = spacing

    run = para.add_run()
    run.text = text
    run.font.name = font_name
    run.font.size = Pt(size)
    run.font.color.rgb = color
    run.font.bold = bold
    return box


def _add_card(slide, left, top, width, height, fill=SURFACE, border=BORDER, radius=0.06):
    card = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE,
        Inches(left),
        Inches(top),
        Inches(width),
        Inches(height),
    )
    card.adjustments[0] = radius
    _set_solid_fill(card, fill)
    card.line.color.rgb = border
    card.line.width = Pt(1)
    return card


def build_slide(title: str, key_points: list[str], recommendation: str, outfile: str) -> None:
    """Build the one-slide Voltway recommendation deck with an editorial light layout."""
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    slide = prs.slides.add_slide(prs.slide_layouts[6])

    # Background
    _set_solid_fill(slide.background, CANVAS_BG)

    # Top emerald accent strip
    top_strip = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(13.333), Inches(0.1))
    _set_solid_fill(top_strip, EMERALD)
    top_strip.line.fill.background()

    # Brand header
    if LOGO.exists():
        slide.shapes.add_picture(str(LOGO), Inches(0.6), Inches(0.42), Inches(0.52), Inches(0.52))
    else:
        badge = _add_card(slide, 0.6, 0.42, 0.52, 0.52, fill=INK, border=INK, radius=0.2)
        bf = badge.text_frame
        bf.vertical_anchor = MSO_ANCHOR.MIDDLE
        bp = bf.paragraphs[0]
        bp.alignment = PP_ALIGN.CENTER
        br = bp.add_run()
        br.text = "VW"
        br.font.size = Pt(13)
        br.font.bold = True
        br.font.color.rgb = EMERALD

    _textbox(slide, 1.25, 0.43, 5.5, 0.35, "VOLTWAY RESEARCH", 14, INK, bold=True)
    _textbox(slide, 1.25, 0.72, 5.5, 0.3, "Fleet Analyst Briefing", 10.5, MUTED)
    _textbox(slide, 9.2, 0.48, 3.53, 0.4, "SINGLE-SLIDE BRIEF", 10, AMBER, bold=True, align=PP_ALIGN.RIGHT)

    # Main title + amber rule
    _textbox(slide, 0.6, 1.28, 12.13, 0.95, title, 32, INK, bold=True, spacing=1.1)
    rule = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.6), Inches(2.26), Inches(1.4), Inches(0.06))
    _set_solid_fill(rule, AMBER)
    rule.line.fill.background()

    # Left column: 3 stacked finding cards
    points = key_points[:3]
    for i, point in enumerate(points):
        y = 2.58 + i * 1.02
        _add_card(slide, 0.6, y, 8.15, 0.86, fill=SURFACE, border=BORDER, radius=0.08)

        pill = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.78), Inches(y + 0.21), Inches(0.46), Inches(0.44))
        pill.adjustments[0] = 0.25
        _set_solid_fill(pill, EMERALD_SOFT)
        pill.line.fill.background()
        pf = pill.text_frame
        pf.vertical_anchor = MSO_ANCHOR.MIDDLE
        pp = pf.paragraphs[0]
        pp.alignment = PP_ALIGN.CENTER
        pr = pp.add_run()
        pr.text = f"0{i + 1}"
        pr.font.size = Pt(12)
        pr.font.bold = True
        pr.font.color.rgb = EMERALD

        _textbox(slide, 1.4, y + 0.12, 7.18, 0.62, point, 15.5, INK, valign=MSO_ANCHOR.MIDDLE)

    # Right column: summary rail
    rail = _add_card(slide, 9.0, 2.58, 3.73, 2.9, fill=INK, border=INK, radius=0.08)
    _textbox(slide, 9.25, 2.82, 3.25, 0.35, "BRIEFING SCOPE", 10.5, AMBER, bold=True)
    _textbox(
        slide,
        9.25,
        3.22,
        3.25,
        1.95,
        f"{len(points)} core evidence points evaluated against fleet TCO, readiness, and deployment risk.",
        15,
        CANVAS_BG,
        spacing=1.25,
    )

    # Bottom recommendation callout
    _textbox(slide, 0.6, 5.72, 4.0, 0.3, "VOLTWAY RECOMMENDS", 11, EMERALD, bold=True)
    banner = _add_card(slide, 0.6, 6.02, 12.13, 1.0, fill=EMERALD, border=EMERALD, radius=0.1)
    frame = banner.text_frame
    frame.word_wrap = True
    frame.vertical_anchor = MSO_ANCHOR.MIDDLE
    frame.margin_left = Inches(0.35)
    frame.margin_right = Inches(0.35)
    para = frame.paragraphs[0]
    para.line_spacing = 1.15
    run = para.add_run()
    run.text = recommendation
    run.font.size = Pt(16)
    run.font.bold = True
    run.font.color.rgb = SURFACE

    out_path = Path(outfile)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    prs.save(str(out_path))