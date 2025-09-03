interface BracketViewProps {
  tournament: {
    id: string;
    name: string;
    status: string;
    participants: Array<{
      user: {
        username: string;
      };
    }>;
  };
}

export function BracketView({ tournament }: BracketViewProps) {
  if (tournament.status === "registration") {
    return (
      <div className="text-center py-8" data-testid="bracket-waiting">
        <div className="text-4xl mb-4">🍪</div>
        <h3 className="text-lg font-semibold text-foreground mb-2">Bracket Not Generated</h3>
        <p className="text-muted-foreground">
          The tournament bracket will be generated once registration closes.
        </p>
      </div>
    );
  }

  // Simple bracket visualization for demo
  const participants = tournament.participants.map(p => p.user.username);
  
  if (participants.length === 0) {
    return (
      <div className="text-center py-8" data-testid="bracket-empty">
        <div className="text-4xl mb-4">🏆</div>
        <h3 className="text-lg font-semibold text-foreground mb-2">No Participants</h3>
        <p className="text-muted-foreground">
          No participants registered for this tournament.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto" data-testid="bracket-view">
      <div className="min-w-[600px] p-4">
        <div className="flex justify-between items-center space-x-8">
          {/* Round 1 */}
          <div className="flex flex-col space-y-4">
            <h3 className="text-center font-semibold text-primary mb-4">Round 1</h3>
            <div className="space-y-4">
              {participants.slice(0, 4).map((participant, index) => (
                <div 
                  key={index}
                  className="bg-card border border-border rounded-lg p-3 hover-lift transition-all-smooth"
                  data-testid={`bracket-player-${participant}`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{participant}</span>
                    <span className="text-primary font-bold">
                      {index < 2 ? Math.floor(Math.random() * 3) : "TBD"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Semi Finals */}
          <div className="flex flex-col space-y-8">
            <h3 className="text-center font-semibold text-primary mb-4">Semi Finals</h3>
            <div className="space-y-8">
              <div className="bg-card border border-border rounded-lg p-3 hover-lift transition-all-smooth">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{participants[0] || "TBD"}</span>
                  <span className="text-primary font-bold">2</span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-muted-foreground">{participants[1] || "TBD"}</span>
                  <span className="text-muted-foreground">1</span>
                </div>
              </div>
            </div>
          </div>

          {/* Final */}
          <div className="flex flex-col space-y-8">
            <h3 className="text-center font-semibold text-primary mb-4">Final</h3>
            <div className="space-y-8">
              <div className="bg-card border border-border rounded-lg p-3 hover-lift transition-all-smooth ring-2 ring-accent">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{participants[0] || "TBD"}</span>
                  <span className="text-accent font-bold">🏆</span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-muted-foreground">Next Opponent</span>
                  <span className="text-muted-foreground">TBD</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
