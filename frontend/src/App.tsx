import { ProfilePage } from '@/features/profile/ProfilePage';
import { ThemeSelector } from '@/features/theme/ThemeSelector';

// Root layout for the profile viewer. overflow-x-hidden keeps the page from scrolling sideways on phones.
function App() {
  return (
    <main className="min-h-svh overflow-x-hidden bg-background px-4 py-8 text-foreground">
      <div className="no-print mx-auto mb-4 flex w-full max-w-6xl justify-end">
        <ThemeSelector />
      </div>
      <ProfilePage />
    </main>
  );
}

export default App;
