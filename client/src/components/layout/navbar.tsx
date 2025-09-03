import { Link, useLocation } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, LogOut } from "lucide-react";
import { useAuth, useLogout } from "@/lib/auth";
import { AuthModal } from "@/components/auth/auth-modal";

export function Navbar() {
  const [location] = useLocation();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { data: authData } = useAuth();
  const logout = useLogout();

  const navigation = [
    { name: "Home", href: "/" },
    { name: "Tournaments", href: "/tournaments" },
    { name: "Leaderboard", href: "/leaderboard" },
    { name: "Rules", href: "/rules" },
    { name: "Chat", href: "/chat" },
  ];

  const handleLogout = () => {
    logout.mutate();
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-card/90 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center space-x-3" data-testid="logo-link">
              <div className="text-2xl">🍪</div>
              <h1 className="text-xl font-heading text-primary font-bold">Cookie's Tournaments</h1>
            </Link>
            
            <div className="hidden md:flex items-center space-x-6">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`font-medium transition-colors ${
                    location === item.href
                      ? "text-primary"
                      : "text-foreground hover:text-primary"
                  }`}
                  data-testid={`nav-${item.name.toLowerCase()}`}
                >
                  {item.name}
                </Link>
              ))}
              {authData?.user?.isAdmin && (
                <Link
                  href="/admin"
                  className={`font-medium transition-colors ${
                    location === "/admin"
                      ? "text-primary"
                      : "text-foreground hover:text-primary"
                  }`}
                  data-testid="nav-admin"
                >
                  Admin
                </Link>
              )}
            </div>

            <div className="flex items-center space-x-3">
              {authData?.user ? (
                <div className="hidden md:flex items-center space-x-3">
                  <span className="text-sm text-muted-foreground">
                    Welcome, {authData.user.username}!
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLogout}
                    data-testid="button-logout"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="hidden md:flex items-center space-x-3">
                  <Button
                    variant="ghost"
                    onClick={() => setIsAuthModalOpen(true)}
                    data-testid="button-login"
                  >
                    Login
                  </Button>
                  <Button
                    className="gradient-primary text-primary-foreground"
                    onClick={() => setIsAuthModalOpen(true)}
                    data-testid="button-signup"
                  >
                    Sign Up
                  </Button>
                </div>
              )}

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" className="md:hidden" data-testid="button-menu">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right">
                  <div className="flex flex-col space-y-4 mt-6">
                    {navigation.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        className={`font-medium transition-colors ${
                          location === item.href
                            ? "text-primary"
                            : "text-foreground hover:text-primary"
                        }`}
                        data-testid={`mobile-nav-${item.name.toLowerCase()}`}
                      >
                        {item.name}
                      </Link>
                    ))}
                    {authData?.user?.isAdmin && (
                      <Link
                        href="/admin"
                        className={`font-medium transition-colors ${
                          location === "/admin"
                            ? "text-primary"
                            : "text-foreground hover:text-primary"
                        }`}
                        data-testid="mobile-nav-admin"
                      >
                        Admin
                      </Link>
                    )}
                    
                    <div className="border-t border-border pt-4">
                      {authData?.user ? (
                        <div className="space-y-3">
                          <p className="text-sm text-muted-foreground">
                            Welcome, {authData.user.username}!
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleLogout}
                            className="w-full"
                            data-testid="mobile-button-logout"
                          >
                            <LogOut className="h-4 w-4 mr-2" />
                            Logout
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <Button
                            variant="outline"
                            onClick={() => setIsAuthModalOpen(true)}
                            className="w-full"
                            data-testid="mobile-button-login"
                          >
                            Login
                          </Button>
                          <Button
                            className="gradient-primary text-primary-foreground w-full"
                            onClick={() => setIsAuthModalOpen(true)}
                            data-testid="mobile-button-signup"
                          >
                            Sign Up
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </nav>

      <AuthModal open={isAuthModalOpen} onOpenChange={setIsAuthModalOpen} />
    </>
  );
}
