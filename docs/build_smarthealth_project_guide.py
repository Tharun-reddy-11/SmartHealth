from datetime import date
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import PageBreak, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


OUT_DIR = Path(__file__).resolve().parent
DOCX_PATH = OUT_DIR / "SmartHealth_Project_Guide.docx"
PDF_PATH = OUT_DIR / "SmartHealth_Project_Guide.pdf"

CONTENT_WIDTH_DXA = 9360
TABLE_INDENT_DXA = 120

INK = RGBColor(5, 13, 34)
BLUE = RGBColor(46, 116, 181)
DARK_BLUE = RGBColor(31, 77, 120)
TEAL = RGBColor(0, 158, 130)
CYAN = RGBColor(19, 181, 214)
MUTED = RGBColor(87, 104, 129)
LIGHT_BLUE = "E8EEF5"
LIGHT_TEAL = "E6FFF7"
LIGHT_CYAN = "EAFBFF"
BORDER = "CAD7E6"
WHITE = "FFFFFF"


def dxa(inches: float) -> int:
    return int(inches * 1440)


def set_font(run, size=None, color=None, bold=None, italic=None, name="Calibri"):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:ascii"), name)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), name)
    if size is not None:
        run.font.size = Pt(size)
    if color is not None:
        run.font.color.rgb = color
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def set_paragraph_spacing(paragraph, before=0, after=6, line=1.25):
    paragraph.paragraph_format.space_before = Pt(before)
    paragraph.paragraph_format.space_after = Pt(after)
    paragraph.paragraph_format.line_spacing = line


