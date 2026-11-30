import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from datetime import datetime
from typing import List, Dict, Any, Optional

SMTP_HOST = os.getenv("SMTP_HOST", "")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM = os.getenv("SMTP_FROM", os.getenv("SMTP_USER", "notifications@transfactor.ai"))
FROM_NAME = os.getenv("SMTP_FROM_NAME", "TransFactor AI Notification")

LOGS_DIR = os.path.join(os.path.dirname(__file__), "..", "logs")
NOTIFICATION_LOG_PATH = os.path.join(LOGS_DIR, "email_notifications.log")

def log_email_locally(to_email: str, subject: str, html_content: str):
    """Fallback logger when SMTP credentials are not configured."""
    try:
        os.makedirs(LOGS_DIR, exist_ok=True)
        with open(NOTIFICATION_LOG_PATH, "a", encoding="utf-8") as f:
            f.write(f"\n{'='*70}\n")
            f.write(f"TIMESTAMP: {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC')}\n")
            f.write(f"TO: {to_email}\n")
            f.write(f"SUBJECT: {subject}\n")
            f.write(f"STATUS: Dispatched to Local Notification Log (SMTP not configured or in dev mode)\n")
            f.write(f"{'-'*70}\n")
            f.write(f"{html_content}\n")
            f.write(f"{'='*70}\n")
        print(f"[Email Notification] Logged notification to {to_email} in {NOTIFICATION_LOG_PATH}")
    except Exception as e:
        print(f"[Email Notification Error] Could not write local log: {e}")

def send_email_notification(to_email: str, subject: str, html_content: str, text_content: Optional[str] = None):
    """
    Sends an email notification via configured SMTP.
    Falls back gracefully to local log file if SMTP is not configured.
    """
    if not to_email or "@" not in to_email:
        print(f"[Email Service] Skipping notification: invalid email address '{to_email}'")
        return False

    # Check if SMTP is configured
    if not SMTP_HOST or not SMTP_USER or not SMTP_PASSWORD:
        print(f"[Email Service] SMTP credentials not set. Recording notification for {to_email} locally.")
        log_email_locally(to_email, subject, html_content)
        return True

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"{FROM_NAME} <{SMTP_FROM}>"
        msg["To"] = to_email

        if text_content:
            msg.attach(MIMEText(text_content, "plain"))
        msg.attach(MIMEText(html_content, "html"))

        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15) as server:
            server.ehlo()
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.sendmail(SMTP_FROM, [to_email], msg.as_string())

        print(f"[Email Service] Successfully sent notification to {to_email} via SMTP")
        return True
    except Exception as e:
        print(f"[Email Service Error] Failed to send via SMTP: {e}. Falling back to local logging.")
        log_email_locally(to_email, subject, html_content)
        return False

def send_job_completion_email(
    to_email: str,
    job_id: str,
    filename: str,
    total_sequences: int,
    tf_count: int,
    top_families: List[str] = None,
    dashboard_url: str = "http://localhost:5173"
):
    """
    Constructs and dispatches a comprehensive Job Completion Email to the user.
    """
    if not to_email:
        return False

    nontf_count = max(0, total_sequences - tf_count)
    tf_percentage = round((tf_count / total_sequences * 100), 1) if total_sequences > 0 else 0
    top_fam_str = ", ".join(top_families[:5]) if top_families else "Diverse Plant Regulatory Families"
    timestamp_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")

    subject = f"TransFactor AI: Analysis Complete for '{filename}' [Job #{job_id[:8]}]"

    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="utf-8">
        <style>
            body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b; }}
            .container {{ max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); }}
            .header {{ background: linear-gradient(135deg, #0f4c81 0%, #1e3a8a 100%); color: #ffffff; padding: 32px 24px; text-align: center; }}
            .header h1 {{ margin: 0 0 8px 0; font-size: 24px; letter-spacing: -0.5px; }}
            .header p {{ margin: 0; opacity: 0.9; font-size: 14px; }}
            .badge {{ display: inline-block; background-color: #10b981; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; margin-top: 12px; }}
            .content {{ padding: 28px 24px; }}
            .stat-grid {{ display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 20px 0; }}
            .stat-card {{ background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; text-align: center; }}
            .stat-val {{ font-size: 22px; font-weight: 700; color: #0f4c81; margin-bottom: 4px; }}
            .stat-lbl {{ font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; }}
            .info-box {{ background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px; margin-bottom: 24px; }}
            .info-box h3 {{ margin: 0 0 6px 0; font-size: 14px; color: #166534; }}
            .info-box p {{ margin: 0; font-size: 13px; color: #15803d; }}
            .btn {{ display: block; width: fit-content; margin: 24px auto 0 auto; background-color: #0f4c81; color: #ffffff !important; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-weight: 600; font-size: 14px; }}
            .footer {{ background-color: #f1f5f9; padding: 16px 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>TransFactor AI</h1>
                <p>Plant Transcription Factor Classification Engine</p>
                <div class="badge">Job Completed Successfully</div>
            </div>
            
            <div class="content">
                <p>Hello,</p>
                <p>Your sequence analysis job for <strong>{filename}</strong> has completed processing through the Meta ESM-2 deep learning inference pipeline.</p>
                
                <div class="stat-grid">
                    <div class="stat-card">
                        <div class="stat-val">{total_sequences}</div>
                        <div class="stat-lbl">Total Sequences</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-val" style="color: #059669;">{tf_count}</div>
                        <div class="stat-lbl">Plant TFs Found</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-val" style="color: #64748b;">{nontf_count}</div>
                        <div class="stat-lbl">Non-TF Sequences</div>
                    </div>
                </div>

                <div class="info-box">
                    <h3>Identified Regulatory Families</h3>
                    <p><strong>Top Families:</strong> {top_fam_str}</p>
                    <p style="margin-top: 4px;"><strong>TF Positive Rate:</strong> {tf_percentage}% of total submitted dataset</p>
                </div>

                <p style="font-size: 13px; color: #64748b;">
                    <strong>Job Identifier:</strong> {job_id}<br>
                    <strong>Completed At:</strong> {timestamp_str}
                </p>

                <a href="{dashboard_url}/history" class="btn">View & Download Results</a>
            </div>

            <div class="footer">
                TransFactor AI &bull; Automated Plant Genomic Analysis Pipeline &bull; Do not reply to this email
            </div>
        </div>
    </body>
    </html>
    """

    text_content = f"""
    TransFactor AI: Analysis Complete
    ==================================================
    Your analysis job for '{filename}' is complete!

    Job ID: {job_id}
    Timestamp: {timestamp_str}

    Summary Results:
    - Total Sequences Analyzed: {total_sequences}
    - Transcription Factors Discovered: {tf_count} ({tf_percentage}%)
    - Non-TF Sequences: {nontf_count}
    - Top Identified Families: {top_fam_str}

    You can download and review the complete prediction results on the TransFactor AI Dashboard.
    """

    return send_email_notification(to_email, subject, html_content, text_content)
