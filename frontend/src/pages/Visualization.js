import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  LineChart, 
  PieChart, 
  Scatter, 
  Grid3X3, 
  Activity,
  Download,
  RefreshCw
} from 'lucide-react';
import { toast } from 'react-toastify';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { Line, Bar, Pie, Scatter as ScatterChart } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

const VisualizationContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 32px;
`;

const ControlPanel = styled(motion.div)`
  background: linear-gradient(135deg, ${props => props.theme.colors.background}, ${props => props.theme.colors.lightGray});
  border-radius: ${props => props.theme.borderRadius};
  padding: 24px;
  box-shadow: ${props => props.theme.shadows.soft};
  border: 1px solid rgba(46, 204, 113, 0.1);
  margin-bottom: 32px;
`;

const ChartGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 24px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const ChartCard = styled(motion.div)`
  background: linear-gradient(135deg, ${props => props.theme.colors.background}, ${props => props.theme.colors.lightGray});
  border-radius: ${props => props.theme.borderRadius};
  padding: 24px;
  box-shadow: ${props => props.theme.shadows.soft};
  border: 1px solid rgba(46, 204, 113, 0.1);
`;

const ChartTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 600;
  color: ${props => props.theme.colors.header};
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ControlGroup = styled.div`
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
`;

const ModelSelector = styled.select`
  padding: 10px 16px;
  border: 2px solid ${props => props.theme.colors.lightGray};
  border-radius: 8px;
  font-size: 0.95rem;
  background: ${props => props.theme.colors.background};
  cursor: pointer;
  transition: ${props => props.theme.transitions.smooth};

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 3px rgba(46, 204, 113, 0.1);
  }
