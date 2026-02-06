import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { LayoutDashboard, ArrowLeftRight, History, LogOut } from "lucide-react";

export const Sidebar = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/transactions', label: 'Transactions', icon: History },
    { path: '/transfer', label: 'Transfer', icon: ArrowLeftRight },
  ];

  return (
    <div className="w-64 bg-white border-r border-gray-100 flex flex-col" data-testid="sidebar">
      <div className="p-6 border-b border-gray-100">
        <h2 className="text-2xl font-black text-[#E3000F]" style={{ fontFamily: 'Chivo, sans-serif' }}>
          Zenith Bank
        </h2>
      </div>

      <div className="flex-1 p-4">
        <div className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full justify-start rounded-lg px-4 py-3 font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#FEF2F2] text-[#E3000F] hover:bg-[#FEF2F2]'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
                variant="ghost"
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <Icon size={20} className="mr-3" />
                {item.label}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-gray-50" data-testid="user-profile">
          <Avatar className="h-10 w-10 border-2 border-gray-200">
            <AvatarFallback className="bg-[#E3000F] text-white font-bold">
              {user?.name.split(' ').map(n => n[0]).join('')}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.role}</p>
          </div>
        </div>
        <Button
          onClick={onLogout}
          variant="ghost"
          className="w-full justify-start text-gray-600 hover:text-[#E3000F] hover:bg-red-50 rounded-lg px-4 py-3"
          data-testid="logout-button"
        >
          <LogOut size={20} className="mr-3" />
          Logout
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;