import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Trophy, Calendar, Clock } from "lucide-react";
import { format } from "date-fns";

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

interface TournamentCardProps {
  tournament: Tournament;
}

export function TournamentCard({ tournament }: TournamentCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "registration":
        return "bg-accent text-accent-foreground";
      case "in-progress":
        return "bg-primary text-primary-foreground";
      case "completed":
        return "bg-secondary text-secondary-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "registration":
        return "Registration Open";
      case "in-progress":
        return "In Progress";
      case "completed":
        return "Completed";
      default:
        return "Unknown";
    }
  };

  const tournamentDate = new Date(tournament.date);

  return (
    <Card className="hover-lift transition-all-smooth border border-border" data-testid={`card-tournament-${tournament.id}`}>
      <div className="aspect-video bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
        <div className="text-6xl opacity-50">🎮</div>
      </div>
      
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-3">
          <Badge className={getStatusColor(tournament.status)} data-testid={`badge-game-${tournament.game}`}>
            {tournament.game}
          </Badge>
          <span className="text-sm text-muted-foreground" data-testid={`text-status-${tournament.status}`}>
            {getStatusText(tournament.status)}
          </span>
        </div>
        
        <h3 className="text-xl font-semibold text-foreground mb-2" data-testid={`text-name-${tournament.name}`}>
          {tournament.name}
        </h3>
        
        <p className="text-muted-foreground mb-4" data-testid={`text-description-${tournament.description}`}>
          {tournament.description}
        </p>
        
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
          <span className="flex items-center" data-testid={`text-participants-${tournament.participantCount}`}>
            <Users className="h-4 w-4 mr-1" />
            {tournament.participantCount}/{tournament.maxParticipants} players
          </span>
          <span className="flex items-center" data-testid={`text-prize-${tournament.prize}`}>
            <Trophy className="h-4 w-4 mr-1" />
            {tournament.prize} prize
          </span>
        </div>
        
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
          <span className="flex items-center" data-testid={`text-date-${format(tournamentDate, 'MMM dd, yyyy')}`}>
            <Calendar className="h-4 w-4 mr-1" />
            {format(tournamentDate, 'MMM dd, yyyy')}
          </span>
          <span className="flex items-center" data-testid={`text-time-${format(tournamentDate, 'HH:mm')}`}>
            <Clock className="h-4 w-4 mr-1" />
            {format(tournamentDate, 'HH:mm')} GMT
          </span>
        </div>

        <Link href={`/tournaments/${tournament.id}`}>
          <Button 
            className="w-full gradient-primary text-primary-foreground hover:opacity-90 transition-all-smooth"
            data-testid={`button-view-tournament-${tournament.id}`}
          >
            {tournament.status === "registration" ? "View & Register" : "View Details"}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
