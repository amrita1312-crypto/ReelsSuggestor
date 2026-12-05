import React from 'react';
import { RatingFeedbackSheet } from './components/RatingFeedbackSheet';
import { AppProvider, useApp } from './context/AppContext';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { HomeScreen } from './screens/HomeScreen';
import { MoodCheckInScreen } from './screens/MoodCheckInScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { RewatchShelfScreen } from './screens/RewatchShelfScreen';
import { TitleDetailsScreen } from './screens/TitleDetailsScreen';
import { WatchHistoryScreen } from './screens/WatchHistoryScreen';
import { WatchlistScreen } from './screens/WatchlistScreen';

const MoodReelShell: React.FC = () => {
  const { currentScreen, toastMessage } = useApp();

  const renderScreen = () => {
    switch (currentScreen) {
      case 'check-in':
        return <MoodCheckInScreen />;
      case 'home':
        return <HomeScreen />;
      case 'discover':
        return <DiscoverScreen />;
      case 'watchlist':
        return <WatchlistScreen />;
      case 'history':
        return <WatchHistoryScreen />;
      case 'rewatch':
        return <RewatchShelfScreen />;
      case 'details':
        return <TitleDetailsScreen />;
      case 'profile':
        return <ProfileScreen />;
      default:
        return <MoodCheckInScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-surface-dim">
      {renderScreen()}
      <RatingFeedbackSheet />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2.5rem)] truncate px-gutter-lg py-gutter-sm rounded-full bg-surface-container-highest border border-primary/40 text-on-surface font-label text-label-md shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MoodReelShell />
    </AppProvider>
  );
}

export default App;
