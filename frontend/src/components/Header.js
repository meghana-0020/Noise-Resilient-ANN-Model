import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { Brain, Sparkles } from 'lucide-react';

const HeaderContainer = styled.header`
  background: linear-gradient(135deg, ${props => props.theme.colors.header} 0%, ${props => props.theme.colors.primary} 100%);
  color: white;
  padding: 20px 0;
  box-shadow: ${props => props.theme.shadows.medium};
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.1) 50%, transparent 70%);
    animation: shimmer 3s infinite;
  }

  @keyframes shimmer {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
`;

const HeaderContent = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 1;
`;

const TitleContainer = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const IconContainer = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Title = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  background: linear-gradient(45deg, #FFFFFF, #E8F5E8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;

  @media (max-width: 768px) {
    font-size: 1.8rem;
  }
`;

const Subtitle = styled.p`
  font-size: 1.1rem;
  margin: 8px 0 0 0;
  opacity: 0.9;
  text-align: center;
  font-weight: 300;

  @media (max-width: 768px) {
    font-size: 0.9rem;
  }
`;

const GlowingIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}, ${props => props.theme.colors.accent});
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 20px rgba(46, 204, 113, 0.5);
  animation: pulse 2s infinite;

  @keyframes pulse {
    0%, 100% { transform: scale(1); box-shadow: 0 0 20px rgba(46, 204, 113, 0.5); }
    50% { transform: scale(1.05); box-shadow: 0 0 30px rgba(46, 204, 113, 0.7); }
  }
`;

const Header = () => {
  return (
    <HeaderContainer>
      <HeaderContent>
        <TitleContainer
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <IconContainer>
            <GlowingIcon>
              <Brain size={28} color="white" />
            </GlowingIcon>
            <Sparkles size={24} color="#FFD700" style={{ animation: 'spin 3s linear infinite' }} />
          </IconContainer>
          <div>
            <Title>Noise-Resilient ANN on Iris Dataset</Title>
            <Subtitle>Advanced Neural Network with Noise Robustness</Subtitle>
          </div>
        </TitleContainer>
      </HeaderContent>
    </HeaderContainer>
  );
};

export default Header;
