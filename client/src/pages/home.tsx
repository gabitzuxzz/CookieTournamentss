import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Users, TrendingUp, Play } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center cookie-pattern">
        {/* Floating cookies */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-10 left-10 text-4xl opacity-20 animate-bounce-slow">🍪</div>
          <div className="absolute top-1/4 right-20 text-3xl opacity-15 animate-bounce-slow" style={{animationDelay: '0.5s'}}>🥠</div>
          <div className="absolute bottom-1/4 left-1/4 text-5xl opacity-10 animate-bounce-slow" style={{animationDelay: '1s'}}>🍪</div>
          <div className="absolute bottom-20 right-10 text-3xl opacity-20 animate-bounce-slow" style={{animationDelay: '1.5s'}}>🥠</div>
        </div>

        <div className="container mx-auto px-4 text-center relative z-10">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-6xl md:text-8xl font-heading text-primary mb-6 animate-bounce-slow" data-testid="text-hero-title">
              Cookie's Tournaments
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 leading-relaxed" data-testid="text-hero-description">
              Sweet competition awaits! Join the most delicious gaming tournaments where every victory tastes better than the last cookie in the jar.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
              <Link href="/tournaments">
                <Button 
                  size="lg" 
                  className="gradient-primary text-primary-foreground hover-lift transition-all-smooth text-lg px-8 py-4"
                  data-testid="button-join-tournament"
                >
                  <Trophy className="mr-2 h-5 w-5" />
                  Join Tournament
                </Button>
              </Link>
              <Link href="/leaderboard">
                <Button 
                  variant="secondary" 
                  size="lg" 
                  className="hover-lift transition-all-smooth text-lg px-8 py-4"
                  data-testid="button-watch-live"
                >
                  <Play className="mr-2 h-5 w-5" />
                  View Leaderboard
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
              <Card className="hover-lift transition-all-smooth border border-border" data-testid="card-feature-competitive">
                <CardContent className="p-6 text-center">
                  <div className="text-3xl mb-3">🏆</div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">Competitive Gaming</h3>
                  <p className="text-muted-foreground">Professional tournaments with sweet prizes and recognition</p>
                </CardContent>
              </Card>
              
              <Card className="hover-lift transition-all-smooth border border-border" data-testid="card-feature-community">
                <CardContent className="p-6 text-center">
                  <div className="text-3xl mb-3">👥</div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">Community Driven</h3>
                  <p className="text-muted-foreground">Connect with fellow gamers in our cookie-loving community</p>
                </CardContent>
              </Card>
              
              <Card className="hover-lift transition-all-smooth border border-border" data-testid="card-feature-progress">
                <CardContent className="p-6 text-center">
                  <div className="text-3xl mb-3">📈</div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">Track Progress</h3>
                  <p className="text-muted-foreground">Monitor your ranking and climb the leaderboards</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center" data-testid="stat-tournaments">
              <div className="text-3xl font-bold text-primary mb-2">50+</div>
              <div className="text-muted-foreground">Tournaments</div>
            </div>
            <div className="text-center" data-testid="stat-players">
              <div className="text-3xl font-bold text-accent mb-2">1,200+</div>
              <div className="text-muted-foreground">Active Players</div>
            </div>
            <div className="text-center" data-testid="stat-prizes">
              <div className="text-3xl font-bold text-primary mb-2">$25,000+</div>
              <div className="text-muted-foreground">Total Prizes</div>
            </div>
            <div className="text-center" data-testid="stat-games">
              <div className="text-3xl font-bold text-accent mb-2">5</div>
              <div className="text-muted-foreground">Game Titles</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-heading text-primary mb-4" data-testid="text-cta-title">Ready to Start Your Journey?</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of players in epic tournaments, climb the leaderboards, and become a cookie champion!
          </p>
          <Link href="/tournaments">
            <Button 
              size="lg" 
              className="gradient-primary text-primary-foreground hover-lift transition-all-smooth"
              data-testid="button-get-started"
            >
              Get Started Today
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
