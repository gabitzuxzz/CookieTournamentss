import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { TournamentCard } from "@/components/tournament/tournament-card";
import { Skeleton } from "@/components/ui/skeleton";

interface Tournament {
  id: string;
  name: string;
  description: string;
  game: string;
  maxParticipants: number;
  participantCount: number;
  prize: string;
  date: string;
  status: string;
}

export default function Tournaments() {
  const [selectedGame, setSelectedGame] = useState("all");

  const { data: tournaments, isLoading } = useQuery<Tournament[]>({
    queryKey: ["/api/tournaments"],
  });

  const games = ["all", "CS2", "Valorant", "LoL"];

  const filteredTournaments = tournaments?.filter(
    tournament => selectedGame === "all" || tournament.game === selectedGame
  ) || [];

  return (
    <div className="min-h-screen py-16 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-heading text-primary mb-4" data-testid="text-page-title">
            Active Tournaments
          </h1>
          <p className="text-lg text-muted-foreground">
            Choose your battlefield and claim your sweet victory!
          </p>
        </div>

        {/* Game Filter */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          {games.map((game) => (
            <Button
              key={game}
              variant={selectedGame === game ? "default" : "secondary"}
              onClick={() => setSelectedGame(game)}
              className={selectedGame === game ? "gradient-primary text-primary-foreground" : ""}
              data-testid={`filter-${game.toLowerCase()}`}
            >
              {game === "all" ? "All Games" : game}
            </Button>
          ))}
        </div>

        {/* Tournaments Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredTournaments.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-4">🍪</div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No tournaments found</h3>
            <p className="text-muted-foreground">
              {selectedGame === "all" 
                ? "No tournaments are currently available." 
                : `No ${selectedGame} tournaments are currently available.`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTournaments.map((tournament) => (
              <TournamentCard key={tournament.id} tournament={tournament} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
