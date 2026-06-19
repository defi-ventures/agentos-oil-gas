import os
import json
import asyncio
from typing import Dict, List, Any, Optional
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Query, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, JSONResponse
from pydantic import BaseModel

from backend.knowledge_graph import kg
from backend.rbac import RBACGateway
from backend.mock_systems import crm_system, task_system
from backend.mcp import mcp_server
from backend.voice_memo import VoiceMemoProcessor
from backend.audio_stream import AudioStreamEngine
from backend.post_call import PostCallEngine

app = FastAPI(
    title="StealthWing AI",
    description="Standalone Enterprise Meeting Intelligence & Ambient Voice Memo Server",
    version="3.0.0"
)

# Enable CORS for Tauri desktop/mobile wrappers and localhost development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/", response_class=HTMLResponse)
def read_root():
    index_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend", "index.html")
    if os.path.exists(index_path):
        with open(index_path, "r") as f:
            return HTMLResponse(content=f.read())
    return HTMLResponse(content="<h1>StealthWing AI Backend operational.</h1><p>Frontend template not found.</p>")

# Active WebSockets Tracking
class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, session_id: str, websocket: WebSocket):
        await websocket.accept()
        if session_id not in self.active_connections:
            self.active_connections[session_id] = []
        self.active_connections[session_id].append(websocket)

    def disconnect(self, session_id: str, websocket: WebSocket):
        if session_id in self.active_connections:
            self.active_connections[session_id].remove(websocket)
            if not self.active_connections[session_id]:
                del self.active_connections[session_id]

    async def broadcast_to_session(self, session_id: str, message: Dict[str, Any]):
        if session_id in self.active_connections:
            for connection in self.active_connections[session_id]:
                try:
                    await connection.send_json(message)
                except Exception:
                    pass

manager = ConnectionManager()

# Pydantic Schemas for API payloads
class VoiceMemoInput(BaseModel):
    text: str
    user_role: str # 'sales', 'engineering', 'executive'
    user_email: str
    keep_private: bool = False

class StartSessionInput(BaseModel):
    meeting_link: str
    user_role: str
    user_email: str

# --- CORE ENDPOINTS ---

@app.get("/api/health")
def health_check():
    return {"status": "operational", "version": "3.0.0", "db": "SQLite3 (Connected)"}

@app.get("/api/knowledge-graph")
def get_knowledge_graph(role: str = "executive"):
    """
    Returns the knowledge graph visualization data, filtered by active user RBAC role.
    This guarantees that unauthorized nodes or property keys are never leaked to the client.
    """
    raw_graph = kg.export_graph_visualization()
    sanitized_nodes = RBACGateway.sanitize_context_payload(role, raw_graph["nodes"])
    
    # Filter links to only connect visible nodes
    visible_node_ids = {n["id"] for n in sanitized_nodes if n.get("properties", {}).get("_error") != "ACCESS_DENIED"}
    sanitized_links = [
        link for link in raw_graph["links"]
        if link["source"] in visible_node_ids and link["target"] in visible_node_ids
    ]
    
    return {
        "nodes": sanitized_nodes,
        "links": sanitized_links
    }

