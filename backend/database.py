import sqlite3

DB_FILE = "leads.db"


def get_connection():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row  # lets us access columns by name
    return conn


def init_db():
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS leads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT,
                source TEXT,
                message TEXT NOT NULL,
                classification TEXT,
                suggested_reply TEXT,
                contacted INTEGER DEFAULT 0,
                created_at TEXT DEFAULT (datetime('now'))
            )
        """)


def insert_lead(name, email, phone, source, message, classification, suggested_reply):
    with get_connection() as conn:
        cursor = conn.execute(
            """INSERT INTO leads (name, email, phone, source, message, classification, suggested_reply)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (name, email, phone, source, message, classification, suggested_reply)
        )
        return cursor.lastrowid


def get_all_leads(classification_filter=None):
    with get_connection() as conn:
        if classification_filter:
            rows = conn.execute(
                "SELECT * FROM leads WHERE classification = ? ORDER BY created_at DESC",
                (classification_filter,)
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM leads ORDER BY created_at DESC"
            ).fetchall()
        return [dict(row) for row in rows]


def mark_contacted(lead_id):
    with get_connection() as conn:
        conn.execute(
            "UPDATE leads SET contacted = 1 WHERE id = ?",
            (lead_id,)
        )
