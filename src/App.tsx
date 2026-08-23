import React, { useState, useEffect } from 'react';
import { PublicHome } from './pages/PublicHome';
import { AdminDashboard } from './pages/AdminDashboard';

export const App: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    // 支援 pathname 與 hash 兩種模式 (如 /admin 或 #/admin)
    const p = window.location.pathname.toLowerCase();
    const h = window.location.hash.toLowerCase();
    if (p === '/admin' || p === '/admin/' || h === '#/admin' || h === '#admin') {
      return '/admin';
    }
    return '/';
  });

  useEffect(() => {
    const handleLocationChange = () => {
      const p = window.location.pathname.toLowerCase();
      const h = window.location.hash.toLowerCase();
      if (p === '/admin' || p === '/admin/' || h === '#/admin' || h === '#admin') {
        setCurrentPath('/admin');
      } else {
        setCurrentPath('/');
      }
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  // 乾淨路由分流：/admin 開啟管理後台，其餘皆為純淨公開作品集
  if (currentPath === '/admin') {
    return <AdminDashboard />;
  }

  return <PublicHome />;
};

export default App;
