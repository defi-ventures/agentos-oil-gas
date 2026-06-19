import re
from datetime import datetime, timedelta
from typing import Dict, Any, List
from backend.knowledge_graph import kg
from backend.mock_systems import crm_system, task_system
from backend.rbac import RBACGateway

class VoiceMemoProcessor:
    @staticmethod
    def process_memo(text: str, user_role: str, user_email: str, keep_private: bool = False) -> Dict[str, Any]:
        """
        Processes a dictated voice memo, extracts intents, executes automated system 
        connectors (CRM & Jira/Linear), updates the Knowledge Graph, and returns the list of actions.
        """
        print(f"[VOICE MEMO RECEIVED] Dictation text: '{text}' (Role: {user_role}, Email: {user_email})")
        
        # Initialize execution report
        actions_taken = []
        knowledge_updates = []
        
        memo_id = f"memo_{int(datetime.now().timestamp())}"
        if not keep_private:
            # Save Voice Memo itself to Knowledge Graph (DEFAULT)
            kg.upsert_node(
                node_id=memo_id,
                node_type="memo",
                label=f"Voice Memo - {datetime.now().strftime('%Y-%m-%d %H:%M')}",
                properties={
                    "dictation_text": text,
                    "recorded_by": user_email,
                    "status": "Processed"
                }
            )
            kg.upsert_edge(source=memo_id, target="contact_eric" if "eric" in user_email else "contact_sarah", edge_type="RECORDED_BY")
            knowledge_updates.append(f"Saved Voice Memo node '{memo_id}' linked to author.")
        else:
            knowledge_updates.append("PRIVATE MODE ACTIVE: Bypassed database write. Memo not saved to Knowledge Graph.")

        # Intent parsing regex & keyword rules
        # Example text: "Hey, just wrapped up with Sarah from Acme. She wants to see a preview of the new mainnet staging layout by next Tuesday. Eric, let's map out a task for this and make sure it doesn't overlap with our core security audit timeline."
        
        # 1. Identify Client Entity (e.g. Acme, Globex)
        client_match = re.search(r'\b(acme|globex)\b', text, re.IGNORECASE)
        client_name = client_match.group(1).title() if client_match else "Acme" # Default fallback for simulation
        deal_id = f"deal_{client_name.lower()}_mainnet" if client_name.lower() == "acme" else f"deal_{client_name.lower()}_audit"
        
        # 2. Identify Assignee (e.g. Eric, Bob)
        assignee_match = re.search(r'\b(eric|bob)\b', text, re.IGNORECASE)
        assignee_name = assignee_match.group(1).title() if assignee_match else "Eric"
        assignee_email = "eric@stealthwing.com" if assignee_name == "Eric" else "bob@acme.com"

        # 3. Identify Date or Deadline (e.g. next Tuesday)
        # In a real environment, we would use parsed dates.
        # For our 2026-06-20 (Saturday) baseline: Next Tuesday is June 23, 2026.
        due_date = "2026-06-23"
        if "next tuesday" in text.lower():
            due_date = "2026-06-23"
        elif "friday" in text.lower():
            due_date = "2026-06-26"
        
        # Let's perform RBAC Checks
        has_crm_rights = RBACGateway.is_node_accessible(user_role, "deal")
        has_dev_rights = RBACGateway.is_node_accessible(user_role, "task")

        # ACTION A: CRM Integration (Log interaction notes)
        if keep_private:
            actions_taken.append({
                "system": "CRM",
                "action": "BYPASSED",
                "details": "Private mode active. Sync to enterprise CRM bypassed."
            })
        elif has_crm_rights:
            crm_note = f"Voice Memo Dictation: '{text}'"
            crm_system.add_note_to_deal(deal_id, crm_note)
            actions_taken.append({
                "system": "CRM",
                "action": "ADD_NOTE",
                "deal_id": deal_id,
                "details": f"Added interaction memo log to CRM Deal '{deal_id}'."
            })
            
            # Connect the Voice Memo to the Deal Node in the core Knowledge Graph
            kg.upsert_edge(source=memo_id, target=deal_id, edge_type="DISCUSSED_IN")
            knowledge_updates.append(f"Linked Memo to CRM Deal node '{deal_id}' in graph.")
        else:
            actions_taken.append({
                "system": "CRM",
                "action": "BLOCKED",
                "details": f"Unauthorized. User role '{user_role.upper()}' lacks CRM write clearance."
            })

        # ACTION B: Task Manager Integration (Create bug/sprint task)
        if keep_private:
            actions_taken.append({
                "system": "Task Manager",
                "action": "BYPASSED",
                "details": "Private mode active. Sync to task backlogs bypassed."
            })
        elif has_dev_rights:
            task_title = f"Prepare mainnet staging layout preview for {client_name}" if "preview" in text.lower() else f"Follow-up task for {client_name}"
            task_id = task_system.create_task(
                title=task_title,
                assignee=assignee_email,
                priority="High",
                due_date=due_date
            )
            actions_taken.append({
                "system": "Task Manager",
                "action": "CREATE_TASK",
                "task_id": task_id,
                "details": f"Automatically spun up Task: '{task_title}' (Due {due_date}, Assignee: {assignee_email})"
            })
            
            # Record task in the local Knowledge Graph
            kg.upsert_node(
                node_id=task_id,
                node_type="task",
                label=task_title,
                properties={
                    "status": "Todo",
                    "priority": "High",
                    "assignee": assignee_email,
                    "due_date": due_date
                }
            )
            # Create edges to represent connections
            kg.upsert_edge(source=task_id, target=deal_id, edge_type="REQUIRED_FOR")
            kg.upsert_edge(source=memo_id, target=task_id, edge_type="GENERATED_TASK")
            
            # Check for core security audit overlap warning
            # "task_security_audit" runs till 2026-06-30. If this new task has a conflict or overlap, flag it:
            if "audit" in text.lower():
                audit_node = kg.get_node("task_security_audit")
                if audit_node:
                    kg.upsert_edge(source=task_id, target="task_security_audit", edge_type="CONFLICTS_WITH", properties={"reason": "Overlapping schedule on lead developer"})
                    knowledge_updates.append("Flagged schedule conflict: new preview task overlaps with Core Security Audit.")
                    actions_taken[-1]["details"] += " [WARNING: Scheduled during core security audit stage 2]"
            
            knowledge_updates.append(f"Created Task node '{task_id}' in Knowledge Graph and wired edges.")
        else:
            actions_taken.append({
                "system": "Task Manager",
                "action": "BLOCKED",
                "details": f"Unauthorized. User role '{user_role.upper()}' lacks Engineering task write clearance."
            })

        # Contextual RAG Update simulation
        if not keep_private:
            actions_taken.append({
                "system": "Knowledge Graph Vector Index",
                "action": "UPSERT_EMBEDDING",
                "details": f"Indexed text chunks of memo {memo_id} for future retrieval (e.g. Q&A: 'What did I promise Sarah?')"
            })
        else:
            actions_taken.append({
                "system": "Knowledge Graph Vector Index",
                "action": "BYPASSED",
                "details": "Private mode active. Memo text excluded from neural RAG vector indexes."
            })

        return {
            "memo_id": memo_id,
            "actions": actions_taken,
            "knowledge_graph_updates": knowledge_updates
        }
