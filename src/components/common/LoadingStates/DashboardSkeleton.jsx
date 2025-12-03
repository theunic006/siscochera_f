import React from 'react';
import './LoadingStates.css';

/**
 * Skeleton loading para Dashboard
 * Muestra imagen de pacman mientras carga
 */
const DashboardSkeleton = () => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      gap: 24
    }}>
      {/* Imagen de Pacman con color azul */}
      <img 
        src="/pacman.svg" 
        alt="Loading..." 
        style={{
          width: 120,
          height: 120,
          animation: 'pacmanBounce 1s ease-in-out infinite',
          filter: 'brightness(0) saturate(100%) invert(47%) sepia(96%) saturate(1234%) hue-rotate(189deg) brightness(99%) contrast(101%)'
        }}
      />
      
      <p style={{ 
        color: 'rgb(24, 144, 255)', 
        fontSize: 16,
        fontWeight: 500,
        margin: 0
      }}>
        Cargando... 
      </p>
      
      <style>{`
        @keyframes pacmanBounce {
          0%, 100% {
            transform: scale(1) rotate(0deg);
          }
          50% {
            transform: scale(1.1) rotate(5deg);
          }
        }
      `}</style>
    </div>
  );
};

export default DashboardSkeleton;
