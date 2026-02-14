import { SidebarRoutes } from "./sidebar-routes";
import SidebarFooter from "./sidebar-footer";

const Sidebar = ({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) => {
    return (
        
        <aside className={mobile ? "flex flex-col w-full h-full border-r bg-gradient-to-b from-white/60 to-gray-50 dark:from-zinc-900 dark:to-zinc-900/80 shadow-sm"
                                                        : "hidden md:flex md:flex-col md:w-64 lg:w-72 h-full border-r bg-gradient-to-b from-white/60 to-gray-50 dark:from-zinc-900 dark:to-zinc-900/80 shadow-sm"}>
                    <div className="flex-1 overflow-y-auto pt-1 px-0">
                        <SidebarRoutes mobile={mobile} onNavigate={onNavigate} />
                    </div>

            {/* Profile / actions */}
            <div className="mt-auto">
                <SidebarFooter />
            </div>
        </aside>
    );
};

export default Sidebar;