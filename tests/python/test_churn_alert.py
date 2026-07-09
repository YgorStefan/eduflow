import pytest
from unittest.mock import patch, MagicMock
from datetime import datetime, timedelta, timezone

@pytest.fixture(autouse=True)
def mock_env(monkeypatch):
    monkeypatch.setenv("FIREBASE_PROJECT_ID", "test-project")
    monkeypatch.setenv("FIREBASE_CLIENT_EMAIL", "test@test.com")
    monkeypatch.setenv("FIREBASE_PRIVATE_KEY", "fake-key")
    monkeypatch.setenv("CLICKUP_API_TOKEN", "test-token")
    monkeypatch.setenv("CLICKUP_LIST_ID", "test-list")
    monkeypatch.setenv("SUPABASE_URL", "https://test.supabase.co")
    monkeypatch.setenv("SUPABASE_SERVICE_ROLE_KEY", "test-key")

def make_user_doc(days_ago: int, access_enabled: bool = True, supabase_id: str | None = "uuid-123"):
    last_login = datetime.now(timezone.utc) - timedelta(days=days_ago)
    mock = MagicMock()
    mock.id = "test@email.com"
    mock.to_dict.return_value = {
        "name": "Aluno Teste",
        "email": "test@email.com",
        "access_enabled": access_enabled,
        "last_login": last_login,
        "supabase_id": supabase_id,
    }
    return mock

def test_detects_inactive_users():
    with patch("scripts.churn_alert.db") as mock_db, \
         patch("scripts.churn_alert.create_clickup_task") as mock_task, \
         patch("scripts.churn_alert.log_to_supabase") as mock_log:

        mock_db.collection.return_value.stream.return_value = [
            make_user_doc(days_ago=8),
            make_user_doc(days_ago=3),
            make_user_doc(days_ago=10, access_enabled=False),
        ]

        from scripts.churn_alert import run
        run()

        assert mock_task.call_count == 1
        mock_task.assert_called_once_with("Aluno Teste", "test@email.com")
        mock_log.assert_called_once_with("test@email.com", mock_task.return_value, "uuid-123")

def test_skips_recently_active_users():
    with patch("scripts.churn_alert.db") as mock_db, \
         patch("scripts.churn_alert.create_clickup_task") as mock_task, \
         patch("scripts.churn_alert.log_to_supabase"):

        mock_db.collection.return_value.stream.return_value = [
            make_user_doc(days_ago=2),
            make_user_doc(days_ago=6),
        ]

        from scripts.churn_alert import run
        run()

        mock_task.assert_not_called()

def test_log_to_supabase_includes_student_id():
    with patch("scripts.churn_alert.supabase") as mock_sb, \
         patch("scripts.churn_alert.resolve_student_id", return_value="uuid-abc"):
        from scripts.churn_alert import log_to_supabase
        log_to_supabase("a@b.com", "task-1", "uuid-abc")
        mock_sb.table.assert_called_with("churn_alerts")
        mock_sb.table.return_value.insert.assert_called_once_with({
            "student_id": "uuid-abc",
            "clickup_task_id": "task-1",
        })
