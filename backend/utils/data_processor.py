import numpy as np
import pandas as pd
from sklearn.datasets import load_iris
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
import joblib
import os

class IrisDataProcessor:
    def __init__(self):
        self.scaler = StandardScaler()
        self.label_encoder = LabelEncoder()
        self.feature_names = ['sepal_length', 'sepal_width', 'petal_length', 'petal_width']
        self.class_names = ['setosa', 'versicolor', 'virginica']
        
    def load_data(self):
        """Load and preprocess the Iris dataset"""
        iris = load_iris()
        X = iris.data
        y = iris.target
        
        # Create DataFrame for easier manipulation
        df = pd.DataFrame(X, columns=self.feature_names)
        df['target'] = y
        df['species'] = [self.class_names[i] for i in y]
        
        return df
    
    def add_gaussian_noise(self, data, noise_factor=0.1):
        """Add Gaussian noise to the data"""
        noisy_data = data + np.random.normal(0, noise_factor, data.shape)
        return noisy_data
    
    def add_feature_perturbation(self, data, perturbation_factor=0.05):
        """Add random feature perturbation"""
        perturbed_data = data.copy()
        n_samples, n_features = data.shape
        
        for i in range(n_samples):
            # Randomly select features to perturb
            n_perturb = np.random.randint(1, n_features + 1)
            perturb_features = np.random.choice(n_features, n_perturb, replace=False)
            
            for feature_idx in perturb_features:
                perturbation = np.random.uniform(-perturbation_factor, perturbation_factor)
                perturbed_data[i, feature_idx] *= (1 + perturbation)
        
        return perturbed_data
    
    def create_noisy_dataset(self, noise_type='gaussian', noise_factor=0.1):
        """Create a noisy version of the dataset"""
        df = self.load_data()
        X = df[self.feature_names].values
        y = df['target'].values
        
        # Add noise
        if noise_type == 'gaussian':
            X_noisy = self.add_gaussian_noise(X, noise_factor)
        elif noise_type == 'perturbation':
            X_noisy = self.add_feature_perturbation(X, noise_factor)
        else:
            X_noisy = X
        
        return X_noisy, y
    
    def prepare_data(self, test_size=0.2, random_state=42):
        """Prepare data for training"""
        df = self.load_data()
        X = df[self.feature_names].values
        y = df['target'].values
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=random_state, stratify=y
        )
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        return X_train_scaled, X_test_scaled, y_train, y_test
    
    def prepare_noisy_data(self, noise_type='gaussian', noise_factor=0.1, test_size=0.2, random_state=42):
        """Prepare noisy data for training"""
        X_noisy, y = self.create_noisy_dataset(noise_type, noise_factor)
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X_noisy, y, test_size=test_size, random_state=random_state, stratify=y
        )
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        return X_train_scaled, X_test_scaled, y_train, y_test
    
    def save_processor(self, filepath):
        """Save the data processor"""
        joblib.dump({
            'scaler': self.scaler,
            'label_encoder': self.label_encoder,
            'feature_names': self.feature_names,
            'class_names': self.class_names
        }, filepath)
    
    def load_processor(self, filepath):
        """Load the data processor"""
        data = joblib.load(filepath)
        self.scaler = data['scaler']
        self.label_encoder = data['label_encoder']
        self.feature_names = data['feature_names']
        self.class_names = data['class_names']
    
    def predict_species(self, prediction):
        """Convert numerical prediction to species name"""
        return self.class_names[prediction]
