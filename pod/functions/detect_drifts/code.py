#input_type_name: DetectDriftsInput
#output_type_name: DetectDriftsResult
#function_name: detect_drifts

import os
import json
import urllib.request
from datetime import datetime, date
from pydantic import BaseModel
from lemma_sdk import FunctionContext, Pod


class DetectDriftsInput(BaseModel):
    task_id: str


class DetectDriftsResult(BaseModel):
    ok: bool
    detected: list[str]
    resolved: list[str]


def get_query_items(res) -> list:
    if isinstance(res, dict):
        return res.get("items", [])
    if hasattr(res, "to_dict"):
        try:
            return res.to_dict().get("items", [])
        except Exception:
            pass
    if hasattr(res, "items"):
        return res.items
    return []


def generate_drift_details(pod: Pod, task_title: str, drift_type: str, status: str, due_date: str | None, progress: int | None) -> dict:
    try:
        conv = pod.conversations.create_for_agent(
            "drift-agent",
            title=f"Drift Analysis - {task_title}"
        )
        
        payload = {
            "title": task_title,
            "drift_type": drift_type,
            "status": status,
            "due_date": due_date,
            "progress": progress
        }
        
        conv_id = conv.get("id") if isinstance(conv, dict) else getattr(conv, "id", None)
        if not conv_id:
            raise RuntimeError("Failed to obtain conversation ID")

        pod.conversations.send(str(conv_id), json.dumps(payload))
        
        history = pod.conversations.messages(str(conv_id), limit=10)
        messages_list = history.items if hasattr(history, "items") else history
        if not isinstance(messages_list, list):
            messages_list = []

        for msg in reversed(messages_list):
            role = None
            text = None
            if isinstance(msg, dict):
                role = msg.get("role")
                text = msg.get("text") or msg.get("content") or msg.get("body")
            else:
                role = getattr(msg, "role", None)
                text = getattr(msg, "text", None) or getattr(msg, "content", None) or getattr(msg, "body", None)

            if role == "assistant" and text:
                try:
                    parsed = json.loads(text)
                    if isinstance(parsed, dict) and ("issue" in parsed or "description" in parsed) and "recovery_suggestions" in parsed:
                        return parsed
                except Exception:
                    pass
        raise RuntimeError("No valid assistant response JSON found in conversation history")
    except Exception as e:
        import traceback
        tb = traceback.format_exc()
        return {
            "description": f"Task '{task_title}' has drifted ({drift_type}). Error: {str(e)}\n\nTraceback:\n{tb}",
            "recovery_suggestions": ["Review task blockers.", "Re-estimate timelines.", "Adjust resources."]
        }


