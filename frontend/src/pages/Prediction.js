import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  Target, 
  Calculator, 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle,
  Brain,
  Sparkles
} from 'lucide-react';
import { toast } from 'react-toastify';

const PredictionContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 32px;
  
  @media (max-width: 968px) {
    grid-template-columns: 1fr;
  }
`;

const InputSection = styled(motion.div)`
  background: linear-gradient(135deg, ${props => props.theme.colors.background}, ${props => props.theme.colors.lightGray});
  border-radius: ${props => props.theme.borderRadius};
  padding: 32px;
  box-shadow: ${props => props.theme.shadows.soft};
  border: 1px solid rgba(46, 204, 113, 0.1);
`;

const ResultSection = styled(motion.div)`
  background: linear-gradient(135deg, ${props => props.theme.colors.background}, ${props => props.theme.colors.lightGray});
  border-radius: ${props => props.theme.borderRadius};
  padding: 32px;
  box-shadow: ${props => props.theme.shadows.soft};
  border: 1px solid rgba(46, 204, 113, 0.1);
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${props => props.theme.colors.header};
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 12px;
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

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ModelSelector = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
`;

const ModelButton = styled.button`
  flex: 1;
  padding: 12px 16px;
  background: ${props => props.active ? 
    `linear-gradient(135deg, ${props.theme.colors.primary}, ${props.theme.colors.accent})` : 
    'transparent'};
  color: ${props => props.active ? 'white' : props.theme.colors.text};
  border: 2px solid ${props => props.active ? props.theme.colors.primary : props.theme.colors.lightGray};
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: ${props => props.theme.transitions.smooth};
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  &:hover {
    background: ${props => props.active ? 
      `linear-gradient(135deg, ${props.theme.colors.accent}, ${props.theme.colors.primary})` : 
      `${props.theme.colors.primary}10`};
    border-color: ${props => props.theme.colors.primary};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const PredictButton = styled(motion.button)`
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.accent});
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: ${props => props.theme.transitions.smooth};
  box-shadow: ${props => props.theme.shadows.medium};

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

const ResultCard = styled.div`
  background: linear-gradient(135deg, ${props => props.theme.colors.background}, ${props => props.theme.colors.lightGray});
  border-radius: ${props => props.theme.borderRadius};
  padding: 24px;
  border: 2px solid ${props => props.theme.colors.primary};
  text-align: center;
  margin-bottom: 24px;
`;

const ResultTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 600;
  color: ${props => props.theme.colors.text};
  margin-bottom: 16px;
`;

const PredictionResult = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: ${props => props.theme.colors.primary};
  margin-bottom: 8px;
  text-transform: capitalize;
`;

const ConfidenceScore = styled.div`
  font-size: 1.1rem;
  color: ${props => props.theme.colors.darkGray};
  margin-bottom: 16px;
`;

const ProbabilityBar = styled.div`
  margin-top: 16px;
`;

const ProbabilityItem = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
`;

const ProbabilityLabel = styled.div`
  min-width: 100px;
  font-weight: 500;
  text-transform: capitalize;
`;

const ProgressBar = styled.div`
  flex: 1;
  height: 24px;
  background: ${props => props.theme.colors.lightGray};
  border-radius: 12px;
  overflow: hidden;
  position: relative;
`;

const ProgressFill = styled.div`
  height: 100%;
  background: linear-gradient(90deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.accent});
  border-radius: 12px;
  transition: width 0.5s ease;
  width: ${props => props.percentage}%;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 8px;
`;

const ProgressText = styled.span`
  color: white;
  font-size: 0.8rem;
  font-weight: 600;
`;

const UploadArea = styled.div`
  border: 2px dashed ${props => props.theme.colors.primary};
  border-radius: ${props => props.theme.borderRadius};
  padding: 32px;
  text-align: center;
  cursor: pointer;
  transition: ${props => props.theme.transitions.smooth};
  background: ${props => props.theme.colors.primary}05;

  &:hover {
    background: ${props => props.theme.colors.primary}10;
    border-color: ${props => props.theme.colors.accent};
  }
`;

const UploadIcon = styled.div`
  width: 64px;
  height: 64px;
  margin: 0 auto 16px;
  color: ${props => props.theme.colors.primary};
`;

const QuickInputButtons = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 8px;
  margin-top: 16px;
`;

const QuickInputButton = styled.button`
  padding: 8px 12px;
  background: ${props => props.theme.colors.lightGray};
  border: 1px solid ${props => props.theme.colors.primary};
  border-radius: 6px;
  font-size: 0.8rem;
  cursor: pointer;
  transition: ${props => props.theme.transitions.smooth};

  &:hover {
    background: ${props => props.theme.colors.primary};
    color: white;
  }
`;

const Prediction = ({ modelsStatus }) => {
  const [selectedModel, setSelectedModel] = useState('normal');
  const [features, setFeatures] = useState({
    sepal_length: '',
    sepal_width: '',
    petal_length: '',
    petal_width: ''
  });
  const [prediction, setPrediction] = useState(null);
  const [isPredicting, setIsPredicting] = useState(false);

  const featureRanges = {
    sepal_length: { min: 4.0, max: 8.0, default: 5.8 },
    sepal_width: { min: 2.0, max: 4.5, default: 3.0 },
    petal_length: { min: 1.0, max: 7.0, default: 4.0 },
    petal_width: { min: 0.1, max: 2.5, default: 1.2 }
  };

  const quickInputExamples = [
    { name: 'Setosa', values: { sepal_length: 5.1, sepal_width: 3.5, petal_length: 1.4, petal_width: 0.2 } },
    { name: 'Versicolor', values: { sepal_length: 6.2, sepal_width: 2.9, petal_length: 4.3, petal_width: 1.3 } },
    { name: 'Virginica', values: { sepal_length: 7.0, sepal_width: 3.2, petal_length: 6.0, petal_width: 2.3 } }
  ];

  const handleInputChange = (field, value) => {
    setFeatures(prev => ({ ...prev, [field]: value }));
  };

  const handleQuickInput = (example) => {
    setFeatures(example.values);
  };

  const handlePredict = async () => {
    if (!features.sepal_length || !features.sepal_width || !features.petal_length || !features.petal_width) {
      toast.error('Please fill in all feature values');
      return;
    }

    if (!modelsStatus[selectedModel]) {
      toast.error(`Please train the ${selectedModel} model first`);
      return;
    }

    try {
      setIsPredicting(true);
      
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          features: [
            parseFloat(features.sepal_length),
            parseFloat(features.sepal_width),
            parseFloat(features.petal_length),
            parseFloat(features.petal_width)
          ],
          model_type: selectedModel
        })
      });

      const data = await response.json();

      if (data.status === 'success') {
        setPrediction(data);
        toast.success('Prediction completed successfully!');
      } else {
        toast.error('Failed to make prediction');
      }
    } catch (error) {
      toast.error('Error making prediction');
      console.error('Error:', error);
    } finally {
      setIsPredicting(false);
    }
  };

  const handleFileUpload = async (file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload_csv', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.status === 'success') {
        toast.success('CSV file uploaded successfully!');
        // You could populate the form with the first row of the CSV
      } else {
        toast.error(data.message || 'Failed to upload CSV');
      }
    } catch (error) {
      toast.error('Error uploading CSV');
      console.error('Error:', error);
    }
  };

  return (
    <PredictionContainer>
      <InputSection
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <SectionTitle>
          <Target size={24} />
          Input Features
        </SectionTitle>

        <ModelSelector>
          <ModelButton
            active={selectedModel === 'normal'}
            onClick={() => setSelectedModel('normal')}
            disabled={!modelsStatus.normal}
          >
            <Brain size={16} />
            Normal ANN
          </ModelButton>
          <ModelButton
            active={selectedModel === 'noise_resilient'}
            onClick={() => setSelectedModel('noise_resilient')}
            disabled={!modelsStatus.noise_resilient}
          >
            <Sparkles size={16} />
            Noise-Resilient
          </ModelButton>
        </ModelSelector>

        <FormGroup>
          <Label>Sepal Length (cm)</Label>
          <Input
            type="number"
            step="0.1"
            min={featureRanges.sepal_length.min}
            max={featureRanges.sepal_length.max}
            value={features.sepal_length}
            onChange={(e) => handleInputChange('sepal_length', e.target.value)}
            placeholder={`4.0 - 8.0 cm`}
          />
        </FormGroup>

        <FormGroup>
          <Label>Sepal Width (cm)</Label>
          <Input
            type="number"
            step="0.1"
            min={featureRanges.sepal_width.min}
            max={featureRanges.sepal_width.max}
            value={features.sepal_width}
            onChange={(e) => handleInputChange('sepal_width', e.target.value)}
            placeholder={`2.0 - 4.5 cm`}
          />
        </FormGroup>

        <FormGroup>
          <Label>Petal Length (cm)</Label>
          <Input
            type="number"
            step="0.1"
            min={featureRanges.petal_length.min}
            max={featureRanges.petal_length.max}
            value={features.petal_length}
            onChange={(e) => handleInputChange('petal_length', e.target.value)}
            placeholder={`1.0 - 7.0 cm`}
          />
        </FormGroup>

        <FormGroup>
          <Label>Petal Width (cm)</Label>
          <Input
            type="number"
            step="0.1"
            min={featureRanges.petal_width.min}
            max={featureRanges.petal_width.max}
            value={features.petal_width}
            onChange={(e) => handleInputChange('petal_width', e.target.value)}
            placeholder={`0.1 - 2.5 cm`}
          />
        </FormGroup>

        <QuickInputButtons>
          {quickInputExamples.map((example) => (
            <QuickInputButton
              key={example.name}
              onClick={() => handleQuickInput(example)}
            >
              {example.name}
            </QuickInputButton>
          ))}
        </QuickInputButtons>

        <PredictButton
          onClick={handlePredict}
          disabled={isPredicting || !modelsStatus[selectedModel]}
          whileHover={!isPredicting && modelsStatus[selectedModel] ? { scale: 1.05 } : {}}
          whileTap={!isPredicting && modelsStatus[selectedModel] ? { scale: 0.95 } : {}}
        >
          <Calculator size={20} />
          {isPredicting ? 'Predicting...' : 'Make Prediction'}
        </PredictButton>
      </InputSection>

      <ResultSection
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <SectionTitle>
          <CheckCircle size={24} />
          Prediction Results
        </SectionTitle>

        {prediction ? (
          <>
            <ResultCard>
              <ResultTitle>Predicted Species</ResultTitle>
              <PredictionResult>{prediction.species}</PredictionResult>
              <ConfidenceScore>
                Confidence: {(prediction.confidence * 100).toFixed(1)}%
              </ConfidenceScore>
            </ResultCard>

            <div>
              <h4 style={{ marginBottom: '16px', color: '#2C3E50' }}>Probability Distribution</h4>
              <ProbabilityBar>
                {prediction.probabilities.map((prob, index) => {
                  const species = ['setosa', 'versicolor', 'virginica'][index];
                  const percentage = (prob * 100).toFixed(1);
                  return (
                    <ProbabilityItem key={species}>
                      <ProbabilityLabel>{species}</ProbabilityLabel>
                      <ProgressBar>
                        <ProgressFill percentage={percentage}>
                          <ProgressText>{percentage}%</ProgressText>
                        </ProgressFill>
                      </ProgressBar>
                    </ProbabilityItem>
                  );
                })}
              </ProbabilityBar>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <AlertCircle size={48} color="#7F8C8D" style={{ marginBottom: '16px' }} />
            <p style={{ color: '#7F8C8D', fontSize: '1.1rem' }}>
              Enter feature values and click "Make Prediction" to see results
            </p>
          </div>
        )}

        <UploadArea
          onClick={() => document.getElementById('csv-upload').click()}
          style={{ marginTop: '32px' }}
        >
          <UploadIcon>
            <Upload size={48} />
          </UploadIcon>
          <h4 style={{ marginBottom: '8px', color: '#2C3E50' }}>Upload CSV File</h4>
          <p style={{ color: '#7F8C8D', fontSize: '0.9rem' }}>
            Upload a CSV file with sepal_length, sepal_width, petal_length, petal_width columns
          </p>
          <input
            id="csv-upload"
            type="file"
            accept=".csv"
            style={{ display: 'none' }}
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) handleFileUpload(file);
            }}
          />
        </UploadArea>
      </ResultSection>
    </PredictionContainer>
  );
};

export default Prediction;
