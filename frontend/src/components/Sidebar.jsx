import React from 'react'
import {Code2,LayoutDashboard,Trophy,UserRound,Settings,X} from 'lucide-react';

const navigation = [
    {name:"Dashboard",icon:LayoutDashboard},
    {name:"Contests",icon:Trophy},
    {name:"My Profiles",icon:UserRound},
    {name:"Settings",icon:Settings},
];

const Sidebar = ({isOpen,onClose}) => {
  return (
    <>
        {isOpen && (
            <div className='fixed inset-0 z-40 bg-black/40 lg:hidden' onClick={onClose}/>
        )}

        <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
            <div  className="flex h-16 items-center justify-between border-b border-gray-100 px-5">
                <div className="flex items-center gap-2">
                    <div  className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
                        <Code2 size={21} />
                    </div>
                    <span className="text-xl font-bold text-gray-900">
                        CodeSync
                    </span>
                </div>

                <button onClick={onClose} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden" aria-label="Close navigation">
                    <X size={20} />
                </button>
            </div>

            <nav className="flex-1 space-y-1 px-3 py-6">
                <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Workspace
                </p>

                {navigation.map((item,index) =>{
                    const Icon = item.icon;
                    const active = index === 0;

                    return (
                        <button key={item.name} onClick={onClose} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${active ? "bg-blue-50 text-blue-700": "text-gray-600 hover:bg-gray-50 hover:text-gray-900"}`}>
                            <Icon size={19} />
                            {item.name}
                        </button>
                    );
                })}
            </nav>

            <div className="border-t border-gray-100 p-4">
                <p  className="text-xs text-gray-400">
                    Your coding journey, in one place.
                </p>
                <p className="mt-1 text-xs font-medium text-gray-500">
                    CodeSync
                </p>
            </div>
        </aside>
    </>
  );
}

export default Sidebar;