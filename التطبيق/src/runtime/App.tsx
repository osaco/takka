import { useEffect, useLayoutEffect } from 'react';
import { useRuntime } from './store';
import { SplashScreen } from './screens/Splash';
import { ProfileScreen } from './screens/Profile';
import { LearningPathScreen } from './screens/LearningPath';
import { UnitOneScreen } from './screens/UnitOne';
import { SessionScreen } from './screens/Session';
import { EndScreen } from './screens/End';
import { ParentScreen } from './screens/Parent';
import './screens/tokens-coast.css';
import './screens/coast.css';
import './screens/ui-refresh.css';

/** مخرج واحد للتطبيق: الشاشة تُختار من الحالة، لا من المسار. */
export function App() {
  const screen = useRuntime((s) => s.screen);
  const profileId = useRuntime((s) => s.profile?.id);
  const reducedMotion = useRuntime((s) => s.profile?.reducedMotion ?? false);
  const booted = useRuntime((s) => s.booted);
  const boot = useRuntime((s) => s.boot);
  const isCoast = screen === 'splash' || screen === 'profile' || screen === 'map' || screen === 'unit-one' || screen === 'parent';

  useLayoutEffect(() => { window.scrollTo(0, 0); }, [screen]);

  useEffect(() => {
    if (!booted) void boot();
  }, [booted, boot]);

  return (
    <main lang="ar" dir="rtl" className="takka-app" data-reduced-motion={reducedMotion}
      data-takka-theme={isCoast ? 'coast' : undefined}>
      {screen === 'splash' ? <SplashScreen /> : null}
      {screen === 'profile' ? <ProfileScreen /> : null}
      {(screen === 'map' || screen === 'unit-one') && <UnitOneScreen key={profileId} playing={screen === 'unit-one'} />}
      {screen === 'prototype' ? <LearningPathScreen /> : null}
      {screen === 'session' ? <SessionScreen /> : null}
      {screen === 'end' ? <EndScreen /> : null}
      {screen === 'parent' ? <ParentScreen /> : null}
    </main>
  );
}

export default App;