async def detect_drifts(ctx: FunctionContext, data: DetectDriftsInput) -> DetectDriftsResult:
    pod = Pod.from_env()
    task_id = data.task_id

    # 1. Fetch task details
    try:
        task = pod.table("tasks").get(task_id)
    except Exception:
        # Task might have been deleted, in which case resolve all active drifts
        res = pod.query(f"SELECT id FROM drifts WHERE task_id = '{task_id}' AND resolved = false")
        items = get_query_items(res)
        resolved_ids = []
        for item in items:
            item_id = item.get("id") if isinstance(item, dict) else getattr(item, "id", None)
            if item_id:
                pod.table("drifts").update(item_id, {"resolved": True})
                resolved_ids.append(item_id)
        return DetectDriftsResult(ok=True, detected=[], resolved=resolved_ids)

    if isinstance(task, dict):
        title = task.get("title", "Untitled Task")
        status = task.get("status", "todo")
        due_date = task.get("due_date")
        progress = task.get("progress")
        workspace_id = task.get("workspace_id")
    else:
        title = getattr(task, "title", "Untitled Task")
        status = getattr(task, "status", "todo")
        due_date = getattr(task, "due_date", None)
        progress = getattr(task, "progress", None)
        workspace_id = getattr(task, "workspace_id", None)

    # 2. Check deterministic drift conditions
    is_blocked = (status == "blocked")
    
    is_overdue = False
    if status != "done" and due_date:
        try:
            due_date_parsed = date.fromisoformat(due_date)
            if due_date_parsed < date.today():
                is_overdue = True
        except Exception:
            pass

    is_lagging = (status == "in_progress" and progress is not None and progress < 10)

    # Map conditions to drift types
    detected_drift_types = {}
    if is_blocked:
        detected_drift_types["dependency"] = {
            "severity": "high",
            "expected_state": "Status: todo or in_progress",
            "actual_state": "Status: blocked"
        }
    if is_overdue:
        detected_drift_types["deadline"] = {
            "severity": "critical",
            "expected_state": f"Completed by {due_date}",
            "actual_state": f"Overdue since {due_date}"
        }
    if is_lagging:
        detected_drift_types["scope"] = {
            "severity": "medium",
            "expected_state": "Progress: >= 10% when in progress",
            "actual_state": f"Progress: {progress}%"
        }

    # 3. Query existing active drifts for this task
    res = pod.query(f"SELECT id, drift_type FROM drifts WHERE task_id = '{task_id}' AND resolved = false")
    active_drifts_in_db = get_query_items(res)
    
    resolved_ids = []
    detected_ids = []

    # 4. Resolve drifts that are no longer active
    for item in active_drifts_in_db:
        db_drift_id = item.get("id") if isinstance(item, dict) else getattr(item, "id", None)
        db_drift_type = item.get("drift_type") if isinstance(item, dict) else getattr(item, "drift_type", None)
        if db_drift_id and db_drift_type:
            if db_drift_type not in detected_drift_types:
                pod.table("drifts").update(db_drift_id, {"resolved": True})
                resolved_ids.append(db_drift_id)

    # 5. Create new drifts if not already active
    existing_types = {item.get("drift_type") if isinstance(item, dict) else getattr(item, "drift_type", None) for item in active_drifts_in_db}
    existing_types = {t for t in existing_types if t is not None}
    
    for dtype, info in detected_drift_types.items():
        if dtype not in existing_types:
            ai_data = generate_drift_details(pod, title, dtype, status, due_date, progress)
            if isinstance(ai_data, dict) and "issue" in ai_data:
                full_description = json.dumps({
                    "issue": ai_data.get("issue"),
                    "impact": ai_data.get("impact", "High execution risk"),
                    "confidence": ai_data.get("confidence", 90),
                    "recovery_suggestions": ai_data.get("recovery_suggestions", [])
                })
            else:
                ai_desc = ai_data.get("description", f"Task '{title}' has drifted ({dtype}).") if isinstance(ai_data, dict) else str(ai_data)
                ai_recs = ai_data.get("recovery_suggestions", ["Review task details."]) if isinstance(ai_data, dict) else ["Review task details."]
                recs_text = "\n".join([f"- {rec}" for rec in ai_recs])
                full_description = f"{ai_desc}\n\nSuggested Recovery Actions:\n{recs_text}"

            new_drift = pod.table("drifts").create({
                "task_id": task_id,
                "drift_type": dtype,
                "severity": info["severity"],
                "detected_at": datetime.utcnow().isoformat() + "Z",
                "description": full_description,
                "expected_state": info["expected_state"],
                "actual_state": info["actual_state"],
                "resolved": False,
                "workflow_run_id": ctx.function_id
            })

            # Create notification and audit log on database triggers
            if workspace_id:
                import uuid
                issue_text = ai_data.get("issue") if isinstance(ai_data, dict) else ai_data
                if not issue_text:
                    issue_text = f"Task '{title}' has drifted ({dtype})."

                try:
                    pod.table("notifications").create({
                        "id": str(uuid.uuid4()),
                        "workspace_id": workspace_id,
                        "title": f"Drift Alert: {title}",
                        "message": str(issue_text),
                        "channel": "in_app",
                        "status": "unread"
                    })
                except Exception as e:
                    print(f"Failed to create notification inside Lemma function: {e}")

                try:
                    pod.table("audit_logs").create({
                        "id": str(uuid.uuid4()),
                        "workspace_id": workspace_id,
                        "action": "DRIFT_DETECTED",
                        "details": f"Auto-detected drift for '{title}': {issue_text}",
                        "timestamp": datetime.utcnow().isoformat() + "Z"
                    })
                except Exception as e:
                    print(f"Failed to create audit log inside Lemma function: {e}")

            new_drift_id = new_drift.get("id") if isinstance(new_drift, dict) else getattr(new_drift, "id", None)
            if new_drift_id:
                detected_ids.append(new_drift_id)

    return DetectDriftsResult(
        ok=True,
        detected=detected_ids,
        resolved=resolved_ids
    )
