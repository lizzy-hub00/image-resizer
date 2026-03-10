
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 shadow-sm flex-shrink-0 bg-white">
            <img 
              src="https://media-cdn.linkareer.com/activity_manager/logos/647841?d=208xauto" 
              alt="Logo" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800">Pay_resizing image</span>
        </div>
        
        <nav className="hidden md:flex gap-6 text-sm font-medium text-slate-600">
          <a href="#" className="hover:text-blue-600 transition-colors">이용 안내</a>
          <a href="#" className="hover:text-blue-600 transition-colors">개인정보보호</a>
          <a href="#" className="hover:text-blue-600 transition-colors">문의하기</a>
        </nav>

        <button className="text-sm bg-slate-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-800 transition-colors">
          Pro 버전
        </button>
      </div>
    </header>
  );
};

export default Header;
