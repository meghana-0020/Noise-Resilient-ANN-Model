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

# Import our custom modules
from utils.data_processor import IrisDataProcessor
from models.ann_models import ANNModel, ModelComparison
from utils.visualizations import IrisVisualizer

app = Flask(__name__)
CORS(app)

# Global variables to store models and data
data_processor = IrisDataProcessor()
visualizer = IrisVisualizer()
normal_model = None
noise_resilient_model = None
model_comparison = ModelComparison()

# Create directories for saving models and plots
os.makedirs('saved_models', exist_ok=True)
os.makedirs('plots', exist_ok=True)

@app.route('/api/data/load', methods=['GET'])
def load_data():
    """Load and return the Iris dataset"""
    try:
        df = data_processor.load_data()
        return jsonify({
            'status': 'success',
            'data': df.to_dict('records'),
            'columns': df.columns.tolist(),
            'shape': df.shape
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/data/prepare', methods=['POST'])
def prepare_data():
    """Prepare data for training"""
    try:
        params = request.get_json()
        test_size = params.get('test_size', 0.2)
        random_state = params.get('random_state', 42)
        
        X_train, X_test, y_train, y_test = data_processor.prepare_data(test_size, random_state)
        
        return jsonify({
            'status': 'success',
            'train_shape': X_train.shape,
            'test_shape': X_test.shape,
            'feature_names': data_processor.feature_names,
            'class_names': data_processor.class_names
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/data/prepare_noisy', methods=['POST'])
def prepare_noisy_data():
    """Prepare noisy data for training"""
    try:
        params = request.get_json()
        noise_type = params.get('noise_type', 'gaussian')
        noise_factor = params.get('noise_factor', 0.1)
        test_size = params.get('test_size', 0.2)
        random_state = params.get('random_state', 42)
        
        X_train, X_test, y_train, y_test = data_processor.prepare_noisy_data(
            noise_type, noise_factor, test_size, random_state
        )
        
        return jsonify({
            'status': 'success',
            'train_shape': X_train.shape,
            'test_shape': X_test.shape,
            'noise_type': noise_type,
            'noise_factor': noise_factor,
            'feature_names': data_processor.feature_names,
            'class_names': data_processor.class_names
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/train/normal', methods=['POST'])
def train_normal_model():
    """Train the normal ANN model"""
    try:
        global normal_model
        
        params = request.get_json()
        test_size = params.get('test_size', 0.2)
        random_state = params.get('random_state', 42)
        epochs = params.get('epochs', 100)
        batch_size = params.get('batch_size', 16)
        
        # Prepare data
        X_train, X_test, y_train, y_test = data_processor.prepare_data(test_size, random_state)
        
        # Split train into train and validation
        val_size = int(len(X_train) * 0.2)
        X_val = X_train[-val_size:]
        y_val = y_train[-val_size:]
        X_train = X_train[:-val_size]
        y_train = y_train[:-val_size]
        
        # Create and train model
        normal_model = ANNModel(model_type='normal')
        normal_model.build_normal_model(input_shape=(X_train.shape[1],))
        history = normal_model.train(X_train, y_train, X_val, y_val, epochs, batch_size)
        
        # Evaluate model
        results = normal_model.evaluate(X_test, y_test)
        
        return jsonify({
            'status': 'success',
            'model_type': 'normal',
            'training_history': {
                'accuracy': [float(x) for x in history.history['accuracy']],
                'val_accuracy': [float(x) for x in history.history['val_accuracy']],
                'loss': [float(x) for x in history.history['loss']],
                'val_loss': [float(x) for x in history.history['val_loss']]
            },
            'evaluation': results
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/train/noise_resilient', methods=['POST'])
def train_noise_resilient_model():
    """Train the noise-resilient ANN model"""
    try:
        global noise_resilient_model
        
        params = request.get_json()
        noise_type = params.get('noise_type', 'gaussian')
        noise_factor = params.get('noise_factor', 0.1)
        test_size = params.get('test_size', 0.2)
        random_state = params.get('random_state', 42)
        epochs = params.get('epochs', 100)
        batch_size = params.get('batch_size', 16)
        
        # Prepare noisy data
        X_train, X_test, y_train, y_test = data_processor.prepare_noisy_data(
            noise_type, noise_factor, test_size, random_state
        )
        
        # Split train into train and validation
        val_size = int(len(X_train) * 0.2)
        X_val = X_train[-val_size:]
        y_val = y_train[-val_size:]
        X_train = X_train[:-val_size]
        y_train = y_train[:-val_size]
        
        # Create and train model
        noise_resilient_model = ANNModel(model_type='noise_resilient')
        noise_resilient_model.build_noise_resilient_model(input_shape=(X_train.shape[1],))
        history = noise_resilient_model.train(X_train, y_train, X_val, y_val, epochs, batch_size)
        
        # Evaluate model
        results = noise_resilient_model.evaluate(X_test, y_test)
        
        return jsonify({
            'status': 'success',
            'model_type': 'noise_resilient',
            'noise_type': noise_type,
            'noise_factor': noise_factor,
            'training_history': {
                'accuracy': [float(x) for x in history.history['accuracy']],
                'val_accuracy': [float(x) for x in history.history['val_accuracy']],
                'loss': [float(x) for x in history.history['loss']],
                'val_loss': [float(x) for x in history.history['val_loss']]
            },
            'evaluation': results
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
        
        # Convert to numpy array and scale
        X = np.array([features])
        X_scaled = data_processor.scaler.transform(X)
        
        # Select model
        if model_type == 'normal' and normal_model:
            model = normal_model
        elif model_type == 'noise_resilient' and noise_resilient_model:
            model = noise_resilient_model
        else:
            return jsonify({'status': 'error', 'message': f'Model {model_type} not trained'}), 400
        
        # Make prediction
        prediction = model.predict(X_scaled)[0]
        probabilities = model.predict_proba(X_scaled)[0]
        
        return jsonify({
            'status': 'success',
            'prediction': int(prediction),
            'species': data_processor.class_names[prediction],
            'probabilities': [float(p) for p in probabilities],
            'confidence': float(max(probabilities))
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/compare', methods=['POST'])
def compare_models():
    """Compare performance of both models"""
    try:
        params = request.get_json()
        noise_factor = params.get('noise_factor', 0.1)
        test_size = params.get('test_size', 0.2)
        random_state = params.get('random_state', 42)
        
        if not normal_model or not noise_resilient_model:
            return jsonify({'status': 'error', 'message': 'Both models must be trained first'}), 400
        
        # Prepare test data (normal and noisy)
        _, X_test_normal, _, y_test_normal = data_processor.prepare_data(test_size, random_state)
        _, X_test_noisy, _, y_test_noisy = data_processor.prepare_noisy_data(
            'gaussian', noise_factor, test_size, random_state
        )
        
        # Compare models
        model_comparison.normal_model = normal_model
        model_comparison.noise_resilient_model = noise_resilient_model
        results = model_comparison.compare_models(X_test_normal, y_test_normal, X_test_noisy, y_test_noisy)
        
        return jsonify({
            'status': 'success',
            'comparison_results': results
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/visualize/training_curves', methods=['POST'])
def get_training_curves():
    """Get training curves visualization"""
    try:
        params = request.get_json()
        model_type = params.get('model_type', 'normal')
        
        if model_type == 'normal' and normal_model:
            model = normal_model
        elif model_type == 'noise_resilient' and noise_resilient_model:
            model = noise_resilient_model
        else:
            return jsonify({'status': 'error', 'message': f'Model {model_type} not trained'}), 400
        
        fig = model.plot_training_history()
        if fig is None:
            return jsonify({'status': 'error', 'message': 'No training history available'}), 400
        
        # Save figure to memory
        img_buffer = io.BytesIO()
        fig.savefig(img_buffer, format='png', dpi=150, bbox_inches='tight')
        img_buffer.seek(0)
        
        # Convert to base64
        img_base64 = base64.b64encode(img_buffer.getvalue()).decode()
        plt.close(fig)
        
        return jsonify({
            'status': 'success',
            'image': img_base64,
            'model_type': model_type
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
        
        # Get test data
        _, X_test, _, y_test = data_processor.prepare_data()
        
        # Evaluate to get confusion matrix
        results = model.evaluate(X_test, y_test)
        cm = results['confusion_matrix']
        
        # Plot confusion matrix
        fig = model.plot_confusion_matrix(np.array(cm))
        
        # Save figure to memory
        img_buffer = io.BytesIO()
        fig.savefig(img_buffer, format='png', dpi=150, bbox_inches='tight')
        img_buffer.seek(0)
        
        # Convert to base64
        img_base64 = base64.b64encode(img_buffer.getvalue()).decode()
        plt.close(fig)
        
        return jsonify({
            'status': 'success',
            'image': img_base64,
            'model_type': model_type,
            'confusion_matrix': cm
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/visualize/feature_distribution', methods=['GET'])
def get_feature_distribution():
    """Get feature distribution visualization"""
    try:
        df = data_processor.load_data()
        fig = visualizer.plot_feature_distribution(df)
        
        # Save figure to memory
        img_buffer = io.BytesIO()
        fig.savefig(img_buffer, format='png', dpi=150, bbox_inches='tight')
        img_buffer.seek(0)
        
        # Convert to base64
        img_base64 = base64.b64encode(img_buffer.getvalue()).decode()
        plt.close(fig)
        
        return jsonify({
            'status': 'success',
            'image': img_base64
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/visualize/decision_boundary', methods=['POST'])
def get_decision_boundary():
    """Get decision boundary visualization"""
    try:
        params = request.get_json()
        model_type = params.get('model_type', 'normal')
        
        if model_type == 'normal' and normal_model:
            model = normal_model
        elif model_type == 'noise_resilient' and noise_resilient_model:
            model = noise_resilient_model
        else:
            return jsonify({'status': 'error', 'message': f'Model {model_type} not trained'}), 400
        
        # Get data
        _, X_test, _, y_test = data_processor.prepare_data()
        
        # Plot decision boundary
        fig = visualizer.plot_decision_boundary_2d(model, X_test, y_test)
        
        # Save figure to memory
        img_buffer = io.BytesIO()
        fig.savefig(img_buffer, format='png', dpi=150, bbox_inches='tight')
        img_buffer.seek(0)
        
        # Convert to base64
        img_base64 = base64.b64encode(img_buffer.getvalue()).decode()
        plt.close(fig)
        
        return jsonify({
            'status': 'success',
            'image': img_base64,
            'model_type': model_type
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/visualize/comparison', methods=['POST'])
def get_model_comparison():
    """Get model comparison visualization"""
    try:
        if not model_comparison.results:
            return jsonify({'status': 'error', 'message': 'No comparison results available'}), 400
        
        fig = model_comparison.plot_comparison()
        if fig is None:
            return jsonify({'status': 'error', 'message': 'Failed to generate comparison plot'}), 400
        
        # Save figure to memory
        img_buffer = io.BytesIO()
        fig.savefig(img_buffer, format='png', dpi=150, bbox_inches='tight')
        img_buffer.seek(0)
        
        # Convert to base64
        img_base64 = base64.b64encode(img_buffer.getvalue()).decode()
        plt.close(fig)
        
        return jsonify({
            'status': 'success',
            'image': img_base64
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/models/save', methods=['POST'])
def save_models():
    """Save trained models"""
    try:
        params = request.get_json()
        model_type = params.get('model_type', 'all')
        
        saved_models = []
        
        if model_type in ['normal', 'all'] and normal_model:
            normal_model.save_model('saved_models/normal_model.h5')
            saved_models.append('normal_model.h5')
        
        if model_type in ['noise_resilient', 'all'] and noise_resilient_model:
            noise_resilient_model.save_model('saved_models/noise_resilient_model.h5')
            saved_models.append('noise_resilient_model.h5')
        
        # Save data processor
        data_processor.save_processor('saved_models/data_processor.pkl')
        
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
        params = request.get_json()
        model_type = params.get('model_type', 'all')
        
        loaded_models = []
        
        if model_type in ['normal', 'all']:
            if os.path.exists('saved_models/normal_model.h5'):
                global normal_model
                normal_model = ANNModel(model_type='normal')
                normal_model.load_model('saved_models/normal_model.h5')
                loaded_models.append('normal_model')
        
        if model_type in ['noise_resilient', 'all']:
            if os.path.exists('saved_models/noise_resilient_model.h5'):
                global noise_resilient_model
                noise_resilient_model = ANNModel(model_type='noise_resilient')
                noise_resilient_model.load_model('saved_models/noise_resilient_model.h5')
                loaded_models.append('noise_resilient_model')
        
        # Load data processor
        if os.path.exists('saved_models/data_processor.pkl'):
            data_processor.load_processor('saved_models/data_processor.pkl')
        
        return jsonify({
            'status': 'success',
            'loaded_models': loaded_models
        })
    except Exception as e:
        return jsonify({'status': 'error', 'message': str(e)}), 500

@app.route('/api/upload_csv', methods=['POST'])
def upload_csv():
    """Upload and process custom CSV data"""
    try:
        if 'file' not in request.files:
            return jsonify({'status': 'error', 'message': 'No file provided'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'status': 'error', 'message': 'No file selected'}), 400
        
        if file and file.filename.endswith('.csv'):
            # Read CSV
            df = pd.read_csv(file)
            
            # Validate columns
            required_columns = ['sepal_length', 'sepal_width', 'petal_length', 'petal_width']
            if not all(col in df.columns for col in required_columns):
                return jsonify({'status': 'error', 'message': 'Missing required columns'}), 400
            
            # Process data
            X = df[required_columns].values
            X_scaled = data_processor.scaler.transform(X)
            
            return jsonify({
                'status': 'success',
                'data_shape': df.shape,
                'columns': df.columns.tolist(),
                'sample_data': df.head().to_dict('records')
            })
        else:
            return jsonify({'status': 'error', 'message': 'Invalid file format'}), 400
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
