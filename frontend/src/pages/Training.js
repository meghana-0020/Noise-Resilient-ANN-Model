import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  Brain, 
  Settings, 
  Zap, 
  Shield, 
  Play, 
  Save, 
  Upload,
  Activity,
  BarChart3
} from 'lucide-react';
import { toast } from 'react-toastify';

const TrainingContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  
  @media (max-width: 968px) {
    grid-template-columns: 1fr;
  }
`;

const ModelSection = styled(motion.div)`
  background: linear-gradient(135deg, ${props => props.theme.colors.background}, ${props => props.theme.colors.lightGray});
  border-radius: ${props => props.theme.borderRadius};
  padding: 32px;
  box-shadow: ${props => props.theme.shadows.soft};
  border: 1px solid rgba(46, 204, 113, 0.1);
`;

const ModelHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid ${props => props.theme.colors.lightGray};
`;

const ModelIcon = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, ${props => props.color}20, ${props => props.color}40);
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.color};
`;

const ModelTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${props => props.theme.colors.header};
  margin: 0;
`;

const ModelDescription = styled.p`
  font-size: 0.95rem;
  color: ${props => props.theme.colors.darkGray};
  margin: 8px 0 0 0;
  line-height: 1.5;
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 8px;
  font-size: 0.95rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 16px;
  border: 2px solid ${props => props.theme.colors.lightGray};
  border-radius: 8px;
  font-size: 0.95rem;
  transition: ${props => props.theme.transitions.smooth};
  background: ${props => props.theme.colors.background};

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 3px rgba(46, 204, 113, 0.1);
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 12px 16px;
  border: 2px solid ${props => props.theme.colors.lightGray};
  border-radius: 8px;
  font-size: 0.95rem;
  transition: ${props => props.theme.transitions.smooth};
  background: ${props => props.theme.colors.background};

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 3px rgba(46, 204, 113, 0.1);
  }
`;

const SliderContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const Slider = styled.input`
  flex: 1;
  height: 6px;
  border-radius: 3px;
  background: ${props => props.theme.colors.lightGray};
  outline: none;
  -webkit-appearance: none;

  &::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: ${props => props.theme.colors.primary};
    cursor: pointer;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }

  &::-moz-range-thumb {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: ${props => props.theme.colors.primary};
    cursor: pointer;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  }
`;

const SliderValue = styled.span`
  min-width: 50px;
  text-align: center;
  font-weight: 600;
  color: ${props => props.theme.colors.primary};
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 24px;
`;

const Button = styled(motion.button)`
  flex: 1;
  padding: 14px 20px;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.accent});
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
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

const SecondaryButton = styled(Button)`
  background: linear-gradient(135deg, ${props => props.theme.colors.secondary}, ${props => props.theme.colors.primary});
`;

const TrainingStatus = styled.div`
  margin-top: 20px;
  padding: 16px;
  border-radius: 8px;
  background: ${props => props.status === 'success' ? props.theme.colors.success + '20' : 
                      props.status === 'error' ? props.theme.colors.error + '20' : 
                      props.theme.colors.warning + '20'};
  border: 1px solid ${props => props.status === 'success' ? props.theme.colors.success : 
                             props.status === 'error' ? props.theme.colors.error : 
                             props.theme.colors.warning};
  color: ${props => props.status === 'success' ? props.theme.colors.success : 
                     props.status === 'error' ? props.theme.colors.error : 
                     props.theme.colors.warning};
  font-weight: 500;
  text-align: center;
`;

const ProgressIndicator = styled.div`
  width: 100%;
  height: 8px;
  background: ${props => props.theme.colors.lightGray};
  border-radius: 4px;
  overflow: hidden;
  margin-top: 12px;
`;

const ProgressBar = styled.div`
  height: 100%;
  background: linear-gradient(90deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.accent});
  border-radius: 4px;
  transition: width 0.3s ease;
  width: ${props => props.percentage}%;
