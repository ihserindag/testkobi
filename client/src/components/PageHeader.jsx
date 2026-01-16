import React from 'react';
import Breadcrumbs from './Breadcrumbs';

const PageHeader = ({ title, description, actions, icon: Icon }) => {
  return (
    <div className="mb-6">
      <Breadcrumbs />

      <div className="mt-4 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            {Icon && <Icon size={28} className="text-blue-600" />}
            <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          </div>

          {description && <p className="mt-1 text-slate-600">{description}</p>}
        </div>

        {actions && <div className="flex items-center gap-3">{actions}</div>}
      </div>
    </div>
  );
};

export default PageHeader;
