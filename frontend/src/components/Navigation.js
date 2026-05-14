import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { 
  Layout, 
  Brain, 
  Target, 
  BarChart3, 
  GitCompare, 
  Settings 
} from 'lucide-react';

const NavContainer = styled.nav`
  background: ${props => props.theme.colors.background};
  border-radius: ${props => props.theme.borderRadius};
  box-shadow: ${props => props.theme.shadows.soft};
  padding: 16px;
  margin: 20px auto;
  max-width: 1400px;
  border: 1px solid rgba(46, 204, 113, 0.1);
`;

const NavList = styled.ul`
  list-style: none;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin: 0;
  padding: 0;
`;

const NavItem = styled(motion.li)`
  position: relative;
`;

const NavLink = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: ${props => props.active ? 
    `linear-gradient(135deg, ${props.theme.colors.primary}, ${props.theme.colors.accent})` : 
    'transparent'};
  color: ${props => props.active ? 'white' : props.theme.colors.text};
  border: 2px solid ${props => props.active ? props.theme.colors.primary : 'transparent'};
  border-radius: 25px;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 500;
  transition: ${props => props.theme.transitions.smooth};
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.3);
    transform: translate(-50%, -50%);
    transition: width 0.6s, height 0.6s;
  }

  &:hover::before {
    width: 300px;
    height: 300px;
  }

  &:hover {
    background: ${props => props.active ? 
      `linear-gradient(135deg, ${props.theme.colors.accent}, ${props.theme.colors.primary})` : 
      `linear-gradient(135deg, ${props.theme.colors.primary}20, ${props.theme.colors.secondary}20)`};
    color: ${props => props.active ? 'white' : props.theme.colors.primary};
    border-color: ${props => props.theme.colors.primary};
    transform: translateY(-2px);
    box-shadow: ${props => props.theme.shadows.glow};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }

  @media (max-width: 768px) {
    padding: 10px 16px;
    font-size: 0.85rem;
  }
`;

const StatusIndicator = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => props.trained ? props.theme.colors.success : props.theme.colors.darkGray};
  box-shadow: 0 0 8px ${props => props.trained ? props.theme.colors.success : 'transparent'};
  animation: ${props => props.trained ? 'pulse 2s infinite' : 'none'};
`;

const IconWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`;

const navigationItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Layout, requiresModel: false },
  { id: 'training', label: 'Training', icon: Brain, requiresModel: false },
  { id: 'prediction', label: 'Prediction', icon: Target, requiresModel: true },
  { id: 'visualization', label: 'Visualization', icon: BarChart3, requiresModel: true },
  { id: 'comparison', label: 'Comparison', icon: GitCompare, requiresModel: true },
];

const Navigation = ({ activeTab, setActiveTab, modelsStatus }) => {
  const isAnyModelTrained = modelsStatus.normal || modelsStatus.noise_resilient;

  const handleNavClick = (itemId) => {
    const item = navigationItems.find(nav => nav.id === itemId);
    
    if (item.requiresModel && !isAnyModelTrained) {
      return; // Don't navigate if model is required but not trained
    }
    
    setActiveTab(itemId);
  };

  return (
    <NavContainer>
      <NavList>
        {navigationItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isDisabled = item.requiresModel && !isAnyModelTrained;
          
          return (
            <NavItem
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <NavLink
                active={isActive}
                onClick={() => handleNavClick(item.id)}
                disabled={isDisabled}
                whileHover={!isDisabled ? { scale: 1.05 } : {}}
                whileTap={!isDisabled ? { scale: 0.95 } : {}}
              >
                <IconWrapper>
                  <Icon size={18} />
                </IconWrapper>
                {item.label}
                {item.requiresModel && (
                  <StatusIndicator 
                    trained={isAnyModelTrained}
                    title={isAnyModelTrained ? 'Model trained' : 'No model trained yet'}
                  />
                )}
              </NavLink>
            </NavItem>
          );
        })}
      </NavList>
    </NavContainer>
  );
};

export default Navigation;
