import { SidebarTrigger } from "../ui/sidebar"
import GlobalSearch from "./GlobalSearch"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Bell, ChevronDown, KeyRound, LogOut, User } from "lucide-react"
import useCurrentUser from "@/lib/useCurrentUser"
import useNotifications from "@/lib/useNotifications"

import { useNavigate } from "react-router-dom"
import Cookies from "js-cookie"
import { useDispatch } from "react-redux"
import { login } from "@/redux/loginSlice"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

function Header() {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  
  const { user, avatar } = useCurrentUser()
  const { total: notificationCount } = useNotifications()
  const displayName = user?.name || "Admin"
  const roleLabel = user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "Admin"

  const handleLogout = () => {
    Cookies.remove("user_token");
    dispatch(login(""));
    navigate("/login");
  };

  return (
    <>
      <header className="p-5 flex items-center justify-center w-full border-b gap-5">
        <div className="border w-fit rounded-lg p-0.5">
          <SidebarTrigger className='cursor-pointer' />
        </div>
        <div className="flex-1">
          <GlobalSearch />
        </div>
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/notifications")}
            className="relative w-9 h-9 rounded-lg border flex items-center justify-center hover:bg-gray-50 cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4 text-gray-600" />
            {notificationCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center">
                {notificationCount > 99 ? "99+" : notificationCount}
              </span>
            )}
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger>
              <div className="flex items-center gap-2 cursor-pointer">
                <Avatar>
                  <AvatarImage src={avatar || `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(displayName)}`} />
                  <AvatarFallback>{displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <p className="hidden sm:block text-sm font-medium">{displayName}</p>
                <ChevronDown size={15} />
              </div>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              <div className="px-2 py-2">
                <p className="font-medium truncate">{displayName}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email || roleLabel}</p>
              </div>

              <DropdownMenuSeparator />

              <DropdownMenuItem className="cursor-pointer" onClick={() => navigate("/profile")}>
                <User className="w-4 h-4 mr-2" /> My Profile
              </DropdownMenuItem>

              <DropdownMenuItem className="cursor-pointer" onClick={() => navigate("/account-settings")}>
                <KeyRound className="w-4 h-4 mr-2" /> Account Settings
              </DropdownMenuItem>

              <DropdownMenuItem className="cursor-pointer" onClick={() => navigate("/notifications")}>
                <Bell className="w-4 h-4 mr-2" /> Notifications
                {notificationCount > 0 && (
                  <span className="ml-auto text-[10px] font-bold bg-[#FEE2E2] text-[#EF4444] px-1.5 py-0.5 rounded-md">
                    {notificationCount}
                  </span>
                )}
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600 focus:text-red-600">
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

    </>
  )
}

export default Header
