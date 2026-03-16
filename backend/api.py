import os
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from moore_machine import parking_machine
import graph_generator

app = FastAPI(title="Autonomous Intelligent Parking System Simulator API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class InputEvent(BaseModel):
    event: str

@app.post("/process_event")
def process_event(event_obj: InputEvent):
    success = parking_machine.process_input(event_obj.event)
    return {"success": success, "state": parking_machine.get_state()}

@app.post("/enter_car")
def enter_car():
    if parking_machine.available_slots == 0:
        parking_machine.process_input('car_arrives_entry')
        state = parking_machine.get_state()
        parking_machine.process_input('car_leaves_entry')
        return {"success": False, "message": "Parking Full", "state": state}
        
    parking_machine.process_input('car_arrives_entry')
    parking_machine.process_input('ticket_taken')
    parking_machine.process_input('car_enters_lot')
    return {"success": True, "state": parking_machine.get_state()}

@app.post("/exit_car")
def exit_car():
    parking_machine.process_input('car_arrives_exit')
    parking_machine.process_input('ticket_paid')
    parking_machine.process_input('car_exits_lot')
    return {"success": True, "state": parking_machine.get_state()}

@app.post("/reset")
def reset():
    parking_machine.reset()
    return {"success": True, "state": parking_machine.get_state()}

@app.get("/state")
def get_state():
    return parking_machine.get_state()
    
@app.get("/generate-diagram")
def generate_diagram(format: str = "png"):
    valid_formats = ["png", "svg", "pdf"]
    if format not in valid_formats:
        raise HTTPException(status_code=400, detail="Invalid format")
    try:
        # Save in a temporary/static directory so it can be served
        filepath = graph_generator.generate_moore_graph(filename="moore_machine_graph", format=format)
        
        # Verify if file exists
        if not os.path.exists(filepath):
            raise HTTPException(status_code=500, detail="Failed to generate diagram")
            
        return FileResponse(filepath)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
