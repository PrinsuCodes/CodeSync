import React, { useState } from 'react'
import {Menu,Bell,ChevronDown} from 'lucide-react';
import Sidebar from '../components/Sidebar';

const DashboardLayout = ({children}) => {

    const [isSidebarOpen,setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)}/>

        <div className="min-w-0 flex-1">
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-3">
                    <button onClick={() => setIsSidebarOpen(true)} className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden" aria-label="Open navigation">
                        <Menu size={21} />
                    </button>

                    <div>
                        <h1 className="text-lg font-semibold text-gray-900">
                            Dashboard 
                        </h1>
                        <p className="hidden text-xs text-gray-500 sm:block">
                            Your competitive programming overview
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button className="rounded-lg p-2 text-gray-500 hover:bg-gray-100" aria-label="Notifications">
                        <Bell size={20} />
                    </button>

                    <button className="flex items-center gap-2 rounded-lg p-2 hover:bg-gray-50">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                            U
                        </div>
                        <span className="hidden text-sm font-medium text-gray-700 sm:block">
                            My Account
                        </span>
                        <ChevronDown size={16} className="hidden text-gray-500 sm:block" />
                    </button>
                </div>
            </header>

            <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-6 lg:p-8">
                {children}
            </main>
        </div>
    </div>
  );
}

export default DashboardLayout;