`;

const Training = ({ updateModelsStatus }) => {
  const [normalConfig, setNormalConfig] = useState({
    epochs: 100,
    batch_size: 16,
    test_size: 0.2,
    random_state: 42
  });

  const [resilientConfig, setResilientConfig] = useState({
    epochs: 100,
    batch_size: 16,
    test_size: 0.2,
    random_state: 42,
    noise_type: 'gaussian',
    noise_factor: 0.1
  });

  const [trainingStatus, setTrainingStatus] = useState({
    normal: null,
    resilient: null
  });

  const [isTraining, setIsTraining] = useState({
    normal: false,
    resilient: false
  });

  const handleTrainNormal = async () => {
    try {
      setIsTraining(prev => ({ ...prev, normal: true }));
      setTrainingStatus(prev => ({ ...prev, normal: 'training' }));

      const response = await fetch('/api/train/normal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(normalConfig)
      });

      const data = await response.json();

      if (data.status === 'success') {
        setTrainingStatus(prev => ({ ...prev, normal: 'success' }));
        updateModelsStatus('normal', true);
        toast.success('Normal ANN model trained successfully!');
      } else {
        setTrainingStatus(prev => ({ ...prev, normal: 'error' }));
        toast.error('Failed to train normal model');
      }
    } catch (error) {
      setTrainingStatus(prev => ({ ...prev, normal: 'error' }));
      toast.error('Error training normal model');
      console.error('Error:', error);
    } finally {
      setIsTraining(prev => ({ ...prev, normal: false }));
    }
  };

  const handleTrainResilient = async () => {
    try {
      setIsTraining(prev => ({ ...prev, resilient: true }));
      setTrainingStatus(prev => ({ ...prev, resilient: 'training' }));

      const response = await fetch('/api/train/noise_resilient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resilientConfig)
      });

      const data = await response.json();

      if (data.status === 'success') {
        setTrainingStatus(prev => ({ ...prev, resilient: 'success' }));
        updateModelsStatus('noise_resilient', true);
        toast.success('Noise-resilient ANN model trained successfully!');
      } else {
        setTrainingStatus(prev => ({ ...prev, resilient: 'error' }));
        toast.error('Failed to train noise-resilient model');
      }
    } catch (error) {
      setTrainingStatus(prev => ({ ...prev, resilient: 'error' }));
      toast.error('Error training noise-resilient model');
      console.error('Error:', error);
    } finally {
      setIsTraining(prev => ({ ...prev, resilient: false }));
    }
  };

  const handleSaveModels = async () => {
    try {
      const response = await fetch('/api/models/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model_type: 'all' })
      });

      const data = await response.json();
      
      if (data.status === 'success') {
        toast.success('Models saved successfully!');
      } else {
        toast.error('Failed to save models');
      }
    } catch (error) {
      toast.error('Error saving models');
      console.error('Error:', error);
    }
  };

  return (
    <TrainingContainer>
      <ModelSection
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <ModelHeader>
          <ModelIcon color="#3498db">
            <Brain size={28} />
          </ModelIcon>
          <div>
            <ModelTitle>Normal ANN Model</ModelTitle>
            <ModelDescription>
              Standard artificial neural network trained on clean Iris dataset
            </ModelDescription>
          </div>
        </ModelHeader>

        <FormGroup>
          <Label>Epochs</Label>
          <SliderContainer>
            <Slider
              type="range"
              min="10"
              max="200"
              value={normalConfig.epochs}
              onChange={(e) => setNormalConfig(prev => ({ ...prev, epochs: parseInt(e.target.value) }))}
            />
            <SliderValue>{normalConfig.epochs}</SliderValue>
          </SliderContainer>
        </FormGroup>

        <FormGroup>
          <Label>Batch Size</Label>
          <Select
            value={normalConfig.batch_size}
            onChange={(e) => setNormalConfig(prev => ({ ...prev, batch_size: parseInt(e.target.value) }))}
          >
            <option value={8}>8</option>
            <option value={16}>16</option>
            <option value={32}>32</option>
            <option value={64}>64</option>
          </Select>
        </FormGroup>

        <FormGroup>
          <Label>Test Size</Label>
          <SliderContainer>
            <Slider
              type="range"
              min="0.1"
              max="0.4"
              step="0.05"
              value={normalConfig.test_size}
              onChange={(e) => setNormalConfig(prev => ({ ...prev, test_size: parseFloat(e.target.value) }))}
            />
            <SliderValue>{normalConfig.test_size}</SliderValue>
          </SliderContainer>
        </FormGroup>

        <ButtonGroup>
          <Button
            onClick={handleTrainNormal}
            disabled={isTraining.normal}
            whileHover={!isTraining.normal ? { scale: 1.05 } : {}}
            whileTap={!isTraining.normal ? { scale: 0.95 } : {}}
          >
            <Play size={18} />
            {isTraining.normal ? 'Training...' : 'Train Model'}
          </Button>
          <SecondaryButton
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Settings size={18} />
            Advanced
          </SecondaryButton>
        </ButtonGroup>

        {trainingStatus.normal && (
          <TrainingStatus status={trainingStatus.normal}>
            {trainingStatus.normal === 'training' && 'Training in progress...'}
            {trainingStatus.normal === 'success' && '✓ Model trained successfully!'}
            {trainingStatus.normal === 'error' && '✗ Training failed'}
            {isTraining.normal && (
              <ProgressIndicator>
                <ProgressBar percentage="60" />
              </ProgressIndicator>
            )}
          </TrainingStatus>
        )}
      </ModelSection>

      <ModelSection
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <ModelHeader>
          <ModelIcon color="#2ecc71">
            <Shield size={28} />
          </ModelIcon>
          <div>
            <ModelTitle>Noise-Resilient ANN Model</ModelTitle>
            <ModelDescription>
              Enhanced ANN with dropout and regularization for noise robustness
            </ModelDescription>
          </div>
        </ModelHeader>

        <FormGroup>
          <Label>Epochs</Label>
          <SliderContainer>
            <Slider
              type="range"
              min="10"
              max="200"
              value={resilientConfig.epochs}
              onChange={(e) => setResilientConfig(prev => ({ ...prev, epochs: parseInt(e.target.value) }))}
            />
            <SliderValue>{resilientConfig.epochs}</SliderValue>
          </SliderContainer>
        </FormGroup>

        <FormGroup>
          <Label>Batch Size</Label>
          <Select
            value={resilientConfig.batch_size}
            onChange={(e) => setResilientConfig(prev => ({ ...prev, batch_size: parseInt(e.target.value) }))}
          >
            <option value={8}>8</option>
            <option value={16}>16</option>
            <option value={32}>32</option>
            <option value={64}>64</option>
          </Select>
        </FormGroup>

        <FormGroup>
          <Label>Noise Type</Label>
          <Select
            value={resilientConfig.noise_type}
            onChange={(e) => setResilientConfig(prev => ({ ...prev, noise_type: e.target.value }))}
          >
            <option value="gaussian">Gaussian Noise</option>
            <option value="perturbation">Feature Perturbation</option>
          </Select>
        </FormGroup>

        <FormGroup>
          <Label>Noise Factor</Label>
          <SliderContainer>
            <Slider
              type="range"
              min="0.01"
              max="0.3"
              step="0.01"
              value={resilientConfig.noise_factor}
              onChange={(e) => setResilientConfig(prev => ({ ...prev, noise_factor: parseFloat(e.target.value) }))}
            />
            <SliderValue>{resilientConfig.noise_factor.toFixed(2)}</SliderValue>
          </SliderContainer>
        </FormGroup>

        <ButtonGroup>
          <Button
            onClick={handleTrainResilient}
            disabled={isTraining.resilient}
            whileHover={!isTraining.resilient ? { scale: 1.05 } : {}}
            whileTap={!isTraining.resilient ? { scale: 0.95 } : {}}
          >
            <Zap size={18} />
            {isTraining.resilient ? 'Training...' : 'Train Model'}
          </Button>
          <SecondaryButton
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Activity size={18} />
            Advanced
          </SecondaryButton>
        </ButtonGroup>

        {trainingStatus.resilient && (
          <TrainingStatus status={trainingStatus.resilient}>
            {trainingStatus.resilient === 'training' && 'Training in progress...'}
            {trainingStatus.resilient === 'success' && '✓ Model trained successfully!'}
            {trainingStatus.resilient === 'error' && '✗ Training failed'}
            {isTraining.resilient && (
              <ProgressIndicator>
                <ProgressBar percentage="60" />
              </ProgressIndicator>
            )}
          </TrainingStatus>
        )}
      </ModelSection>

      <div style={{ gridColumn: '1 / -1' }}>
        <Button
          onClick={handleSaveModels}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          style={{ maxWidth: '300px', margin: '0 auto' }}
        >
          <Save size={18} />
          Save Both Models
        </Button>
      </div>
    </TrainingContainer>
  );
};

export default Training;
