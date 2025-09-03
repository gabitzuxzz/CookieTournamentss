import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Medal, Award } from "lucide-react";

interface LeaderboardUser {
  id: string;
  username: string;
  name: string;
  country: string;
  points: number;
}

export default function Leaderboard() {
  const [selectedCategory, setSelectedCategory] = useState("global");

  const { data: users, isLoading } = useQuery<LeaderboardUser[]>({
    queryKey: ["/api/leaderboard"],
  });

  const categories = [
    { key: "global", label: "Global" },
    { key: "cs2", label: "CS2" },
    { key: "valorant", label: "Valorant" },
    { key: "lol", label: "LoL" },
  ];

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />;
      default:
        return <span className="text-lg font-bold text-muted-foreground">#{rank}</span>;
    }
  };

  return (
    <div className="min-h-screen py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-heading text-primary mb-4" data-testid="text-page-title">
            Leaderboard
          </h1>
          <p className="text-lg text-muted-foreground">
            See who's leading the cookie conquest!
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap gap-4 justify-center">
                {categories.map((category) => (
                  <Button
                    key={category.key}
                    variant={selectedCategory === category.key ? "default" : "secondary"}
                    onClick={() => setSelectedCategory(category.key)}
                    className={selectedCategory === category.key ? "gradient-primary text-primary-foreground" : ""}
                    data-testid={`filter-${category.key}`}
                  >
                    {category.label}
                  </Button>
                ))}
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {isLoading ? (
                <div className="space-y-4 p-6">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                      <Skeleton className="h-6 w-16" />
                    </div>
                  ))}
                </div>
              ) : !users || users.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">🍪</div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">No rankings yet</h3>
                  <p className="text-muted-foreground">
                    Start participating in tournaments to appear on the leaderboard!
                  </p>
                </div>
              ) : (
                <div>
                  {users.map((user, index) => {
                    const rank = index + 1;
                    return (
                      <div 
                        key={user.id}
                        className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors border-b border-border last:border-b-0"
                        data-testid={`leaderboard-user-${user.username}`}
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-12 text-center">
                            {getRankIcon(rank)}
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-accent to-primary rounded-full flex items-center justify-center text-primary-foreground font-bold">
                              {user.username.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-foreground" data-testid={`text-username-${user.username}`}>
                                {user.username}
                              </div>
                              <div className="text-sm text-muted-foreground" data-testid={`text-country-${user.country}`}>
                                {user.country}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-primary" data-testid={`text-points-${user.points}`}>
                            {user.points.toLocaleString()}
                          </div>
                          <div className="text-sm text-muted-foreground">points</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {users && users.length > 0 && (
            <div className="text-center mt-8">
              <Button variant="outline" data-testid="button-view-more">
                View Full Leaderboard
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
