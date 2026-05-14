import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import plotly.graph_objects as go
import plotly.express as px
from plotly.subplots import make_subplots
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE
import pandas as pd

class IrisVisualizer:
    def __init__(self):
        self.feature_names = ['sepal_length', 'sepal_width', 'petal_length', 'petal_width']
        self.class_names = ['setosa', 'versicolor', 'virginica']
        self.colors = ['#FF6B6B', '#4ECDC4', '#45B7D1']
        
    def plot_feature_distribution(self, df):
        """Plot feature distribution by class"""
        fig, axes = plt.subplots(2, 2, figsize=(12, 10))
        axes = axes.ravel()
        
        for i, feature in enumerate(self.feature_names):
            for j, class_name in enumerate(self.class_names):
                data = df[df['species'] == class_name][feature]
                axes[i].hist(data, alpha=0.7, label=class_name, 
                           color=self.colors[j], bins=15)
            
            axes[i].set_title(f'{feature.replace("_", " ").title()} Distribution')
            axes[i].set_xlabel(feature.replace("_", " ").title())
            axes[i].set_ylabel('Frequency')
            axes[i].legend()
            axes[i].grid(True, alpha=0.3)
        
        plt.tight_layout()
        return fig
    
    def plot_scatter_matrix(self, df):
        """Create scatter plot matrix"""
        fig = sns.pairplot(df, hue='species', palette=self.colors, 
                          vars=self.feature_names, diag_kind='hist')
        fig.fig.suptitle('Iris Dataset Scatter Matrix', y=1.02)
        return fig.fig
    
    def plot_decision_boundary_2d(self, model, X, y, feature_indices=[0, 1]):
        """Plot decision boundary in 2D using PCA"""
        # Reduce to 2D using PCA
        pca = PCA(n_components=2)
        X_pca = pca.fit_transform(X)
        
        # Create mesh grid
        x_min, x_max = X_pca[:, 0].min() - 1, X_pca[:, 0].max() + 1
        y_min, y_max = X_pca[:, 1].min() - 1, X_pca[:, 1].max() + 1
        xx, yy = np.meshgrid(np.arange(x_min, x_max, 0.02),
                            np.arange(y_min, y_max, 0.02))
        
        # Predict on mesh grid
        mesh_points = np.c_[xx.ravel(), yy.ravel()]
        # Transform back to original space for prediction
        mesh_original = pca.inverse_transform(mesh_points)
        Z = model.predict(mesh_original)
        Z = Z.reshape(xx.shape)
        
        # Plot
        plt.figure(figsize=(10, 8))
        plt.contourf(xx, yy, Z, alpha=0.4, cmap=plt.cm.RdYlBu)
        
        # Plot data points
        for i, class_name in enumerate(self.class_names):
            mask = y == i
            plt.scatter(X_pca[mask, 0], X_pca[mask, 1], 
                       c=self.colors[i], label=class_name, 
                       edgecolors='black', s=50)
        
        plt.xlabel('First Principal Component')
        plt.ylabel('Second Principal Component')
        plt.title('Decision Boundary Visualization (2D PCA)')
        plt.legend()
        plt.grid(True, alpha=0.3)
        return plt.gcf()
    
    def plot_noise_impact(self, normal_results, noisy_results, model_names):
        """Plot impact of noise on model performance"""
        metrics = ['accuracy', 'loss']
        
        fig, axes = plt.subplots(1, 2, figsize=(12, 5))
        
        for i, metric in enumerate(metrics):
            normal_values = [normal_results[model][metric] for model in model_names]
            noisy_values = [noisy_results[model][metric] for model in model_names]
            
            x = np.arange(len(model_names))
            width = 0.35
            
            axes[i].bar(x - width/2, normal_values, width, 
                       label='Normal Data', alpha=0.8, color=self.colors[0])
            axes[i].bar(x + width/2, noisy_values, width, 
                       label='Noisy Data', alpha=0.8, color=self.colors[1])
            
            axes[i].set_xlabel('Model Type')
            axes[i].set_ylabel(metric.title())
            axes[i].set_title(f'{metric.title()} Comparison')
            axes[i].set_xticks(x)
            axes[i].set_xticklabels(model_names)
            axes[i].legend()
            axes[i].grid(True, alpha=0.3)
            
            # Add value labels
            for j, (normal_val, noisy_val) in enumerate(zip(normal_values, noisy_values)):
                axes[i].annotate(f'{normal_val:.3f}',
                               xy=(j - width/2, normal_val),
                               xytext=(0, 3),
                               textcoords="offset points",
                               ha='center', va='bottom')
                axes[i].annotate(f'{noisy_val:.3f}',
                               xy=(j + width/2, noisy_val),
                               xytext=(0, 3),
                               textcoords="offset points",
                               ha='center', va='bottom')
        
        plt.tight_layout()
        return fig
    
    def create_interactive_plots(self, df):
        """Create interactive plots using Plotly"""
        # 3D Scatter plot
        fig_3d = px.scatter_3d(df, x='sepal_length', y='sepal_width', 
                               z='petal_length', color='species',
                               color_discrete_map={
                                   'setosa': self.colors[0],
                                   'versicolor': self.colors[1],
                                   'virginica': self.colors[2]
                               })
        fig_3d.update_layout(title='3D Iris Dataset Visualization')
        
        # Feature correlation heatmap
        corr_matrix = df[self.feature_names].corr()
        fig_heatmap = px.imshow(corr_matrix, 
                               title='Feature Correlation Heatmap',
                               color_continuous_scale='RdBu')
        
        # Box plots
        fig_box = make_subplots(rows=2, cols=2, 
                               subplot_titles=self.feature_names)
        
        for i, feature in enumerate(self.feature_names):
            row = i // 2 + 1
            col = i % 2 + 1
            
            for j, class_name in enumerate(self.class_names):
                data = df[df['species'] == class_name][feature]
                fig_box.add_trace(
                    go.Box(y=data, name=class_name, 
                          marker_color=self.colors[j]),
                    row=row, col=col
                )
        
        fig_box.update_layout(title_text='Feature Distribution by Class')
        
        return {
            'scatter_3d': fig_3d,
            'heatmap': fig_heatmap,
            'box_plots': fig_box
        }
    
    def plot_training_curves(self, history, model_name="Model"):
        """Plot training and validation curves"""
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 4))
        
        # Accuracy curves
        ax1.plot(history.history['accuracy'], label='Training Accuracy', 
                color=self.colors[0], linewidth=2)
        ax1.plot(history.history['val_accuracy'], label='Validation Accuracy', 
                color=self.colors[1], linewidth=2)
        ax1.set_title(f'{model_name} - Accuracy')
        ax1.set_xlabel('Epoch')
        ax1.set_ylabel('Accuracy')
        ax1.legend()
        ax1.grid(True, alpha=0.3)
        
        # Loss curves
        ax2.plot(history.history['loss'], label='Training Loss', 
                color=self.colors[0], linewidth=2)
        ax2.plot(history.history['val_loss'], label='Validation Loss', 
                color=self.colors[1], linewidth=2)
        ax2.set_title(f'{model_name} - Loss')
        ax2.set_xlabel('Epoch')
        ax2.set_ylabel('Loss')
        ax2.legend()
        ax2.grid(True, alpha=0.3)
        
        plt.tight_layout()
        return fig
    
    def plot_confusion_matrix_interactive(self, cm, model_name="Model"):
        """Create interactive confusion matrix"""
        fig = px.imshow(cm, 
                       text_auto=True, 
                       color_continuous_scale='Blues',
                       title=f'{model_name} - Confusion Matrix',
                       labels=dict(x="Predicted", y="Actual", color="Count"))
        
        fig.update_xaxes(ticktext=self.class_names, tickvals=list(range(len(self.class_names))))
        fig.update_yaxes(ticktext=self.class_names, tickvals=list(range(len(self.class_names))))
        
        return fig