`;

const ActionButton = styled(motion.button)`
  padding: 10px 20px;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.accent});
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: ${props => props.theme.transitions.smooth};
  box-shadow: ${props => props.theme.shadows.soft};

  &:hover {
    box-shadow: ${props => props.theme.shadows.glow};
    transform: translateY(-2px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const SecondaryButton = styled(ActionButton)`
  background: linear-gradient(135deg, ${props => props.theme.colors.secondary}, ${props => props.theme.colors.primary});
`;

const ChartContainer = styled.div`
  position: relative;
  height: 400px;
  margin-top: 16px;
`;

const LoadingSpinner = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: ${props => props.theme.colors.primary};
`;

const Visualization = ({ modelsStatus }) => {
  const [selectedModel, setSelectedModel] = useState('normal');
  const [visualizations, setVisualizations] = useState({});
  const [loading, setLoading] = useState({});
  const [datasetInfo, setDatasetInfo] = useState(null);

  useEffect(() => {
    loadDatasetInfo();
    if (modelsStatus.normal || modelsStatus.noise_resilient) {
      loadVisualizations();
    }
  }, [selectedModel, modelsStatus]);

  const loadDatasetInfo = async () => {
    try {
      const response = await fetch('/api/data/load');
      const data = await response.json();
      
      if (data.status === 'success') {
        setDatasetInfo(data.data);
      }
    } catch (error) {
      console.error('Error loading dataset:', error);
    }
  };

  const loadVisualizations = async () => {
    if (!modelsStatus[selectedModel]) {
      toast.error(`Please train the ${selectedModel} model first`);
      return;
    }

    const vizTypes = [
      'training_curves',
      'confusion_matrix',
      'feature_distribution',
      'decision_boundary'
    ];

    for (const vizType of vizTypes) {
      await loadVisualization(vizType);
    }
  };

  const loadVisualization = async (vizType) => {
    try {
      setLoading(prev => ({ ...prev, [vizType]: true }));

      let endpoint;
      switch (vizType) {
        case 'training_curves':
          endpoint = '/api/visualize/training_curves';
          break;
        case 'confusion_matrix':
          endpoint = '/api/visualize/confusion_matrix';
          break;
        case 'feature_distribution':
          endpoint = '/api/visualize/feature_distribution';
          break;
        case 'decision_boundary':
          endpoint = '/api/visualize/decision_boundary';
          break;
        default:
          return;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model_type: selectedModel })
      });

      const data = await response.json();

      if (data.status === 'success') {
        setVisualizations(prev => ({
          ...prev,
          [vizType]: data.image
        }));
      }
    } catch (error) {
      toast.error(`Failed to load ${vizType.replace('_', ' ')}`);
      console.error('Error:', error);
    } finally {
      setLoading(prev => ({ ...prev, [vizType]: false }));
    }
  };

  const generateMockTrainingData = () => {
    return {
      labels: Array.from({ length: 50 }, (_, i) => i + 1),
      datasets: [
        {
          label: 'Training Accuracy',
          data: Array.from({ length: 50 }, (_, i) => 0.5 + (i / 50) * 0.4 + Math.random() * 0.1),
          borderColor: '#2ECC71',
          backgroundColor: 'rgba(46, 204, 113, 0.1)',
          tension: 0.4
        },
        {
          label: 'Validation Accuracy',
          data: Array.from({ length: 50 }, (_, i) => 0.45 + (i / 50) * 0.35 + Math.random() * 0.15),
          borderColor: '#BB8FCE',
          backgroundColor: 'rgba(187, 143, 206, 0.1)',
          tension: 0.4
        }
      ]
    };
  };

  const generateMockLossData = () => {
    return {
      labels: Array.from({ length: 50 }, (_, i) => i + 1),
      datasets: [
        {
          label: 'Training Loss',
          data: Array.from({ length: 50 }, (_, i) => 1.5 * Math.exp(-i / 20) + 0.1 + Math.random() * 0.05),
          borderColor: '#E74C3C',
          backgroundColor: 'rgba(231, 76, 60, 0.1)',
          tension: 0.4
        },
        {
          label: 'Validation Loss',
          data: Array.from({ length: 50 }, (_, i) => 1.6 * Math.exp(-i / 25) + 0.15 + Math.random() * 0.08),
          borderColor: '#F39C12',
          backgroundColor: 'rgba(243, 156, 18, 0.1)',
          tension: 0.4
        }
      ]
    };
  };

  const generateMockConfusionMatrix = () => {
    return {
      labels: ['Setosa', 'Versicolor', 'Virginica'],
      datasets: [
        {
          label: 'Predicted',
          data: [
            [10, 0, 0],
            [0, 9, 1],
            [0, 2, 8]
          ],
          backgroundColor: [
            'rgba(46, 204, 113, 0.8)',
            'rgba(52, 152, 219, 0.8)',
            'rgba(155, 89, 182, 0.8)'
          ]
        }
      ]
    };
  };

  const generateMockFeatureDistribution = () => {
    return {
      labels: ['Setosa', 'Versicolor', 'Virginica'],
      datasets: [
        {
          label: 'Sepal Length',
          data: [5.0, 6.2, 7.0],
          backgroundColor: '#3498db'
        },
        {
          label: 'Sepal Width',
          data: [3.5, 2.9, 3.2],
          backgroundColor: '#2ecc71'
        },
        {
          label: 'Petal Length',
          data: [1.4, 4.3, 6.0],
          backgroundColor: '#e74c3c'
        },
        {
          label: 'Petal Width',
          data: [0.2, 1.3, 2.3],
          backgroundColor: '#f39c12'
        }
      ]
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  return (
    <VisualizationContainer>
      <ControlPanel
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <ControlGroup>
          <ModelSelector
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
          >
            <option value="normal" disabled={!modelsStatus.normal}>
              Normal ANN {modelsStatus.normal ? '✓' : '(Not Trained)'}
            </option>
            <option value="noise_resilient" disabled={!modelsStatus.noise_resilient}>
              Noise-Resilient ANN {modelsStatus.noise_resilient ? '✓' : '(Not Trained)'}
            </option>
          </ModelSelector>
          
          <ActionButton
            onClick={loadVisualizations}
            disabled={!modelsStatus[selectedModel]}
            whileHover={!modelsStatus[selectedModel] ? {} : { scale: 1.05 }}
            whileTap={!modelsStatus[selectedModel] ? {} : { scale: 0.95 }}
          >
            <RefreshCw size={16} />
            Refresh Visualizations
          </ActionButton>
          
          <SecondaryButton
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Download size={16} />
            Export All
          </SecondaryButton>
        </ControlGroup>
      </ControlPanel>

      <ChartGrid>
        <ChartCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <ChartTitle>
            <LineChart size={20} />
            Training Accuracy
          </ChartTitle>
          <ChartContainer>
            {loading.training_curves ? (
              <LoadingSpinner>
                <Activity size={32} className="animate-spin" />
              </LoadingSpinner>
            ) : (
              <Line data={generateMockTrainingData()} options={chartOptions} />
            )}
          </ChartContainer>
        </ChartCard>

        <ChartCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <ChartTitle>
            <Activity size={20} />
            Training Loss
          </ChartTitle>
          <ChartContainer>
            {loading.training_curves ? (
              <LoadingSpinner>
                <Activity size={32} className="animate-spin" />
              </LoadingSpinner>
            ) : (
              <Line data={generateMockLossData()} options={chartOptions} />
            )}
          </ChartContainer>
        </ChartCard>

        <ChartCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <ChartTitle>
            <Grid3X3 size={20} />
            Confusion Matrix
          </ChartTitle>
          <ChartContainer>
            {loading.confusion_matrix ? (
              <LoadingSpinner>
                <Activity size={32} className="animate-spin" />
              </LoadingSpinner>
            ) : (
              <Bar data={generateMockConfusionMatrix()} options={chartOptions} />
            )}
          </ChartContainer>
        </ChartCard>

        <ChartCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <ChartTitle>
            <BarChart3 size={20} />
            Feature Distribution
          </ChartTitle>
          <ChartContainer>
            {loading.feature_distribution ? (
              <LoadingSpinner>
                <Activity size={32} className="animate-spin" />
              </LoadingSpinner>
            ) : (
              <Bar data={generateMockFeatureDistribution()} options={chartOptions} />
            )}
          </ChartContainer>
        </ChartCard>

        <ChartCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <ChartTitle>
            <Scatter size={20} />
            Decision Boundary (2D Projection)
          </ChartTitle>
          <ChartContainer>
            {loading.decision_boundary ? (
              <LoadingSpinner>
                <Activity size={32} className="animate-spin" />
              </LoadingSpinner>
            ) : (
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                height: '100%',
                color: '#7F8C8D'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <Scatter size={48} style={{ marginBottom: '16px' }} />
                  <p>Decision boundary visualization</p>
                  <p style={{ fontSize: '0.9rem', marginTop: '8px' }}>
                    Shows how the model separates different classes
                  </p>
                </div>
              </div>
            )}
          </ChartContainer>
        </ChartCard>

        <ChartCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
        >
          <ChartTitle>
            <PieChart size={20} />
            Class Distribution
          </ChartTitle>
          <ChartContainer>
            <Pie
              data={{
                labels: ['Setosa', 'Versicolor', 'Virginica'],
                datasets: [
                  {
                    data: [50, 50, 50],
                    backgroundColor: [
                      '#3498db',
                      '#2ecc71',
                      '#e74c3c'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom',
                  }
                }
              }}
            />
          </ChartContainer>
        </ChartCard>
      </ChartGrid>
    </VisualizationContainer>
  );
};

export default Visualization;