def shade_paragraph(paragraph, fill):
    p_pr = paragraph._p.get_or_add_pPr()
    shd = p_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        p_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def paragraph_border_bottom(paragraph, color="B8C7D9", size="8"):
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = p_pr.find(qn("w:pBdr"))
    if p_bdr is None:
        p_bdr = OxmlElement("w:pBdr")
        p_pr.append(p_bdr)
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), size)
    bottom.set(qn("w:space"), "4")
    bottom.set(qn("w:color"), color)
    p_bdr.append(bottom)


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_margins(cell, top=80, bottom=80, start=120, end=120):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = tc_pr.find(qn("w:tcMar"))
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for side, value in (("top", top), ("bottom", bottom), ("start", start), ("end", end)):
        node = tc_mar.find(qn(f"w:{side}"))
        if node is None:
            node = OxmlElement(f"w:{side}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_cell_width(cell, width):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_w = tc_pr.find(qn("w:tcW"))
    if tc_w is None:
        tc_w = OxmlElement("w:tcW")
        tc_pr.append(tc_w)
    tc_w.set(qn("w:w"), str(width))
    tc_w.set(qn("w:type"), "dxa")


def set_table_geometry(table, widths):
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    table.allow_autofit = False
    tbl = table._tbl
    tbl_pr = tbl.tblPr

    layout = tbl_pr.find(qn("w:tblLayout"))
    if layout is None:
        layout = OxmlElement("w:tblLayout")
        tbl_pr.append(layout)
    layout.set(qn("w:type"), "fixed")

    tbl_w = tbl_pr.find(qn("w:tblW"))
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.append(tbl_w)
    tbl_w.set(qn("w:w"), str(sum(widths)))
    tbl_w.set(qn("w:type"), "dxa")

    tbl_ind = tbl_pr.find(qn("w:tblInd"))
    if tbl_ind is None:
        tbl_ind = OxmlElement("w:tblInd")
        tbl_pr.append(tbl_ind)
    tbl_ind.set(qn("w:w"), str(TABLE_INDENT_DXA))
    tbl_ind.set(qn("w:type"), "dxa")

    borders = tbl_pr.find(qn("w:tblBorders"))
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        node = borders.find(qn(f"w:{edge}"))
        if node is None:
            node = OxmlElement(f"w:{edge}")
            borders.append(node)
        node.set(qn("w:val"), "single")
        node.set(qn("w:sz"), "4")
        node.set(qn("w:space"), "0")
        node.set(qn("w:color"), BORDER)

    tbl_grid = tbl.tblGrid
    if tbl_grid is None:
        tbl_grid = OxmlElement("w:tblGrid")
        tbl.append(tbl_grid)
    for child in list(tbl_grid):
        tbl_grid.remove(child)
    for width in widths:
        col = OxmlElement("w:gridCol")
        col.set(qn("w:w"), str(width))
        tbl_grid.append(col)

    for row in table.rows:
        for idx, cell in enumerate(row.cells):
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            set_cell_width(cell, widths[idx])
            set_cell_margins(cell)


def style_cell_text(cell, text, bold=False, color=INK, size=9.5, fill=None):
    cell.text = ""
    if fill:
        set_cell_shading(cell, fill)
    paragraph = cell.paragraphs[0]
    set_paragraph_spacing(paragraph, before=0, after=2, line=1.15)
    for idx, part in enumerate(str(text).split("\n")):
        if idx:
            paragraph.add_run().add_break()
        run = paragraph.add_run(part)
        set_font(run, size=size, color=color, bold=bold)


def add_table(doc, headers, rows, widths, header_fill=LIGHT_BLUE):
    table = doc.add_table(rows=1, cols=len(headers))
    set_table_geometry(table, widths)
    for idx, header in enumerate(headers):
        style_cell_text(table.rows[0].cells[idx], header, bold=True, size=9.5, fill=header_fill)
    for row_values in rows:
        row = table.add_row()
        for idx, value in enumerate(row_values):
            style_cell_text(row.cells[idx], value, size=9.25)
    doc.add_paragraph()
    return table


def add_label_detail_table(doc, rows):
    return add_table(
        doc,
        ["Area", "Details"],
        rows,
        [dxa(1.875), dxa(4.625)],
        header_fill=LIGHT_CYAN,
    )


def add_section(doc, title):
    paragraph = doc.add_paragraph(style="Heading 1")
    paragraph.add_run(title)
    return paragraph


def add_subsection(doc, title):
    paragraph = doc.add_paragraph(style="Heading 2")
    paragraph.add_run(title)
    return paragraph


def add_para(doc, text, bold_lead=None):
    paragraph = doc.add_paragraph()
    set_paragraph_spacing(paragraph, after=6, line=1.25)
    if bold_lead:
        lead = paragraph.add_run(bold_lead)
        set_font(lead, bold=True, color=INK)
        text = text.removeprefix(bold_lead)
    run = paragraph.add_run(text)
    set_font(run, size=11, color=INK)
    return paragraph


def add_callout(doc, title, body, fill=LIGHT_TEAL):
    paragraph = doc.add_paragraph()
    set_paragraph_spacing(paragraph, before=4, after=8, line=1.25)
    shade_paragraph(paragraph, fill)
    title_run = paragraph.add_run(f"{title}: ")
    set_font(title_run, size=10.5, color=TEAL, bold=True)
    body_run = paragraph.add_run(body)
    set_font(body_run, size=10.5, color=INK)
    return paragraph


def add_code_block(doc, lines):
    for line in lines:
        paragraph = doc.add_paragraph()
        set_paragraph_spacing(paragraph, before=0, after=0, line=1.10)
        shade_paragraph(paragraph, "F4F7FB")
        run = paragraph.add_run(line)
        set_font(run, size=9.5, color=DARK_BLUE, name="Consolas")
    doc.add_paragraph()


def apply_styles(doc):
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    normal.font.size = Pt(11)
    normal.font.color.rgb = INK
    normal.paragraph_format.space_before = Pt(0)
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.25

    title = doc.styles["Title"]
    title.font.name = "Calibri"
    title._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    title._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    title.font.size = Pt(30)
    title.font.color.rgb = INK
    title.font.bold = True
    title.paragraph_format.space_before = Pt(0)
    title.paragraph_format.space_after = Pt(8)

    subtitle = doc.styles["Subtitle"]
    subtitle.font.name = "Calibri"
    subtitle._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    subtitle._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    subtitle.font.size = Pt(13)
    subtitle.font.color.rgb = MUTED
    subtitle.paragraph_format.space_after = Pt(14)

    h1 = doc.styles["Heading 1"]
    h1.font.name = "Calibri"
    h1._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    h1._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    h1.font.size = Pt(16)
    h1.font.color.rgb = BLUE
    h1.font.bold = True
    h1.paragraph_format.space_before = Pt(18)
    h1.paragraph_format.space_after = Pt(10)
    h1.paragraph_format.line_spacing = 1.25

    h2 = doc.styles["Heading 2"]
    h2.font.name = "Calibri"
    h2._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    h2._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    h2.font.size = Pt(13)
    h2.font.color.rgb = BLUE
    h2.font.bold = True
    h2.paragraph_format.space_before = Pt(14)
    h2.paragraph_format.space_after = Pt(7)
    h2.paragraph_format.line_spacing = 1.25

    h3 = doc.styles["Heading 3"]
    h3.font.name = "Calibri"
    h3._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    h3._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    h3.font.size = Pt(12)
    h3.font.color.rgb = DARK_BLUE
    h3.font.bold = True
    h3.paragraph_format.space_before = Pt(10)
    h3.paragraph_format.space_after = Pt(5)
    h3.paragraph_format.line_spacing = 1.25

    header = section.header.paragraphs[0]
    header.text = ""
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = header.add_run("SmartHealth Project Guide")
    set_font(run, size=9, color=MUTED)

    footer = section.footer.paragraphs[0]
    footer.text = ""
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = footer.add_run("SmartHealth | Healthcare marketplace and hospital desk reference")
    set_font(run, size=9, color=MUTED)


def build_cover(doc):
    for _ in range(3):
        doc.add_paragraph()

    kicker = doc.add_paragraph()
    kicker.alignment = WD_ALIGN_PARAGRAPH.CENTER
    set_paragraph_spacing(kicker, after=14)
    run = kicker.add_run("PROJECT GUIDE + INTERVIEW REFERENCE")
    set_font(run, size=10.5, color=TEAL, bold=True)

    title = doc.add_paragraph(style="Title")
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title.add_run("SmartHealth")

    subtitle = doc.add_paragraph(style="Subtitle")
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    subtitle.add_run("Healthcare marketplace, OP booking, hospital desk, and admin operations")

    rule = doc.add_paragraph()
    paragraph_border_bottom(rule, color="00A982", size="16")

    add_callout(
        doc,
        "Product idea",
        "SmartHealth helps patients move from confusion to confirmed care: discover nearby centers, pre-book OP or urgent services, and let each hospital manage its own requests, slots, doctors, bills, and reports.",
        fill=LIGHT_TEAL,
    )

    add_label_detail_table(
        doc,
        [
            ("Primary users", "Patients, hospital partner teams, administrators, and verified doctors."),
            ("Core promise", "Pre-book care, reduce waiting uncertainty, keep records organized, and route requests to the correct hospital desk."),
            ("Modernization focus", "Role-based dashboards, doctor approval workflow, hospital-owned operations, cleaner branding, and OTP-free registration/login."),
            ("Prepared date", date.today().strftime("%B %d, %Y")),
        ],
    )
    doc.add_page_break()


def build_document():
    doc = Document()
    apply_styles(doc)
    build_cover(doc)

    add_section(doc, "1. Application Overview")
    add_para(
        doc,
        "SmartHealth is a full-stack healthcare marketplace where patients can discover hospitals, blood centers, diagnostics, pharmacy support, and emergency-ready care centers. Instead of only showing information, the product creates an operational workflow: the patient sends a request or books OP, the selected hospital receives it in its own desk, and hospital staff accept, reject, assign slots, upload bills, and share reports.",
    )
    add_table(
        doc,
        ["Role", "Main purpose", "Outcome"],
        [
            ("Patient", "Search care centers, book OP, request services, view appointments, records, reminders, and family health.", "Less confusion, less waiting, one place for care status."),
            ("Hospital partner", "Manage hospital profile, services, specialties, OP bookings, care routing, doctors, bills, reports, and patient payment status.", "Hospital staff control their own desk, similar to a restaurant managing incoming orders."),
            ("Admin", "Approve hospitals, monitor users and care activity, verify submitted doctors, and review analytics.", "Admin governs trust and platform quality without doing hospital staff work."),
        ],
        [dxa(1.45), dxa(3.05), dxa(2.0)],
    )

    add_section(doc, "2. Healthcare Problems SmartHealth Targets")
    add_table(
        doc,
        ["Problem", "Impact on patients", "SmartHealth response"],
        [
            ("Unclear OP availability", "Patients travel without confirmed slot awareness and wait longer.", "Pre-book OP and show request/queue status."),
            ("Fragmented services", "Hospital, diagnostics, blood, pharmacy, and emergency help are searched separately.", "Marketplace brings multiple care modules into one discovery flow."),
            ("No hospital-side request desk", "Patient requests are hard to track and staff cannot respond digitally.", "Each hospital gets its own workspace for accept, reject, slot, bed, bill, and report actions."),
            ("Unverified provider data", "Patients may see doctors or centers without enough trust signals.", "Admin approval for hospitals and doctor verification before public booking."),
            ("Scattered records", "Reports, bills, medicines, and follow-ups are not kept in one patient view.", "Patient dashboard keeps appointment and care artifacts together."),
        ],
        [dxa(1.8), dxa(2.3), dxa(2.4)],
    )

    add_section(doc, "3. Core Features")
    add_subsection(doc, "Patient Features")
    add_label_detail_table(
        doc,
        [
            ("Care discovery", "Hospitals, OP, ambulance, diagnostics, blood, pharmacy, pregnancy support, and medicine help."),
            ("Booking/request flow", "Login is required before booking. Patients can book OP or send care requests to a selected center."),
            ("Dashboard", "Modern patient dashboard with appointments, health timeline, emergency actions, family health, medicines, pregnancy care, and insurance-related views."),
            ("Records", "Reports, bills, prescriptions, and reminders stay attached to the patient account."),
        ],
    )
    add_subsection(doc, "Hospital Partner Features")
    add_label_detail_table(
        doc,
        [
            ("Hospital data", "Update profile, location, facility information, emergency beds, and service visibility."),
            ("Specialties/services", "Add departments and service categories that patients can discover."),
            ("OP requests", "Accept, reject, complete, and track patient OP bookings for the selected hospital."),
            ("Care routing", "Assign slot, bed, approved doctor, bill, and report details to care requests."),
            ("Billing console", "Upload bill/report images, enter bill amount, update payment status, and trigger patient dashboard notifications."),
            ("Doctor submission", "Submit doctors with qualification and certificate details for admin approval."),
        ],
    )
    add_subsection(doc, "Admin Features")
    add_label_detail_table(
        doc,
        [
            ("Hospital approvals", "Review partner applications and approve hospitals/centers for the marketplace."),
            ("Doctor verification", "Approve or reject hospital-submitted doctors after checking certificate details."),
            ("User management", "View/manage patient accounts and monitor platform usage."),
            ("Analytics", "Track care requests, OP activity, high-priority demand, billing/report activity, pending payments, and total earnings."),
        ],
    )

    add_section(doc, "4. End-to-End Working Flow")
    add_table(
        doc,
        ["Step", "Actor", "Action", "System result"],
        [
            ("1", "Patient", "Registers or logs in without OTP.", "JWT session is created and role-based routing sends the user to the patient workspace."),
            ("2", "Patient", "Browses hospitals or doctors and submits OP/care request.", "Only approved doctors are bookable; request is stored against the chosen hospital."),
            ("3", "Hospital", "Opens hospital desk and reviews incoming requests.", "Staff can accept, reject, complete, or route the request."),
            ("4", "Hospital", "Assigns slot, bed, approved doctor, bill, and report details.", "Patient-facing status and operational records are updated through realtime notifications."),
            ("5", "Patient", "Downloads bill/report and pays the uploaded amount from the patient dashboard.", "Payment status becomes PAID and hospital/admin earnings update."),
            ("6", "Admin", "Reviews hospital onboarding and doctor submissions.", "Only approved hospitals/doctors become trusted public marketplace options."),
            ("7", "Patient", "Tracks appointment and care status in dashboard.", "Reports, bills, receipts, and reminders stay available in one account."),
        ],
        [dxa(0.55), dxa(1.1), dxa(2.25), dxa(2.6)],
    )

    add_section(doc, "5. Doctor Approval Workflow")
    add_para(
        doc,
        "The doctor workflow was changed to match a real healthcare platform. Admins do not create doctors for hospitals. Hospital partners submit doctors; admins verify certificates and approve or reject them.",
    )
    add_table(
        doc,
        ["Status", "Who sets it", "Visibility and behavior"],
        [
            ("PENDING", "Hospital submits a doctor.", "Visible to the owning hospital and admin review queue only. Not shown publicly and cannot receive bookings."),
            ("APPROVED", "Admin approves after certificate review.", "Visible in public doctor lists, OP booking, and hospital care assignment."),
            ("REJECTED", "Admin rejects with review notes.", "Visible to hospital/admin for correction; hidden from public booking and assignment."),
        ],
        [dxa(1.25), dxa(2.0), dxa(3.25)],
    )
    add_callout(
        doc,
        "Why this matters",
        "It protects patients from unverified provider data while still letting hospitals manage their own staff and services.",
        fill=LIGHT_CYAN,
    )

    add_section(doc, "6. Architecture and Technology Stack")
    add_table(
        doc,
        ["Layer", "Technology", "Purpose"],
        [
            ("Frontend", "React 19, Vite, React Router, Tailwind CSS, React Icons, Recharts", "Modern role-based UI, routing, responsive dashboards, charts, and interactions."),
            ("Backend", "Spring Boot 4, Java 21, Spring MVC, Spring Security, Spring Data JPA", "REST APIs, authentication, authorization, business rules, and persistence."),
            ("Database", "MySQL with Flyway migrations", "Durable healthcare data, schema versioning, doctor approval columns, seeded care centers."),
            ("Auth", "JWT with role authorities", "Role-based access for patients, hospitals, admins, doctors, and super admins."),
            ("Realtime support", "Spring WebSocket, SockJS, STOMP", "Foundation for live queue or care dispatch updates."),
            ("Testing/build", "Maven tests, Vite build, ESLint", "Backend behavior checks and frontend production bundle validation."),
        ],
        [dxa(1.15), dxa(2.35), dxa(3.0)],
    )

    add_section(doc, "7. Database, Security, and Admin Setup")
    add_para(
        doc,
        "SmartHealth avoids hard-coded public dummy admin credentials. In a real setup, register a normal user account, then promote that account manually in MySQL.",
    )
    add_code_block(
        doc,
        [
            "UPDATE users",
            "SET role = 'ROLE_ADMIN'",
            "WHERE email = 'your-admin-email@example.com';",
        ],
    )
    add_para(
        doc,
        "For a highest-permission operator account, use ROLE_SUPER_ADMIN instead of ROLE_ADMIN. Keep this action limited to trusted database administrators and never expose admin passwords in source code or screenshots.",
    )
    add_label_detail_table(
        doc,
        [
            ("Access guard", "Patients book care; hospitals manage only their own center; admins approve and monitor; public endpoints hide unapproved doctors."),
            ("Schema migration", "Flyway migration adds doctor approval status, certificate fields, and review notes. Existing seeded doctors are marked APPROVED."),
            ("Payment migration", "Care requests now store payment status, amount paid, payment method, payment reference, and paid timestamp."),
            ("OTP policy", "OTP verification has been removed from registration/login; normal email/phone/password login remains."),
            ("Hospital ownership", "Hospital profile update and doctor creation are guarded so partners edit only their own hospital."),
        ],
    )

    add_section(doc, "8. Production Readiness Notes")
    add_label_detail_table(
        doc,
        [
            ("Completed checks", "Backend tests pass, frontend lint passes, and frontend production build passes."),
            ("Security next steps", "Move JWT secret and database credentials to environment variables, enforce HTTPS, configure CORS per deployment domain, and add audit logs for admin review actions."),
            ("Data next steps", "Use verified hospital onboarding documents, real certificate file storage, and stricter validation for medical records and bill/report uploads."),
            ("Scale next steps", "Add pagination, search indexes, queue/event processing, monitoring, backups, and cloud object storage for uploaded reports."),
        ],
    )

    add_section(doc, "9. Interview Q&A")
    add_table(
        doc,
        ["Question", "Strong answer"],
        [
            ("What is SmartHealth?", "A role-based healthcare marketplace that lets patients book/request care and lets hospitals manage incoming OP and care operations through their own desk."),
            ("What problem does it solve?", "It reduces search confusion, uncertain waiting, scattered records, and unverified provider visibility."),
            ("Why separate admin and hospital work?", "In the real world, admins govern trust and approvals, while hospital staff manage doctors, slots, services, and patient requests."),
            ("How is doctor verification handled?", "Hospitals submit doctor details and certificate information. Doctors remain PENDING until admin approves them; only APPROVED doctors are public/bookable."),
            ("How do patients book OP?", "A patient logs in, chooses an approved doctor or hospital, submits symptoms and slot details, and the hospital receives the request."),
            ("How does a hospital accept a request?", "The hospital partner opens its desk, reviews OP/care requests, and can accept, reject, complete, or route them with slot, bed, doctor, bill, and report details."),
            ("How do bills and reports reach patients?", "Hospital staff upload bill/report details in the hospital billing console. The patient dashboard receives realtime updates, then patients can download files and pay the bill."),
            ("How is authorization handled?", "JWT authentication plus Spring Security role rules guard patient, hospital, admin, doctor, and super-admin API surfaces."),
            ("Why use Flyway?", "Flyway makes database schema changes repeatable, versioned, and safer across developer and production databases."),
            ("What makes it production-oriented?", "Role separation, guarded hospital ownership, verified doctor visibility, reproducible migrations, tests, lint/build checks, and cleaner UI flows."),
            ("What would you improve next?", "Real document upload storage, notification delivery, payment integration, hospital SLA analytics, audit logging, pagination, and cloud deployment hardening."),
        ],
        [dxa(2.25), dxa(4.25)],
    )

    add_section(doc, "10. Future Scope")
    add_label_detail_table(
        doc,
        [
            ("Notifications", "SMS/email/WhatsApp updates for accepted OP, rejected request, slot allocation, and uploaded report."),
            ("Payments", "Online consultation fee, refund queue, billing reconciliation, and downloadable invoices."),
            ("AI support", "Symptom triage suggestions, smart department matching, document summarization, and medicine reminder generation."),
            ("Hospital analytics", "Peak OP hours, no-show rate, average wait time, doctor workload, emergency bed demand, and patient feedback."),
            ("Compliance", "Audit trail, consent capture, data retention rules, and role-specific access logs for sensitive records."),
        ],
    )

    doc.save(DOCX_PATH)
    print(DOCX_PATH)


def pdf_styles():
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(
        name="CoverKicker",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=10,
        textColor=colors.HexColor("#00876F"),
        alignment=TA_CENTER,
        spaceAfter=14,
    ))
    styles.add(ParagraphStyle(
        name="CoverTitle",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=34,
        leading=40,
        textColor=colors.HexColor("#050D22"),
        alignment=TA_CENTER,
        spaceAfter=8,
    ))
    styles.add(ParagraphStyle(
        name="CoverSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=13,
        leading=18,
        textColor=colors.HexColor("#576881"),
        alignment=TA_CENTER,
        spaceAfter=22,
    ))
    styles.add(ParagraphStyle(
        name="H1Smart",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=16,
        leading=21,
        textColor=colors.HexColor("#2E74B5"),
        spaceBefore=18,
        spaceAfter=10,
    ))
    styles.add(ParagraphStyle(
        name="H2Smart",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=13,
        leading=17,
        textColor=colors.HexColor("#2E74B5"),
        spaceBefore=12,
        spaceAfter=7,
    ))
    styles.add(ParagraphStyle(
        name="BodySmart",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#050D22"),
        spaceAfter=7,
    ))
    styles.add(ParagraphStyle(
        name="SmallSmart",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor("#050D22"),
    ))
    styles.add(ParagraphStyle(
        name="CalloutSmart",
        parent=styles["BodyText"],
        fontName="Helvetica-Bold",
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#006B5A"),
        backColor=colors.HexColor("#E6FFF7"),
        borderColor=colors.HexColor("#A7F3D0"),
        borderWidth=0.5,
        borderPadding=8,
        spaceAfter=10,
    ))
    return styles


