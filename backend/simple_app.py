from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import numpy as np
import pandas as pd
import io
import base64
import matplotlib
matplotlib.use('Agg')  # Use non-interactive backend
import matplotlib.pyplot as plt
import os
import json
from datetime import datetime
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import confusion_matrix, classification_report, accuracy_score
import joblib
import seaborn as sns

app = Flask(__name__)
CORS(app)

# Global variables
scaler = StandardScaler()
normal_model = None
noise_resilient_model = None
class_names = ['setosa', 'versicolor', 'virginica']
feature_names = ['sepal_length', 'sepal_width', 'petal_length', 'petal_width']

# Create directories
os.makedirs('saved_models', exist_ok=True)
os.makedirs('plots', exist_ok=True)

def add_gaussian_noise(data, noise_factor=0.1):
    """Add Gaussian noise to the data"""
    noisy_data = data + np.random.normal(0, noise_factor, data.shape)
    return noisy_data

def prepare_data(test_size=0.2, random_state=42):
    """Prepare data for training"""
    iris = load_iris()
    X = iris.data
    y = iris.target
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=test_size, random_state=random_state, stratify=y
    )
    
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    return X_train_scaled, X_test_scaled, y_train, y_test

def prepare_noisy_data(noise_factor=0.1, test_size=0.2, random_state=42):
    """Prepare noisy data for training"""
    X_train, X_test, y_train, y_test = prepare_data(test_size, random_state)
    
    X_train_noisy = add_gaussian_noise(X_train, noise_factor)
    
    return X_train_noisy, X_test, y_train, y_test

