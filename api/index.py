from datetime import datetime, timezone
from zoneinfo import ZoneInfo, available_timezones

from flask import Flask, jsonify, request

app = Flask(__name__)


def _resolve(tz_name: str) -> ZoneInfo:
    """Resolve and validate a timezone name, raising ValueError if invalid."""
    return ZoneInfo(tz_name)


@app.get("/api/time")
def get_time():
    tz_name = request.args.get("tz", "UTC")
    try:
        tz = _resolve(tz_name)
    except Exception:
        return jsonify({"error": f"Invalid timezone: {tz_name}"}), 400

    now = datetime.now(tz)
    # ISO 8601 with offset (e.g. 2026-07-02T12:34:56+02:00)
    iso = now.isoformat(timespec="seconds")
    offset = now.strftime("%z")
    # Format offset as +HH:MM
    if len(offset) == 5:
        offset_label = f"{offset[:3]}:{offset[3:]}"
    else:
        offset_label = offset or "Z"

    return jsonify(
        {
            "iso": iso,
            "timezone": str(tz),
            "date": now.strftime("%A, %B %d, %Y"),
            "time": now.strftime("%H:%M:%S"),
            "hour": now.hour,
            "minute": now.minute,
            "second": now.second,
            "offset": offset_label,
        }
    )


@app.get("/api/timezones")
def get_timezones():
    return jsonify({"timezones": sorted(available_timezones())})


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "time": datetime.now(timezone.utc).isoformat()})


if __name__ == "__main__":
    app.run(debug=True)