def pdf_para(text, style):
    return Paragraph(str(text).replace("\n", "<br/>"), style)


def pdf_table(headers, rows, widths, styles):
    data = [[pdf_para(header, styles["SmallSmart"]) for header in headers]]
    for row in rows:
        data.append([pdf_para(value, styles["SmallSmart"]) for value in row])

    table = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#E8EEF5")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#050D22")),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("GRID", (0, 0), (-1, -1), 0.45, colors.HexColor("#CAD7E6")),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    return [table, Spacer(1, 10)]


def build_pdf():
    styles = pdf_styles()
    doc = SimpleDocTemplate(
        str(PDF_PATH),
        pagesize=letter,
        rightMargin=0.75 * inch,
        leftMargin=0.75 * inch,
        topMargin=0.75 * inch,
        bottomMargin=0.75 * inch,
        title="SmartHealth Project Guide",
        author="SmartHealth",
    )

    story = [
        Spacer(1, 1.1 * inch),
        pdf_para("PROJECT GUIDE + INTERVIEW REFERENCE", styles["CoverKicker"]),
        pdf_para("SmartHealth", styles["CoverTitle"]),
        pdf_para("Healthcare marketplace, OP booking, hospital desk, payments, and admin operations", styles["CoverSubtitle"]),
        pdf_para(
            "Product idea: SmartHealth helps patients move from confusion to confirmed care. Patients discover nearby centers, pre-book OP or urgent services, and each hospital manages requests, slots, doctors, bills, reports, and payments from its own desk.",
            styles["CalloutSmart"],
        ),
    ]

    story += pdf_table(
        ["Area", "Details"],
        [
            ("Primary users", "Patients, hospital partner teams, administrators, and verified doctors."),
            ("Core promise", "Pre-book care, reduce waiting uncertainty, keep records organized, and route requests to the correct hospital desk."),
            ("Modernization focus", "Role-based dashboards, doctor approval workflow, hospital-owned operations, billing/report upload, patient payments, and OTP-free login."),
            ("Prepared date", date.today().strftime("%B %d, %Y")),
        ],
        [1.55 * inch, 4.8 * inch],
        styles,
    )
    story.append(PageBreak())

    def section(title):
        story.append(pdf_para(title, styles["H1Smart"]))

    def subsection(title):
        story.append(pdf_para(title, styles["H2Smart"]))

    def para(text):
        story.append(pdf_para(text, styles["BodySmart"]))

    section("1. Application Overview")
    para("SmartHealth is a full-stack healthcare marketplace where patients discover hospitals, blood centers, diagnostics, pharmacy support, and emergency-ready care centers. The product is operational, not only informational: patients send requests or book OP, hospitals receive them in their own desk, and staff accept, reject, assign slots, upload bills/reports, and track payments.")
    story += pdf_table(
        ["Role", "Main purpose", "Outcome"],
        [
            ("Patient", "Search care centers, book OP, request services, view appointments, records, reminders, bills, reports, and payments.", "Less confusion, less waiting, one place for care status."),
            ("Hospital partner", "Manage profile, services, OP bookings, care routing, doctors, bills, reports, and payment status.", "Hospital staff control their own desk, like a restaurant managing incoming orders."),
            ("Admin", "Approve hospitals, monitor users/care activity, verify doctors, and review analytics.", "Admin governs trust and platform quality without doing hospital staff work."),
        ],
        [1.15 * inch, 3.05 * inch, 2.15 * inch],
        styles,
    )

    section("2. Healthcare Problems SmartHealth Targets")
    story += pdf_table(
        ["Problem", "Impact", "SmartHealth response"],
        [
            ("Unclear OP availability", "Patients travel without confirmed slot awareness and wait longer.", "Pre-book OP and show request/queue status."),
            ("Fragmented services", "Hospital, diagnostics, blood, pharmacy, and emergency help are searched separately.", "Marketplace brings care modules into one discovery flow."),
            ("No hospital-side request desk", "Patient requests are hard to track and staff cannot respond digitally.", "Each hospital gets a workspace for accept, reject, slot, bed, bill, report, and payment actions."),
            ("Unverified provider data", "Patients may see doctors or centers without trust signals.", "Admin approval for hospitals and doctor verification before public booking."),
            ("Scattered records", "Reports, bills, medicines, and follow-ups are not kept in one patient view.", "Patient dashboard keeps artifacts, downloads, payments, and notifications together."),
        ],
        [1.65 * inch, 2.2 * inch, 2.5 * inch],
        styles,
    )

    section("3. Role-Based Features")
    subsection("Patient")
    story += pdf_table(
        ["Feature", "Details"],
        [
            ("Care discovery", "Hospitals, OP, ambulance, diagnostics, blood, pharmacy, pregnancy support, and medicine help."),
            ("Booking/request flow", "Login is required before booking. Patients book OP or send care requests to a selected center."),
            ("Notifications", "Realtime updates when hospital staff accept, reject, upload bill/report, or receive payment."),
            ("Bills and reports", "Patients download bill/report images and pay uploaded amounts from the dashboard."),
        ],
        [1.55 * inch, 4.8 * inch],
        styles,
    )
    subsection("Hospital Partner")
    story += pdf_table(
        ["Feature", "Details"],
        [
            ("Hospital data", "Update profile, location, facility information, emergency beds, and service visibility."),
            ("OP requests", "Accept, reject, complete, and track patient OP bookings for the selected hospital."),
            ("Care routing", "Assign slot, bed, approved doctor, bill, and report details to care requests."),
            ("Billing console", "Upload bill/report images, enter bill amount, update payment status, and track paid earnings."),
            ("Doctor submission", "Submit doctors with qualification/certificate details for admin approval."),
        ],
        [1.55 * inch, 4.8 * inch],
        styles,
    )
    subsection("Admin")
    story += pdf_table(
        ["Feature", "Details"],
        [
            ("Hospital approvals", "Review partner applications and approve hospitals/centers."),
            ("Doctor verification", "Approve or reject hospital-submitted doctors after checking certificates."),
            ("User management", "View/manage patient accounts and monitor usage."),
            ("Finance analytics", "Track bill amounts, pending payments, refunds, paid earnings, and request volume."),
        ],
        [1.55 * inch, 4.8 * inch],
        styles,
    )

    section("4. End-to-End Working Flow")
    story += pdf_table(
        ["Step", "Actor", "Action", "System result"],
        [
            ("1", "Patient", "Registers or logs in without OTP.", "JWT session is created and role routing opens patient workspace."),
            ("2", "Patient", "Chooses hospital/doctor and submits OP/care request.", "Only approved doctors are bookable; request is linked to the hospital."),
            ("3", "Hospital", "Reviews incoming request.", "Staff accept, reject, complete, or route it."),
            ("4", "Hospital", "Assigns slot, bed, approved doctor, bill, and report details.", "Patient receives dashboard/socket update."),
            ("5", "Patient", "Downloads bill/report and pays.", "Payment status becomes PAID; earnings update for hospital/admin."),
            ("6", "Admin", "Approves hospitals and doctor submissions.", "Only trusted providers become public/bookable."),
        ],
        [0.45 * inch, 0.9 * inch, 2.45 * inch, 2.55 * inch],
        styles,
    )

    section("5. Doctor and Payment Workflows")
    para("Doctor workflow: Hospitals submit doctors; admins verify certificate details. PENDING doctors are visible only to the hospital and admin. APPROVED doctors become public and bookable. REJECTED doctors return with admin notes.")
    para("Payment workflow: Hospital uploads a bill amount and optional bill/report image. SmartHealth marks the request PAYMENT_DUE and notifies the patient. The patient pays from the dashboard, which stores amount paid, method, reference, paid time, and PAID status.")
    story += pdf_table(
        ["Status", "Meaning"],
        [
            ("NOT_REQUESTED", "No hospital bill uploaded yet."),
            ("PAYMENT_DUE", "Hospital bill is uploaded and patient can pay."),
            ("PAID", "Patient completed payment; amount counts toward earnings."),
            ("REFUND_REVIEW / REFUNDED", "Admin/hospital can track cancelled or rejected paid flows."),
        ],
        [1.8 * inch, 4.55 * inch],
        styles,
    )

    section("6. Architecture and Technology Stack")
    story += pdf_table(
        ["Layer", "Technology", "Purpose"],
        [
            ("Frontend", "React 19, Vite, React Router, Tailwind CSS, React Icons, Recharts", "Role-based UI, dashboards, charts, responsive interactions."),
            ("Backend", "Spring Boot 4, Java 21, Spring MVC, Spring Security, Spring Data JPA", "REST APIs, authentication, authorization, business rules."),
            ("Database", "MySQL with Flyway migrations", "Durable data, versioned schema changes, seeded centers."),
            ("Auth", "JWT with role authorities", "Patient, hospital, admin, doctor, and super-admin access."),
            ("Realtime", "Spring WebSocket, SockJS, STOMP", "Live request, bill/report, and payment notifications."),
            ("Testing/build", "Maven tests, ESLint, Vite build", "Backend behavior checks and production bundle validation."),
        ],
        [1.05 * inch, 2.2 * inch, 3.1 * inch],
        styles,
    )

    section("7. Database, Security, and Admin Setup")
    para("SmartHealth avoids hard-coded public dummy admin credentials. Register a normal user account, then promote that account manually in MySQL:")
    para("UPDATE users SET role = 'ROLE_ADMIN' WHERE email = 'your-admin-email@example.com';")
    story += pdf_table(
        ["Area", "Implementation"],
        [
            ("Doctor migration", "Adds approval status, certificate URL/details, and review notes. Seeded doctors are APPROVED."),
            ("Payment migration", "Adds payment status, amount paid, method, reference, and paid timestamp to care requests."),
            ("Access guards", "Hospitals manage only their own center; patients can access/pay only their own care requests."),
            ("OTP policy", "OTP verification removed. Login/register use email or phone plus password."),
        ],
        [1.5 * inch, 4.85 * inch],
        styles,
    )

    section("8. Interview Q&A")
    story += pdf_table(
        ["Question", "Strong answer"],
        [
            ("What is SmartHealth?", "A role-based healthcare marketplace where patients book/request care and hospitals manage requests through their own desk."),
            ("What problem does it solve?", "It reduces search confusion, uncertain waiting, scattered records, unverified doctor visibility, and disconnected billing/report workflows."),
            ("Why separate admin and hospital work?", "Admins govern trust and approvals; hospital staff manage doctors, slots, services, bills, and patient requests."),
            ("How are doctors verified?", "Hospitals submit doctors with certificate details. Admin approves or rejects them. Only approved doctors are public/bookable."),
            ("How do bills/reports reach patients?", "Hospital staff upload bill/report data; patient dashboard receives updates and provides download and pay actions."),
            ("How does payment affect earnings?", "When a patient pays, the care request becomes PAID and its amount contributes to hospital/admin earnings metrics."),
            ("How is authorization handled?", "JWT authentication plus Spring Security role rules guard patient, hospital, admin, doctor, and super-admin APIs."),
            ("What would you improve next?", "Real file storage, SMS/WhatsApp notifications, payment gateway, audit logs, pagination, monitoring, and cloud deployment."),
            ("Why did you remove OTP?", "The requested product flow uses normal email/phone and password login. Removing OTP also simplifies local development and avoids fake verification flows."),
            ("Why can only hospitals add doctors?", "Doctor data belongs to the hospital. Admin should verify and approve, but should not invent hospital staff or doctors on behalf of a real provider."),
            ("How do you prevent a hospital editing another hospital?", "Hospital profile and doctor APIs check the logged-in hospital partner's hospitalId before allowing updates."),
            ("How do you prevent booking unapproved doctors?", "Public doctor lists and booking queries filter doctors by APPROVED status, so PENDING and REJECTED doctors cannot receive OP bookings."),
            ("What is the difference between OP booking and care request?", "OP booking is a doctor appointment slot. Care request is a broader hospital request for OP, ambulance, diagnostics, blood, medicine, pregnancy care, or emergency support."),
            ("How are patients notified?", "Care request updates are published through websocket events and displayed in the patient dashboard as live hospital updates."),
            ("What is the hospital partner dashboard similar to?", "It works like a restaurant order console: incoming patient requests arrive, staff accept/reject, assign resources, and update the customer-facing status."),
            ("Why use role-based dashboards?", "Patients, hospitals, and admins have different responsibilities. Separate dashboards reduce confusion and protect sensitive actions."),
            ("How does the app improve trust?", "Hospitals and doctors go through approval flows, and patient-facing booking uses verified data instead of unmanaged entries."),
            ("How would you explain the project in one minute?", "SmartHealth is a healthcare marketplace that connects patients to hospitals and gives every hospital its own digital desk for OP requests, routing, bills, reports, and payments."),
            ("What is a high-risk area in the project?", "Medical documents and payments need strong validation, secure storage, audit logs, and production payment gateway integration before real deployment."),
            ("How can the project scale?", "Add pagination, indexed search, async notifications, cloud object storage, monitoring, backups, and horizontal backend deployment."),
        ],
        [2.0 * inch, 4.35 * inch],
        styles,
    )

    section("9. Future Scope")
    story += pdf_table(
        ["Area", "Expansion"],
        [
            ("Notifications", "SMS/email/WhatsApp updates for accepted OP, rejected requests, slots, bills, reports, and payment receipts."),
            ("Payments", "Payment gateway, refunds, invoice downloads, reconciliation, payouts, and commissions."),
            ("AI support", "Symptom triage, smart department matching, document summarization, and reminders."),
            ("Analytics", "Peak OP hours, no-show rate, wait time, doctor workload, bed demand, patient feedback."),
            ("Compliance", "Audit trail, consent capture, data retention, and role-specific access logs."),
        ],
        [1.5 * inch, 4.85 * inch],
        styles,
    )

    story.append(PageBreak())
    section("10. Demo and Presentation Script")
    para("A strong interview demo should show the complete role-based loop instead of only static screens. Start as a patient, create a request, switch to hospital desk, accept and upload bill/report, then return to patient dashboard to download and pay. Finish by showing admin verification and analytics.")
    story += pdf_table(
        ["Demo moment", "What to show", "What to say"],
        [
            ("Home and branding", "SmartHealth public home, hospitals, care modules, and partner entry.", "This is the public discovery surface for patients and healthcare partners."),
            ("Patient booking", "Login as patient, open hospital/doctor, submit OP or care request.", "The patient does not need to call multiple centers; the request goes to the selected hospital."),
            ("Hospital desk", "Open hospital partner dashboard and review incoming OP/care requests.", "Hospital staff own operational decisions: accept, reject, route, bill, report, and payment updates."),
            ("Bills and reports", "Upload bill amount/report URL and mark payment status.", "Patients receive the update in their dashboard and can download documents or pay."),
            ("Doctor approval", "Hospital submits doctor; admin approves or rejects.", "Doctors are not public until admin verifies certificates."),
            ("Admin analytics", "Show user, hospital, care, payment, and doctor approval metrics.", "Admin monitors platform trust and business operations without doing hospital staff work."),
        ],
        [1.45 * inch, 2.25 * inch, 2.65 * inch],
        styles,
    )

    section("11. Database and API Reference")
    story += pdf_table(
        ["Domain", "Important records", "Main APIs / behavior"],
        [
            ("Users and roles", "User account, role, password hash, patient profile fields, hospital link.", "Auth APIs create/login users and Spring Security maps roles to protected routes."),
            ("Hospitals", "Hospital profile, location, city, services, crowd status, beds, approval state.", "Public hospital APIs show centers; hospital-owned APIs update only the linked center."),
            ("Doctors", "Doctor profile, specialty, fee, schedule, certificate details, approval status, review notes.", "Hospital submits doctors; admin approves/rejects; public APIs show approved doctors only."),
            ("Appointments", "Patient, doctor, hospital, date, slot, token, status, symptoms.", "Patients book OP, hospitals accept/reject/complete, and dashboards show token/status."),
            ("Care requests", "Request type, hospital, patient, priority, slot, bed, bill, report, payment fields.", "Marketplace APIs create requests, route care, upload bill/report, pay, and publish notifications."),
            ("Migrations", "Flyway V1/V2/V3 schema changes and seed data.", "Schema evolves safely across machines without manual SQL drift."),
        ],
        [1.25 * inch, 2.55 * inch, 2.55 * inch],
        styles,
    )

    section("12. Testing and Production Readiness")
    story += pdf_table(
        ["Area", "Current readiness", "Next production hardening"],
        [
            ("Backend tests", "Maven tests cover doctor approval visibility, booking guards, and hospital ownership behavior.", "Add controller integration tests for payment gateway callbacks and upload validation."),
            ("Frontend checks", "ESLint and Vite build validate syntax, imports, and production bundle generation.", "Add Playwright/RTL tests for patient booking and hospital accept/reject/payment flows."),
            ("Security", "JWT, role guards, patient ownership checks, and hospital ownership checks are in place.", "Add audit logs, refresh tokens, rate limiting, and stronger password policies."),
            ("Files", "Bill/report URLs are supported for demo workflow.", "Move to cloud object storage with signed upload/download URLs and malware scanning."),
            ("Payments", "Payment status and earnings flow are represented in the app.", "Integrate Razorpay/Stripe/UPI gateway, refunds, reconciliation, invoices, and payout reports."),
            ("Observability", "Local logs and test/build outputs are available.", "Add centralized logging, metrics, error tracking, uptime checks, and database backups."),
        ],
        [1.45 * inch, 2.25 * inch, 2.65 * inch],
        styles,
    )

    section("13. Limitations, Risks, and Future Scope")
    story += pdf_table(
        ["Topic", "Current limitation", "Practical next step"],
        [
            ("Medical safety", "The app coordinates care but does not diagnose disease.", "Add clear disclaimers, clinical review workflows, and escalation protocols."),
            ("Legal compliance", "Healthcare data needs careful privacy handling before real production use.", "Implement consent, audit logs, retention policies, encryption, and access review."),
            ("Partner verification", "Certificate details can be entered, but automated document verification is not complete.", "Add document upload, admin review trail, expiry dates, and renewal reminders."),
            ("Emergency care", "Emergency routing is represented digitally but not connected to live ambulance/bed systems.", "Integrate partner APIs, dispatch workflows, and SLA alerts."),
            ("Search quality", "Seeded hospital discovery works for demo scale.", "Add geospatial search, filters, ranking, favorites, and review/feedback signals."),
            ("Scale", "The current app is suitable for project/demo deployment.", "Containerize, deploy to cloud, enable CDN/storage, production MySQL, backups, and CI/CD."),
        ],
        [1.35 * inch, 2.45 * inch, 2.55 * inch],
        styles,
    )

    section("14. Short Interview Pitch")
    para("SmartHealth is my full-stack healthcare marketplace project. It solves the common problem where patients do not know which hospital is available, how long OP will take, or where their bill/report updates are stored. The platform gives patients one place to request care and gives every hospital its own digital desk to manage incoming requests, doctors, slots, beds, bills, reports, and payments. Admins focus on trust: hospital approvals, doctor verification, users, analytics, and financial monitoring. The most important design decision is role separation, because real hospitals should manage their own operations while admins verify and monitor the platform.")

    def footer(canvas, doc_obj):
        canvas.saveState()
        canvas.setFont("Helvetica", 8)
        canvas.setFillColor(colors.HexColor("#576881"))
        canvas.drawString(0.75 * inch, 0.38 * inch, "SmartHealth Project Guide")
        canvas.drawRightString(7.75 * inch, 0.38 * inch, f"Page {doc_obj.page}")
        canvas.restoreState()

    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    print(PDF_PATH)


if __name__ == "__main__":
    build_document()
    build_pdf()
