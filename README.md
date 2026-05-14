# Noise-Resilient Artificial Neural Network on Iris Dataset

A full-stack web application demonstrating the comparison between normal and noise-resilient artificial neural networks trained on the classic Iris dataset.

## 🌟 Features

### Machine Learning Backend
- **Two ANN Models**: Normal ANN and Noise-Resilient ANN
- **Noise Implementation**: Gaussian noise and feature perturbation
- **Advanced Techniques**: Dropout, batch normalization, L2 regularization
- **Comprehensive API**: Training, prediction, metrics, and visualization endpoints
- **Model Persistence**: Save and load trained models

### Modern Frontend
- **React Application**: Built with React 18 and modern hooks
- **Beautiful UI**: Parrot green and light purple theme with glowing effects
- **Interactive Charts**: Training curves, confusion matrices, feature distributions
- **Real-time Predictions**: Live model inference with confidence scores
- **Responsive Design**: Works seamlessly on all devices

### Key Visualizations
- Training vs Validation Accuracy/Loss curves
- Confusion Matrix heatmaps
- Feature distribution plots
- Decision boundary visualization
- Model performance comparisons
- Noise impact analysis

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 14+
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd ANN
```

2. **Backend Setup**
```bash
cd backend
pip install -r requirements.txt
```

3. **Frontend Setup**
```bash
cd ../frontend
npm install
```

### Running the Application

1. **Start the Backend Server**
```bash
cd backend
python app.py
```
The backend will start on `http://localhost:5000`

2. **Start the Frontend Development Server**
```bash
cd frontend
npm start
```
The frontend will start on `http://localhost:3000`

## 📊 Usage Guide

### 1. Training Models
- Navigate to the **Training** page
- Configure hyperparameters for both models
- Click "Train Model" for each ANN type
- Monitor training progress and status

### 2. Making Predictions
- Go to the **Prediction** page
- Select between Normal ANN or Noise-Resilient ANN
- Input flower measurements (sepal/petal dimensions)
- Get real-time predictions with confidence scores
- Use quick input examples for testing

### 3. Viewing Visualizations
- Access the **Visualization** page
- Select a trained model to view its performance
- Explore training curves, confusion matrices, and feature distributions
- Analyze decision boundaries and class separations

### 4. Model Comparison
- Visit the **Comparison** page
- Train both models to enable comparison
- View performance metrics on normal vs noisy data
- Analyze trade-offs between accuracy and robustness

## 🛠️ Technical Architecture

### Backend Structure
```
backend/
├── app.py                 # Main Flask application
├── requirements.txt       # Python dependencies
├── models/
│   └── ann_models.py     # ANN model implementations
├── utils/
│   ├── data_processor.py # Data preprocessing and noise
│   └── visualizations.py # Chart generation utilities
└── saved_models/         # Trained model storage
```

### Frontend Structure
```
frontend/
├── src/
│   ├── components/       # Reusable UI components
│   │   ├── Header.js
│   │   └── Navigation.js
│   ├── pages/           # Main application pages
│   │   ├── Dashboard.js
│   │   ├── Training.js
│   │   ├── Prediction.js
│   │   ├── Visualization.js
│   │   └── ModelComparison.js
│   ├── App.js           # Main application component
│   └── index.js         # Application entry point
├── public/
│   └── index.html       # HTML template
└── package.json         # Node.js dependencies
```

## 🧠 Model Details

### Normal ANN
- **Architecture**: 2 hidden layers (16, 8 neurons)
- **Activation**: ReLU
- **Training**: Clean Iris dataset
- **Optimizer**: Adam
- **Loss**: Sparse categorical crossentropy

### Noise-Resilient ANN
- **Architecture**: 3 hidden layers (32, 16, 8 neurons)
- **Regularization**: Dropout (0.3, 0.3, 0.2) and L2 (0.01)
- **Normalization**: Batch normalization
- **Training**: Noisy Iris dataset
- **Optimizer**: Adam with learning rate scheduling

### Noise Types
1. **Gaussian Noise**: Random normal distribution added to features
2. **Feature Perturbation**: Random scaling of individual features

## 📈 API Endpoints

### Data Management
- `GET /api/data/load` - Load Iris dataset
- `POST /api/data/prepare` - Prepare training data
- `POST /api/data/prepare_noisy` - Prepare noisy training data

### Model Training
- `POST /api/train/normal` - Train normal ANN
- `POST /api/train/noise_resilient` - Train noise-resilient ANN

### Prediction
- `POST /api/predict` - Make predictions
- `POST /api/upload_csv` - Upload custom CSV data

### Visualization
- `POST /api/visualize/training_curves` - Training history plots
- `POST /api/visualize/confusion_matrix` - Confusion matrix
- `POST /api/visualize/feature_distribution` - Feature distributions
- `POST /api/visualize/decision_boundary` - Decision boundaries

### Model Management
- `POST /api/models/save` - Save trained models
- `POST /api/models/load` - Load saved models
- `POST /api/compare` - Compare model performance
- `GET /api/health` - Health check

## 🎨 Design System

### Color Palette
- **Primary**: Parrot Green (#2ECC71)
- **Secondary**: Light Purple (#BB8FCE)
- **Background**: White (#FFFFFF)
- **Header**: Royal Blue (#1E3A8A)
- **Accent**: Success Green (#27AE60)

### UI Effects
- **Glowing Buttons**: Soft shadow animations
- **Smooth Transitions**: Cubic-bezier easing
- **Hover Effects**: Transform and shadow changes
- **Loading States**: Spinner animations

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the backend directory:
```env
FLASK_ENV=development
FLASK_DEBUG=True
PORT=5000
```

### Training Parameters
Default training parameters can be adjusted in the frontend:
- **Epochs**: 10-200 (default: 100)
- **Batch Size**: 8, 16, 32, 64 (default: 16)
- **Test Size**: 0.1-0.4 (default: 0.2)
- **Noise Factor**: 0.01-0.3 (default: 0.1)

## 🧪 Testing

### Backend Tests
```bash
cd backend
python -m pytest tests/
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📦 Dependencies

### Backend
- Flask 2.3.3 - Web framework
- TensorFlow 2.13.0 - Machine learning
- NumPy 1.24.3 - Numerical computing
- Pandas 2.0.3 - Data manipulation
- Scikit-learn 1.3.0 - ML utilities
- Matplotlib 3.7.2 - Plotting
- Seaborn 0.12.2 - Statistical visualization

### Frontend
- React 18.2.0 - UI framework
- Chart.js 4.3.0 - Charts
- Styled-components 6.0.0 - CSS-in-JS
- Framer Motion 10.12.0 - Animations
- Lucide React 0.263.0 - Icons
- Axios 1.4.0 - HTTP client

## 🚀 Deployment

### Backend Deployment (Heroku)
```bash
# Install Heroku CLI
heroku create your-app-name
heroku buildpacks:set heroku/python
git push heroku main
```

### Frontend Deployment (Netlify/Vercel)
```bash
# Build for production
cd frontend
npm run build

# Deploy build folder to your preferred hosting
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Iris dataset creators (R.A. Fisher)
- TensorFlow and Keras teams
- React and Chart.js communities
- All contributors and users

## 📞 Support

For questions, issues, or feature requests:
1. Check the [Issues](../../issues) page
2. Create a new issue with detailed description
3. Join our discussions for community support

---

**Built with ❤️ using React, TensorFlow, and modern web technologies**
