import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Dropout, BatchNormalization
from tensorflow.keras.regularizers import l2
from tensorflow.keras.callbacks import EarlyStopping, ReduceLROnPlateau
import numpy as np
import matplotlib.pyplot as plt
from sklearn.metrics import confusion_matrix, classification_report
import seaborn as sns
import joblib
import os

class ANNModel:
    def __init__(self, model_type='normal'):
        self.model_type = model_type
        self.model = None
        self.history = None
        self.class_names = ['setosa', 'versicolor', 'virginica']
        
    def build_normal_model(self, input_shape):
        """Build a normal ANN model"""
        self.model = Sequential([
            Dense(16, activation='relu', input_shape=input_shape),
            Dense(8, activation='relu'),
            Dense(3, activation='softmax')
        ])
        
        self.model.compile(
            optimizer='adam',
            loss='sparse_categorical_crossentropy',
            metrics=['accuracy']
        )
        
    def build_noise_resilient_model(self, input_shape):
        """Build a noise-resilient ANN model with dropout and regularization"""
        self.model = Sequential([
            Dense(32, activation='relu', input_shape=input_shape, 
                  kernel_regularizer=l2(0.01)),
            BatchNormalization(),
            Dropout(0.3),
            
            Dense(16, activation='relu', kernel_regularizer=l2(0.01)),
            BatchNormalization(),
            Dropout(0.3),
            
            Dense(8, activation='relu', kernel_regularizer=l2(0.01)),
            Dropout(0.2),
            
            Dense(3, activation='softmax')
        ])
        
        self.model.compile(
            optimizer='adam',
            loss='sparse_categorical_crossentropy',
            metrics=['accuracy']
        )
    
    def train(self, X_train, y_train, X_val, y_val, epochs=100, batch_size=16):
        """Train the model"""
        # Callbacks
        early_stopping = EarlyStopping(
            monitor='val_loss',
            patience=20,
            restore_best_weights=True
        )
        
        reduce_lr = ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.2,
            patience=10,
            min_lr=0.0001
        )
        
        # Train model
        self.history = self.model.fit(
            X_train, y_train,
            validation_data=(X_val, y_val),
            epochs=epochs,
            batch_size=batch_size,
            callbacks=[early_stopping, reduce_lr],
            verbose=1
        )
        
        return self.history
    
    def predict(self, X):
        """Make predictions"""
        predictions = self.model.predict(X)
        return np.argmax(predictions, axis=1)
    
    def predict_proba(self, X):
        """Get prediction probabilities"""
        return self.model.predict(X)
    
    def evaluate(self, X_test, y_test):
        """Evaluate the model"""
        loss, accuracy = self.model.evaluate(X_test, y_test, verbose=0)
        y_pred = self.predict(X_test)
        
        # Confusion matrix
        cm = confusion_matrix(y_test, y_pred)
        
        # Classification report
        report = classification_report(y_test, y_pred, 
                                     target_names=self.class_names, 
                                     output_dict=True)
        
        return {
            'loss': loss,
            'accuracy': accuracy,
            'confusion_matrix': cm.tolist(),
            'classification_report': report
        }
    
    def plot_training_history(self):
        """Plot training history"""
        if self.history is None:
            return None
        
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 4))
        
        # Accuracy plot
        ax1.plot(self.history.history['accuracy'], label='Training Accuracy')
        ax1.plot(self.history.history['val_accuracy'], label='Validation Accuracy')
        ax1.set_title('Model Accuracy')
        ax1.set_xlabel('Epoch')
        ax1.set_ylabel('Accuracy')
        ax1.legend()
        ax1.grid(True)
        
        # Loss plot
        ax2.plot(self.history.history['loss'], label='Training Loss')
        ax2.plot(self.history.history['val_loss'], label='Validation Loss')
        ax2.set_title('Model Loss')
        ax2.set_xlabel('Epoch')
        ax2.set_ylabel('Loss')
        ax2.legend()
        ax2.grid(True)
        
        plt.tight_layout()
        return fig
    
    def plot_confusion_matrix(self, cm):
        """Plot confusion matrix"""
        plt.figure(figsize=(8, 6))
        sns.heatmap(cm, annot=True, fmt='d', cmap='Blues',
                   xticklabels=self.class_names,
                   yticklabels=self.class_names)
        plt.title('Confusion Matrix')
        plt.xlabel('Predicted')
        plt.ylabel('Actual')
        return plt.gcf()
    
    def save_model(self, filepath):
        """Save the trained model"""
        self.model.save(filepath)
        
    def load_model(self, filepath):
        """Load a trained model"""
        self.model = tf.keras.models.load_model(filepath)

class ModelComparison:
    def __init__(self):
        self.normal_model = None
        self.noise_resilient_model = None
        self.results = {}
        
    def compare_models(self, X_test_normal, y_test_normal, X_test_noisy, y_test_noisy):
        """Compare performance of both models on normal and noisy data"""
        results = {}
        
        # Evaluate normal model
        if self.normal_model:
            results['normal_model'] = {
                'normal_data': self.normal_model.evaluate(X_test_normal, y_test_normal),
                'noisy_data': self.normal_model.evaluate(X_test_noisy, y_test_noisy)
            }
        
        # Evaluate noise-resilient model
        if self.noise_resilient_model:
            results['noise_resilient_model'] = {
                'normal_data': self.noise_resilient_model.evaluate(X_test_normal, y_test_normal),
                'noisy_data': self.noise_resilient_model.evaluate(X_test_noisy, y_test_noisy)
            }
        
        self.results = results
        return results
    
    def plot_comparison(self):
        """Plot model comparison"""
        if not self.results:
            return None
        
        models = list(self.results.keys())
        normal_acc = [self.results[model]['normal_data']['accuracy'] for model in models]
        noisy_acc = [self.results[model]['noisy_data']['accuracy'] for model in models]
        
        x = np.arange(len(models))
        width = 0.35
        
        fig, ax = plt.subplots(figsize=(10, 6))
        bars1 = ax.bar(x - width/2, normal_acc, width, label='Normal Data', alpha=0.8)
        bars2 = ax.bar(x + width/2, noisy_acc, width, label='Noisy Data', alpha=0.8)
        
        ax.set_xlabel('Model Type')
        ax.set_ylabel('Accuracy')
        ax.set_title('Model Performance Comparison')
        ax.set_xticks(x)
        ax.set_xticklabels(['Normal ANN', 'Noise-Resilient ANN'])
        ax.legend()
        ax.grid(True, alpha=0.3)
        
        # Add value labels on bars
        for bar in bars1:
            height = bar.get_height()
            ax.annotate(f'{height:.3f}',
                       xy=(bar.get_x() + bar.get_width() / 2, height),
                       xytext=(0, 3),
                       textcoords="offset points",
                       ha='center', va='bottom')
        
        for bar in bars2:
            height = bar.get_height()
            ax.annotate(f'{height:.3f}',
                       xy=(bar.get_x() + bar.get_width() / 2, height),
                       xytext=(0, 3),
                       textcoords="offset points",
                       ha='center', va='bottom')
        
        plt.tight_layout()
        return fig
