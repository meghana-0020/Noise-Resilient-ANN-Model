import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import styled, { ThemeProvider, createGlobalStyle } from 'styled-components';
import { motion } from 'framer-motion';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Components
import Header from './components/Header';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import Training from './pages/Training';
import Prediction from './pages/Prediction';
import Visualization from './pages/Visualization';
import ModelComparison from './pages/ModelComparison';

// Theme
const theme = {
  colors: {
    primary: '#2ECC71', // Parrot Green
    secondary: '#BB8FCE', // Light Purple
    background: '#FFFFFF', // White
    header: '#1E3A8A', // Royal Blue
    accent: '#27AE60',
    text: '#2C3E50',
    lightGray: '#ECF0F1',
    darkGray: '#7F8C8D',
    error: '#E74C3C',
    success: '#2ECC71',
    warning: '#F39C12'
  },
  shadows: {
    soft: '0 4px 6px rgba(0, 0, 0, 0.1)',
    medium: '0 10px 25px rgba(0, 0, 0, 0.15)',
    strong: '0 20px 40px rgba(0, 0, 0, 0.2)',
    glow: '0 0 20px rgba(46, 204, 113, 0.3)'
  },
  borderRadius: '12px',
  transitions: {
    smooth: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    glow: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
  }
};

const GlobalStyle = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background: linear-gradient(135deg, #FFFFFF 0%, #F8F9FA 100%);
    color: ${props => props.theme.colors.text};
    min-height: 100vh;
    overflow-x: hidden;
  }

  ::-webkit-scrollbar {
    width: 8px;
  }

  ::-webkit-scrollbar-track {
    background: ${props => props.theme.colors.lightGray};
  }

  ::-webkit-scrollbar-thumb {
    background: ${props => props.theme.colors.primary};
    border-radius: 4px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: ${props => props.theme.colors.accent};
  }
`;

const AppContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #FFFFFF 0%, #F8F9FA 100%);
`;

const MainContent = styled.main`
  flex: 1;
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
`;

const GlowCard = styled(motion.div)`
  background: ${props => props.theme.colors.background};
  border-radius: ${props => props.theme.borderRadius};
  box-shadow: ${props => props.theme.shadows.soft};
  padding: 24px;
  margin-bottom: 24px;
  border: 1px solid rgba(46, 204, 113, 0.1);
  transition: ${props => props.theme.transitions.glow};

  &:hover {
    box-shadow: ${props => props.theme.shadows.glow};
    transform: translateY(-2px);
  }
`;

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [modelsStatus, setModelsStatus] = useState({
    normal: false,
    noise_resilient: false
  });

  useEffect(() => {
    checkModelsStatus();
  }, []);

  const checkModelsStatus = async () => {
    try {
      const response = await fetch('/api/health');
      const data = await response.json();
      setModelsStatus(data.models_trained);
    } catch (error) {
      console.error('Error checking models status:', error);
    }
  };

  const updateModelsStatus = (modelType, status) => {
    setModelsStatus(prev => ({
      ...prev,
      [modelType]: status
    }));
  };

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <Router>
        <AppContainer>
          <Header />
          <Navigation 
            activeTab={activeTab} 
            setActiveTab={setActiveTab}
            modelsStatus={modelsStatus}
          />
          <MainContent>
            <Routes>
              <Route 
                path="/" 
                element={
                  <GlowCard
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    <Dashboard 
                      modelsStatus={modelsStatus}
                      updateModelsStatus={updateModelsStatus}
                    />
                  </GlowCard>
                } 
              />
              <Route 
                path="/training" 
                element={
                  <GlowCard
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    <Training 
                      updateModelsStatus={updateModelsStatus}
                    />
                  </GlowCard>
                } 
              />
              <Route 
                path="/prediction" 
                element={
                  <GlowCard
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    <Prediction modelsStatus={modelsStatus} />
                  </GlowCard>
                } 
              />
              <Route 
                path="/visualization" 
                element={
                  <GlowCard
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    <Visualization modelsStatus={modelsStatus} />
                  </GlowCard>
                } 
              />
              <Route 
                path="/comparison" 
                element={
                  <GlowCard
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    <ModelComparison modelsStatus={modelsStatus} />
                  </GlowCard>
                } 
              />
            </Routes>
          </MainContent>
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </AppContainer>
      </Router>
    </ThemeProvider>
  );
}

export default App;
