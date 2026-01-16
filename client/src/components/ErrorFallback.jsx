import React from 'react';

const ErrorFallback = ({ error, resetErrorBoundary }) => {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-gray-900 p-4"
    >
      <div className="bg-white p-8 rounded-lg shadow-xl max-w-lg w-full text-center border-l-4 border-red-500">
        <h2 className="text-2xl font-bold mb-4 text-red-600">Bir şeyler ters gitti 😔</h2>
        <p className="mb-6 text-gray-600">
          Uygulama beklenmedik bir hatayla karşılaştı. Lütfen sayfayı yenilemeyi deneyin.
        </p>

        {process.env.NODE_ENV === 'development' && (
          <div className="bg-gray-100 p-4 rounded text-left overflow-auto max-h-48 mb-6 text-sm font-mono text-red-800">
            {error.message}
          </div>
        )}

        <button
          onClick={resetErrorBoundary}
          className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-6 rounded transition-colors duration-200"
        >
          Sayfayı Yenile
        </button>
      </div>
    </div>
  );
};

export default ErrorFallback;