@app.route('/api/data/load', methods=['GET'])
def load_data():
    """Load and return the Iris dataset"""
    try:
        iris = load_iris()
        df = pd.DataFrame(iris.data, columns=feature_names)
        df['target'] = iris.target
        df['species'] = [class_names[i] for i in iris.target]
        
        return jsonify({
            'status': 'success',
            'data': df.to_dict('records'),
            'columns': df.columns.tolist(),
            'shape': df.shape
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/train/normal', methods=['POST'])
def train_normal_model():
    """Train the normal ANN model"""
    try:
        global normal_model
        
        params = request.get_json()
        epochs = min(params.get('epochs', 100), 200)  # Limit epochs for demo
        
        X_train, X_test, y_train, y_test = prepare_data()
        
        # Create and train MLPClassifier
        normal_model = MLPClassifier(
            hidden_layer_sizes=(16, 8),
            activation='relu',
            solver='adam',
            max_iter=epochs,
            random_state=42
        )
        
        normal_model.fit(X_train, y_train)
        
        # Evaluate
        y_pred = normal_model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        cm = confusion_matrix(y_test, y_pred)
        
        return jsonify({
            'status': 'success',
            'model_type': 'normal',
            'evaluation': {
                'accuracy': accuracy,
                'confusion_matrix': cm.tolist(),
                'classification_report': classification_report(y_test, y_pred, target_names=class_names, output_dict=True)
            }
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/train/noise_resilient', methods=['POST'])
def train_noise_resilient_model():
    """Train the noise-resilient ANN model"""
    try:
        global noise_resilient_model
        
        params = request.get_json()
        epochs = min(params.get('epochs', 100), 200)
        noise_factor = params.get('noise_factor', 0.1)
        
        X_train, X_test, y_train, y_test = prepare_noisy_data(noise_factor)
        
        # Create and train more robust MLPClassifier
        noise_resilient_model = MLPClassifier(
            hidden_layer_sizes=(32, 16, 8),
            activation='relu',
            solver='adam',
            alpha=0.01,  # L2 regularization
            max_iter=epochs,
            random_state=42
        )
        
        noise_resilient_model.fit(X_train, y_train)
        
        # Evaluate
        y_pred = noise_resilient_model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        cm = confusion_matrix(y_test, y_pred)
        
        return jsonify({
            'status': 'success',
            'model_type': 'noise_resilient',
            'noise_factor': noise_factor,
            'evaluation': {
                'accuracy': accuracy,
                'confusion_matrix': cm.tolist(),
                'classification_report': classification_report(y_test, y_pred, target_names=class_names, output_dict=True)
            }
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/predict', methods=['POST'])
def make_prediction():
    """Make predictions using trained models"""
    try:
        params = request.get_json()
        features = params.get('features', [])
        model_type = params.get('model_type', 'normal')
        
        if len(features) != 4:
            return jsonify({'status': 'error', 'message': 'Exactly 4 features required'}), 400
        
        X = np.array([features])
        X_scaled = scaler.transform(X)
        
        if model_type == 'normal' and normal_model:
            model = normal_model
        elif model_type == 'noise_resilient' and noise_resilient_model:
            model = noise_resilient_model
        else:
            return jsonify({'status': 'error', 'message': f'Model {model_type} not trained'}), 400
        
        prediction = model.predict(X_scaled)[0]
        probabilities = model.predict_proba(X_scaled)[0]
        
        return jsonify({
            'status': 'success',
            'prediction': int(prediction),
            'species': class_names[prediction],
            'probabilities': [float(p) for p in probabilities],
            'confidence': float(max(probabilities))
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/visualize/confusion_matrix', methods=['POST'])
def get_confusion_matrix():
    """Get confusion matrix visualization"""
    try:
        params = request.get_json()
        model_type = params.get('model_type', 'normal')
        
        if model_type == 'normal' and normal_model:
            model = normal_model
        elif model_type == 'noise_resilient' and noise_resilient_model:
            model = noise_resilient_model
        else:
            return jsonify({'status': 'error', 'message': f'Model {model_type} not trained'}), 400
        
        # Get test data and predictions
        _, X_test, _, y_test = prepare_data()
        y_pred = model.predict(X_test)
        cm = confusion_matrix(y_test, y_pred)
        
        # Plot confusion matrix
        plt.figure(figsize=(8, 6))
        sns.heatmap(cm, annot=True, fmt='d', cmap='Blues',
                   xticklabels=class_names, yticklabels=class_names)
        plt.title(f'{model_type.title()} Model - Confusion Matrix')
        plt.xlabel('Predicted')
        plt.ylabel('Actual')
        
        # Save to memory
        img_buffer = io.BytesIO()
        plt.savefig(img_buffer, format='png', dpi=150, bbox_inches='tight')
        img_buffer.seek(0)
        
        img_base64 = base64.b64encode(img_buffer.getvalue()).decode()
        plt.close()
        
        return jsonify({
            'status': 'success',
            'image': img_base64,
            'model_type': model_type,
            'confusion_matrix': cm.tolist()
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/visualize/feature_distribution', methods=['GET'])
def get_feature_distribution():
    """Get feature distribution visualization"""
    try:
        iris = load_iris()
        df = pd.DataFrame(iris.data, columns=feature_names)
        df['species'] = [class_names[i] for i in iris.target]
        
        fig, axes = plt.subplots(2, 2, figsize=(12, 10))
        axes = axes.ravel()
        
        colors = ['#FF6B6B', '#4ECDC4', '#45B7D1']
        
        for i, feature in enumerate(feature_names):
            for j, class_name in enumerate(class_names):
                data = df[df['species'] == class_name][feature]
                axes[i].hist(data, alpha=0.7, label=class_name, 
                           color=colors[j], bins=15)
            
            axes[i].set_title(f'{feature.replace("_", " ").title()} Distribution')
            axes[i].set_xlabel(feature.replace("_", " ").title())
            axes[i].set_ylabel('Frequency')
            axes[i].legend()
            axes[i].grid(True, alpha=0.3)
        
        plt.tight_layout()
        
        img_buffer = io.BytesIO()
        fig.savefig(img_buffer, format='png', dpi=150, bbox_inches='tight')
        img_buffer.seek(0)
        
        img_base64 = base64.b64encode(img_buffer.getvalue()).decode()
        plt.close(fig)
        
        return jsonify({
            'status': 'success',
            'image': img_base64
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/compare', methods=['POST'])
def compare_models():
    """Compare performance of both models"""
    try:
        if not normal_model or not noise_resilient_model:
            return jsonify({'status': 'error', 'message': 'Both models must be trained first'}), 400
        
        # Prepare test data
        _, X_test, _, y_test = prepare_data()
        _, X_test_noisy, _, y_test_noisy = prepare_noisy_data(0.1)
        
        # Evaluate normal model
        normal_normal_acc = normal_model.score(X_test, y_test)
        normal_noisy_acc = normal_model.score(X_test_noisy, y_test_noisy)
        
        # Evaluate noise-resilient model
        resilient_normal_acc = noise_resilient_model.score(X_test, y_test)
        resilient_noisy_acc = noise_resilient_model.score(X_test_noisy, y_test_noisy)
        
        results = {
            'normal_model': {
                'normal_data': {'accuracy': normal_normal_acc},
                'noisy_data': {'accuracy': normal_noisy_acc}
            },
            'noise_resilient_model': {
                'normal_data': {'accuracy': resilient_normal_acc},
                'noisy_data': {'accuracy': resilient_noisy_acc}
            }
        }
        
        return jsonify({
            'status': 'success',
            'comparison_results': results
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/models/save', methods=['POST'])
def save_models():
    """Save trained models"""
    try:
        saved_models = []
        
        if normal_model:
            joblib.dump(normal_model, 'saved_models/normal_model.pkl')
            saved_models.append('normal_model.pkl')
        
        if noise_resilient_model:
            joblib.dump(noise_resilient_model, 'saved_models/noise_resilient_model.pkl')
            saved_models.append('noise_resilient_model.pkl')
        
        joblib.dump(scaler, 'saved_models/scaler.pkl')
        
        return jsonify({
            'status': 'success',
            'saved_models': saved_models
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/models/load', methods=['POST'])
def load_models():
    """Load saved models"""
    try:
        global normal_model, noise_resilient_model, scaler
        
        loaded_models = []
        
        if os.path.exists('saved_models/normal_model.pkl'):
            normal_model = joblib.load('saved_models/normal_model.pkl')
            loaded_models.append('normal')
        
        if os.path.exists('saved_models/noise_resilient_model.pkl'):
            noise_resilient_model = joblib.load('saved_models/noise_resilient_model.pkl')
            loaded_models.append('noise_resilient')
        
        if os.path.exists('saved_models/scaler.pkl'):
            scaler = joblib.load('saved_models/scaler.pkl')
        
        return jsonify({
            'status': 'success',
            'loaded_models': loaded_models
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'models_trained': {
            'normal': normal_model is not None,
            'noise_resilient': noise_resilient_model is not None
        }
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
