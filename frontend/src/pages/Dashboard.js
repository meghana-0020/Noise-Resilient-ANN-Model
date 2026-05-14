import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  Brain, 
  Activity, 
  Database, 
  Zap, 
  TrendingUp, 
  Shield,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { toast } from 'react-toastify';

const DashboardContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
`;

const StatCard = styled(motion.div)`
  background: linear-gradient(135deg, ${props => props.theme.colors.background}, ${props => props.theme.colors.lightGray});
  border-radius: ${props => props.theme.borderRadius};
  padding: 24px;
  box-shadow: ${props => props.theme.shadows.soft};
  border: 1px solid rgba(46, 204, 113, 0.1);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.accent});
  }

  &:hover {
    box-shadow: ${props => props.theme.shadows.glow};
    transform: translateY(-4px);
  }
`;

const StatHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
`;

const StatTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin: 0;
`;

const StatIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}20, ${props => props.theme.colors.secondary}20);
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.primary};
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: ${props => props.theme.colors.header};
  margin-bottom: 8px;
`;

const StatDescription = styled.p`
  font-size: 0.9rem;
  color: ${props => props.theme.colors.darkGray};
  margin: 0;
`;

const ActionSection = styled.div`
  background: linear-gradient(135deg, ${props => props.theme.colors.background}, ${props => props.theme.colors.lightGray});
  border-radius: ${props => props.theme.borderRadius};
  padding: 32px;
  box-shadow: ${props => props.theme.shadows.soft};
  border: 1px solid rgba(46, 204, 113, 0.1);
  text-align: center;
`;

const ActionTitle = styled.h2`
  font-size: 1.8rem;
  font-weight: 700;
  color: ${props => props.theme.colors.header};
  margin-bottom: 16px;
`;

const ActionDescription = styled.p`
  font-size: 1.1rem;
  color: ${props => props.theme.colors.darkGray};
  margin-bottom: 32px;
  line-height: 1.6;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 16px;
  justify-content: center;
  flex-wrap: wrap;
`;

const ActionButton = styled(motion.button)`
  padding: 16px 32px;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.accent});
  color: white;
  border: none;
  border-radius: 25px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: ${props => props.theme.shadows.medium};
  display: flex;
  align-items: center;
  gap: 8px;
  transition: ${props => props.theme.transitions.smooth};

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

const StatusBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
  margin-top: 8px;

  ${props => props.status === 'trained' && `
    background: ${props.theme.colors.success}20;
    color: ${props.theme.colors.success};
  `}

  ${props => props.status === 'not-trained' && `
    background: ${props.theme.colors.warning}20;
    color: ${props.theme.colors.warning};
  `}
`;

const Dashboard = ({ modelsStatus, updateModelsStatus }) => {
  const [datasetInfo, setDatasetInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadDatasetInfo();
  }, []);

  const loadDatasetInfo = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/data/load');
      const data = await response.json();
      
      if (data.status === 'success') {
        setDatasetInfo({
          shape: data.shape,
          columns: data.columns,
          features: data.columns.filter(col => col !== 'target' && col !== 'species')
        });
      }
    } catch (error) {
      toast.error('Failed to load dataset information');
      console.error('Error loading dataset:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTrainModels = async () => {
    try {
      setLoading(true);
      
      // Train normal model
      const normalResponse = await fetch('/api/train/normal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          epochs: 50,
          batch_size: 16
        })
      });

      const normalData = await normalResponse.json();
      
      if (normalData.status === 'success') {
        updateModelsStatus('normal', true);
        toast.success('Normal ANN model trained successfully!');
      }

      // Train noise-resilient model
      const resilientResponse = await fetch('/api/train/noise_resilient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          epochs: 50,
          batch_size: 16,
          noise_type: 'gaussian',
          noise_factor: 0.1
        })
      });

      const resilientData = await resilientResponse.json();
      
      if (resilientData.status === 'success') {
        updateModelsStatus('noise_resilient', true);
        toast.success('Noise-resilient ANN model trained successfully!');
      }

      if (normalData.status === 'success' && resilientData.status === 'success') {
        toast.success('Both models trained successfully! 🎉');
      }
    } catch (error) {
      toast.error('Failed to train models');
      console.error('Error training models:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Dataset Samples',
      value: datasetInfo ? datasetInfo.shape[0] : 'Loading...',
      description: 'Total iris flower samples',
      icon: Database,
      color: '#3498db'
    },
    {
      title: 'Features',
      value: datasetInfo ? datasetInfo.features.length : 'Loading...',
      description: 'Measurement features',
      icon: Activity,
      color: '#2ecc71'
    },
    {
      title: 'Classes',
      value: '3',
      description: 'Iris species categories',
      icon: Brain,
      color: '#9b59b6'
    },
    {
      title: 'Models Trained',
      value: `${Object.values(modelsStatus).filter(Boolean).length}/2`,
      description: 'Available ANN models',
      icon: Shield,
      color: '#e74c3c'
    }
  ];

  return (
    <div>
      <DashboardContainer>
        {statCards.map((card, index) => (
          <StatCard
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <StatHeader>
              <StatTitle>{card.title}</StatTitle>
              <StatIcon>
                <card.icon size={24} />
              </StatIcon>
            </StatHeader>
            <StatValue>{card.value}</StatValue>
            <StatDescription>{card.description}</StatDescription>
          </StatCard>
        ))}
      </DashboardContainer>

      <ActionSection>
        <ActionTitle>Get Started with Noise-Resilient ANN</ActionTitle>
        <ActionDescription>
          Train both normal and noise-resilient artificial neural networks on the Iris dataset. 
          Compare their performance and visualize the results with interactive charts.
        </ActionDescription>
        
        <div style={{ marginBottom: '24px' }}>
          <StatusBadge status={modelsStatus.normal ? 'trained' : 'not-trained'}>
            {modelsStatus.normal ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
            Normal ANN Model
          </StatusBadge>
          <StatusBadge status={modelsStatus.noise_resilient ? 'trained' : 'not-trained'}>
            {modelsStatus.noise_resilient ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
            Noise-Resilient ANN Model
          </StatusBadge>
        </div>

        <ActionButtons>
          <ActionButton
            onClick={handleTrainModels}
            disabled={loading || (modelsStatus.normal && modelsStatus.noise_resilient)}
            whileHover={!loading ? { scale: 1.05 } : {}}
            whileTap={!loading ? { scale: 0.95 } : {}}
          >
            <Brain size={20} />
            {loading ? 'Training...' : 'Train Both Models'}
          </ActionButton>
          
          <SecondaryButton
            disabled={!modelsStatus.normal && !modelsStatus.noise_resilient}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <TrendingUp size={20} />
            View Comparisons
          </SecondaryButton>
        </ActionButtons>
      </ActionSection>
    </div>
  );
};

export default Dashboard;