@app.post("/api/voice-memo")
def process_voice_memo(payload: VoiceMemoInput):
    """Processes a spontaneous ambient dictation memo and fires automations."""
    try:
        result = VoiceMemoProcessor.process_memo(
            text=payload.text,
            user_role=payload.user_role,
            user_email=payload.user_email,
            keep_private=payload.keep_private
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/session/start")
def start_meeting_session(payload: StartSessionInput):
    """
    Simulates spawning an AgentCall headless bot container to join Zoom/Meet/Teams,
    assigning a local session_id to begin real-time WebSocket ingestion.
    """
    import uuid
    session_id = f"sess_{str(uuid.uuid4())[:8]}"
    
    # Register the session bot in the local knowledge graph
    kg.upsert_node(
        node_id=f"session_{session_id}",
        node_type="meeting",
        label=f"Active Call: {payload.meeting_link.split('/')[-1] or 'Enterprise Sync'}",
        properties={
            "meeting_link": payload.meeting_link,
            "initiated_by": payload.user_email,
            "status": "Active",
            "bot_status": "AgentCall Headless Container Spawned"
        }
    )
    
    return {
        "session_id": session_id,
        "status": "connected",
        "bot": "AgentCall-Bot-v1.4",
        "instructions": f"Establish WebSocket client connection to /ws/stream/{session_id}?role={payload.user_role}"
    }

@app.post("/api/session/{session_id}/wrapup")
def wrapup_meeting_session(session_id: str, role: str = "executive"):
    """
    Triggers the post-call execution loop immediately (usually within 90 seconds of bot leaving room).
    """
    try:
        result = PostCallEngine.process_session_wrapup(session_id, role)
        # Update session node in graph
        kg.upsert_node(
            node_id=f"session_{session_id}",
            node_type="meeting",
            label=f"Call Summary: {session_id}",
            properties={
                "status": "Completed",
                "summary": "Processed via Post-Call Push Engine",
                "pushed_to_crm": result["crm_push_success"],
                "pushed_to_tasks": result["task_push_success"]
            }
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- MODEL CONTEXT PROTOCOL (MCP) INTERFACE ---

@app.post("/api/mcp")
def mcp_endpoint(payload: Dict[str, Any], role: str = Query("executive")):
    """
    Standard JSON-RPC 2.0 endpoint implementing the Model Context Protocol (MCP).
    Enables enterprise LLMs to securely call tools inside the company's local firewall.
    """
    try:
        response = mcp_server.handle_json_rpc(payload, role)
        return response
    except Exception as e:
        return {
            "jsonrpc": "2.0",
            "error": {"code": -32603, "message": f"Internal MCP server error: {str(e)}"},
            "id": payload.get("id")
        }

@app.get("/api/mcp/tools")
def list_mcp_tools():
    """Returns the list of secure tools offered by the local MCP server."""
    return {"tools": mcp_server.list_tools()}

# --- LIVE REAL-TIME AUDIO WEBSOCKET STREAM ---

@app.websocket("/ws/stream/{session_id}")
async def websocket_stream_endpoint(websocket: WebSocket, session_id: str, role: str = "executive"):
    """
    WebSocket endpoint that receives audio transcription streams (simulating WebRTC audio chunks),
    passes them to the AudioStreamEngine, and returns real-time coaching HUD updates <500ms.
    """
    await manager.connect(session_id, websocket)
    print(f"[WS CLIENT CONNECTED] Session {session_id} connected. Role scope: {role}")
    
    # Send initialization message
    await websocket.send_json({
        "type": "INIT",
        "system_prompt": RBACGateway.generate_sanitized_system_prompt(role),
        "message": f"Connected to StealthWing HUD stream. Session ID: {session_id} - Monitoring..."
    })
    
    try:
        while True:
            # Expected payload: {"speaker": "...", "text": "..."}
            data = await websocket.receive_text()
            try:
                payload = json.loads(data)
                speaker = payload.get("speaker", "Unknown")
                text = payload.get("text", "")
                
                if text:
                    # Process the transcription block through transcription & RAG engine
                    response = AudioStreamEngine.process_transcription_segment(
                        speaker=speaker,
                        text=text,
                        user_role=role,
                        session_id=session_id
                    )
                    
                    # Broadcast the feedback to everyone in the HUD panel
                    await manager.broadcast_to_session(session_id, {
                        "type": "TRANSCRIPTION_UPDATE",
                        "data": response
                    })
            except json.JSONDecodeError:
                await websocket.send_json({"type": "ERROR", "message": "Invalid JSON text payload received"})
                
    except WebSocketDisconnect:
        manager.disconnect(session_id, websocket)
        print(f"[WS CLIENT DISCONNECTED] Session {session_id} closed.")

# --- SYSTEM METRICS & LOGS FOR DEVELOPERS/DEMO ---

@app.get("/api/mock/crm/logs")
def get_crm_logs():
    return {
        "deals": crm_system.deals,
        "logs": crm_system.events_log
    }

@app.get("/api/mock/tasks/logs")
def get_task_logs():
    return {
        "tasks": task_system.tasks,
        "logs": task_system.events_log
    }

@app.get("/api/mock/clear-db")
def clear_knowledge_graph_db():
    """Helper to reset database state for clean simulations."""
    if os.path.exists(kg.db_path):
        os.remove(kg.db_path)
    kg.init_db()
    return {"status": "Database successfully reset to seeded mock values."}
