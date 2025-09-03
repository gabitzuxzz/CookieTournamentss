import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BracketView } from "@/components/bracket/bracket-view";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Users, Trophy, Calendar, Clock, UserPlus, UserMinus } from "lucide-react";
import { format } from "date-fns";

interface TournamentDetail {
  id: string;
  name: string;
  description: string;
  game: string;
  maxParticipants: number;
  participantCount: number;
  prize: string;
  date: string;
  status: string;
  participants: Array<{
    id: string;
    userId: string;
    user: {
      username: string;
      name: string;
      country: string;
    };
  }>;
  bracket: any;
}

export default function TournamentDetail() {
  const [match, params] = useRoute("/tournaments/:id");
  const { data: authData } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tournament, isLoading } = useQuery<TournamentDetail>({
    queryKey: ["/api/tournaments", params?.id],
    enabled: !!params?.id,
  });

  const joinTournament = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/tournaments/${params?.id}/join`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments", params?.id] });
      toast({
        title: "Success!",
        description: "You have successfully joined the tournament.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to join",
        description: error.message || "Failed to join tournament",
        variant: "destructive",
      });
    },
  });

  const leaveTournament = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("DELETE", `/api/tournaments/${params?.id}/leave`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tournaments", params?.id] });
      toast({
        title: "Left tournament",
        description: "You have left the tournament.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to leave",
        description: error.message || "Failed to leave tournament",
        variant: "destructive",
      });
    },
  });

  if (!match) return <div>Tournament not found</div>;

  if (isLoading) {
    return (
      <div className="min-h-screen py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="space-y-6">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-4 w-3/4" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-64 w-full" />
              </div>
              <div className="space-y-4">
                <Skeleton className="h-64 w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="min-h-screen py-16 bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">🍪</div>
          <h2 className="text-2xl font-semibold text-foreground mb-2">Tournament not found</h2>
          <p className="text-muted-foreground">The tournament you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  const isUserJoined = tournament.participants.some(
    p => p.userId === authData?.user?.id
  );

  const canJoin = authData?.user && 
    tournament.status === "registration" && 
    tournament.participantCount < tournament.maxParticipants && 
    !isUserJoined;

  const canLeave = authData?.user && isUserJoined && tournament.status === "registration";

  const tournamentDate = new Date(tournament.date);

  return (
    <div className="min-h-screen py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tournament Header */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between mb-4">
                  <Badge className="bg-accent text-accent-foreground" data-testid={`badge-game-${tournament.game}`}>
                    {tournament.game}
                  </Badge>
                  <Badge 
                    variant={tournament.status === "registration" ? "default" : "secondary"}
                    data-testid={`badge-status-${tournament.status}`}
                  >
                    {tournament.status === "registration" ? "Registration Open" : 
                     tournament.status === "in-progress" ? "In Progress" : "Completed"}
                  </Badge>
                </div>
                <CardTitle className="text-3xl font-heading text-primary" data-testid={`text-tournament-name-${tournament.name}`}>
                  {tournament.name}
                </CardTitle>
                <p className="text-lg text-muted-foreground" data-testid={`text-tournament-description-${tournament.description}`}>
                  {tournament.description}
                </p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div className="text-sm text-muted-foreground">Participants</div>
                    <div className="font-semibold" data-testid={`text-participant-count-${tournament.participantCount}`}>
                      {tournament.participantCount}/{tournament.maxParticipants}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <Trophy className="h-5 w-5 text-accent" />
                    </div>
                    <div className="text-sm text-muted-foreground">Prize Pool</div>
                    <div className="font-semibold" data-testid={`text-prize-${tournament.prize}`}>
                      {tournament.prize}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <Calendar className="h-5 w-5 text-primary" />
                    </div>
                    <div className="text-sm text-muted-foreground">Date</div>
                    <div className="font-semibold" data-testid={`text-date-${format(tournamentDate, 'MMM dd')}`}>
                      {format(tournamentDate, 'MMM dd, yyyy')}
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <Clock className="h-5 w-5 text-accent" />
                    </div>
                    <div className="text-sm text-muted-foreground">Time</div>
                    <div className="font-semibold" data-testid={`text-time-${format(tournamentDate, 'HH:mm')}`}>
                      {format(tournamentDate, 'HH:mm')} GMT
                    </div>
                  </div>
                </div>

                {authData?.user && (
                  <div className="mt-6">
                    {canJoin && (
                      <Button 
                        onClick={() => joinTournament.mutate()}
                        disabled={joinTournament.isPending}
                        className="gradient-primary text-primary-foreground"
                        data-testid="button-join-tournament"
                      >
                        <UserPlus className="h-4 w-4 mr-2" />
                        {joinTournament.isPending ? "Joining..." : "Join Tournament"}
                      </Button>
                    )}
                    {canLeave && (
                      <Button 
                        onClick={() => leaveTournament.mutate()}
                        disabled={leaveTournament.isPending}
                        variant="destructive"
                        data-testid="button-leave-tournament"
                      >
                        <UserMinus className="h-4 w-4 mr-2" />
                        {leaveTournament.isPending ? "Leaving..." : "Leave Tournament"}
                      </Button>
                    )}
                    {isUserJoined && tournament.status !== "registration" && (
                      <Badge variant="secondary" data-testid="badge-user-joined">
                        You are registered
                      </Badge>
                    )}
                  </div>
                )}
              </CardHeader>
            </Card>

            {/* Bracket */}
            {tournament.status !== "registration" && (
              <Card>
                <CardHeader>
                  <CardTitle data-testid="text-bracket-title">Tournament Bracket</CardTitle>
                </CardHeader>
                <CardContent>
                  <BracketView tournament={tournament} />
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Participants */}
            <Card>
              <CardHeader>
                <CardTitle data-testid="text-participants-title">
                  Participants ({tournament.participantCount})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {tournament.participants.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4" data-testid="text-no-participants">
                    No participants yet
                  </p>
                ) : (
                  <div className="space-y-3">
                    {tournament.participants.map((participant, index) => (
                      <div 
                        key={participant.id} 
                        className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                        data-testid={`participant-${participant.user.username}`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-accent to-primary rounded-full flex items-center justify-center text-primary-foreground text-sm font-bold">
                            {participant.user.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium text-foreground">
                              {participant.user.username}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {participant.user.country}
                            </div>
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          #{index + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
