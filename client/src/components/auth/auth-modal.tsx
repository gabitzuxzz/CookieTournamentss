import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useLogin, useRegister } from "@/lib/auth";
import { insertUserSchema, loginSchema } from "@shared/schema";
import type { InsertUser, LoginRequest } from "@shared/schema";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const { toast } = useToast();
  const login = useLogin();
  const register = useRegister();

  const loginForm = useForm<LoginRequest>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const registerForm = useForm<InsertUser>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      username: "",
      name: "",
      country: "",
      discord: "",
      password: "",
    },
  });

  const onLoginSubmit = async (data: LoginRequest) => {
    try {
      await login.mutateAsync(data);
      toast({
        title: "Welcome back!",
        description: "You have successfully logged in.",
      });
      onOpenChange(false);
      loginForm.reset();
    } catch (error: any) {
      toast({
        title: "Login failed",
        description: error.message || "Invalid credentials",
        variant: "destructive",
      });
    }
  };

  const onRegisterSubmit = async (data: InsertUser) => {
    try {
      await register.mutateAsync(data);
      toast({
        title: "Welcome to Cookie's Tournaments!",
        description: "Your account has been created successfully.",
      });
      onOpenChange(false);
      registerForm.reset();
    } catch (error: any) {
      toast({
        title: "Registration failed",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="auth-modal">
        <DialogHeader>
          <div className="text-center mb-6">
            <div className="text-4xl mb-2">🍪</div>
            <DialogTitle className="text-2xl font-heading text-primary">
              {isLogin ? "Welcome Back!" : "Join the Cookie Family"}
            </DialogTitle>
          </div>
        </DialogHeader>

        {isLogin ? (
          <Form {...loginForm}>
            <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4" data-testid="login-form">
              <FormField
                control={loginForm.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter your username" 
                        {...field} 
                        data-testid="input-login-username"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={loginForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input 
                        type="password" 
                        placeholder="Enter your password" 
                        {...field} 
                        data-testid="input-login-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button 
                type="submit" 
                className="w-full gradient-primary text-primary-foreground" 
                disabled={login.isPending}
                data-testid="button-submit-login"
              >
                {login.isPending ? "Logging in..." : "Login"}
              </Button>
            </form>
          </Form>
        ) : (
          <Form {...registerForm}>
            <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4" data-testid="register-form">
              <FormField
                control={registerForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter your name" 
                        {...field} 
                        data-testid="input-register-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Choose a username" 
                        {...field} 
                        data-testid="input-register-username"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Country</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-register-country">
                          <SelectValue placeholder="Select your country" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="🇺🇸 United States">🇺🇸 United States</SelectItem>
                        <SelectItem value="🇩🇪 Germany">🇩🇪 Germany</SelectItem>
                        <SelectItem value="🇫🇷 France">🇫🇷 France</SelectItem>
                        <SelectItem value="🇬🇧 United Kingdom">🇬🇧 United Kingdom</SelectItem>
                        <SelectItem value="🇯🇵 Japan">🇯🇵 Japan</SelectItem>
                        <SelectItem value="🇨🇦 Canada">🇨🇦 Canada</SelectItem>
                        <SelectItem value="🇦🇺 Australia">🇦🇺 Australia</SelectItem>
                        <SelectItem value="🇧🇷 Brazil">🇧🇷 Brazil</SelectItem>
                        <SelectItem value="🇮🇹 Italy">🇮🇹 Italy</SelectItem>
                        <SelectItem value="🇪🇸 Spain">🇪🇸 Spain</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="discord"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Discord Username (Optional)</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="yourname#1234" 
                        {...field} 
                        data-testid="input-register-discord"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={registerForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input 
                        type="password" 
                        placeholder="Create a password" 
                        {...field} 
                        data-testid="input-register-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button 
                type="submit" 
                className="w-full gradient-primary text-primary-foreground" 
                disabled={register.isPending}
                data-testid="button-submit-register"
              >
                {register.isPending ? "Creating Account..." : "Create Account"}
              </Button>
            </form>
          </Form>
        )}

        <div className="text-center mt-4">
          <span className="text-muted-foreground">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
          </span>
          <Button
            variant="link"
            onClick={() => setIsLogin(!isLogin)}
            className="text-primary hover:text-primary/80 p-0"
            data-testid="button-toggle-auth"
          >
            {isLogin ? "Sign up" : "Login"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
