import React from 'react';
import { PlatformProvider, usePlatform } from './context/PlatformContext';
import { AppShell } from './components/layout/AppShell';
import { OnboardingPage } from './pages/OnboardingPage';
import { AuthModal } from './pages/AuthModal';
import { DashboardPage } from './pages/DashboardPage';
import { TutorsPage } from './pages/TutorsPage';
import { LearningModesPage } from './pages/LearningModesPage';
import { CoursesPage, ExplorePage } from './pages/CoursesAndExplorePages';
import { FeedbackPage, ProgressPage } from './pages/FeedbackAndProgressPages';
import { PlansAndBillingPage } from './pages/PlansAndBillingPage';
import { AccountPage, InvitesPage } from './pages/InvitesAndAccountPages';

const PlatformRouter: React.FC = () => {
  const { showOnboarding, activeNav } = usePlatform();

  if (showOnboarding) {
    return (
      <>
        <OnboardingPage />
        <AuthModal />
      </>
    );
  }

  return (
    <>
      <AppShell>
        {activeNav === 'dashboard' && <DashboardPage />}
        {activeNav === 'courses' && <CoursesPage />}
        {activeNav === 'explore' && <ExplorePage />}
        {activeNav === 'modes' && <LearningModesPage />}
        {activeNav === 'tutors' && <TutorsPage />}
        {activeNav === 'progress' && <ProgressPage />}
        {activeNav === 'feedback' && <FeedbackPage />}
        {activeNav === 'plans' && <PlansAndBillingPage />}
        {activeNav === 'invites' && <InvitesPage />}
        {activeNav === 'account' && <AccountPage />}
      </AppShell>
      <AuthModal />
    </>
  );
};

export function App() {
  return (
    <PlatformProvider>
      <PlatformRouter />
    </PlatformProvider>
  );
}
export default App;
