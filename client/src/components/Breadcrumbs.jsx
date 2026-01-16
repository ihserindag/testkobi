import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const Breadcrumbs = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  const breadcrumbMap = {
    panel: 'Panel',
    funnel: 'Satış Hunisi',
    projects: 'Projeler',
    customers: 'Müşteriler',
    finances: 'Finans',
    settings: 'Ayarlar'
  };

  const formatBreadcrumb = (name, index, arr) => {
    const isLast = index === arr.length - 1;

    if (name === 'finances') {
      return breadcrumbMap[name];
    }

    if (name === 'projects' || name === 'customers') {
      if (isLast) {
        return breadcrumbMap[name];
      }
      const nextItem = arr[index + 1];
      if (!isNaN(nextItem)) {
        return breadcrumbMap[name];
      }
    }

    if (!isNaN(name)) {
      const prevItem = arr[index - 1];
      if (prevItem === 'projects') return 'Proje Detayları';
      if (prevItem === 'customers') return 'Müşteri Detayları';
      return name;
    }

    return breadcrumbMap[name] || name;
  };

  if (pathnames.length === 0) {
    return null;
  }

  return (
    <nav className="flex items-center space-x-2 text-sm text-slate-600">
      <Link to="/" className="flex items-center gap-1 hover:text-blue-600 transition-colors">
        <Home size={16} />
        <span className="hidden sm:inline">Ana Sayfa</span>
      </Link>

      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
        const displayName = formatBreadcrumb(name, index, pathnames);
        const isLast = index === pathnames.length - 1;

        return (
          <div key={name} className="flex items-center">
            <ChevronRight size={16} className="text-slate-400" />
            {isLast ? (
              <span className="text-slate-900 font-medium ml-2">{displayName}</span>
            ) : (
              <Link to={routeTo} className="ml-2 hover:text-blue-600 transition-colors">
                {displayName}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
