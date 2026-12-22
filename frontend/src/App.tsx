import { ProfilePage } from '@/features/profile/ProfilePage';

// Root layout for the profile viewer. overflow-x-hidden keeps the page from scrolling sideways on phones.
function App() {
  return (
    <main className="min-h-svh overflow-x-hidden bg-background px-4 py-8">
      <ProfilePage />
    </main>
  );
}

export default App;
