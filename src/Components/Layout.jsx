import { Outlet } from "react-router";
import { NavBar } from "./NavBar/NavBar";
import { Footer } from "./Footer/Footer";
import { BottomNav } from "./BottomNav/BottomNav";

export function Layout() {
    return (
        <div className="flex min-h-dvh flex-col pb-16 md:pb-0 [&>main]:grow [&>footer]:mt-auto">
            <NavBar />
            <Outlet />
            <Footer />
            <BottomNav />
        </div>
    );
}