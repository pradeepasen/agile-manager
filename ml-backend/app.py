from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib
from pymongo import MongoClient
from bson import ObjectId

app = Flask(__name__)
CORS(app)

# ✅ MONGODB CONNECTION
# Using your Atlas connection string
MONGO_URI = "mongodb+srv://sherlinsilviaa23aim:sherlin14@cluster0.zsi0q.mongodb.net/sprintai?retryWrites=true&w=majority&appName=Cluster0"
client = MongoClient(MONGO_URI)
db = client['sprintai']
tasks_collection = db['tasks']

def serialize_task(task):
    """Helper to convert MongoDB ObjectId to string for JSON"""
    task['id'] = str(task['_id'])
    del task['_id']
    # Map 'title' to 'content' if your UI expects 'content'
    if 'title' in task:
        task['content'] = task['title']
    
    # Map MongoDB statuses to UI statuses if they differ
    # UI expects: 'todo', 'in-progress', 'done'
    status_map = {
        'To Do': 'todo',
        'In Progress': 'in-progress',
        'Done': 'done',
        'Review': 'in-progress' # Mapping Review to in-progress for now
    }
    if task.get('status') in status_map:
        task['status'] = status_map[task['status']]
    
    return task

@app.route('/')
def home():
    return jsonify({"status": "Online", "message": "ML Backend connected to MongoDB Atlas"}), 200

@app.route('/tasks', methods=['GET', 'POST'])
def handle_tasks():
    if request.method == 'POST':
        try:
            data = request.json
            task_data = {
                "title": data.get('title'),
                "points": data.get('points', 0),
                "priority": data.get('priority', 'Medium'),
                "status": data.get('status', 'To Do'),
                "assignedTo": "Unassigned",
                "team": "General"
            }
            result = tasks_collection.insert_one(task_data)
            return jsonify({"msg": "Task created", "id": str(result.inserted_id)}), 201
        except Exception as e:
            return jsonify({"error": str(e)}), 500
    
    try:
        # Fetch all tasks from MongoDB
        tasks_cursor = tasks_collection.find()
        tasks = [serialize_task(task) for task in tasks_cursor]
        return jsonify(tasks)
    except Exception as e:
        print(f"Error fetching tasks: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/tasks/<task_id>', methods=['PUT'])
def update_task(task_id):
    try:
        data = request.json
        new_status = data.get('status')
        
        # Map UI status back to MongoDB status
        reverse_map = {
            'todo': 'To Do',
            'in-progress': 'In Progress',
            'done': 'Done'
        }
        db_status = reverse_map.get(new_status, new_status)

        result = tasks_collection.update_one(
            {'_id': ObjectId(task_id)},
            {'$set': {'status': db_status}}
        )
        
        if result.matched_count:
            return jsonify({"msg": "Task updated in MongoDB", "id": task_id}), 200
        else:
            return jsonify({"msg": "Task not found"}), 404
    except Exception as e:
        print(f"Update error: {e}")
        return jsonify({"error": str(e)}), 500

# Placeholder for ML Prediction
@app.route('/predict-priority', methods=['POST'])
def predict_priority():
    print(f"Prediction requested for: {request.json}")
    data = request.json
    content = data.get('content', '')
    
    # Mock prediction logic (Replace with your actual model)
    if "emergency" in content.lower() or "fix" in content.lower():
        prediction = "High"
    elif "test" in content.lower() or "ui" in content.lower():
        prediction = "Medium"
    else:
        prediction = "Low"
    
    print(f"Predicted: {prediction}")
    return jsonify({"content": content, "predicted_priority": prediction})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001)
